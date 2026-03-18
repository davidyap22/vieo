import {app} from 'electron';

export function applyGpuFlags(): void {
	const isWindows = process.platform === 'win32';

	// Common GPU acceleration flags
	app.commandLine.appendSwitch('enable-gpu-rasterization');
	app.commandLine.appendSwitch('enable-zero-copy');
	app.commandLine.appendSwitch('enable-features', 'VaapiVideoDecoder,VaapiVideoEncoder');

	if (isWindows) {
		// NVIDIA / Windows: use EGL + ANGLE for headless GPU rendering
		app.commandLine.appendSwitch('use-gl', 'egl');
		app.commandLine.appendSwitch('use-angle', 'gl');
		app.commandLine.appendSwitch('enable-features', 'Vulkan');
		app.commandLine.appendSwitch('disable-software-rasterizer');
	}
	// macOS: Metal is used automatically, no extra flags needed
}
