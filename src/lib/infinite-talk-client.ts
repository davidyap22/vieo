/**
 * Avatar Talk client — auto-detects Electron IPC vs Web fetch.
 */

export interface GenerationStatus {
	status: 'pending' | 'running' | 'completed' | 'failed';
	progress: number;
	statusText: string;
	error?: string;
}

export async function startGeneration(
	imageFile: File,
	voiceId: string,
	script: string,
	aspectRatio: string = '16:9',
	extraImages: File[] = [],
	segments?: TTSSegment[],
): Promise<string> {
	if (typeof window !== 'undefined' && window.electronAPI?.infiniteTalkGenerate) {
		const buffer = await imageFile.arrayBuffer();
		const extraImagesData = await Promise.all(
			extraImages.map(async (f) => ({
				data: Array.from(new Uint8Array(await f.arrayBuffer())),
				name: f.name,
			})),
		);
		const result = await window.electronAPI.infiniteTalkGenerate({
			imageData: Array.from(new Uint8Array(buffer)),
			imageName: imageFile.name,
			voiceId,
			script,
			aspectRatio,
			extraImages: extraImagesData,
			segments,
		});
		if (!result.success) throw new Error(result.error || 'Generation failed');
		return result.jobId!;
	}

	const form = new FormData();
	form.append('image', imageFile);
	form.append('voiceId', voiceId);
	form.append('script', script);
	form.append('aspectRatio', aspectRatio);
	extraImages.forEach((f, i) => form.append(`extraImage${i}`, f));
	if (segments?.length) form.append('segments', JSON.stringify(segments));

	const res = await fetch('/api/infinite-talk/generate', {method: 'POST', body: form});
	if (!res.ok) {
		const text = await res.text();
		throw new Error(text || `Server error ${res.status}`);
	}
	const data = await res.json();
	return data.jobId;
}

export async function startVoiceUploadGeneration(
	imageFile: File,
	audioFile: File,
	aspectRatio: string = '16:9',
	extraImages: File[] = [],
): Promise<string> {
	if (typeof window !== 'undefined' && window.electronAPI?.infiniteTalkGenerate) {
		const imageBuffer = await imageFile.arrayBuffer();
		const audioBuffer = await audioFile.arrayBuffer();
		const extraImagesData = await Promise.all(
			extraImages.map(async (f) => ({
				data: Array.from(new Uint8Array(await f.arrayBuffer())),
				name: f.name,
			})),
		);
		const result = await window.electronAPI.infiniteTalkGenerate({
			imageData: Array.from(new Uint8Array(imageBuffer)),
			imageName: imageFile.name,
			voiceId: '',
			script: '',
			aspectRatio,
			extraImages: extraImagesData,
			audioData: Array.from(new Uint8Array(audioBuffer)),
			audioName: audioFile.name,
		});
		if (!result.success) throw new Error(result.error || 'Generation failed');
		return result.jobId!;
	}

	const form = new FormData();
	form.append('image', imageFile);
	form.append('audio', audioFile);
	form.append('aspectRatio', aspectRatio);
	extraImages.forEach((f, i) => form.append(`extraImage${i}`, f));

	const res = await fetch('/api/infinite-talk/generate', {method: 'POST', body: form});
	if (!res.ok) {
		const text = await res.text();
		throw new Error(text || `Server error ${res.status}`);
	}
	const data = await res.json();
	return data.jobId;
}

export async function pollStatus(jobId: string): Promise<GenerationStatus> {
	if (typeof window !== 'undefined' && window.electronAPI?.infiniteTalkStatus) {
		const result = await window.electronAPI.infiniteTalkStatus(jobId);
		if (!result.success) throw new Error(result.error || 'Status check failed');
		return result.data as GenerationStatus;
	}

	const res = await fetch(`/api/infinite-talk/status?jobId=${encodeURIComponent(jobId)}`);
	if (!res.ok) throw new Error(`Server error ${res.status}`);
	return res.json();
}

export async function getVideoUrl(jobId: string): Promise<string> {
	if (typeof window !== 'undefined' && window.electronAPI?.infiniteTalkVideo) {
		const result = await window.electronAPI.infiniteTalkVideo(jobId);
		if (!result.success) throw new Error(result.error || 'Video not ready');
		// Convert base64 to blob URL for <video> playback
		const binary = atob(result.data!);
		const bytes = new Uint8Array(binary.length);
		for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
		const blob = new Blob([bytes], {type: 'video/mp4'});
		return URL.createObjectURL(blob);
	}
	return `/api/infinite-talk/video?jobId=${encodeURIComponent(jobId)}`;
}

export async function cancelGeneration(jobId: string): Promise<void> {
	if (typeof window !== 'undefined' && window.electronAPI?.infiniteTalkCancel) {
		await window.electronAPI.infiniteTalkCancel(jobId);
		return;
	}
	await fetch('/api/infinite-talk/cancel', {
		method: 'POST',
		headers: {'Content-Type': 'application/json'},
		body: JSON.stringify({jobId}),
	});
}

export async function optimizeScript(script: string): Promise<string> {
	const res = await fetch('/api/infinite-talk/optimize-script', {
		method: 'POST',
		headers: {'Content-Type': 'application/json'},
		body: JSON.stringify({script, mode: 'polish'}),
	});
	if (!res.ok) {
		const text = await res.text();
		throw new Error(text || `Server error ${res.status}`);
	}
	const data = await res.json();
	if (data.error) throw new Error(data.error);
	return data.script;
}

export interface TTSSegment {
	text: string;
	speed: number;
	emotion?: string;
}

export async function enhanceScript(script: string): Promise<TTSSegment[]> {
	const res = await fetch('/api/infinite-talk/optimize-script', {
		method: 'POST',
		headers: {'Content-Type': 'application/json'},
		body: JSON.stringify({script, mode: 'enhance'}),
	});
	if (!res.ok) {
		const text = await res.text();
		throw new Error(text || `Server error ${res.status}`);
	}
	const data = await res.json();
	if (data.error) throw new Error(data.error);
	return data.segments;
}
