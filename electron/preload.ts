import {contextBridge, ipcRenderer} from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
	exportVideo: (payload: Record<string, unknown>) =>
		ipcRenderer.invoke('export-video', payload),

	onExportProgress: (callback: (progress: number, message: string) => void) => {
		const listener = (_event: Electron.IpcRendererEvent, progress: number, message: string) =>
			callback(progress, message);
		ipcRenderer.on('export-progress', listener);
		return () => ipcRenderer.removeListener('export-progress', listener);
	},

	uploadFile: (filePath: string) =>
		ipcRenderer.invoke('upload-file', filePath),

	transcribeVideo: (payload: {videoPath: string; model?: string}) =>
		ipcRenderer.invoke('transcribe-video', payload),

	onTranscribeProgress: (callback: (progress: number) => void) => {
		const listener = (_event: Electron.IpcRendererEvent, progress: number) =>
			callback(progress);
		ipcRenderer.on('transcribe-progress', listener);
		return () => ipcRenderer.removeListener('transcribe-progress', listener);
	},

	onTranscribeStatus: (callback: (status: string) => void) => {
		const listener = (_event: Electron.IpcRendererEvent, status: string) =>
			callback(status);
		ipcRenderer.on('transcribe-status', listener);
		return () => ipcRenderer.removeListener('transcribe-status', listener);
	},

	extractKeywords: (text: string) =>
		ipcRenderer.invoke('extract-keywords', text),

	infiniteTalkGenerate: (payload: {imageData: number[]; imageName: string; voiceId: string; script: string; aspectRatio?: string; extraImages?: Array<{data: number[]; name: string}>; segments?: Array<{text: string; speed: number; emotion?: string}>; audioData?: number[]; audioName?: string}) =>
		ipcRenderer.invoke('infinite-talk-generate', payload),

	infiniteTalkStatus: (jobId: string) =>
		ipcRenderer.invoke('infinite-talk-status', jobId),

	infiniteTalkCancel: (jobId: string) =>
		ipcRenderer.invoke('infinite-talk-cancel', jobId),

	infiniteTalkVideo: (jobId: string) =>
		ipcRenderer.invoke('infinite-talk-video', jobId),

	onInfiniteTalkProgress: (callback: (progress: number, statusText: string) => void) => {
		const listener = (_event: Electron.IpcRendererEvent, progress: number, statusText: string) =>
			callback(progress, statusText);
		ipcRenderer.on('infinite-talk-progress', listener);
		return () => ipcRenderer.removeListener('infinite-talk-progress', listener);
	},

	saveToDownloads: (url: string, fileName: string) =>
		ipcRenderer.invoke('save-to-downloads', url, fileName),

	platform: process.platform,
});
