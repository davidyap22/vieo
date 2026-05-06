import {ipcMain, BrowserWindow} from 'electron';
import {renderMedia, selectComposition} from '@remotion/renderer';
import path from 'path';
import fs from 'fs';
import {randomUUID} from 'crypto';
import {spawn} from 'child_process';
import {ensureBundle} from './bundle-cache';
import {getFfmpegConfig} from './ffmpeg-nvenc';

// In-memory job store for Avatar Talk (Electron only)
let infiniteTalkJobs: Record<string, {status: string; progress: number; statusText: string; error: string; outputPath: string}> | null = null;
let infiniteTalkProcesses: Record<string, import('child_process').ChildProcess> = {};
let infiniteTalkTaskIds: Record<string, Set<string>> = {};

export function registerIpcHandlers(projectRoot: string): void {
	ipcMain.handle('export-video', async (event, payload: Record<string, unknown>) => {
		const win = BrowserWindow.fromWebContents(event.sender);
		const sendProgress = (progress: number, message: string) => {
			win?.webContents.send('export-progress', progress, message);
		};

		const templateId = (payload.templateId as string) || 'TalkingHead';
		const mediaFields: string[] = (payload.mediaFields as string[]) || [];

		const outDir = path.join(projectRoot, 'public', 'uploads');
		fs.mkdirSync(outDir, {recursive: true});
		const outPath = path.join(outDir, `export-${randomUUID()}.mp4`);

		try {
			sendProgress(0.05, '正在准备 Remotion bundle...');
			const bundlePath = await ensureBundle(projectRoot);

			// Build input props — resolve local media URLs
			const origin = 'http://localhost:4000';
			const resolveUrl = (url: string): string => {
				if (!url) return '';
				if (url.startsWith('/uploads/')) return `${origin}${url}`;
				if (url.startsWith('http://') || url.startsWith('https://')) return url;
				return url;
			};

			const inputProps: Record<string, unknown> = {
				...payload,
				renderMode: 'render' as const,
			};
			delete inputProps.templateId;
			delete inputProps.durationInFrames;
			delete inputProps.compositionWidth;
			delete inputProps.compositionHeight;
			delete inputProps.mediaFields;

			for (const field of mediaFields) {
				if (inputProps[field]) {
					inputProps[field] = resolveUrl(inputProps[field] as string);
				}
			}

			sendProgress(0.1, '正在选择 composition...');
			const composition = await selectComposition({
				serveUrl: bundlePath,
				id: templateId,
				inputProps,
			});

			if (payload.durationInFrames) {
				composition.durationInFrames = payload.durationInFrames as number;
			}
			if (payload.compositionWidth) {
				composition.width = payload.compositionWidth as number;
			}
			if (payload.compositionHeight) {
				composition.height = payload.compositionHeight as number;
			}

			console.log(`[Export] Rendering ${composition.durationInFrames} frames at ${composition.fps} fps`);
				const scoreKeys = Object.keys(inputProps).filter(k => k.startsWith('score'));
				console.log(`[Export] Score props:`, scoreKeys.map(k => `${k}=${inputProps[k]}`).join(', ') || 'NONE');

			const ffmpegConfig = getFfmpegConfig();
			sendProgress(0.15, '正在渲染视频...');

			await renderMedia({
				composition,
				serveUrl: bundlePath,
				codec: ffmpegConfig.codec,
				outputLocation: outPath,
				inputProps,
				concurrency: ffmpegConfig.concurrency,
				chromiumOptions: ffmpegConfig.chromiumOptions,
				...(ffmpegConfig.ffmpegExecutable ? {ffmpegExecutable: ffmpegConfig.ffmpegExecutable} : {}),
				...(ffmpegConfig.ffmpegOverride ? {ffmpegOverride: ffmpegConfig.ffmpegOverride} : {}),
				onProgress: ({progress}) => {
					const pct = 0.15 + progress * 0.8;
					sendProgress(pct, `渲染中 ${(progress * 100).toFixed(0)}%`);
				},
			});

			sendProgress(0.95, '渲染完成，准备下载...');
			console.log('[Export] Render complete:', outPath);

			// Return URL — file lives under public/uploads, frontend fetches via HTTP
			// (Avoid loading hundreds of MB into IPC, which crashes Electron for long videos)
			const filename = path.basename(outPath);
			return {
				success: true,
				url: `/uploads/${filename}`,
				filename: `${templateId}-export.mp4`,
			};
		} catch (err) {
			console.error('[Export] Error:', err);
			// Clean up on failure
			try { fs.unlinkSync(outPath); } catch {}
			return {
				success: false,
				error: err instanceof Error ? err.message : 'Export failed',
			};
		}
	});

	ipcMain.handle('transcribe-video', async (event, payload: {videoPath: string; model?: string}) => {
		const win = BrowserWindow.fromWebContents(event.sender);
		const {model = 'base'} = payload;
		let {videoPath} = payload;
		const scriptPath = path.join(projectRoot, 'scripts', 'transcribe.py');

		// Resolve web URLs to filesystem paths
		if (videoPath.startsWith('/uploads/')) {
			videoPath = path.join(projectRoot, 'public', videoPath);
		} else if (videoPath.startsWith('blob:')) {
			return {success: false, error: 'Cannot transcribe blob URL. Please re-upload the video.'};
		}

		// Try python3, python, py in order
		const pythonCandidates = process.platform === 'win32'
			? ['python', 'python3', 'py']
			: ['python3', 'python', 'py'];

		let pythonCmd: string | null = null;
		for (const cmd of pythonCandidates) {
			try {
				const test = spawn(cmd, ['--version']);
				await new Promise<void>((resolve, reject) => {
					test.on('error', reject);
					test.on('close', () => resolve());
				});
				pythonCmd = cmd;
				break;
			} catch {
				continue;
			}
		}

		if (!pythonCmd) {
			return {success: false, error: 'Python not found. Install Python and faster-whisper.'};
		}

		return new Promise((resolve) => {
			const proc = spawn(pythonCmd!, [scriptPath, '--input', videoPath, '--model', model], {
				env: {...process.env, PYTHONIOENCODING: 'utf-8'},
			});
			let stdout = '';
			let stderrErrors = ''; // Only non-progress/status lines

			proc.stderr.on('data', (data: Buffer) => {
				const lines = data.toString().split('\n');
				for (const line of lines) {
					const progressMatch = line.match(/^PROGRESS:([\d.]+)/);
					if (progressMatch) {
						const progress = parseFloat(progressMatch[1]);
						win?.webContents.send('transcribe-progress', progress);
						continue;
					}
					const statusMatch = line.match(/^STATUS:(.+)/);
					if (statusMatch) {
						win?.webContents.send('transcribe-status', statusMatch[1]);
						continue;
					}
					// Collect actual error lines (not progress/status)
					const trimmed = line.trim();
					if (trimmed) stderrErrors += trimmed + '\n';
				}
			});

			proc.stdout.on('data', (data: Buffer) => {
				stdout += data.toString();
			});

			proc.on('error', (err) => {
				resolve({success: false, error: err.message});
			});

			proc.on('close', (code) => {
				// Translate known Windows crash codes
				if (code !== null && code !== 0 && stdout.length === 0) {
					const hex = (code >>> 0).toString(16).toUpperCase();
					if (hex === 'C0000005') {
						resolve({success: false, error: 'Out of GPU memory — try a smaller model or shorter video'});
						return;
					}
					if (hex === 'C00000FD') {
						resolve({success: false, error: 'Stack overflow in transcription process'});
						return;
					}
				}
				try {
					// Python libs may print warnings to stdout before the JSON.
					// Try parsing the full output first; if that fails, extract the
					// last JSON object (our script always dumps one object at the end).
					let data: Record<string, unknown>;
					try {
						data = JSON.parse(stdout);
					} catch {
						const jsonMatch = stdout.match(/(\{[\s\S]*\})\s*$/);
						if (jsonMatch) {
							data = JSON.parse(jsonMatch[1]);
						} else {
							throw new Error('no JSON found');
						}
					}
					if (data.error) {
						resolve({success: false, error: data.error as string});
						return;
					}
					if (code !== 0) {
						resolve({success: false, error: stderrErrors || `Process exited with code ${code}`});
						return;
					}
					resolve({success: true, data});
				} catch (e) {
					const hint = stdout.length === 0
						? 'Transcription process crashed (possible out-of-memory)'
						: `Invalid JSON output (${stdout.length} bytes): ${stdout.slice(0, 500)}`;
					console.error('[Transcribe] stdout dump:', JSON.stringify(stdout));
					console.error('[Transcribe] stderr dump:', JSON.stringify(stderrErrors));
					resolve({success: false, error: stderrErrors ? `${hint}\n${stderrErrors.slice(0, 500)}` : hint});
				}
			});
		});
	});

	ipcMain.handle('extract-keywords', async (_event, text: string) => {
		try {
			const Anthropic = (await import('@anthropic-ai/sdk')).default;
			const apiKey = process.env.ANTHROPIC_API_KEY;
			if (!apiKey) {
				return {success: false, error: 'ANTHROPIC_API_KEY not configured. Add it to .env.local'};
			}

			const prompt = `You are analyzing a video transcript for caption emphasis. Identify 5-15 words that should be visually emphasized (shown larger/bolder) in TikTok-style video captions.

Pick IMPACTFUL words: key nouns, strong verbs, numbers, or adjectives that carry the core message. Skip common/filler words.

Transcript:
"""
${text.slice(0, 5000)}
"""

Return ONLY a JSON array of lowercase words. Example: ["marketing", "revenue", "convert", "customers"]`;

			const client = new Anthropic({apiKey});
			const message = await client.messages.create({
				model: 'claude-haiku-4-5-20251001',
				max_tokens: 256,
				messages: [{role: 'user', content: prompt}],
			});

			const content = message.content[0];
			const responseText = content.type === 'text' ? content.text : '';
			const match = responseText.match(/\[[\s\S]*\]/);
			if (!match) {
				return {success: false, error: 'Failed to parse keywords from AI response'};
			}

			const keywords: string[] = JSON.parse(match[0]);
			return {success: true, data: keywords};
		} catch (err) {
			return {success: false, error: err instanceof Error ? err.message : 'Keyword extraction failed'};
		}
	});

	// ── Avatar Talk ──

	ipcMain.handle('infinite-talk-generate', async (event, payload: {imageData: number[]; imageName: string; voiceId: string; script: string; aspectRatio?: string; extraImages?: Array<{data: number[]; name: string}>; segments?: Array<{text: string; speed: number; emotion?: string}>; audioData?: number[]; audioName?: string}) => {
		const win = BrowserWindow.fromWebContents(event.sender);
		const {imageData, imageName, voiceId, script, aspectRatio = '16:9', extraImages = [], segments, audioData, audioName} = payload;
		console.log(`[InfiniteTalk] Received ${extraImages.length} extra image(s), audioUpload: ${!!audioData}`);

		const tmpDir = path.join(require('os').tmpdir(), 'infinite-talk', randomUUID());
		fs.mkdirSync(tmpDir, {recursive: true});
		// Sanitize filename to avoid shell issues with spaces/parentheses
		const safeImageName = 'input_image' + path.extname(imageName).toLowerCase();
		const imagePath = path.join(tmpDir, safeImageName);
		fs.writeFileSync(imagePath, Buffer.from(imageData));
		const outputPath = path.join(tmpDir, 'output.mp4');

		// Save extra images
		const extraImagePaths: string[] = [];
		for (let i = 0; i < extraImages.length; i++) {
			const ep = path.join(tmpDir, `extra_${i}_${extraImages[i].name}`);
			fs.writeFileSync(ep, Buffer.from(extraImages[i].data));
			extraImagePaths.push(ep);
		}

		// Write script to file to avoid shell escaping issues (spaces, quotes, etc.)
		const scriptPath = path.join(tmpDir, 'script.txt');
		fs.writeFileSync(scriptPath, script, 'utf-8');

		// Write segments file if provided (AI-enhanced with emotion/speed)
		let segmentsPath: string | null = null;
		if (segments && Array.isArray(segments) && segments.length > 0) {
			segmentsPath = path.join(tmpDir, 'segments.json');
			fs.writeFileSync(segmentsPath, JSON.stringify(segments), 'utf-8');
			console.log(`[InfiniteTalk] Written ${segments.length} enhanced segments`);
		}

		const jobId = randomUUID();
		const jobState = {status: 'running', progress: 0, statusText: 'Preparing to generate...', error: '', outputPath};

		if (!infiniteTalkJobs) infiniteTalkJobs = {};
		infiniteTalkJobs[jobId] = jobState;

		const aiRepoPath = process.env.AI_INFINITE_TALK_PATH || path.resolve(projectRoot, '..', 'ai_infinite_talk');

		// Save audio file if provided (voice upload mode — skips TTS)
		let audioPath: string | null = null;
		if (audioData && Array.isArray(audioData) && audioData.length > 0 && audioName) {
			const safeAudioName = 'input_audio' + path.extname(audioName).toLowerCase();
			audioPath = path.join(tmpDir, safeAudioName);
			fs.writeFileSync(audioPath, Buffer.from(audioData));
			console.log(`[InfiniteTalk] Audio file saved: ${audioPath} (${audioData.length} bytes)`);
		}
		console.log(`[InfiniteTalk] audioPath: ${audioPath || 'NONE'}, audioData present: ${!!audioData}, audioName: ${audioName || 'NONE'}`);

		// Build quoted shell command to preserve spaces in paths & script
		const q = (s: string) => `"${s.replace(/"/g, '\\"')}"`;
		const cmdParts = [
			'npx tsx src/index.ts generate',
			'-i', q(imagePath),
			'-o', q(outputPath),
			'--aspect-ratio', aspectRatio,
			'--concurrency', '20',
		];
		if (audioPath) {
			// Voice upload mode — use --audio flag, skip TTS
			cmdParts.push('-a', q(audioPath));
		} else {
			// TTS mode — use script file
			cmdParts.push('--text-file', q(scriptPath));
		}
		if (extraImagePaths.length > 0) {
			cmdParts.push('--extra-images', q(extraImagePaths.join(',')));
		}
		if (segmentsPath) {
			cmdParts.push('--segments-file', q(segmentsPath));
		}
		console.log(`[InfiniteTalk] Extra image paths: ${extraImagePaths.length > 0 ? extraImagePaths.join(', ') : 'none'}`);
		console.log(`[InfiniteTalk] Segments: ${segmentsPath ? 'yes' : 'no'}`);
		console.log(`[InfiniteTalk] ENV CHECK — MINIMAX_API_KEY: ${process.env.MINIMAX_API_KEY ? 'loaded (' + process.env.MINIMAX_API_KEY.slice(0,10) + '...)' : 'MISSING!'}`);
		console.log(`[InfiniteTalk] ENV CHECK — RUNNINGHUB_API_KEY: ${process.env.RUNNINGHUB_API_KEY ? 'loaded' : 'MISSING!'}`);
		console.log(`[InfiniteTalk] ENV CHECK — ANTHROPIC_API_KEY: ${process.env.ANTHROPIC_API_KEY ? 'loaded' : 'MISSING!'}`);
		const cmdStr = cmdParts.join(' ');
		console.log(`[InfiniteTalk] CMD: ${cmdStr}`);

		const proc = spawn(cmdStr, {
			cwd: aiRepoPath,
			shell: true,
			env: {
				...process.env,
				RUNNINGHUB_API_KEY: process.env.RUNNINGHUB_API_KEY || '',
				RUNNINGHUB_WORKFLOW_ID_916: process.env.RUNNINGHUB_WORKFLOW_ID_916 || '',
				MINIMAX_API_KEY: process.env.MINIMAX_API_KEY || '',
				MINIMAX_VOICE_ID: voiceId,
				ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY || '',
			},
		});

		// Track process for cancellation
		infiniteTalkProcesses[jobId] = proc;
		proc.on('close', () => { delete infiniteTalkProcesses[jobId]; delete infiniteTalkTaskIds[jobId]; });

		const stripAnsi = (s: string) => s.replace(/\x1b\[\d+m/g, '').replace(/\[\d+m/g, '');

		// Track RunningHub taskIds from CLI output
		if (!infiniteTalkTaskIds[jobId]) infiniteTalkTaskIds[jobId] = new Set();

		const parseAndUpdate = (rawText: string) => {
			const text = stripAnsi(rawText);

			// Capture RunningHub taskIds from "running taskId: xxxx"
			const taskIdMatch = text.match(/taskId:\s*(\d{15,})/);
			if (taskIdMatch) {
				infiniteTalkTaskIds[jobId].add(taskIdMatch[1]);
			}

			// Step patterns [1/7]
			const stepMatch = text.match(/\[(\d+)\/(\d+)\]/);
			if (stepMatch) {
				const step = parseInt(stepMatch[1], 10);
				const total = parseInt(stepMatch[2], 10);
				jobState.progress = Math.round((step / total) * 100);
				const lc = text.toLowerCase();
				if (lc.includes('tts') || lc.includes('speech') || lc.includes('audio'))
					jobState.statusText = `Step ${step}/${total}: Converting text to speech...`;
				else if (lc.includes('upload'))
					jobState.statusText = `Step ${step}/${total}: Uploading to AI server...`;
				else if (lc.includes('download'))
					jobState.statusText = `Step ${step}/${total}: Downloading generated video...`;
				else if (lc.includes('concat'))
					jobState.statusText = `Step ${step}/${total}: Assembling final video...`;
				else
					jobState.statusText = `Step ${step}/${total}: Processing...`;
			} else if (text.match(/chunk\s+(\d+)/i)) {
				const chunkNum = parseInt(text.match(/chunk\s+(\d+)/i)![1], 10);
				jobState.statusText = `Processing video segment ${chunkNum + 1}... This may take a few minutes.`;
			} else if (text.includes('running taskId') || text.includes('RUNNING')) {
				jobState.statusText = 'AI model is generating video... Please wait.';
			} else if (text.includes('TTS')) {
				jobState.statusText = 'Converting script to speech audio...';
			} else if (text.includes('Uploading')) {
				jobState.statusText = 'Uploading files to AI server...';
			} else if (text.includes('Downloading')) {
				jobState.statusText = 'Downloading generated video...';
			} else if (text.includes('Concatenating') || text.includes('concatenat')) {
				jobState.statusText = 'Assembling video segments into final video...';
			}

			win?.webContents.send('infinite-talk-progress', jobState.progress, jobState.statusText);
		};

		let allOutput = '';
		proc.stdout.on('data', (data: Buffer) => { const s = data.toString(); allOutput += s; parseAndUpdate(s); });
		proc.stderr.on('data', (data: Buffer) => { const s = data.toString(); allOutput += s; parseAndUpdate(s); });

		proc.on('close', (code) => {
			if (code === 0) {
				jobState.status = 'completed';
				jobState.progress = 100;
				jobState.statusText = 'Video generated successfully!';
			} else {
				jobState.status = 'failed';
				const lastLines = allOutput.split('\n').filter(l => l.trim()).slice(-5).join(' | ');
				jobState.error = `Process exited with code ${code}. ${lastLines}`;
				console.error(`[InfiniteTalk] FAILED (code ${code}):`, lastLines);
			}
			win?.webContents.send('infinite-talk-progress', jobState.progress, jobState.statusText);
		});

		proc.on('error', (err) => {
			jobState.status = 'failed';
			jobState.error = err.message;
		});

		return {success: true, jobId};
	});

	ipcMain.handle('infinite-talk-cancel', async (_event, jobId: string) => {
		// 1. Kill the local CLI process
		const proc = infiniteTalkProcesses[jobId];
		if (proc) {
			try {
				if (process.platform === 'win32') {
					require('child_process').execSync(`taskkill /PID ${proc.pid} /T /F`, {stdio: 'ignore'});
				} else {
					proc.kill('SIGTERM');
				}
			} catch { /* already dead */ }
			delete infiniteTalkProcesses[jobId];
		}

		// 2. Cancel all RunningHub tasks captured from CLI stdout
		const rhApiKey = process.env.RUNNINGHUB_API_KEY;
		const capturedTaskIds = infiniteTalkTaskIds[jobId];
		if (rhApiKey && capturedTaskIds && capturedTaskIds.size > 0) {
			console.log(`[InfiniteTalk] Cancelling ${capturedTaskIds.size} RunningHub task(s)...`);
			for (const tid of capturedTaskIds) {
				try {
					const cancelRes = await fetch('https://www.runninghub.cn/task/openapi/cancel', {
						method: 'POST',
						headers: {
							'Content-Type': 'application/json',
							'Host': 'www.runninghub.cn',
							'Authorization': `Bearer ${rhApiKey}`,
						},
						body: JSON.stringify({apiKey: rhApiKey, taskId: tid}),
					});
					const cancelData = await cancelRes.json();
					console.log(`[InfiniteTalk] Cancel RH task ${tid}: code=${(cancelData as {code: number}).code}`);
				} catch (err) {
					console.warn(`[InfiniteTalk] Failed to cancel RH task ${tid}:`, err);
				}
			}
			delete infiniteTalkTaskIds[jobId];
		} else {
			console.log(`[InfiniteTalk] No RunningHub taskIds captured for job ${jobId}`);
		}

		// 3. Update job status
		if (infiniteTalkJobs?.[jobId]) {
			infiniteTalkJobs[jobId].status = 'failed';
			infiniteTalkJobs[jobId].error = 'Cancelled by user';
			infiniteTalkJobs[jobId].statusText = 'Cancelled';
		}
		console.log(`[InfiniteTalk] Cancelled job ${jobId}`);
		return {success: true};
	});

	ipcMain.handle('infinite-talk-status', async (_event, jobId: string) => {
		const job = infiniteTalkJobs?.[jobId];
		if (!job) return {success: false, error: 'Job not found'};
		return {
			success: true,
			data: {status: job.status, progress: job.progress, statusText: job.statusText, error: job.error},
		};
	});

	ipcMain.handle('infinite-talk-video', async (_event, jobId: string) => {
		const job = infiniteTalkJobs?.[jobId];
		if (!job || job.status !== 'completed' || !job.outputPath) {
			return {success: false, error: 'Video not ready'};
		}
		const buffer = fs.readFileSync(job.outputPath);
		return {success: true, data: buffer.toString('base64')};
	});

	ipcMain.handle('upload-file', async (_event, filePath: string) => {
		const uploadsDir = path.join(projectRoot, 'public', 'uploads');
		fs.mkdirSync(uploadsDir, {recursive: true});

		const ext = path.extname(filePath);
		const destName = `${randomUUID()}${ext}`;
		const destPath = path.join(uploadsDir, destName);

		fs.copyFileSync(filePath, destPath);
		return {url: `/uploads/${destName}`};
	});

	ipcMain.handle('save-to-downloads', async (_event, url: string, fileName: string) => {
		const {app} = await import('electron');
		const downloadsDir = app.getPath('downloads');
		const destPath = path.join(downloadsDir, fileName);

		const res = await fetch(url);
		if (!res.ok) throw new Error(`Download failed: ${res.status}`);
		const buffer = Buffer.from(await res.arrayBuffer());
		fs.writeFileSync(destPath, buffer);

		return {path: destPath};
	});
}
