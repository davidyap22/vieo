import {app, BrowserWindow} from 'electron';
import path from 'path';
import {config as dotenvConfig} from 'dotenv';
import {applyGpuFlags} from './gpu-config';
import {registerIpcHandlers} from './ipc-handlers';
import {ensureBundle} from './bundle-cache';

const isDev = !app.isPackaged;
const PORT = 4000;
const PROJECT_ROOT = isDev ? path.resolve(__dirname, '..') : path.resolve(process.resourcesPath!, 'app');

// Load .env.local for API keys
dotenvConfig({path: path.join(PROJECT_ROOT, '.env.local')});
dotenvConfig({path: path.join(PROJECT_ROOT, '.env')});
console.log('[ENV] ANTHROPIC_API_KEY:', process.env.ANTHROPIC_API_KEY ? 'loaded' : 'MISSING');

// Apply GPU flags before app.ready
applyGpuFlags();

let mainWindow: BrowserWindow | null = null;

async function startNextServer(): Promise<void> {
	if (isDev) {
		// In dev mode, Next.js dev server is started externally via concurrently
		console.log('[Main] Dev mode — waiting for Next.js dev server on port', PORT);
		return;
	}

	// Production: start Next.js standalone server
	console.log('[Main] Starting Next.js standalone server...');
	const serverPath = path.join(PROJECT_ROOT, '.next', 'standalone', 'server.js');
	process.env.PORT = String(PORT);
	process.env.HOSTNAME = 'localhost';
	require(serverPath);
}

function createWindow(): void {
	mainWindow = new BrowserWindow({
		width: 1440,
		height: 900,
		minWidth: 1024,
		minHeight: 700,
		title: 'Seavi',
		webPreferences: {
			preload: path.join(__dirname, 'preload.js'),
			nodeIntegration: false,
			contextIsolation: true,
		},
	});

	mainWindow.loadURL(`http://localhost:${PORT}`);

	if (isDev) {
		mainWindow.webContents.openDevTools({mode: 'detach'});
	}

	mainWindow.on('closed', () => {
		mainWindow = null;
	});
}

app.whenReady().then(async () => {
	registerIpcHandlers(isDev ? path.resolve(__dirname, '..') : PROJECT_ROOT);

	await startNextServer();
	createWindow();

	// Pre-bundle Remotion in background
	const projectRoot = isDev ? path.resolve(__dirname, '..') : PROJECT_ROOT;
	ensureBundle(projectRoot).catch((err) => {
		console.warn('[Main] Background bundle failed:', err.message);
	});
});

app.on('window-all-closed', () => {
	if (process.platform !== 'darwin') {
		app.quit();
	}
});

app.on('activate', () => {
	if (mainWindow === null) {
		createWindow();
	}
});
