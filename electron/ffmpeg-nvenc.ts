import path from 'path';
import fs from 'fs';
import {app} from 'electron';

interface FfmpegConfig {
	ffmpegExecutable: string | undefined;
	codec: 'h264';
	concurrency: number;
	chromiumOptions: {gl: 'egl' | 'angle' | 'swangle' | 'swiftshader' | undefined};
	ffmpegOverride?: (params: {args: string[]}) => string[];
}

function findNvencFfmpeg(): string | null {
	if (process.platform !== 'win32') return null;

	// Check extraResources (production build)
	const resourcePath = process.resourcesPath
		? path.join(process.resourcesPath, 'ffmpeg', 'ffmpeg.exe')
		: null;

	if (resourcePath && fs.existsSync(resourcePath)) {
		return resourcePath;
	}

	// Check local project ffmpeg dir (dev mode)
	const localPath = path.join(app.getAppPath(), 'ffmpeg', 'ffmpeg.exe');
	if (fs.existsSync(localPath)) {
		return localPath;
	}

	return null;
}

function getFallbackFfmpeg(): string | undefined {
	try {
		return require('ffmpeg-static');
	} catch {
		return undefined;
	}
}

export function getFfmpegConfig(): FfmpegConfig {
	const isWindows = process.platform === 'win32';
	const nvencPath = findNvencFfmpeg();

	if (isWindows && nvencPath) {
		console.log('[FFmpeg] Using NVENC-enabled FFmpeg:', nvencPath);
		return {
			ffmpegExecutable: nvencPath,
			codec: 'h264',
			concurrency: 12,
			chromiumOptions: {gl: 'egl'},
			ffmpegOverride: ({args}) =>
				args.map((a) => (a === 'libx264' ? 'h264_nvenc' : a)),
		};
	}

	// macOS / fallback: use ffmpeg-static with CPU encoding
	const fallback = getFallbackFfmpeg();
	console.log('[FFmpeg] Using fallback FFmpeg:', fallback || 'system');
	return {
		ffmpegExecutable: fallback,
		codec: 'h264',
		concurrency: Math.max(2, Math.floor(require('os').cpus().length * 0.75)),
		chromiumOptions: {gl: undefined},
	};
}
