import {z} from 'zod';

export const videoFilterSchema = z.object({
	filterGrayscale: z.number().default(0),     // 0-100
	filterBrightness: z.number().default(100),  // 0-200
	filterContrast: z.number().default(100),    // 0-200
	filterSepia: z.number().default(0),         // 0-100
	filterHueRotate: z.number().default(0),     // 0-360
	filterSaturate: z.number().default(100),    // 0-200
});

export type VideoFilterProps = z.infer<typeof videoFilterSchema>;

/** Builds a CSS filter string from filter props */
export function buildFilterCSS(props: Partial<VideoFilterProps>): string {
	const parts: string[] = [];
	const {
		filterGrayscale = 0,
		filterBrightness = 100,
		filterContrast = 100,
		filterSepia = 0,
		filterHueRotate = 0,
		filterSaturate = 100,
	} = props;

	if (filterGrayscale > 0) parts.push(`grayscale(${filterGrayscale}%)`);
	if (filterBrightness !== 100) parts.push(`brightness(${filterBrightness}%)`);
	if (filterContrast !== 100) parts.push(`contrast(${filterContrast}%)`);
	if (filterSepia > 0) parts.push(`sepia(${filterSepia}%)`);
	if (filterHueRotate > 0) parts.push(`hue-rotate(${filterHueRotate}deg)`);
	if (filterSaturate !== 100) parts.push(`saturate(${filterSaturate}%)`);

	return parts.length > 0 ? parts.join(' ') : 'none';
}

/** Standard editor controls for video filter — drop into any editorConfig tab/panel */
export const videoFilterControls = [
	{type: 'slider' as const, propKey: 'filterGrayscale', label: '去色', min: 0, max: 100, suffix: '%'},
	{type: 'slider' as const, propKey: 'filterBrightness', label: '亮度', min: 0, max: 200, suffix: '%'},
	{type: 'slider' as const, propKey: 'filterContrast', label: '对比度', min: 0, max: 200, suffix: '%'},
	{type: 'slider' as const, propKey: 'filterSepia', label: '复古', min: 0, max: 100, suffix: '%'},
	{type: 'slider' as const, propKey: 'filterHueRotate', label: '色相旋转', min: 0, max: 360, suffix: '°'},
	{type: 'slider' as const, propKey: 'filterSaturate', label: '饱和度', min: 0, max: 200, suffix: '%'},
];

/** Default values for reset */
export const videoFilterDefaults = {
	filterGrayscale: 0,
	filterBrightness: 100,
	filterContrast: 100,
	filterSepia: 0,
	filterHueRotate: 0,
	filterSaturate: 100,
};
