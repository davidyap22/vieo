import {NextResponse} from 'next/server';
import {uploadFile} from '@/lib/supabase-upload';
import {randomUUID} from 'crypto';

const KIE_BASE = 'https://api.kie.ai/api/v1/jobs';
const MODEL = 'google/nano-banana-edit';

export async function POST(req: Request) {
	const apiKey = process.env.KIE_API_KEY;
	if (!apiKey) return NextResponse.json({error: 'KIE_API_KEY not configured'}, {status: 500});

	try {
		const form = await req.formData();
		const prompt = form.get('prompt') as string;
		const outputFormat = (form.get('output_format') as string) || 'png';
		const imageSize = (form.get('image_size') as string) || '1:1';
		const nsfwChecker = form.get('nsfw_checker') !== 'false';

		if (!prompt) return NextResponse.json({error: 'Prompt is required'}, {status: 400});

		// Collect and upload images to Supabase
		const imageUrls: string[] = [];
		for (let i = 0; i < 10; i++) {
			const file = form.get(`image_${i}`) as File | null;
			if (!file) continue;
			const buffer = Buffer.from(await file.arrayBuffer());
			const path = `nano-banana/${randomUUID()}-${file.name}`;
			const url = await uploadFile(path, buffer, file.type || 'image/png');
			imageUrls.push(url);
		}

		if (imageUrls.length === 0) return NextResponse.json({error: 'At least one image is required'}, {status: 400});

		const requestBody = {
			model: MODEL,
			input: {
				prompt,
				image_urls: imageUrls,
				output_format: outputFormat.toLowerCase(),
				image_size: imageSize,
				nsfw_checker: nsfwChecker,
			},
		};

		const res = await fetch(`${KIE_BASE}/createTask`, {
			method: 'POST',
			headers: {
				'Authorization': `Bearer ${apiKey}`,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(requestBody),
		});

		const data = await res.json();
		console.log('[nano-banana] kie.ai response:', JSON.stringify(data));

		if (data.code !== 200) {
			throw new Error(data.msg || 'Failed to create task');
		}

		const taskId = data.data?.taskId;
		if (!taskId) throw new Error('No taskId returned');

		return NextResponse.json({taskId});
	} catch (err) {
		const msg = err instanceof Error ? err.message : 'Submit failed';
		console.error('[nano-banana] Error:', msg);
		return NextResponse.json({error: msg}, {status: 500});
	}
}

export async function GET(req: Request) {
	const apiKey = process.env.KIE_API_KEY;
	if (!apiKey) return NextResponse.json({error: 'KIE_API_KEY not configured'}, {status: 500});

	const {searchParams} = new URL(req.url);
	const taskId = searchParams.get('taskId');
	if (!taskId) return NextResponse.json({error: 'Missing taskId'}, {status: 400});

	try {
		const res = await fetch(`${KIE_BASE}/recordInfo?taskId=${taskId}`, {
			headers: {'Authorization': `Bearer ${apiKey}`},
		});
		const data = await res.json();

		if (data.code !== 200) {
			return NextResponse.json({status: 'RUNNING', resultUrl: null});
		}

		const record = data.data;
		const state = record?.state;

		if (state === 'success') {
			let resultUrl = '';
			try {
				const resultJson = JSON.parse(record.resultJson || '{}');
				resultUrl = resultJson.resultUrls?.[0] || '';
			} catch { /* ignore */ }
			return NextResponse.json({status: 'SUCCESS', resultUrl});
		}

		if (state === 'fail' || state === 'failed') {
			return NextResponse.json({status: 'FAILED', resultUrl: null, error: record?.failMsg || 'Generation failed'});
		}

		return NextResponse.json({status: 'RUNNING', resultUrl: null});
	} catch {
		return NextResponse.json({status: 'RUNNING', resultUrl: null});
	}
}
