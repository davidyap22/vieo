import {NextResponse} from 'next/server';
import {createTask, updateTask} from '@/lib/task-store';

const WORKFLOW_ID = '2042104534566182914';
const RH_BASE = 'https://www.runninghub.ai';
const MAX_CHUNK_SEC = 30;
const MAX_CONCURRENCY = 5;

async function rhUpload(apiKey: string, fileBuffer: Buffer, fileName: string, fileType: 'image' | 'video'): Promise<string> {
	const form = new FormData();
	form.append('apiKey', apiKey);
	form.append('file', new Blob([fileBuffer]), fileName);
	form.append('fileType', fileType);
	const res = await fetch(`${RH_BASE}/task/openapi/upload`, {method: 'POST', body: form});
	const data = await res.json();
	if (data.code !== 0) throw new Error(`Upload failed: ${data.msg || JSON.stringify(data)}`);
	return data.data.fileName;
}

async function rhCreateTask(apiKey: string, nodeInfoList: Array<{nodeId: string; fieldName: string; fieldValue: string}>): Promise<string> {
	// Retry with queue wait if TASK_QUEUE_MAXED
	for (let attempt = 0; attempt < 10; attempt++) {
		const res = await fetch(`${RH_BASE}/task/openapi/create`, {
			method: 'POST',
			headers: {'Content-Type': 'application/json'},
			body: JSON.stringify({apiKey, workflowId: WORKFLOW_ID, nodeInfoList, instanceType: 'plus'}),
		});
		const data = await res.json();
		if (data.code === 0) return data.data.taskId;
		if (data.msg?.includes('TASK_QUEUE_MAXED')) {
			console.log('[character-swap] Queue full, waiting 30s...');
			await new Promise(r => setTimeout(r, 30000));
			continue;
		}
		throw new Error(`Create task failed: ${data.msg}`);
	}
	throw new Error('Queue remained full');
}

async function rhQueryOutputs(apiKey: string, taskId: string): Promise<{status: string; outputs: Array<{fileUrl: string; fileType: string}>}> {
	const res = await fetch(`${RH_BASE}/task/openapi/outputs`, {
		method: 'POST',
		headers: {'Content-Type': 'application/json'},
		body: JSON.stringify({apiKey, taskId}),
	});
	const data = await res.json();
	if (data.code !== 0 && data.msg === 'APIKEY_TASK_IS_RUNNING') return {status: 'RUNNING', outputs: []};
	if (data.code !== 0 && data.msg === 'APIKEY_TASK_NOT_FOUND') return {status: 'RUNNING', outputs: []};
	if (data.code !== 0) throw new Error(data.msg || 'Query failed');
	if (Array.isArray(data.data)) return {status: 'SUCCESS', outputs: data.data};
	const legacy = data.data as {taskStatus: string; fileList?: Array<{fileUrl: string; fileType: string}>};
	return {status: legacy?.taskStatus || 'RUNNING', outputs: legacy?.fileList || []};
}

