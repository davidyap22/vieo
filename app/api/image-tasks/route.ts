import {NextResponse} from 'next/server';
import {createTask, updateTask, listTasks, getTask, deleteTask} from '@/lib/task-store';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const DISPLAY_NAMES: Record<string, string> = {
	'nano-banana': 'Nano Banana',
	'character-swap': 'Character Swap',
	'motion-mimic': 'Motion Mimic Pro',
	'face-swap': 'Ultimate Face Swap',
	'clothing-extract': 'Clothing Extract',
	'full-outfit-extract': 'Full Outfit Extract',
	'multi-pose': 'AI Multi-Pose',
	'video-face-swap': 'Video Face Swap',
	'clothing-swap': 'Clothing Swap',
};

/** GET — list image-gen tasks, optionally filtered by tool name. Tasks older than 7 days are auto-deleted. */
export async function GET(req: Request) {
	const {searchParams} = new URL(req.url);
	const tool = searchParams.get('tool'); // e.g. 'nano-banana', 'character-swap'
	const now = Date.now();

	const all = await listTasks();
	let filtered = all.filter((t) => t.type === 'image-gen');
	if (tool) filtered = filtered.filter((t) => t.meta?.label === tool);

	// Auto-delete expired tasks (older than 7 days)
	const expired = filtered.filter((t) => now - t.createdAt > SEVEN_DAYS_MS);
	for (const t of expired) {
		deleteTask(t.id).catch(() => {});
	}

	const active = filtered.filter((t) => now - t.createdAt <= SEVEN_DAYS_MS);

	return NextResponse.json(active.map((t) => ({
		id: t.id,
		tool: t.meta?.label || '',
		name: DISPLAY_NAMES[t.meta?.label || ''] || t.meta?.label || 'Image Generation',
		taskId: t.meta?.externalTaskId || t.id,
		status: t.status === 'completed' ? 'completed' : t.status === 'failed' ? 'failed' : 'running',
		startTime: t.createdAt,
		endTime: t.status === 'completed' || t.status === 'failed' ? t.updatedAt : undefined,
		resultUrl: t.meta?.resultUrls?.[0],
		error: t.error,
	})));
}

/** POST — create a new image-gen task record */
export async function POST(req: Request) {
	const body = await req.json();
	const {name, externalTaskId} = body;

	const id = await createTask('image-gen', {
		label: name || 'Image Generation',
		externalTaskId,
	});
	await updateTask(id, {status: 'running', statusText: 'Processing...'});

	return NextResponse.json({id});
}

/** PUT — update task status */
export async function PUT(req: Request) {
	const body = await req.json();
	const {id, status, resultUrl, error} = body;

	if (!id) return NextResponse.json({error: 'Missing id'}, {status: 400});

	const task = await getTask(id);
	if (!task) return NextResponse.json({error: 'Task not found'}, {status: 404});

	const updates: Record<string, unknown> = {};
	if (status) updates.status = status;
	if (error) updates.error = error;
	if (resultUrl) {
		updates.meta = {...task.meta, resultUrls: [resultUrl]};
	}

	await updateTask(id, updates);
	return NextResponse.json({ok: true});
}

/** DELETE — remove a task record */
export async function DELETE(req: Request) {
	const {searchParams} = new URL(req.url);
	const id = searchParams.get('id');
	if (!id) return NextResponse.json({error: 'Missing id'}, {status: 400});

	await deleteTask(id);
	return NextResponse.json({ok: true});
}
