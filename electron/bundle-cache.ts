import {app} from 'electron';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';

const CACHE_DIR_NAME = 'remotion-bundle';
let cachedBundlePath: string | null = null;
let bundling = false;

function getCacheDir(): string {
	return path.join(app.getPath('userData'), CACHE_DIR_NAME);
}

function getHashPath(): string {
	return path.join(getCacheDir(), '.bundle-hash');
}

/** Compute a hash of the Remotion entry + key config files */
function computeSourceHash(projectRoot: string): string {
	const filesToHash = [
		'src/remotion/index.ts',
		'src/remotion/Root.tsx',
		'src/remotion/registry.ts',
		'src/remotion/webpack-override.ts',
		'src/remotion/types.ts',
	];

	// Also hash all template index.ts files so schema changes trigger rebundle
	const templatesDir = path.join(projectRoot, 'src/remotion/templates');
	if (fs.existsSync(templatesDir)) {
		for (const dir of fs.readdirSync(templatesDir)) {
			const dirPath = path.join(templatesDir, dir);
			if (fs.statSync(dirPath).isDirectory()) {
				for (const file of fs.readdirSync(dirPath)) {
					if (file.endsWith('.ts') || file.endsWith('.tsx')) {
						filesToHash.push(`src/remotion/templates/${dir}/${file}`);
					}
				}
			}
		}
	}

	const hash = crypto.createHash('sha256');
	for (const rel of filesToHash) {
		const full = path.join(projectRoot, rel);
		if (fs.existsSync(full)) {
			hash.update(fs.readFileSync(full));
		}
	}
	return hash.digest('hex').slice(0, 16);
}

/** Check if we have a valid cached bundle */
export function getCachedBundle(): string | null {
	if (cachedBundlePath && fs.existsSync(path.join(cachedBundlePath, 'index.html'))) {
		return cachedBundlePath;
	}
	return null;
}

/** Bundle Remotion compositions and cache the result */
export async function ensureBundle(projectRoot: string): Promise<string> {
	// Return cached if valid
	const cached = getCachedBundle();
	if (cached) {
		const currentHash = computeSourceHash(projectRoot);
		const hashPath = getHashPath();
		if (fs.existsSync(hashPath) && fs.readFileSync(hashPath, 'utf-8').trim() === currentHash) {
			console.log('[BundleCache] Using cached bundle:', cached);
			return cached;
		}
	}

	if (bundling) {
		// Wait for in-progress bundle
		while (bundling) {
			await new Promise((r) => setTimeout(r, 500));
		}
		if (cachedBundlePath) return cachedBundlePath;
	}

	bundling = true;
	try {
		console.log('[BundleCache] Bundling Remotion compositions...');
		const startTime = Date.now();

		// Dynamic import to avoid loading at startup
		const {bundle} = await import('@remotion/bundler');
		const {enableTailwind} = await import('@remotion/tailwind');

		const cacheDir = getCacheDir();
		fs.mkdirSync(cacheDir, {recursive: true});

		const bundlePath = await bundle({
			entryPoint: path.join(projectRoot, 'src', 'remotion', 'index.ts'),
			webpackOverride: (currentConfiguration) => {
				const withTailwind = enableTailwind(currentConfiguration);
				return {
					...withTailwind,
					resolve: {
						...withTailwind.resolve,
						alias: {
							...(withTailwind.resolve?.alias ?? {}),
							'@': path.resolve(projectRoot, 'src'),
						},
					},
				};
			},
			outDir: cacheDir,
		});

		// Save hash
		const currentHash = computeSourceHash(projectRoot);
		fs.writeFileSync(getHashPath(), currentHash);

		cachedBundlePath = bundlePath;
		console.log(`[BundleCache] Bundle complete in ${((Date.now() - startTime) / 1000).toFixed(1)}s`);
		return bundlePath;
	} finally {
		bundling = false;
	}
}

/** Invalidate cached bundle */
export function invalidateCache(): void {
	cachedBundlePath = null;
	const cacheDir = getCacheDir();
	if (fs.existsSync(cacheDir)) {
		fs.rmSync(cacheDir, {recursive: true, force: true});
	}
	console.log('[BundleCache] Cache invalidated');
}
