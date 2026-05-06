/**
 * Job persistence for Avatar Talk generation.
 * Stores job state in a JSON file so polling works across hot reloads.
 */
import fs from 'fs';
import path from 'path';
import {randomUUID} from 'crypto';

export interface InfiniteTalkJob {
	id: string;
	status: 'pending' | 'running' | 'completed' | 'failed';
	progress: number; // 0-100
	statusText: string;
	error?: string;
	outputPath?: string;
	createdAt: number;
}

const JOBS_DIR = path.join(process.cwd(), '.infinite-talk-jobs');

function ensureDir() {
	fs.mkdirSync(JOBS_DIR, {recursive: true});
}

function jobPath(id: string) {
	return path.join(JOBS_DIR, `${id}.json`);
}

export function createJob(): InfiniteTalkJob {
	ensureDir();
	const job: InfiniteTalkJob = {
		id: randomUUID(),
		status: 'pending',
		progress: 0,
		statusText: 'Initializing...',
		createdAt: Date.now(),
	};
	fs.writeFileSync(jobPath(job.id), JSON.stringify(job, null, 2));
	return job;
}

export function getJob(id: string): InfiniteTalkJob | null {
	try {
		const data = fs.readFileSync(jobPath(id), 'utf-8');
		return JSON.parse(data);
	} catch {
		return null;
	}
}

export function updateJob(id: string, updates: Partial<InfiniteTalkJob>): void {
	const job = getJob(id);
	if (!job) return;
	Object.assign(job, updates);
	fs.writeFileSync(jobPath(job.id), JSON.stringify(job, null, 2));
}
