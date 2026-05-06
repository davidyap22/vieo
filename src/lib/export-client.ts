/**
 * Export abstraction layer — auto-detects Electron IPC vs Web fetch.
 */

interface ExportPayload {
	templateId: string;
	mediaFields: string[];
	durationInFrames: number;
	[key: string]: unknown;
}

interface ExportResult {
	blob: Blob;
	filename: string;
}

type ProgressCallback = (progress: number, message: string) => void;

declare global {
	interface Window {
		electronAPI?: {
			exportVideo: (payload: Record<string, unknown>) => Promise<{
				success: boolean;
				url?: string;
				filename?: string;
				error?: string;
			}>;
			onExportProgress: (callback: (progress: number, message: string) => void) => () => void;
			uploadFile: (filePath: string) => Promise<{url: string}>;
			transcribeVideo: (payload: {videoPath: string; model?: string}) => Promise<{
				success: boolean;
				data?: unknown;
				error?: string;
			}>;
			onTranscribeProgress: (callback: (progress: number) => void) => () => void;
			onTranscribeStatus: (callback: (status: string) => void) => () => void;
			extractKeywords: (text: string) => Promise<{
				success: boolean;
				data?: string[];
				error?: string;
			}>;
			infiniteTalkGenerate: (payload: {imageData: number[]; imageName: string; voiceId: string; script: string; aspectRatio?: string; extraImages?: Array<{data: number[]; name: string}>; segments?: Array<{text: string; speed: number; emotion?: string}>; audioData?: number[]; audioName?: string}) => Promise<{
				success: boolean;
				jobId?: string;
				error?: string;
			}>;
			infiniteTalkCancel: (jobId: string) => Promise<{success: boolean}>;
			infiniteTalkStatus: (jobId: string) => Promise<{
				success: boolean;
				data?: {status: string; progress: number; statusText: string; error?: string};
				error?: string;
			}>;
			infiniteTalkVideo: (jobId: string) => Promise<{
				success: boolean;
				data?: string;
				error?: string;
			}>;
			onInfiniteTalkProgress: (callback: (progress: number, statusText: string) => void) => () => void;
			platform: string;
		};
	}
}

export function isElectron(): boolean {
	return typeof window !== 'undefined' && !!window.electronAPI;
}

async function exportViaElectron(
	payload: ExportPayload,
	onProgress?: ProgressCallback,
): Promise<ExportResult> {
	const api = window.electronAPI!;

	let removeListener: (() => void) | undefined;
	if (onProgress) {
		removeListener = api.onExportProgress(onProgress);
	}

	try {
		const result = await api.exportVideo(payload);

		if (!result.success) {
			throw new Error(result.error || 'Export failed');
		}

		// Fetch the rendered file via HTTP — file is served from public/uploads
		// (Streaming via HTTP avoids the IPC base64 OOM crash for long videos)
		const url = result.url!;
		const res = await fetch(url);
		if (!res.ok) throw new Error(`Failed to fetch exported video: ${res.status}`);
		const blob = await res.blob();

		return {
			blob,
			filename: result.filename || `${payload.templateId}-export.mp4`,
		};
	} finally {
		removeListener?.();
	}
}

async function exportViaWeb(payload: ExportPayload): Promise<ExportResult> {
	const res = await fetch('/api/export', {
		method: 'POST',
		headers: {'Content-Type': 'application/json'},
		body: JSON.stringify(payload),
	});

	if (!res.ok) {
		const text = await res.text();
		let errMsg = `Server error ${res.status}`;
		try {
			errMsg = JSON.parse(text).error || errMsg;
		} catch {
			errMsg = text || errMsg;
		}
		throw new Error(errMsg);
	}

	return {
		blob: await res.blob(),
		filename: `${payload.templateId}-export.mp4`,
	};
}

export async function exportVideo(
	payload: ExportPayload,
	onProgress?: ProgressCallback,
): Promise<ExportResult> {
	if (isElectron()) {
		return exportViaElectron(payload, onProgress);
	}
	return exportViaWeb(payload);
}
