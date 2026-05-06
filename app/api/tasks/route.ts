import {NextResponse} from 'next/server';
import {listTasks, getTask, deleteTask, updateTask} from '@/lib/task-store';
import {uploadFromUrl, uploadLocalFile} from '@/lib/supabase-upload';
import {supabase, BUCKET} from '@/lib/supabase';

const RUNNINGHUB_BASE = 'https://www.runninghub.ai/openapi/v2';

/** Auto-refresh running 360-image tasks by querying RunningHub */
async function refreshRunningTasks(tasks: Awaited<ReturnType<typeof listTasks>>) {
	const apiKey = process.env.RUNNINGHUB_API_KEY;
	if (!apiKey) return;

	const running360 = tasks.filter(
		(t) => t.type === '360-image' && (t.status === 'running' || t.status === 'pending') && t.meta?.externalTaskId,
	);

	await Promise.allSettled(
		running360.map(async (t) => {
			try {
				const res = await fetch(`${RUNNINGHUB_BASE}/query`, {
					method: 'POST',
					headers: {'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}`},
					body: JSON.stringify({taskId: t.meta!.externalTaskId}),
				});
				if (!res.ok) return;
				const data = await res.json();

				if (data.status === 'SUCCESS') {
					const rhUrls: string[] = (data.results || []).map((r: {url: string}) => r.url);

					// Upload result images to Supabase for permanent storage
					let permanentUrls = rhUrls;
					try {
						permanentUrls = await Promise.all(
							rhUrls.map((url, i) =>
								uploadFromUrl(`360-image/${t.id}/${i}.png`, url),
							),
						);
					} catch (uploadErr) {
						console.warn('[tasks] Supabase upload failed, using RunningHub URLs:', uploadErr);
					}

					// Delete the temp input image from Supabase
					if (t.meta?.outputPath) {
						await supabase.storage.from(BUCKET).remove([t.meta.outputPath]).catch(() => {});
					}

					await updateTask(t.id, {
						status: 'completed',
						progress: 100,
						statusText: `Done — ${permanentUrls.length} images`,
						meta: {resultUrls: permanentUrls, outputPath: undefined},
					});
					t.status = 'completed';
					t.progress = 100;
					t.statusText = `Done — ${permanentUrls.length} images`;
					if (!t.meta) t.meta = {};
					t.meta.resultUrls = permanentUrls;
				} else if (data.status === 'FAILED') {
					await updateTask(t.id, {
						status: 'failed',
						statusText: 'Failed',
						error: data.errorMessage || 'Unknown error',
					});
					t.status = 'failed';
					t.error = data.errorMessage || 'Unknown error';
				}
			} catch { /* ignore network errors */ }
		}),
	);

	// Also check completed infinite-talk tasks that need Supabase upload
	const completedIT = tasks.filter(
		(t) => t.type === 'infinite-talk' && t.status === 'completed' && t.meta?.outputPath && !t.meta?.publicUrl,
	);

	await Promise.allSettled(
		completedIT.map(async (t) => {
			try {
				const url = await uploadLocalFile(
					`infinite-talk/${t.id}.mp4`,
					t.meta!.outputPath!,
					'video/mp4',
				);
				await updateTask(t.id, {meta: {publicUrl: url}});
				if (!t.meta) t.meta = {};
				t.meta.publicUrl = url;
			} catch (err) {
				console.warn(`[tasks] Failed to upload IT video ${t.id}:`, err);
			}
		}),
	);
}

export async function GET(req: Request) {
	const {searchParams} = new URL(req.url);
	const id = searchParams.get('id');

	if (id) {
		const task = await getTask(id);
		if (!task) return NextResponse.json({error: 'Task not found'}, {status: 404});
		return NextResponse.json(task);
	}

	const tasks = await listTasks();
	await refreshRunningTasks(tasks);
	return NextResponse.json({tasks});
}

export async function DELETE(req: Request) {
	const {searchParams} = new URL(req.url);
	const id = searchParams.get('id');
	if (!id) return NextResponse.json({error: 'Missing id'}, {status: 400});

	await deleteTask(id);
	return NextResponse.json({ok: true});
}
