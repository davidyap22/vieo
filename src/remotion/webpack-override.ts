import {enableTailwind} from '@remotion/tailwind';
import {WebpackOverrideFn} from '@remotion/bundler';
import path from 'path';

export const webpackOverride: WebpackOverrideFn = (currentConfiguration) => {
	const withTailwind = enableTailwind(currentConfiguration);
	return {
		...withTailwind,
		resolve: {
			...withTailwind.resolve,
			alias: {
				...(withTailwind.resolve?.alias ?? {}),
				'@': path.resolve(process.cwd(), 'src'),
			},
		},
	};
};
