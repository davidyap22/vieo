import {z} from 'zod';
import {NoiseBg, noiseSchema} from './NoiseBg';
import {SmartVideo} from './SmartVideo';

export const backgroundSchema = z.object({
	bgType: z.enum(['color', 'gradient', 'noise', 'video']).default('color'),
	bgColor: z.string().default('#000000'),
	bgGradient: z.string().default('linear-gradient(135deg, #0f0c29, #302b63, #24243e)'),
	bgVideoSrc: z.string().default(''),
	...noiseSchema.shape,
});

export interface BackgroundLayerProps {
	bgType: 'color' | 'gradient' | 'noise' | 'video';
	bgColor: string;
	bgGradient: string;
	bgVideoSrc: string;
	bgNoiseSpeed: number;
	bgNoiseColor1: string;
	bgNoiseColor2: string;
	width: number;
	height: number;
	frame: number;
	renderMode: 'preview' | 'render';
	playbackRate?: number;
}

/** Standard editor controls for bg tab — drop into any editorConfig */
export const bgTabControls = [
	{type: 'select' as const, propKey: 'bgType', label: '背景类型', options: [
		{value: 'color', label: '纯色'},
		{value: 'gradient', label: '渐变'},
		{value: 'noise', label: '噪点'},
		{value: 'video', label: '视频'},
	]},
	{type: 'color' as const, propKey: 'bgColor', label: '颜色'},
	{type: 'color-grid' as const, propKey: 'bgColor', label: '预设颜色', options: [
		{value: '#000000'}, {value: '#1a1a2e'}, {value: '#0d1117'}, {value: '#1e293b'}, {value: '#171717'},
		{value: '#27272a'}, {value: '#18181b'}, {value: '#0f172a'}, {value: '#020617'}, {value: '#111827'},
	]},
	{type: 'gradient-picker' as const, propKey: 'bgGradient', label: '渐变预设', options: [
		{value: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)'},
		{value: 'linear-gradient(135deg, #1a1a2e, #16213e, #0f3460)'},
		{value: 'linear-gradient(135deg, #0c0c0c, #1a1a1a, #2d2d2d)'},
		{value: 'linear-gradient(135deg, #141e30, #243b55)'},
		{value: 'linear-gradient(135deg, #200122, #6f0000)'},
		{value: 'linear-gradient(135deg, #0f2027, #203a43, #2c5364)'},
	]},
	{type: 'slider' as const, propKey: 'bgNoiseSpeed', label: '速度', min: 1, max: 50, step: 1},
	{type: 'color' as const, propKey: 'bgNoiseColor1', label: '色1'},
	{type: 'color' as const, propKey: 'bgNoiseColor2', label: '色2'},
	{type: 'upload' as const, propKey: 'bgVideoSrc', label: '背景视频'},
];

/** Default values for bg tab reset */
export const bgTabDefaults = {
	bgType: 'color' as const,
	bgColor: '#1a1a2e',
	bgGradient: 'linear-gradient(135deg, #1a1a2e, #16213e)',
	bgNoiseSpeed: 0.01,
	bgNoiseColor1: '#1a1a2e',
	bgNoiseColor2: '#333',
	bgVideoSrc: '',
};

/** Returns the background style for the AbsoluteFill container */
export function getBackgroundStyle(bgType: string, bgColor: string, bgGradient: string): React.CSSProperties {
	return bgType === 'gradient'
		? {background: bgGradient}
		: {backgroundColor: bgColor};
}

/** Renders noise or video background layers (placed inside AbsoluteFill) */
export const BackgroundLayer: React.FC<BackgroundLayerProps> = ({
	bgType, bgVideoSrc, bgNoiseSpeed, bgNoiseColor1, bgNoiseColor2,
	width, height, frame, renderMode, playbackRate,
}) => {
	return (
		<>
			{bgType === 'noise' && (
				<NoiseBg width={width} height={height} frame={frame} speed={bgNoiseSpeed} color1={bgNoiseColor1} color2={bgNoiseColor2} />
			)}
			{bgType === 'video' && bgVideoSrc && (
				<SmartVideo renderMode={renderMode} src={bgVideoSrc} playbackRate={playbackRate} style={{width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', top: 0, left: 0}} />
			)}
		</>
	);
};
