import {NextResponse} from 'next/server';

const RH_BASE = 'https://www.runninghub.ai';
const AI_APP_ID = '2024336372206669826';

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

		if (!videoFile) return NextResponse.json({error: 'Reference video is required'}, {status: 400});
		if (!imageFile) return NextResponse.json({error: 'Character image is required'}, {status: 400});

		const vidBuffer = Buffer.from(await videoFile.arrayBuffer());
		const imgBuffer = Buffer.from(await imageFile.arrayBuffer());

		console.log('[video-face-swap] Uploading files...');
		const vidFileName = await rhUploadBinary(apiKey, vidBuffer, videoFile.name);
		const imgFileName = await rhUploadBinary(apiKey, imgBuffer, imageFile.name);

		const res = await fetch(`${RH_BASE}/openapi/v2/run/ai-app/${AI_APP_ID}`, {
			method: 'POST',
			headers: {'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}`},
			body: JSON.stringify({
				nodeInfoList: [
					{nodeId: '1623', fieldName: 'video', fieldValue: vidFileName},
					{nodeId: '1635', fieldName: 'image', fieldValue: imgFileName},
					{nodeId: '1681', fieldName: 'index', fieldValue: '3'},
					{nodeId: '1646', fieldName: 'text', fieldValue: '一个戴着黑色手套的女人'},
					{nodeId: '1875', fieldName: 'index', fieldValue: '0'},
					{nodeId: '1679', fieldName: 'index', fieldValue: '2'},
					{nodeId: '1680', fieldName: 'index', fieldValue: '3'},
					{nodeId: '1670', fieldName: 'index', fieldValue: '0'},
					{nodeId: '1678', fieldName: 'index', fieldValue: '0'},
					{nodeId: '1673', fieldName: 'value', fieldValue: '10'},
					{nodeId: '1569', fieldName: 'value', fieldValue: '0'},
					{nodeId: '1631', fieldName: 'value', fieldValue: '32'},
					{nodeId: '1739', fieldName: 'value', fieldValue: String(Math.floor(Math.random() * 1000))},
					{nodeId: '1782', fieldName: 'value', fieldValue: 'false'},
					{nodeId: '1677', fieldName: 'index', fieldValue: '0'},
				],
				instanceType: 'plus',
				usePersonalQueue: 'false',
			}),
		});

		const data = await res.json();
		console.log('[video-face-swap] Response:', JSON.stringify(data));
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
			const videoResult = data.results.find((r: {outputType: string}) =>
				r.outputType === 'mp4' || r.outputType === 'webm' || r.outputType === 'video'
			) || data.results[0];
			return NextResponse.json({status: 'SUCCESS', resultUrl: videoResult.url});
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