async function rhCancelTask(apiKey: string, taskId: string): Promise<void> {
	await fetch(`${RH_BASE}/task/openapi/cancel`, {
		method: 'POST',
		headers: {'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}`},
		body: JSON.stringify({apiKey, taskId}),
	}).catch(() => {});
}

// Split video into chunks using ffmpeg
async function splitVideo(videoBuffer: Buffer, videoName: string, durationSec: number): Promise<Array<{buffer: Buffer; name: string; startSec: number; endSec: number}>> {
	const {execSync} = await import('child_process');
	const {writeFileSync, readFileSync, mkdirSync, readdirSync, unlinkSync, rmdirSync} = await import('fs');
	const {join} = await import('path');
	const os = await import('os');

	const tmpDir = join(os.tmpdir(), `char-swap-split-${Date.now()}`);
	mkdirSync(tmpDir, {recursive: true});
	const inputPath = join(tmpDir, videoName);
	writeFileSync(inputPath, videoBuffer);

	const chunks: Array<{buffer: Buffer; name: string; startSec: number; endSec: number}> = [];
	let start = 0;

	while (start < durationSec) {
		const end = Math.min(start + MAX_CHUNK_SEC, durationSec);
		const chunkName = `chunk_${chunks.length}.mp4`;
		const chunkPath = join(tmpDir, chunkName);

		execSync(`ffmpeg -y -i "${inputPath}" -ss ${start} -to ${end} -c copy "${chunkPath}"`, {stdio: 'ignore'});

		chunks.push({
			buffer: readFileSync(chunkPath),
			name: chunkName,
			startSec: start,
			endSec: end,
		});
		start = end;
	}

	// Cleanup
	try {
		for (const f of readdirSync(tmpDir)) unlinkSync(join(tmpDir, f));
		rmdirSync(tmpDir);
	} catch { /* ignore */ }

	return chunks;
}

// Get video duration using ffprobe
async function getVideoDuration(videoBuffer: Buffer, videoName: string): Promise<number> {
	const {execSync} = await import('child_process');
	const {writeFileSync, unlinkSync} = await import('fs');
	const {join} = await import('path');
	const os = await import('os');

	const tmpPath = join(os.tmpdir(), `dur-${Date.now()}-${videoName}`);
	writeFileSync(tmpPath, videoBuffer);
	try {
		const out = execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${tmpPath}"`, {encoding: 'utf-8'});
		return parseFloat(out.trim());
	} finally {
		try { unlinkSync(tmpPath); } catch {}
	}
}

// In-memory store for active tasks (for cancel support)
const activeJobs = new Map<string, {taskIds: string[]; cancelled: boolean}>();

export async function POST(req: Request) {
	const apiKey = process.env.RUNNINGHUB_API_KEY;
	if (!apiKey) return NextResponse.json({error: 'RUNNINGHUB_API_KEY not configured'}, {status: 500});

	try {
		const formData = await req.formData();
		const imageFile = formData.get('image') as File | null;
		const videoFile = formData.get('video') as File | null;

		if (!imageFile) return NextResponse.json({error: 'No image provided'}, {status: 400});
		if (!videoFile) return NextResponse.json({error: 'No video provided'}, {status: 400});

		const imgBuffer = Buffer.from(await imageFile.arrayBuffer());
		const vidBuffer = Buffer.from(await videoFile.arrayBuffer());

		// Get video duration
		const duration = await getVideoDuration(vidBuffer, videoFile.name);
		console.log(`[character-swap] Video duration: ${duration.toFixed(1)}s`);

		// Upload image once (shared across all chunks)
		console.log('[character-swap] Uploading image...');
		const imgFileName = await rhUpload(apiKey, imgBuffer, imageFile.name, 'image');

		// Split video if > 10s
		let videoChunks: Array<{buffer: Buffer; name: string; startSec: number; endSec: number}>;
		if (duration <= MAX_CHUNK_SEC) {
			videoChunks = [{buffer: vidBuffer, name: videoFile.name, startSec: 0, endSec: duration}];
		} else {
			console.log(`[character-swap] Splitting video into ${Math.ceil(duration / MAX_CHUNK_SEC)} chunks...`);
			videoChunks = await splitVideo(vidBuffer, videoFile.name, duration);
		}

		// Create local task record
		const localTaskId = await createTask('360-image', {
			label: `Character Swap (${videoChunks.length} chunk${videoChunks.length > 1 ? 's' : ''})`,
			externalTaskId: '',
		});
		await updateTask(localTaskId, {status: 'running', statusText: `Processing ${videoChunks.length} chunk(s)...`});

		// Track for cancel
		const jobState = {taskIds: [] as string[], cancelled: false};
		activeJobs.set(localTaskId, jobState);

		// Process chunks with concurrency limit
		const results: Array<{index: number; videoUrl: string}> = [];
		const pending = [...videoChunks.map((c, i) => ({...c, index: i}))];
		const active: Array<Promise<void>> = [];

		const MAX_RETRIES = 3;

		async function processChunk(chunk: typeof pending[0]) {
			for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
				if (jobState.cancelled) return;

				// Upload video chunk (re-upload on retry in case file expired)
				console.log(`[character-swap] Uploading chunk ${chunk.index + 1}/${videoChunks.length} (${chunk.startSec.toFixed(1)}s-${chunk.endSec.toFixed(1)}s)${attempt > 1 ? ` [retry ${attempt}/${MAX_RETRIES}]` : ''}...`);
				const vidFileName = await rhUpload(apiKey!, chunk.buffer, chunk.name, 'video');

				if (jobState.cancelled) return;

				// Create task
				const taskId = await rhCreateTask(apiKey!, [
					{nodeId: '1031', fieldName: 'image', fieldValue: imgFileName},
					{nodeId: '1055', fieldName: 'video', fieldValue: vidFileName},
				]);
				jobState.taskIds.push(taskId);
				console.log(`[character-swap] Chunk ${chunk.index + 1} task: ${taskId}${attempt > 1 ? ` (attempt ${attempt})` : ''}`);

				await updateTask(localTaskId, {
					statusText: `Processing chunk ${chunk.index + 1}/${videoChunks.length}...${attempt > 1 ? ` (retry ${attempt}/${MAX_RETRIES})` : ''}`,
					progress: Math.round((results.length / videoChunks.length) * 100),
				});

				// Poll until done
				let failed = false;
				while (!jobState.cancelled) {
					await new Promise(r => setTimeout(r, 5000));
					if (jobState.cancelled) return;

					const {status, outputs} = await rhQueryOutputs(apiKey!, taskId);
					if (status === 'SUCCESS' || status === 'SUCCEDD') {
						console.log(`[character-swap] Chunk ${chunk.index + 1} outputs:`, JSON.stringify(outputs));
						const videoOutput = outputs.find(o =>
							o.fileType === 'video' ||
							o.fileType === 'mp4' ||
							o.fileUrl?.endsWith('.mp4') ||
							o.fileUrl?.endsWith('.webm') ||
							o.fileUrl?.includes('video')
						);
						if (videoOutput) {
							results.push({index: chunk.index, videoUrl: videoOutput.fileUrl});
							console.log(`[character-swap] Chunk ${chunk.index + 1} done! url: ${videoOutput.fileUrl}`);
						} else if (outputs.length > 0) {
							// Fallback: use first output with a URL
							const fallback = outputs.find(o => o.fileUrl);
							if (fallback) {
								results.push({index: chunk.index, videoUrl: fallback.fileUrl});
								console.log(`[character-swap] Chunk ${chunk.index + 1} done (fallback)! type: ${fallback.fileType}, url: ${fallback.fileUrl}`);
							} else {
								console.warn(`[character-swap] Chunk ${chunk.index + 1} SUCCESS but no usable output`);
							}
						} else {
							console.warn(`[character-swap] Chunk ${chunk.index + 1} SUCCESS but empty outputs`);
						}
						return;
					}
					if (status === 'FAILED') {
						console.warn(`[character-swap] Chunk ${chunk.index + 1} failed (attempt ${attempt}/${MAX_RETRIES})`);
						failed = true;
						break;
					}
				}

				if (failed && attempt === MAX_RETRIES) {
					throw new Error(`Chunk ${chunk.index + 1} failed after ${MAX_RETRIES} attempts`);
				}
				// Wait before retry
				if (failed) {
					await new Promise(r => setTimeout(r, 3000));
				}
			}
		}

		// Run with concurrency limit
		(async () => {
			try {
				while (pending.length > 0 || active.length > 0) {
					if (jobState.cancelled) break;

					while (active.length < MAX_CONCURRENCY && pending.length > 0) {
						const chunk = pending.shift()!;
						const p = processChunk(chunk).then(() => {
							active.splice(active.indexOf(p), 1);
						}).catch(err => {
							console.error(`[character-swap] Chunk error:`, err);
							active.splice(active.indexOf(p), 1);
						});
						active.push(p);
					}

					if (active.length > 0) {
						await Promise.race(active);
					}
				}

				if (jobState.cancelled) {
					await updateTask(localTaskId, {status: 'failed', statusText: 'Cancelled'});
				} else if (results.length === videoChunks.length) {
					// All chunks done — sort by index
					results.sort((a, b) => a.index - b.index);
					await updateTask(localTaskId, {
						status: 'completed',
						progress: 100,
						statusText: `Done — ${results.length} chunk(s)`,
						meta: {resultUrls: results.map(r => r.videoUrl)},
					});
				} else {
					await updateTask(localTaskId, {status: 'failed', statusText: `Only ${results.length}/${videoChunks.length} chunks completed`});
				}
			} catch (err) {
				await updateTask(localTaskId, {status: 'failed', error: err instanceof Error ? err.message : 'Failed'});
			} finally {
				activeJobs.delete(localTaskId);
			}
		})();

		return NextResponse.json({localTaskId, totalChunks: videoChunks.length});
	} catch (err) {
		const msg = err instanceof Error ? err.message : 'Submit failed';
		return NextResponse.json({error: msg}, {status: 500});
	}
}

