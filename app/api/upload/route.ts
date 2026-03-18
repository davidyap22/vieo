import {NextRequest, NextResponse} from 'next/server';
import {writeFile, mkdir} from 'fs/promises';
import path from 'path';
import {randomUUID} from 'crypto';

export async function POST(req: NextRequest) {
	const formData = await req.formData();
	const file = formData.get('file') as File | null;
	if (!file) return NextResponse.json({error: 'No file'}, {status: 400});

	const uploadDir = path.join(process.cwd(), 'public', 'uploads');
	await mkdir(uploadDir, {recursive: true});

	const ext = path.extname(file.name) || '.mp4';
	const filename = `${randomUUID()}${ext}`;
	const filepath = path.join(uploadDir, filename);

	const buffer = Buffer.from(await file.arrayBuffer());
	await writeFile(filepath, buffer);

	return NextResponse.json({url: `/uploads/${filename}`});
}
