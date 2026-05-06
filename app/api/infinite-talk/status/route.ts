import {NextResponse} from 'next/server';
import {getJob} from '@/lib/infinite-talk-jobs';

export async function GET(req: Request) {
	const {searchParams} = new URL(req.url);
	const jobId = searchParams.get('jobId');

	if (!jobId) {
		return NextResponse.json({error: 'jobId is required'}, {status: 400});
	}

	const job = getJob(jobId);
	if (!job) {
		return NextResponse.json({error: 'Job not found'}, {status: 404});
	}

	return NextResponse.json({
		status: job.status,
		progress: job.progress,
		statusText: job.statusText,
		error: job.error,
	});
}
