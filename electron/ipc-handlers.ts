import {ipcMain, BrowserWindow} from 'electron';
import {renderMedia, selectComposition} from '@remotion/renderer';
import path from 'path';
import fs from 'fs';
import {randomUUID} from 'crypto';
import {ensureBundle} from './bundle-cache';
import {getFfmpegConfig} from './ffmpeg-nvenc';

export function registerIpcHandlers(projectRoot: string): void {
	ipcMain.handle('export-video', async (event, payload: Record<string, unknown>) => {
		const win = BrowserWindow.fromWebContents(event.sender);
		const sendProgress = (progress: number, message: string) => {
			win?.webContents.send('export-progress', progress, message);
		};

		const templateId = (payload.templateId as string) || 'TalkingHead';
		const mediaFields: string[] = (payload.mediaFields as string[]) || [];

		const outDir = path.join(projectRoot, 'public', 'uploads');
		fs.mkdirSync(outDir, {recursive: true});
		const outPath = path.join(outDir, `export-${randomUUID()}.mp4`);

		try {
			sendProgress(0.05, '正在准备 Remotion bundle...');
			const bundlePath = await ensureBundle(projectRoot);

			// Build input props — resolve local media URLs
			const origin = 'http://localhost:4000';
			const resolveUrl = (url: string): string => {
				if (!url) return '';
				if (url.startsWith('/uploads/')) return `${origin}${url}`;
				if (url.startsWith('http://') || url.startsWith('https://')) return url;
				return url;
			};

			const inputProps: Record<string, unknown> = {
				...payload,
				renderMode: 'render' as const,
			};
			delete inputProps.templateId;
			delete inputProps.durationInFrames;
			delete inputProps.mediaFields;

			for (const field of mediaFields) {
				if (inputProps[field]) {
					inputProps[field] = resolveUrl(inputProps[field] as string);
				}
			}

			sendProgress(0.1, '正在选择 composition...');
			const composition = await selectComposition({
				serveUrl: bundlePath,
				id: templateId,
				inputProps,
			});

			if (payload.durationInFrames) {
				composition.durationInFrames = payload.durationInFrames as number;
			}

			console.log(`[Export] Rendering ${composition.durationInFrames} frames at ${composition.fps} fps`);

			const ffmpegConfig = getFfmpegConfig();
			sendProgress(0.15, '正在渲染视频...');

			await renderMedia({
				composition,
				serveUrl: bundlePath,
				codec: ffmpegConfig.codec,
				outputLocation: outPath,
				inputProps,
				concurrency: ffmpegConfig.concurrency,
				chromiumOptions: ffmpegConfig.chromiumOptions,
				...(ffmpegConfig.ffmpegExecutable ? {ffmpegExecutable: ffmpegConfig.ffmpegExecutable} : {}),
				...(ffmpegConfig.ffmpegOverride ? {ffmpegOverride: ffmpegConfig.ffmpegOverride} : {}),
				onProgress: ({progress}) => {
					const pct = 0.15 + progress * 0.8;
					sendProgress(pct, `渲染中 ${(progress * 100).toFixed(0)}%`);
				},
			});

			sendProgress(0.95, '渲染完成，准备下载...');
			console.log('[Export] Render complete:', outPath);

			// Read file and clean up
			const buffer = fs.readFileSync(outPath);
			fs.unlinkSync(outPath);

			return {
				success: true,
				data: buffer.toString('base64'),
				filename: `${templateId}-export.mp4`,
			};
		} catch (err) {
			console.error('[Export] Error:', err);
			// Clean up on failure
			try { fs.unlinkSync(outPath); } catch {}
			return {
				success: false,
				error: err instanceof Error ? err.message : 'Export failed',
			};
		}
	});

	ipcMain.handle('upload-file', async (_event, filePath: string) => {
		const uploadsDir = path.join(projectRoot, 'public', 'uploads');
		fs.mkdirSync(uploadsDir, {recursive: true});

		const ext = path.extname(filePath);
		const destName = `${randomUUID()}${ext}`;
		const destPath = path.join(uploadsDir, destName);

		fs.copyFileSync(filePath, destPath);
		return {url: `/uploads/${destName}`};
	});
}
