import {NextResponse} from 'next/server';

const RH_BASE = 'https://www.runninghub.ai';
const AI_APP_ID = '2042470555856670722';

async function rhUploadBinary(apiKey: string, fileBuffer: Buffer, fileName: string): Promise<string> {
	const form = new FormData();
	form.append('file', new Blob([fileBuffer]), fileName);

	const res = await fetch(`${RH_BASE}/openapi/v2/media/upload/binary`, {
		method: 'POST',
		headers: {'Authorization': `Bearer ${apiKey}`},
		body: form,
	});
	const data = await res.json();
	if (data.code !== 0) throw new Error(`Upload failed: ${data.message || JSON.stringify(data)}`);
	return data.data.fileName;
}

export async function POST(req: Request) {
	const apiKey = process.env.RUNNINGHUB_API_KEY;
	if (!apiKey) return NextResponse.json({error: 'RUNNINGHUB_API_KEY not configured'}, {status: 500});

	try {
		const form = await req.formData();
		const videoFile = form.get('video') as File | null;
		const imageFile = form.get('image') as File | null;

		if (!videoFile) return NextResponse.json({error: 'Original video is required'}, {status: 400});
		if (!imageFile) return NextResponse.json({error: 'Character image is required'}, {status: 400});

		const vidBuffer = Buffer.from(await videoFile.arrayBuffer());
		const imgBuffer = Buffer.from(await imageFile.arrayBuffer());

		console.log('[motion-mimic] Uploading files to RunningHub...');
		const vidFileName = await rhUploadBinary(apiKey, vidBuffer, videoFile.name);
		const imgFileName = await rhUploadBinary(apiKey, imgBuffer, imageFile.name);
		console.log('[motion-mimic] Uploaded:', vidFileName, imgFileName);

		const res = await fetch(`${RH_BASE}/openapi/v2/run/ai-app/${AI_APP_ID}`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'Authorization': `Bearer ${apiKey}`,
			},
			body: JSON.stringify({
				nodeInfoList: [
					{nodeId: '1055', fieldName: 'video', fieldValue: vidFileName},
					{nodeId: '1031', fieldName: 'image', fieldValue: imgFileName},
				],
				instanceType: 'plus',
				usePersonalQueue: 'false',
			}),
		});

		const data = await res.json();
		console.log('[motion-mimic] RunningHub response:', JSON.stringify(data));

		if (!data.taskId) throw new Error(data.errorMessage || 'Failed to create task');

		return NextResponse.json({taskId: data.taskId});
	} catch (err) {
		const msg = err instanceof Error ? err.message : 'Submit failed';
		console.error('[motion-mimic] Error:', msg);
		return NextResponse.json({error: msg}, {status: 500});
	}
}

export async function GET(req: Request) {
	const apiKey = process.env.RUNNINGHUB_API_KEY;
	if (!apiKey) return NextResponse.json({error: 'RUNNINGHUB_API_KEY not configured'}, {status: 500});

	const {searchParams} = new URL(req.url);
	const taskId = searchParams.get('taskId');
	if (!taskId) return NextResponse.json({error: 'Missing taskId'}, {status: 400});

	try {
		const res = await fetch(`${RH_BASE}/openapi/v2/query`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'Authorization': `Bearer ${apiKey}`,
			},
			body: JSON.stringify({taskId}),
		});
		const data = await res.json();

		if (data.status === 'SUCCESS' && data.results?.length > 0) {
			// Find video output first, fallback to any output
			const videoResult = data.results.find((r: {outputType: string}) =>
				r.outputType === 'mp4' || r.outputType === 'webm' || r.outputType === 'video'
			) || data.results[0];

			return NextResponse.json({status: 'SUCCESS', resultUrl: videoResult.url, outputType: videoResult.outputType});
		}

		if (data.status === 'FAILED') {
			const reason = data.failedReason?.exception_message || data.errorMessage || 'Generation failed';
			console.error('[motion-mimic] Task failed:', reason);
			return NextResponse.json({status: 'FAILED', resultUrl: null, error: reason});
		}

		return NextResponse.json({status: data.status || 'RUNNING', resultUrl: null});
	} catch {
		return NextResponse.json({status: 'RUNNING', resultUrl: null});
	}
}
