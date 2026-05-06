import {NextResponse} from 'next/server';
import {createTask, updateTask} from '@/lib/task-store';
import {uploadFile} from '@/lib/supabase-upload';
import {supabase, BUCKET} from '@/lib/supabase';

const RUNNINGHUB_APP_ID = '2016796040225103873';
const RUNNINGHUB_BASE = 'https://www.runninghub.ai/openapi/v2';

export async function POST(req: Request) {
	const apiKey = process.env.RUNNINGHUB_API_KEY;
	if (!apiKey) {
		return NextResponse.json({error: 'RUNNINGHUB_API_KEY not configured'}, {status: 500});
	}

	try {
		const formData = await req.formData();
		const imageFile = formData.get('image') as File | null;
		const prompt = '帮我生成全部角度的图片各一张';

		if (!imageFile) {
			return NextResponse.json({error: 'No image provided'}, {status: 400});
		}

		// Upload image to Supabase to get a public URL
		const buffer = Buffer.from(await imageFile.arrayBuffer());
		const ext = imageFile.name.split('.').pop() || 'png';
		const tempPath = `360-image/input/${Date.now()}.${ext}`;
		const publicUrl = await uploadFile(tempPath, buffer, imageFile.type || 'image/png');

		// Submit task to RunningHub using the public URL
		const submitRes = await fetch(`${RUNNINGHUB_BASE}/run/ai-app/${RUNNINGHUB_APP_ID}`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'Authorization': `Bearer ${apiKey}`,
			},
			body: JSON.stringify({
				nodeInfoList: [
					{nodeId: '78', fieldName: 'image', fieldValue: publicUrl},
					{nodeId: '196', fieldName: 'text', fieldValue: prompt},
				],
				instanceType: 'default',
				usePersonalQueue: 'false',
			}),
		});

		if (!submitRes.ok) {
			const errText = await submitRes.text();
			// Cleanup uploaded image on failure
			await supabase.storage.from(BUCKET).remove([tempPath]);
			return NextResponse.json({error: `RunningHub submit failed: ${errText}`}, {status: 500});
		}

		const submitData = await submitRes.json();
		const rhTaskId = submitData.taskId || submitData.data?.taskId;

		if (!rhTaskId) {
			await supabase.storage.from(BUCKET).remove([tempPath]);
			return NextResponse.json({error: 'No taskId returned', detail: submitData}, {status: 500});
		}

		// Create unified task record (store tempPath so we can delete it later)
		const localTaskId = await createTask('360-image', {
			label: '360° Image Generation',
			externalTaskId: rhTaskId,
			outputPath: tempPath, // reuse outputPath to track the temp input image
		});
		await updateTask(localTaskId, {status: 'running', statusText: 'Processing on RunningHub...'});

		return NextResponse.json({taskId: rhTaskId, localTaskId});
	} catch (err) {
		const msg = err instanceof Error ? err.message : 'Submit failed';
		return NextResponse.json({error: msg}, {status: 500});
	}
}

export async function GET(req: Request) {
	const apiKey = process.env.RUNNINGHUB_API_KEY;
	if (!apiKey) {
		return NextResponse.json({error: 'RUNNINGHUB_API_KEY not configured'}, {status: 500});
	}

	const {searchParams} = new URL(req.url);
	const taskId = searchParams.get('taskId');
	const localTaskId = searchParams.get('localTaskId');

	if (!taskId) {
		return NextResponse.json({error: 'Missing taskId'}, {status: 400});
	}

	try {
		const queryRes = await fetch(`${RUNNINGHUB_BASE}/query`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'Authorization': `Bearer ${apiKey}`,
			},
			body: JSON.stringify({taskId}),
		});

		if (!queryRes.ok) {
			const errText = await queryRes.text();
			return NextResponse.json({error: `RunningHub query failed: ${errText}`}, {status: 500});
		}

		const data = await queryRes.json();
		const status = data.status || 'UNKNOWN';
		const results = data.results || [];

		// Update unified task record
		if (localTaskId) {
			if (status === 'SUCCESS') {
				await updateTask(localTaskId, {
					status: 'completed',
					progress: 100,
					statusText: `Done — ${results.length} images`,
					meta: {resultUrls: results.map((r: {url: string}) => r.url)},
				});
			} else if (status === 'FAILED') {
				await updateTask(localTaskId, {
					status: 'failed',
					statusText: 'Failed',
					error: data.errorMessage || 'Unknown error',
				});
			}
		}

		return NextResponse.json({status, results, error: data.errorMessage || ''});
	} catch (err) {
		const msg = err instanceof Error ? err.message : 'Query failed';
		return NextResponse.json({error: msg}, {status: 500});
	}
}
