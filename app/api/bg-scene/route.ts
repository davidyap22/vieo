import {NextResponse} from 'next/server';
import {join} from 'path';
import {createTask, updateTask} from '@/lib/task-store';
import {uploadFile, uploadLocalFile} from '@/lib/supabase-upload';
import {randomUUID} from 'crypto';

const KIE_BASE = 'https://api.kie.ai/api/v1/jobs';
const MODEL = 'google/nano-banana-edit';

const PROMPT = `我上传第一张图片人物替换成第二张人物，替换后，脸部，光线，和头发都要保持一致`;

const SCENES: Record<number, {ratio: string; file: string}> = {
	1: {ratio: '16:9', file: 'area1.png'},
	2: {ratio: '16:9', file: 'area2.png'},
	3: {ratio: '16:9', file: 'area3.png'},
	4: {ratio: '16:9', file: 'area4.png'},
	5: {ratio: '9:16', file: 'area5.png'},
	6: {ratio: '9:16', file: 'area6.png'},
	7: {ratio: '9:16', file: 'area7.png'},
};

export async function POST(req: Request) {
	const apiKey = process.env.KIE_API_KEY;
	if (!apiKey) return NextResponse.json({error: 'KIE_API_KEY not configured'}, {status: 500});

	try {
		const form = await req.formData();
		const imageFile = form.get('image') as File | null;
		const sceneId = parseInt(form.get('sceneId') as string || '0', 10);

		if (!imageFile) return NextResponse.json({error: 'No image provided'}, {status: 400});
		if (!SCENES[sceneId]) return NextResponse.json({error: 'Invalid scene ID'}, {status: 400});

		const scene = SCENES[sceneId];

		// Upload user image to Supabase
		const imgBuffer = Buffer.from(await imageFile.arrayBuffer());
		const imgPath = `bg-scene/${randomUUID()}-${imageFile.name}`;
		const userImageUrl = await uploadFile(imgPath, imgBuffer, imageFile.type || 'image/png');
		console.log(`[bg-scene] User image uploaded: ${userImageUrl}`);

		// Upload scene reference image to Supabase
		const scenePath = join(process.cwd(), 'public', 'infinite Talk', 'background scene generator', scene.file);
		const sceneStoragePath = `bg-scene/scenes/${scene.file}`;
		const sceneUrl = await uploadLocalFile(sceneStoragePath, scenePath, 'image/png');
		console.log(`[bg-scene] Scene image uploaded: ${sceneUrl}`);

		// image 1 = scene (to edit), image 2 = user (identity source)
		const requestBody = {
			model: MODEL,
			input: {
				prompt: PROMPT,
				image_urls: [sceneUrl, userImageUrl],
				output_format: 'png',
				image_size: scene.ratio,
			},
		};
		console.log(`[bg-scene] Area ${sceneId} request: scene + user photo`);

		const res = await fetch(`${KIE_BASE}/createTask`, {
			method: 'POST',
			headers: {
				'Authorization': `Bearer ${apiKey}`,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(requestBody),
		});

		const data = await res.json();
		console.log(`[bg-scene] kie.ai response:`, JSON.stringify(data));

		if (data.code !== 200) {
			throw new Error(data.msg || 'Failed to create task');
		}

		const taskId = data.data?.taskId;
		if (!taskId) throw new Error('No taskId returned');

		// Create local task record
		const localTaskId = await createTask('bg-scene', {
			label: `Background Scene (Area ${sceneId})`,
			externalTaskId: taskId,
		});
		await updateTask(localTaskId, {status: 'running', statusText: 'AI is generating your scene...'});

		return NextResponse.json({taskId, localTaskId});
	} catch (err) {
		const msg = err instanceof Error ? err.message : 'Submit failed';
		console.error('[bg-scene] Error:', msg);
		return NextResponse.json({error: msg}, {status: 500});
	}
}

export async function GET(req: Request) {
	const apiKey = process.env.KIE_API_KEY;
	if (!apiKey) return NextResponse.json({error: 'KIE_API_KEY not configured'}, {status: 500});

	const {searchParams} = new URL(req.url);
	const taskId = searchParams.get('taskId');
	const localTaskId = searchParams.get('localTaskId');

	if (!taskId) return NextResponse.json({error: 'Missing taskId'}, {status: 400});

	try {
		const res = await fetch(`${KIE_BASE}/recordInfo?taskId=${taskId}`, {
			headers: {'Authorization': `Bearer ${apiKey}`},
		});
		const data = await res.json();

		if (data.code !== 200) {
			return NextResponse.json({status: 'RUNNING', resultUrl: null, error: ''});
		}

		const record = data.data;
		const state = record?.state;

		if (state === 'success') {
			let resultUrl = '';
			try {
				const resultJson = JSON.parse(record.resultJson || '{}');
				resultUrl = resultJson.resultUrls?.[0] || '';
			} catch { /* ignore */ }

			if (localTaskId) {
				await updateTask(localTaskId, {
					status: 'completed',
					progress: 100,
					statusText: 'Done',
					meta: {resultUrls: resultUrl ? [resultUrl] : []},
				});
			}
			return NextResponse.json({status: 'SUCCESS', resultUrl, error: ''});
		}

		if (state === 'fail' || state === 'failed') {
			const errorMsg = record?.failMsg || 'Generation failed';
			if (localTaskId) {
				await updateTask(localTaskId, {status: 'failed', error: errorMsg});
			}
			return NextResponse.json({status: 'FAILED', resultUrl: null, error: errorMsg});
		}

		return NextResponse.json({status: 'RUNNING', resultUrl: null, error: ''});
	} catch {
		return NextResponse.json({status: 'RUNNING', resultUrl: null, error: ''});
	}
}
