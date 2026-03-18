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
				data?: string;
				filename?: string;
				error?: string;
			}>;
			onExportProgress: (callback: (progress: number, message: string) => void) => () => void;
			uploadFile: (filePath: string) => Promise<{url: string}>;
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

		// Convert base64 back to blob
		const binary = atob(result.data!);
		const bytes = new Uint8Array(binary.length);
		for (let i = 0; i < binary.length; i++) {
			bytes[i] = binary.charCodeAt(i);
		}

		return {
			blob: new Blob([bytes], {type: 'video/mp4'}),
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
