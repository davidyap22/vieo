import {NextResponse} from 'next/server';
import {readFile, writeFile} from 'fs/promises';
import {join} from 'path';

const ENV_PATH = join(process.cwd(), '.env.local');

const ALLOWED_KEYS = new Set([
	'KIE_API_KEY',
	'RUNNINGHUB_API_KEY',
	'MINIMAX_API_KEY',
	'OPENAI_API_KEY',
	'ANTHROPIC_API_KEY',
]);

export async function POST(req: Request) {
	try {
		const {key, value} = await req.json();

		if (!key || !value) return NextResponse.json({error: 'Missing key or value'}, {status: 400});
		if (!ALLOWED_KEYS.has(key)) return NextResponse.json({error: 'Invalid key'}, {status: 400});

		const content = await readFile(ENV_PATH, 'utf-8');
		const lines = content.split('\n');
		let found = false;

		const updated = lines.map((line) => {
			if (line.startsWith(`${key}=`)) {
				found = true;
				return `${key}=${value}`;
			}
			return line;
		});

		if (!found) updated.push(`${key}=${value}`);

		await writeFile(ENV_PATH, updated.join('\n'), 'utf-8');

		// Update process.env so it takes effect immediately
		process.env[key] = value;

		return NextResponse.json({success: true});
	} catch (err) {
		const msg = err instanceof Error ? err.message : 'Failed to save';
		return NextResponse.json({error: msg}, {status: 500});
	}
}
