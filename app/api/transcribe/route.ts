import {NextResponse} from 'next/server';
import {spawn} from 'child_process';
import path from 'path';

export async function POST(req: Request) {
	const {videoPath, model = 'base'} = await req.json();

	if (!videoPath) {
		return NextResponse.json({error: 'videoPath is required'}, {status: 400});
	}

	// Resolve web URLs to filesystem paths
	let resolvedPath = videoPath;
	if (videoPath.startsWith('/uploads/')) {
		resolvedPath = path.join(process.cwd(), 'public', videoPath);
	} else if (videoPath.startsWith('blob:')) {
		return NextResponse.json({error: 'Cannot transcribe blob URL. Please re-upload the video.'}, {status: 400});
	}

	// Resolve the transcribe script
	const scriptPath = path.join(process.cwd(), 'scripts', 'transcribe.py');

	// Try python3, python, py in order
	const pythonCandidates = ['python3', 'python', 'py'];
	let result: string | null = null;

	for (const pythonCmd of pythonCandidates) {
		try {
			result = await new Promise<string>((resolve, reject) => {
				const proc = spawn(pythonCmd, [scriptPath, '--input', resolvedPath, '--model', model]);
				let stdout = '';
				let stderr = '';

				proc.stdout.on('data', (data: Buffer) => {
					stdout += data.toString();
				});
				proc.stderr.on('data', (data: Buffer) => {
					stderr += data.toString();
				});
				proc.on('error', reject);
				proc.on('close', (code) => {
					if (code === 0) {
						resolve(stdout);
					} else {
						reject(new Error(stderr || `Process exited with code ${code}`));
					}
				});
			});
			break;
		} catch (err: unknown) {
			const error = err as NodeJS.ErrnoException;
			if (error.code === 'ENOENT') continue;
			return NextResponse.json({error: error.message || 'Transcription failed'}, {status: 500});
		}
	}

	if (result === null) {
		return NextResponse.json(
			{error: 'Python not found. Install Python and faster-whisper.'},
			{status: 500},
		);
	}

	try {
		const data = JSON.parse(result);
		if (data.error) {
			return NextResponse.json({error: data.error}, {status: 500});
		}
		return NextResponse.json(data);
	} catch {
		return NextResponse.json({error: 'Failed to parse transcription output'}, {status: 500});
	}
}
