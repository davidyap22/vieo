/**
 * Transcription abstraction layer — auto-detects Electron IPC vs Web fetch.
 * Mirrors the pattern of export-client.ts.
 */

import type {WhisperResult} from './caption-utils';

type ProgressCallback = (progress: number) => void;
type StatusCallback = (status: string) => void;

export async function transcribeVideo(
	videoPath: string,
	model: string,
	onProgress?: ProgressCallback,
	onStatus?: StatusCallback,
): Promise<WhisperResult> {
	if (typeof window !== 'undefined' && window.electronAPI?.transcribeVideo) {
		// Electron path
		const removeListeners: (() => void)[] = [];
		if (onProgress) {
			removeListeners.push(window.electronAPI.onTranscribeProgress(onProgress));
		}
		if (onStatus && window.electronAPI.onTranscribeStatus) {
			removeListeners.push(window.electronAPI.onTranscribeStatus(onStatus));
		}
		try {
			const result = await window.electronAPI.transcribeVideo({videoPath, model});
			if (!result.success) {
				throw new Error(result.error || 'Transcription failed');
			}
			return result.data as WhisperResult;
		} finally {
			removeListeners.forEach((rm) => rm());
		}
	}

	// Web fallback
	const res = await fetch('/api/transcribe', {
		method: 'POST',
		headers: {'Content-Type': 'application/json'},
		body: JSON.stringify({videoPath, model}),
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

	return res.json();
}
