import {readFile, writeFile, readdir, unlink, mkdir} from 'fs/promises';
import {join} from 'path';
import {randomUUID} from 'crypto';

const TASKS_DIR = join(process.cwd(), '.tasks');

export interface TaskRecord {
	id: string;
	type: 'infinite-talk' | '360-image' | 'export' | 'bg-scene' | 'image-gen';
	status: 'pending' | 'running' | 'completed' | 'failed';
	progress: number;
	statusText: string;
	createdAt: number;
	updatedAt: number;
	error?: string;
	meta?: {
		label?: string;
		thumbnailUrl?: string;
		externalTaskId?: string;
		outputPath?: string;
		resultUrls?: string[];
		publicUrl?: string;
	};
}

async function ensureDir() {
	await mkdir(TASKS_DIR, {recursive: true});
}

function taskPath(id: string) {
	return join(TASKS_DIR, `${id}.json`);
}

export async function createTask(
	type: TaskRecord['type'],
	meta?: TaskRecord['meta'],
): Promise<string> {
	await ensureDir();
	const id = randomUUID();
	const task: TaskRecord = {
		id,
		type,
		status: 'pending',
		progress: 0,
		statusText: 'Queued',
		createdAt: Date.now(),
		updatedAt: Date.now(),
		meta,
	};
	await writeFile(taskPath(id), JSON.stringify(task, null, '\t'), 'utf-8');
	return id;
}

export async function updateTask(id: string, partial: Partial<TaskRecord>): Promise<void> {
	const task = await getTask(id);
	if (!task) return;
	const updated = {...task, ...partial, updatedAt: Date.now()};
	if (partial.meta) updated.meta = {...task.meta, ...partial.meta};
	await writeFile(taskPath(id), JSON.stringify(updated, null, '\t'), 'utf-8');
}

export async function getTask(id: string): Promise<TaskRecord | null> {
	try {
		const raw = await readFile(taskPath(id), 'utf-8');
		return JSON.parse(raw);
	} catch {
		return null;
	}
}

export async function listTasks(): Promise<TaskRecord[]> {
	await ensureDir();
	const files = await readdir(TASKS_DIR);
	const tasks: TaskRecord[] = [];
	for (const f of files) {
		if (!f.endsWith('.json')) continue;
		try {
			const raw = await readFile(join(TASKS_DIR, f), 'utf-8');
			tasks.push(JSON.parse(raw));
		} catch { /* skip corrupt files */ }
	}
	// Also load infinite-talk jobs for backwards compat
	try {
		const itDir = join(process.cwd(), '.infinite-talk-jobs');
		const itFiles = await readdir(itDir);
		for (const f of itFiles) {
			if (!f.endsWith('.json')) continue;
			try {
				const raw = await readFile(join(itDir, f), 'utf-8');
				const job = JSON.parse(raw);
				// Skip if already in unified store
				if (tasks.some((t) => t.id === job.id)) continue;
				tasks.push({
					id: job.id,
					type: 'infinite-talk',
					status: job.status === 'completed' ? 'completed' : job.status === 'failed' ? 'failed' : job.status === 'running' ? 'running' : 'pending',
					progress: job.progress ?? 0,
					statusText: job.statusText || '',
					createdAt: job.createdAt || 0,
					updatedAt: job.createdAt || 0,
					error: job.error,
					meta: {label: 'Avatar Talk', outputPath: job.outputPath},
				});
			} catch { /* skip */ }
		}
	} catch { /* no infinite-talk-jobs dir */ }

	return tasks.sort((a, b) => b.createdAt - a.createdAt);
}

export async function deleteTask(id: string): Promise<void> {
	try { await unlink(taskPath(id)); } catch { /* already deleted */ }
}
