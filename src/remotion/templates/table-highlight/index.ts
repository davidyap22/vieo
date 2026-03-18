import React from 'react';
import {TableHighlight, tableHighlightSchema} from './TableHighlight';
import type {TemplateDefinition} from '@/remotion/types';
import {videoFilterControls, videoFilterDefaults, bgTabControls, bgTabDefaults} from '@/remotion/components';

const definition: TemplateDefinition = {
	id: 'TableHighlight',
	name: '表格高亮 Table Highlight',
	category: 'Cinematic',
	group: 'xiaolin',
	tags: ['表格', '排名', 'Table', 'Ranking', '高亮'],
	ratio: {width: 1920, height: 1080},
	fps: 30,
	defaultDuration: 300, // 10s
	schema: tableHighlightSchema,
	component: TableHighlight as React.FC<Record<string, unknown>>,
	defaultProps: {
		renderMode: 'preview',
		playbackRate: 100,
		...videoFilterDefaults,
		bgType: 'color',
		bgColor: '#1a1a2e',
		bgGradient: 'linear-gradient(135deg, #1a1a2e, #16213e)',
		bgNoiseSpeed: 0.01,
		bgNoiseColor1: '#1a1a2e',
		bgNoiseColor2: '#333',
		bgVideoSrc: '',
		subtitles: [],
		subtitleFontSize: 48,
		subtitleColor: '#ffffff',
		subtitleBg: 'rgba(0,0,0,0)',
		mainVideoSrc: '',
		mainDurationInFrames: 0,
		tableHeaders: 'Order,Player,Club,Nationality,Points',
		tableData:
			'1|Cristiano Ronaldo|Real Madrid|Portugal|745\n' +
			'2|Lionel Messi|Barcelona|Argentina|316\n' +
			'3|Antoine Griezmann|Atlético Madrid|France|198\n' +
			'4|Luis Suárez|Barcelona|Uruguay|91\n' +
			'5|Neymar|Barcelona|Brazil|68\n' +
			'6|Gareth Bale|Real Madrid|Wales|60\n' +
			'7|Riyad Mahrez|Leicester City|Algeria|20\n' +
			'8|Jamie Vardy|Leicester City|England|11\n' +
			'9|Gianluigi Buffon|Juventus|Italy|8\n' +
			'10|Pepe|Real Madrid|Portugal|8',
		tableAppear: 0,
		tableStyle: 'classic',
		tableWidth: 1100,
		headerBg: '#e8a020',
		headerColor: '#1a1a1a',
		headerFontSize: 28,
		rowBg1: '#ffffff',
		rowBg2: '#f5f5f5',
		rowColor: '#1a1a1a',
		rowFontSize: 26,
		rowHeight: 54,
		borderColor: '#cccccc',
		firstRowBold: true,
		firstRowColor: '#c07000',
		columnWidths: '8,25,25,20,12',
		hlColor: '#e53e3e',
		hlRows: '1',
		hlStartTime: 1,
		hlInterval: 0.3,
		hlSweepDuration: 0.3,
	},
	mediaFields: ['mainVideoSrc', 'bgVideoSrc'],
	gradient: 'from-amber-500/30 via-orange-400/20 to-red-500/30',
	accent: '#e8a020',
	previewVideo: '/template_video/表格高亮 Table Highlight.mp4',
	editorConfig: {
		tabs: [
			{
				id: 'media',
				label: '素材',
				icon: React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
					React.createElement('rect', {x: 2, y: 2, width: 20, height: 20, rx: 2}),
					React.createElement('circle', {cx: 8, cy: 8, r: 2}),
					React.createElement('path', {d: 'M21 15l-5-5L5 21'}),
				),
				controls: [
					{type: 'upload', propKey: 'mainVideoSrc', label: '背景视频（可选）'},
					{type: 'slider', propKey: 'playbackRate', label: '播放速度', min: 25, max: 400, step: 25, suffix: '%'},
				],
				resetDefaults: {playbackRate: 100},
			},
			{
				id: 'data',
				label: '数据',
				icon: React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
					React.createElement('rect', {x: 3, y: 3, width: 18, height: 18, rx: 1}),
					React.createElement('line', {x1: 3, y1: 9, x2: 21, y2: 9}),
					React.createElement('line', {x1: 3, y1: 15, x2: 21, y2: 15}),
					React.createElement('line', {x1: 9, y1: 3, x2: 9, y2: 21}),
				),
				controls: [
					{type: 'table-editor' as const, propKey: 'tableData', label: '表格数据', headersPropKey: 'tableHeaders'},
					{type: 'text', propKey: 'columnWidths', label: '列宽比例（逗号分隔 %）'},
					{type: 'number', propKey: 'tableAppear', label: '出现时间（秒）', step: 0.1},
				],
				resetDefaults: {
					tableHeaders: 'Order,Player,Club,Nationality,Points',
					columnWidths: '8,25,25,20,12',
					tableAppear: 0,
				},
			},
			{
				id: 'position',
				label: '位置',
				icon: React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
					React.createElement('path', {d: 'M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3'}),
					React.createElement('line', {x1: 2, y1: 12, x2: 22, y2: 12}),
					React.createElement('line', {x1: 12, y1: 2, x2: 12, y2: 22}),
				),
				controls: [
					{type: 'slider', propKey: 'tableWidth', label: '表格宽度', min: 600, max: 1800, suffix: 'px'},
				],
				resetDefaults: {tableWidth: 1100},
			},
			{
				id: 'style',
				label: '样式',
				icon: React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
					React.createElement('path', {d: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'}),
				),
				controls: [
					{type: 'select', propKey: 'tableStyle', label: '表格样式', options: [
						{value: 'classic', label: '经典（金色）'},
						{value: 'tech', label: '科技（蓝色）'},
						{value: 'dark', label: '暗黑（黑金）'},
						{value: 'minimal', label: '简约（浅色）'},
						{value: 'custom', label: '自定义'},
					]},
					{type: 'color', propKey: 'headerBg', label: '表头背景'},
					{type: 'color', propKey: 'headerColor', label: '表头文字'},
					{type: 'slider', propKey: 'headerFontSize', label: '表头字号', min: 16, max: 48, suffix: 'px'},
					{type: 'color', propKey: 'rowBg1', label: '奇数行背景'},
					{type: 'color', propKey: 'rowBg2', label: '偶数行背景'},
					{type: 'color', propKey: 'rowColor', label: '行文字颜色'},
					{type: 'slider', propKey: 'rowFontSize', label: '行字号', min: 14, max: 40, suffix: 'px'},
					{type: 'slider', propKey: 'rowHeight', label: '行高', min: 30, max: 80, suffix: 'px'},
					{type: 'color', propKey: 'borderColor', label: '边框颜色'},
					{type: 'color', propKey: 'firstRowColor', label: '第一行文字颜色'},
				],
				resetDefaults: {
					tableStyle: 'classic',
					headerBg: '#e8a020', headerColor: '#1a1a1a', headerFontSize: 28,
					rowBg1: '#ffffff', rowBg2: '#f5f5f5', rowColor: '#1a1a1a',
					rowFontSize: 26, rowHeight: 54, borderColor: '#cccccc',
					firstRowColor: '#c07000',
				},
			},
			{
				id: 'highlight',
				label: '高亮',
				icon: React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
					React.createElement('rect', {x: 3, y: 8, width: 18, height: 8, rx: 1}),
					React.createElement('path', {d: 'M7 12h10', strokeWidth: 2}),
				),
				controls: [
					{type: 'text', propKey: 'hlRows', label: '高亮行（逗号分隔，如 1,3,5）'},
					{type: 'number', propKey: 'hlStartTime', label: '开始时间（秒）', step: 0.1},
					{type: 'number', propKey: 'hlInterval', label: '行间隔（秒）', step: 0.05},
					{type: 'number', propKey: 'hlSweepDuration', label: '扫描速度（秒）', step: 0.05},
					{type: 'color', propKey: 'hlColor', label: '高亮颜色'},
				],
				resetDefaults: {
					hlRows: '1', hlStartTime: 1, hlInterval: 0.3,
					hlSweepDuration: 0.3, hlColor: '#e53e3e',
				},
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
export {TableHighlight, tableHighlightSchema} from './TableHighlight';
export type {TableHighlightProps} from './TableHighlight';
