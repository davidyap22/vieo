import {NextResponse} from 'next/server';
import {spawn} from 'child_process';
import path from 'path';
import fs from 'fs';
import os from 'os';
import {randomUUID} from 'crypto';
import {createJob, updateJob} from '@/lib/infinite-talk-jobs';

const AI_REPO = process.env.AI_INFINITE_TALK_PATH || path.resolve(process.cwd(), '..', 'ai_infinite_talk');

export async function POST(req: Request) {
	try {
		const form = await req.formData();
		const imageFile = form.get('image') as File | null;
		const audioFile = form.get('audio') as File | null;
		const voiceId = form.get('voiceId') as string || 'English_Upbeat_Woman';
		const script = form.get('script') as string || '';
		const aspectRatio = form.get('aspectRatio') as string || '16:9';
		const segmentsJson = form.get('segments') as string || '';

		if (!imageFile) {
			return NextResponse.json({error: 'Image is required'}, {status: 400});
		}
		if (!audioFile && !script.trim()) {
			return NextResponse.json({error: 'Script or audio file is required'}, {status: 400});
		}

		// Save image & script to temp dir
		const tmpDir = path.join(os.tmpdir(), 'infinite-talk', randomUUID());
		fs.mkdirSync(tmpDir, {recursive: true});
		const safeImageName = 'input_image' + path.extname(imageFile.name).toLowerCase();
		const imagePath = path.join(tmpDir, safeImageName);
		const imageBuffer = Buffer.from(await imageFile.arrayBuffer());
		fs.writeFileSync(imagePath, imageBuffer);

		// Save extra images (optional, up to 3)
		const extraImagePaths: string[] = [];
		for (let i = 0; i < 3; i++) {
			const extraFile = form.get(`extraImage${i}`) as File | null;
			if (extraFile) {
				const extraPath = path.join(tmpDir, `extra_${i}_${extraFile.name}`);
				fs.writeFileSync(extraPath, Buffer.from(await extraFile.arrayBuffer()));
				extraImagePaths.push(extraPath);
			}
		}

		// Save audio file if provided (voice upload mode — skips TTS)
		let audioPath: string | null = null;
		if (audioFile) {
			const safeAudioName = 'input_audio' + path.extname(audioFile.name).toLowerCase();
			audioPath = path.join(tmpDir, safeAudioName);
			fs.writeFileSync(audioPath, Buffer.from(await audioFile.arrayBuffer()));
		}

		// Write script to file to avoid shell escaping issues (spaces, quotes, etc.)
		const scriptPath = path.join(tmpDir, 'script.txt');
		fs.writeFileSync(scriptPath, script, 'utf-8');

		// Write segments file if provided (AI-enhanced with emotion/speed)
		let segmentsPath: string | null = null;
		if (segmentsJson) {
			try {
				const segments = JSON.parse(segmentsJson);
				if (Array.isArray(segments) && segments.length > 0) {
					segmentsPath = path.join(tmpDir, 'segments.json');
					fs.writeFileSync(segmentsPath, JSON.stringify(segments), 'utf-8');
				}
			} catch { /* ignore invalid JSON */ }
		}

		const outputPath = path.join(tmpDir, 'output.mp4');
		const job = createJob();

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
			cmdParts.push('-a', q(audioPath));
		} else {
			cmdParts.push('--text-file', q(scriptPath));
		}
		if (segmentsPath) {
			cmdParts.push('--segments-file', q(segmentsPath));
		}
		if (extraImagePaths.length > 0) {
			cmdParts.push('--extra-images', q(extraImagePaths.join(',')));
		}
		const cmdStr = cmdParts.join(' ');

		const proc = spawn(cmdStr, {
			cwd: AI_REPO,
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

		updateJob(job.id, {status: 'running', statusText: 'Preparing to generate...'});

		let stdout = '';

		proc.stdout.on('data', (data: Buffer) => {
			const text = data.toString();
			stdout += text;
			parseProgress(job.id, text);
		});

		proc.stderr.on('data', (data: Buffer) => {
			const text = data.toString();
			stdout += text;
			parseProgress(job.id, text);
		});

		proc.on('close', (code) => {
			if (code === 0) {
				updateJob(job.id, {
					status: 'completed',
					progress: 100,
					statusText: 'Video generated successfully!',
					outputPath,
				});
			} else {
				updateJob(job.id, {
					status: 'failed',
					statusText: 'Generation failed',
					error: `Process exited with code ${code}. ${stripAnsi(stdout).slice(-500)}`,
				});
			}
		});

		proc.on('error', (err) => {
			updateJob(job.id, {
				status: 'failed',
				statusText: 'Failed to start generation',
				error: err.message,
			});
		});

		return NextResponse.json({jobId: job.id});
	} catch (err) {
		return NextResponse.json(
			{error: err instanceof Error ? err.message : 'Unknown error'},
			{status: 500},
		);
	}
}

/** Strip ANSI escape codes from CLI output */
function stripAnsi(s: string): string {
	return s.replace(/\x1b\[\d+m/g, '').replace(/\[\d+m/g, '');
}

/** Map raw CLI output to user-friendly progress messages */
function parseProgress(jobId: string, rawText: string) {
	const text = stripAnsi(rawText);

	// Step patterns like [1/7], [2/7]
	const stepMatch = text.match(/\[(\d+)\/(\d+)\]/);
	if (stepMatch) {
		const step = parseInt(stepMatch[1], 10);
		const total = parseInt(stepMatch[2], 10);
		const progress = Math.round((step / total) * 100);
		const label = getStepLabel(step, total, text);
		updateJob(jobId, {progress, statusText: label});
		return;
	}

	// Chunk progress: "chunk N: running taskId: ..."
	const chunkMatch = text.match(/chunk\s+(\d+)/i);
	if (chunkMatch) {
		const chunkNum = parseInt(chunkMatch[1], 10);
		updateJob(jobId, {statusText: `Processing video segment ${chunkNum + 1}... This may take a few minutes.`});
		return;
	}

	// Task status from RunningHub
	if (text.includes('running taskId') || text.includes('RUNNING')) {
		updateJob(jobId, {statusText: 'AI model is generating video... Please wait.'});
		return;
	}

	// Known status messages → friendly text
	if (text.includes('TTS')) {
		updateJob(jobId, {statusText: 'Converting script to speech audio...'});
	} else if (text.includes('Uploading')) {
		updateJob(jobId, {statusText: 'Uploading files to AI server...'});
	} else if (text.includes('Downloading')) {
		updateJob(jobId, {statusText: 'Downloading generated video...'});
	} else if (text.includes('Concatenating') || text.includes('concatenat')) {
		updateJob(jobId, {statusText: 'Assembling video segments into final video...'});
	} else if (text.includes('completed') || text.includes('SUCCESS')) {
		updateJob(jobId, {statusText: 'Almost done — finalizing...'});
	}
}

/** Get a user-friendly label for pipeline steps */
function getStepLabel(step: number, total: number, text: string): string {
	const lc = text.toLowerCase();
	if (lc.includes('tts') || lc.includes('speech') || lc.includes('audio'))
		return `Step ${step}/${total}: Converting text to speech...`;
	if (lc.includes('upload'))
		return `Step ${step}/${total}: Uploading to AI server...`;
	if (lc.includes('download'))
		return `Step ${step}/${total}: Downloading generated video...`;
	if (lc.includes('concat'))
		return `Step ${step}/${total}: Assembling final video...`;
	if (lc.includes('chunk') || lc.includes('generat') || lc.includes('running'))
		return `Step ${step}/${total}: AI model is generating video...`;
	return `Step ${step}/${total}: Processing...`;
}
