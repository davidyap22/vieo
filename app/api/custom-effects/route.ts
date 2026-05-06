import {NextResponse} from 'next/server';
import {readFile, writeFile, mkdir} from 'fs/promises';
import {join} from 'path';
import {customEffectsFileSchema} from '@/lib/custom-effects/schema';
import type {CustomEffectsFile} from '@/lib/custom-effects/types';

const DATA_PATH = join(process.cwd(), 'src/data/custom-effects.json');

const EMPTY_FILE: CustomEffectsFile = {version: 1, presets: []};

export async function GET() {
	try {
		const raw = await readFile(DATA_PATH, 'utf-8');
		const data = JSON.parse(raw);
		return NextResponse.json(data);
	} catch {
		return NextResponse.json(EMPTY_FILE);
	}
}

export async function PUT(req: Request) {
	try {
		const body = await req.json();
		const result = customEffectsFileSchema.safeParse(body);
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
