import {NextResponse} from 'next/server';

const RH_BASE = 'https://www.runninghub.ai';
const AI_APP_ID = '2020106492908675073';
const PROMPT = '图像1的模特穿着图像2的衣服（只换衣服）';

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
		const personFile = form.get('person') as File | null;
		const clothesFile = form.get('clothes') as File | null;

		if (!personFile) return NextResponse.json({error: 'Person image is required'}, {status: 400});
		if (!clothesFile) return NextResponse.json({error: 'Clothing image is required'}, {status: 400});

		const personBuffer = Buffer.from(await personFile.arrayBuffer());
		const clothesBuffer = Buffer.from(await clothesFile.arrayBuffer());

		console.log('[clothing-swap] Uploading images...');
		const personFileName = await rhUploadBinary(apiKey, personBuffer, personFile.name);
		const clothesFileName = await rhUploadBinary(apiKey, clothesBuffer, clothesFile.name);

		const res = await fetch(`${RH_BASE}/openapi/v2/run/ai-app/${AI_APP_ID}`, {
			method: 'POST',
			headers: {'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}`},
			body: JSON.stringify({
				nodeInfoList: [
					{nodeId: '23', fieldName: 'image', fieldValue: personFileName},
					{nodeId: '24', fieldName: 'image', fieldValue: clothesFileName},
					{nodeId: '33', fieldName: 'text', fieldValue: PROMPT},
					{nodeId: '52', fieldName: 'select', fieldValue: '1'},
					{nodeId: '38', fieldName: 'select', fieldValue: '2'},
					{nodeId: '77', fieldName: 'select', fieldValue: '2'},
				],
				instanceType: 'default',
				usePersonalQueue: 'false',
			}),
		});
		const data = await res.json();
		console.log('[clothing-swap] Response:', JSON.stringify(data));
		if (!data.taskId) throw new Error(data.errorMessage || 'Failed to create task');
		return NextResponse.json({taskId: data.taskId});
	} catch (err) {
		const msg = err instanceof Error ? err.message : 'Submit failed';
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
			headers: {'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}`},
			body: JSON.stringify({taskId}),
		});
		const data = await res.json();

		if (data.status === 'SUCCESS' && data.results?.length > 0) {
			const result = data.results.find((r: {outputType: string}) =>
				r.outputType === 'png' || r.outputType === 'jpg' || r.outputType === 'jpeg' || r.outputType === 'webp'
			) || data.results[0];
			return NextResponse.json({status: 'SUCCESS', resultUrl: result.url});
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
