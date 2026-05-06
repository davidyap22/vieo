import {NextResponse} from 'next/server';
import {uploadFile} from '@/lib/supabase-upload';
import {randomUUID} from 'crypto';

const RH_BASE = 'https://www.runninghub.ai';
const AI_APP_ID = '2041458368728014849';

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
		const characterFile = form.get('character') as File | null;
		const resolution = (form.get('resolution') as string) || '2k';
		const aspectRatio = (form.get('aspectRatio') as string) || 'auto';
		const channel = (form.get('channel') as string) || 'Third-party';

		if (!originalFile) return NextResponse.json({error: 'Original image is required'}, {status: 400});
		if (!characterFile) return NextResponse.json({error: 'Character image is required'}, {status: 400});

		// Upload both images to RunningHub
		const origBuffer = Buffer.from(await originalFile.arrayBuffer());
		const charBuffer = Buffer.from(await characterFile.arrayBuffer());

		console.log('[image-character-swap] Uploading images to RunningHub...');
		const origFileName = await rhUploadBinary(apiKey, origBuffer, originalFile.name);
		const charFileName = await rhUploadBinary(apiKey, charBuffer, characterFile.name);
		console.log('[image-character-swap] Uploaded:', origFileName, charFileName);

		// Submit task
		const res = await fetch(`${RH_BASE}/openapi/v2/run/ai-app/${AI_APP_ID}`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'Authorization': `Bearer ${apiKey}`,
			},
			body: JSON.stringify({
				nodeInfoList: [
					{nodeId: '2', fieldName: 'image', fieldValue: origFileName},
					{nodeId: '3', fieldName: 'image', fieldValue: charFileName},
					{nodeId: '1', fieldName: 'resolution', fieldValue: resolution},
					{nodeId: '1', fieldName: 'aspectRatio', fieldValue: aspectRatio},
					{nodeId: '1', fieldName: 'channel', fieldValue: channel},
				],
				instanceType: 'default',
				usePersonalQueue: 'false',
			}),
		});

		const data = await res.json();
		console.log('[image-character-swap] RunningHub response:', JSON.stringify(data));

		if (!data.taskId) throw new Error(data.errorMessage || 'Failed to create task');

		return NextResponse.json({taskId: data.taskId});
	} catch (err) {
		const msg = err instanceof Error ? err.message : 'Submit failed';
		console.error('[image-character-swap] Error:', msg);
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
			const imageResult = data.results.find((r: {outputType: string}) =>
				r.outputType === 'png' || r.outputType === 'jpg' || r.outputType === 'jpeg' || r.outputType === 'webp'
			) || data.results[0];

			return NextResponse.json({status: 'SUCCESS', resultUrl: imageResult.url});
		}

		if (data.status === 'FAILED') {
			return NextResponse.json({status: 'FAILED', resultUrl: null, error: data.errorMessage || 'Generation failed'});
		}

		return NextResponse.json({status: data.status || 'RUNNING', resultUrl: null});
	} catch {
		return NextResponse.json({status: 'RUNNING', resultUrl: null});
	}
}
