import {NextRequest, NextResponse} from 'next/server';
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import path from 'path';
import {readFile, unlink} from 'fs/promises';
import {randomUUID} from 'crypto';
import {webpackOverride} from '@/remotion/webpack-override';

export const maxDuration = 300; // 5 min timeout

export async function POST(req: NextRequest) {
	const props = await req.json();
	const templateId = (props.templateId as string) || 'TalkingHead';
	const mediaFields: string[] = props.mediaFields || [];

	const outPath = path.join(process.cwd(), 'public', 'uploads', `export-${randomUUID()}.mp4`);

	try {
		console.log('[Export] Starting bundle for template:', templateId);

		const bundled = await bundle({
			entryPoint: path.join(process.cwd(), 'src', 'remotion', 'index.ts'),
			webpackOverride,
		});

		console.log('[Export] Bundle complete:', bundled);

		// Resolve URLs — OffthreadVideo requires http(s), not file://
		const origin = req.nextUrl.origin;
		const resolveUrl = (url: string) => {
			if (!url) return '';
			if (url.startsWith('/uploads/')) return `${origin}${url}`;
			if (url.startsWith('http://') || url.startsWith('https://')) return url;
			return url;
		};

		// Build input props — resolve all media field URLs dynamically
		const inputProps: Record<string, unknown> = {
			...props,
			renderMode: 'render' as const,
		};
		delete inputProps.templateId;
		delete inputProps.durationInFrames;
		delete inputProps.compositionWidth;
		delete inputProps.compositionHeight;
		delete inputProps.mediaFields;

		for (const field of mediaFields) {
			if (inputProps[field]) {
				inputProps[field] = resolveUrl(inputProps[field] as string);
			}
		}

		console.log('[Export] Input props:', JSON.stringify({
			renderMode: inputProps.renderMode,
			mediaFields: mediaFields.reduce((acc, f) => ({...acc, [f]: inputProps[f] ? '(set)' : '(empty)'}), {}),
			durationInFrames: props.durationInFrames,
		}));

		const composition = await selectComposition({
			serveUrl: bundled,
			id: templateId,
			inputProps,
		});

		if (props.durationInFrames) {
			composition.durationInFrames = props.durationInFrames;
		}
		if (props.compositionWidth) {
			composition.width = props.compositionWidth;
		}
		if (props.compositionHeight) {
			composition.height = props.compositionHeight;
		}

		console.log('[Export] Rendering %d frames at %d fps...', composition.durationInFrames, composition.fps);

		let ffmpegPath: string | undefined;
		try {
			ffmpegPath = require('ffmpeg-static');
			console.log('[Export] Using ffmpeg-static:', ffmpegPath);
		} catch {
			console.log('[Export] ffmpeg-static not found, using system ffmpeg');
		}

		await renderMedia({
			composition,
			serveUrl: bundled,
			codec: 'h264',
			outputLocation: outPath,
			inputProps,
			...(ffmpegPath ? {ffmpegExecutable: ffmpegPath} : {}),
			onProgress: ({progress}) => {
				console.log(`[Export] Render progress: ${(progress * 100).toFixed(1)}%`);
			},
		});

		console.log('[Export] Render complete, reading file...');

		const fileBuffer = await readFile(outPath);
		unlink(outPath).catch(() => {});

		return new NextResponse(fileBuffer, {
			headers: {
				'Content-Type': 'video/mp4',
				'Content-Disposition': `attachment; filename="${templateId}-export.mp4"`,
			},
		});
	} catch (err) {
		console.error('[Export] Error:', err);
		return NextResponse.json(
			{error: err instanceof Error ? err.message : 'Export failed'},
			{status: 500}
		);
	}
}
