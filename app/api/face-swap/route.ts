import {NextResponse} from 'next/server';

const RH_BASE = 'https://www.runninghub.ai';
const AI_APP_ID = '2005872974215479298';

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
		const originalFile = form.get('original') as File | null;
		const faceFile = form.get('face') as File | null;

		if (!originalFile) return NextResponse.json({error: 'Original image is required'}, {status: 400});
		if (!faceFile) return NextResponse.json({error: 'Face reference image is required'}, {status: 400});

		const origBuffer = Buffer.from(await originalFile.arrayBuffer());
		const faceBuffer = Buffer.from(await faceFile.arrayBuffer());

		console.log('[face-swap] Uploading images to RunningHub...');
		const origFileName = await rhUploadBinary(apiKey, origBuffer, originalFile.name);
		const faceFileName = await rhUploadBinary(apiKey, faceBuffer, faceFile.name);
		console.log('[face-swap] Uploaded:', origFileName, faceFileName);

		const res = await fetch(`${RH_BASE}/openapi/v2/run/ai-app/${AI_APP_ID}`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'Authorization': `Bearer ${apiKey}`,
			},
			body: JSON.stringify({
				nodeInfoList: [
					{nodeId: '288', fieldName: 'image', fieldValue: origFileName},
					{nodeId: '270', fieldName: 'image', fieldValue: faceFileName},
				],
				instanceType: 'default',
				usePersonalQueue: 'false',
			}),
		});

		const data = await res.json();
		console.log('[face-swap] RunningHub response:', JSON.stringify(data));

		if (!data.taskId) throw new Error(data.errorMessage || 'Failed to create task');

		return NextResponse.json({taskId: data.taskId});
	} catch (err) {
		const msg = err instanceof Error ? err.message : 'Submit failed';
		console.error('[face-swap] Error:', msg);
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
			const imgResult = data.results.find((r: {outputType: string}) =>
				r.outputType === 'png' || r.outputType === 'jpg' || r.outputType === 'jpeg' || r.outputType === 'webp'
			) || data.results[0];
			return NextResponse.json({status: 'SUCCESS', resultUrl: imgResult.url});
		}

		if (data.status === 'FAILED') {
			const reason = data.failedReason?.exception_message || data.errorMessage || 'Generation failed';
			return NextResponse.json({status: 'FAILED', resultUrl: null, error: reason});
		}

		return NextResponse.json({status: data.status || 'RUNNING', resultUrl: null});
	} catch {
		return NextResponse.json({status: 'RUNNING', resultUrl: null});
	}
}
