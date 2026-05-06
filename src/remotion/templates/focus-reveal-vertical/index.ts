import React from 'react';
import {FocusReveal, focusRevealSchema} from '../focus-reveal/FocusReveal';
import type {TemplateDefinition} from '@/remotion/types';
import {bgTabControls, bgTabDefaults} from '@/remotion/components';

const textIcon = React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
	React.createElement('path', {d: 'M4 7V4h16v3'}),
	React.createElement('line', {x1: 12, y1: 4, x2: 12, y2: 20}),
	React.createElement('line', {x1: 8, y1: 20, x2: 16, y2: 20}),
);

const styleIcon = React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
	React.createElement('path', {d: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'}),
);

const animIcon = React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
	React.createElement('path', {d: 'M13 2L3 14h9l-1 8 10-12h-9l1-8z'}),
);

const bgIcon = React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
	React.createElement('rect', {x: 3, y: 3, width: 18, height: 18, rx: 2}),
	React.createElement('path', {d: 'M3 9h18'}),
	React.createElement('path', {d: 'M9 3v18'}),
);

const definition: TemplateDefinition = {
	id: 'FocusRevealVertical',
	name: 'Focus Reveal 9:16',
	category: 'Sub Effect',
	group: 'sub-effect',
	tags: ['聚焦', '模糊', 'focus', 'reveal', '字幕动画', '竖版', '9:16'],
	ratio: {width: 1080, height: 1920},
	fps: 30,
	defaultDuration: 90,
	schema: focusRevealSchema,
	component: FocusReveal as React.FC<Record<string, unknown>>,
	defaultProps: {
		renderMode: 'preview' as const,
		line1Left: '敢于',
		line1Right: '筛选',
		line2: '属于自己的圈子',
		line1FontSize: 90,
		line2FontSize: 75,
		line1Color: '#F0DFC0',
		line2Color: '#FFFFFF',
		fontFamily: 'notoSerif',
		fontWeight: '700',
		letterSpacing: 6,
		lineGap: 10,
		positionX: 50,
		spreadDistance: 45,
		line2Delay: 21,
		blurAmount: 20,
		positionY: 45,
		...bgTabDefaults,
	},
	mediaFields: ['bgVideoSrc'],
	gradient: 'from-amber-600/30 via-stone-500/20 to-zinc-600/30',
	accent: '#d4a574',
	editorConfig: {
		tabs: [
			{
				id: 'text',
				label: '文本',
				icon: textIcon,
				controls: [
					{type: 'text', propKey: 'line1Left', label: '第一行·左'},
					{type: 'text', propKey: 'line1Right', label: '第一行·右'},
					{type: 'textarea', propKey: 'line2', label: '第二行'},
					{type: 'slider', propKey: 'line1FontSize', label: '第一行字号', min: 30, max: 160, suffix: 'px'},
					{type: 'slider', propKey: 'line2FontSize', label: '第二行字号', min: 30, max: 160, suffix: 'px'},
					{type: 'select', propKey: 'fontFamily', label: '字体', options: [
						{value: 'notoSerif', label: '宋体 Noto Serif'},
						{value: 'inter', label: 'Inter'},
						{value: 'notoSans', label: '黑体 Noto Sans'},
						{value: 'mono', label: '等宽 Mono'},
					]},
					{type: 'select', propKey: 'fontWeight', label: '字重', options: [
						{value: '400', label: 'Normal'},
						{value: '700', label: 'Bold'},
						{value: '900', label: 'Black'},
					]},
					{type: 'slider', propKey: 'letterSpacing', label: '字间距', min: 0, max: 30, suffix: 'px'},
				],
				resetDefaults: {
					line1Left: '敢于', line1Right: '筛选', line2: '属于自己的圈子',
					line1FontSize: 90, line2FontSize: 75,
					fontFamily: 'notoSerif', fontWeight: '700', letterSpacing: 6,
				},
			},
			{
				id: 'style',
				label: '样式',
				icon: styleIcon,
				controls: [
					{type: 'color', propKey: 'line1Color', label: '第一行颜色'},
					{type: 'color', propKey: 'line2Color', label: '第二行颜色'},
					{type: 'slider', propKey: 'lineGap', label: '行间距', min: 0, max: 100, suffix: 'px'},
					{type: 'slider', propKey: 'positionX', label: '水平位置', min: 10, max: 90, suffix: '%'},
					{type: 'slider', propKey: 'positionY', label: '垂直位置', min: 10, max: 90, suffix: '%'},
				],
				resetDefaults: {
					line1Color: '#F0DFC0', line2Color: '#FFFFFF',
					lineGap: 10, positionX: 50, positionY: 45,
				},
			},
			{
				id: 'animation',
				label: '动画',
				icon: animIcon,
				controls: [
					{type: 'slider', propKey: 'spreadDistance', label: '展开距离', min: 0, max: 200, suffix: 'px'},
					{type: 'timecode', propKey: 'line2Delay', label: '第二行延迟'},
					{type: 'slider', propKey: 'blurAmount', label: '模糊强度', min: 0, max: 40, suffix: 'px'},
				],
				resetDefaults: {spreadDistance: 45, line2Delay: 21, blurAmount: 20},
			},
			{
				id: 'bg',
				label: '背景',
				icon: bgIcon,
				controls: bgTabControls,
				resetDefaults: bgTabDefaults,
			},
		],
		panels: [],
	},
};

export default definition;
