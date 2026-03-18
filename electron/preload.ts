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

	platform: process.platform,
});
