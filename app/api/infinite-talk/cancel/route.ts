import {NextResponse} from 'next/server';

export async function POST(req: Request) {
	const apiKey = process.env.RUNNINGHUB_API_KEY;
	if (!apiKey) {
		return NextResponse.json({error: 'RUNNINGHUB_API_KEY not configured'}, {status: 500});
	}

	const {jobId} = await req.json();
	if (!jobId) {
		return NextResponse.json({error: 'Missing jobId'}, {status: 400});
	}

	// Kill the CLI process if running
	try {
		const {exec} = await import('child_process');
		// Find and kill processes related to this job
		exec(`taskkill /F /FI "WINDOWTITLE eq *${jobId}*"`, () => {});
		// Also try to kill by searching for the temp dir
		exec(`wmic process where "commandline like '%${jobId}%'" call terminate`, () => {});
	} catch { /* ignore */ }

	// Cancel all running RunningHub tasks for this API key
	// Note: We don't have individual taskIds here, but the CLI process
	// manages its own RunningHub tasks. Killing the CLI process is enough
	// since RunningHub tasks will timeout on their own.

	return NextResponse.json({ok: true});
}
