import {NextResponse} from 'next/server';
import {readFile, writeFile} from 'fs/promises';
import {join} from 'path';
import {styleLibrarySchema} from '@/lib/style-library/schema';
import {INITIAL_LIBRARY} from '@/lib/style-library/defaults';

const DATA_PATH = join(process.cwd(), 'src/data/style-library.json');

export async function DELETE(_req: Request, {params}: {params: Promise<{styleId: string}>}) {
	const {styleId} = await params;

	let library;
	try {
		const raw = await readFile(DATA_PATH, 'utf-8');
		library = JSON.parse(raw);
	} catch {
		library = {...INITIAL_LIBRARY};
	}

	const before = library.styles?.length ?? 0;
	library.styles = (library.styles ?? []).filter(
		(s: {styleId: string}) => s.styleId !== styleId,
	);

	if (library.styles.length === before) {
		return NextResponse.json({error: 'Style not found'}, {status: 404});
	}

	const result = styleLibrarySchema.safeParse(library);
	if (!result.success) {
		return NextResponse.json({error: 'Invalid library state'}, {status: 500});
	}

	await writeFile(DATA_PATH, JSON.stringify(result.data, null, '\t'), 'utf-8');
	return NextResponse.json({ok: true});
}
