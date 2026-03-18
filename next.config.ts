import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
	output: 'standalone',
	serverExternalPackages: [
		'@remotion/bundler',
		'@remotion/renderer',
		'@remotion/cli',
		'@rspack/core',
		'@rspack/binding',
		'@rspack/binding-darwin-arm64',
		'ffmpeg-static',
	],
	webpack: (config) => {
		config.externals = [...(config.externals || []), {canvas: 'canvas'}];
		return config;
	},
};

export default nextConfig;
