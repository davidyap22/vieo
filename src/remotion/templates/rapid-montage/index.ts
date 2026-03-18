import React from 'react';
import {RapidMontage, rapidMontageSchema} from './RapidMontage';
import type {TemplateDefinition} from '@/remotion/types';
import type {EditorControl} from '@/remotion/types';
import {videoFilterControls, videoFilterDefaults, bgTabControls, bgTabDefaults} from '@/remotion/components';

/** Build controls for all clips in one tab */
const clipControls: EditorControl[] = [];
const clipResetDefaults: Record<string, unknown> = {};
const clipDefaultProps: Record<string, unknown> = {};

for (let i = 1; i <= 10; i++) {
	clipControls.push(
		{type: 'upload', propKey: `clip${i}Src`, label: `素材 ${i}`, accept: 'image/*,video/*'},
		{type: 'number', propKey: `clip${i}Duration`, label: `持续时间 ${i}（秒）`, step: 0.01},
	);
	clipResetDefaults[`clip${i}Src`] = '';
	clipResetDefaults[`clip${i}Duration`] = 0.5;
	clipDefaultProps[`clip${i}Src`] = '';
	clipDefaultProps[`clip${i}Duration`] = 0.5;
}

const definition: TemplateDefinition = {
	id: 'RapidMontage',
	name: '快剪蒙太奇 Rapid Montage',
	category: 'Cinematic',
	group: 'xiaolin',
	tags: ['快剪', '蒙太奇', 'Montage', '快速', '转场'],
	ratio: {width: 1920, height: 1080},
	fps: 30,
	defaultDuration: 150,
	schema: rapidMontageSchema,
	component: RapidMontage as React.FC<Record<string, unknown>>,
	defaultProps: {
		renderMode: 'preview',
		playbackRate: 100,
		...videoFilterDefaults,
		bgType: 'color',
		bgColor: '#000000',
		bgGradient: 'linear-gradient(135deg, #0a0a0a, #1a1a2e)',
		bgNoiseSpeed: 0.01,
		bgNoiseColor1: '#1a1a2e',
		bgNoiseColor2: '#333',
		bgVideoSrc: '',
		subtitles: [],
		subtitleFontSize: 48,
		subtitleColor: '#ffffff',
		subtitleBg: 'rgba(0,0,0,0)',
		transitionType: 'zoom',
		transitionFrames: 6,
		kenBurnsAmount: 8,
		flashEnabled: true,
		flashColor: '#ffffff',
		...clipDefaultProps,
	},
	mediaFields: [
		'bgVideoSrc',
		...Array.from({length: 10}, (_, i) => `clip${i + 1}Src`),
	],
	durationFromClips: Array.from({length: 10}, (_, i) => ({
		durationProp: `clip${i + 1}Duration`,
		mediaProp: `clip${i + 1}Src`,
	})),
	gradient: 'from-red-600/30 via-orange-500/20 to-yellow-500/30',
	accent: '#ef4444',
	previewVideo: '/template_video/快剪蒙太奇 Rapid Montage.mp4',
	editorConfig: {
		tabs: [
			{
				id: 'transition',
				label: '转场',
				icon: React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
					React.createElement('path', {d: 'M13 5H1v14h12M11 5h12v14H11'}),
				),
				controls: [
					{type: 'select', propKey: 'transitionType', label: '转场类型', options: [
						{value: 'cut', label: '硬切 Cut'},
						{value: 'zoom', label: '缩放 Zoom'},
						{value: 'slide', label: '滑动 Slide'},
						{value: 'fade', label: '淡入 Fade'},
					]},
					{type: 'slider', propKey: 'transitionFrames', label: '转场帧数', min: 1, max: 15, step: 1, suffix: 'f'},
					{type: 'slider', propKey: 'kenBurnsAmount', label: 'Ken Burns 缩放量', min: 0, max: 20, step: 1, suffix: '%'},
					{type: 'slider', propKey: 'playbackRate', label: '播放速度', min: 25, max: 400, step: 25, suffix: '%'},
					{type: 'color', propKey: 'flashColor', label: '闪光颜色'},
				],
				resetDefaults: {
					transitionType: 'zoom', transitionFrames: 6,
					kenBurnsAmount: 8, playbackRate: 100, flashColor: '#ffffff',
				},
			},
			{
				id: 'media',
				label: '素材',
				icon: React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
					React.createElement('rect', {x: 2, y: 2, width: 20, height: 20, rx: 2}),
					React.createElement('circle', {cx: 8, cy: 8, r: 2}),
					React.createElement('path', {d: 'M21 15l-5-5L5 21'}),
				),
				controls: clipControls,
				resetDefaults: clipResetDefaults,
			},
			{
				id: 'bg',
				label: '背景',
				icon: React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
					React.createElement('rect', {x: 3, y: 3, width: 18, height: 18, rx: 2}),
					React.createElement('path', {d: 'M3 9h18'}),
					React.createElement('path', {d: 'M9 3v18'}),
				),
				controls: bgTabControls,
				resetDefaults: bgTabDefaults,
			},
			{
				id: 'filter',
				label: '滤镜',
				icon: React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
					React.createElement('circle', {cx: 12, cy: 12, r: 10}),
					React.createElement('path', {d: 'M12 2a10 10 0 0110 10'}),
					React.createElement('path', {d: 'M12 2a10 10 0 00-10 10'}),
				),
				controls: videoFilterControls,
				resetDefaults: {...videoFilterDefaults},
			},
		],
		panels: [],
	},
};

export default definition;
export {RapidMontage, rapidMontageSchema} from './RapidMontage';
export type {RapidMontageProps} from './RapidMontage';
