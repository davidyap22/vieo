import {NextResponse} from 'next/server';
import fs from 'fs';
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

	if (job.status !== 'completed' || !job.outputPath) {
		return NextResponse.json({error: 'Video not ready'}, {status: 404});
	}

	try {
		const buffer = fs.readFileSync(job.outputPath);
		return new NextResponse(buffer, {
			headers: {
				'Content-Type': 'video/mp4',
				'Content-Disposition': `inline; filename="infinite-talk-${jobId}.mp4"`,
				'Content-Length': String(buffer.length),
			},
		});
	} catch {
		return NextResponse.json({error: 'Video file not found'}, {status: 404});
	}
}
