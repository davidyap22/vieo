import {NextResponse} from 'next/server';
import {readFile, writeFile, mkdir} from 'fs/promises';
import {join} from 'path';
import {styleLibrarySchema} from '@/lib/style-library/schema';
import {INITIAL_LIBRARY} from '@/lib/style-library/defaults';

const DATA_PATH = join(process.cwd(), 'src/data/style-library.json');

export async function GET() {
	try {
		const raw = await readFile(DATA_PATH, 'utf-8');
		const library = JSON.parse(raw);
		return NextResponse.json(library);
	} catch {
		return NextResponse.json(INITIAL_LIBRARY);
	}
}

export async function PUT(req: Request) {
	try {
		const body = await req.json();
		const result = styleLibrarySchema.safeParse(body);
		if (!result.success) {
			return NextResponse.json({error: result.error.format()}, {status: 400});
		}

		const dir = join(process.cwd(), 'src/data');
		await mkdir(dir, {recursive: true});
		await writeFile(DATA_PATH, JSON.stringify(result.data, null, '\t'), 'utf-8');
		return NextResponse.json({ok: true});
	} catch (err) {
		const msg = err instanceof Error ? err.message : 'Write failed';
		return NextResponse.json({error: msg}, {status: 500});
	}
}