export async function GET(req: Request) {
	const apiKey = process.env.RUNNINGHUB_API_KEY;
	if (!apiKey) return NextResponse.json({error: 'RUNNINGHUB_API_KEY not configured'}, {status: 500});

	const {searchParams} = new URL(req.url);
	const localTaskId = searchParams.get('localTaskId');

	if (!localTaskId) return NextResponse.json({error: 'Missing localTaskId'}, {status: 400});

	// Read from task store
	const {getTask} = await import('@/lib/task-store');
	const task = await getTask(localTaskId);
	if (!task) return NextResponse.json({error: 'Task not found'}, {status: 404});

	const results = (task.meta?.resultUrls || []).map(url => ({url, outputType: 'video'}));
	return NextResponse.json({
		status: task.status === 'completed' ? 'SUCCESS' : task.status === 'failed' ? 'FAILED' : 'RUNNING',
		results,
		progress: task.progress,
		statusText: task.statusText,
		error: task.error || '',
	});
}

export async function DELETE(req: Request) {
	const apiKey = process.env.RUNNINGHUB_API_KEY;
	if (!apiKey) return NextResponse.json({error: 'RUNNINGHUB_API_KEY not configured'}, {status: 500});

	const {searchParams} = new URL(req.url);
	const localTaskId = searchParams.get('localTaskId');
	if (!localTaskId) return NextResponse.json({error: 'Missing localTaskId'}, {status: 400});

	const job = activeJobs.get(localTaskId);
	if (job) {
		job.cancelled = true;
		// Cancel all RunningHub tasks
		for (const tid of job.taskIds) {
			await rhCancelTask(apiKey, tid);
			console.log(`[character-swap] Cancelled RH task: ${tid}`);
		}
	}

	await updateTask(localTaskId, {status: 'failed', statusText: 'Cancelled'});
	return NextResponse.json({ok: true});
}
