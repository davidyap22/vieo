import React from 'react';
import {TableHighlight, tableHighlightSchema} from './TableHighlight';
import type {TemplateDefinition} from '@/remotion/types';
import {videoFilterControls, videoFilterDefaults, bgTabControls, bgTabDefaults} from '@/remotion/components';

const definition: TemplateDefinition = {
	id: 'TableHighlight',
	name: 'Table Highlight',
	category: 'Cinematic',
	group: 'xiaolin',
	tags: ['Table', 'Ranking', 'Table', 'Ranking', 'Highlight'],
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
		bgVideoStartFrom: 0,
		bgVideoEndAt: 0,
		bgVideoMuted: false,
		subtitles: [],
		subtitleFontSize: 48,
		subtitleColor: '#ffffff',
		subtitleBg: 'rgba(0,0,0,0)',
		mainVideoSrc: '',
		mainVideoStartFrom: 0,
		mainVideoEndAt: 0,
		mainVideoMuted: false,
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
				label: 'Media',
				icon: React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
					React.createElement('rect', {x: 2, y: 2, width: 20, height: 20, rx: 2}),
					React.createElement('circle', {cx: 8, cy: 8, r: 2}),
					React.createElement('path', {d: 'M21 15l-5-5L5 21'}),
				),
				controls: [
					{type: 'upload', propKey: 'mainVideoSrc', label: 'Background Video (Optional)'},
					{type: 'videoTrim', propKey: 'mainVideoStartFrom', label: 'Select Range', videoPropKey: 'mainVideoSrc', endPropKey: 'mainVideoEndAt'},
					{type: 'videoMute', propKey: 'mainVideoMuted', label: 'Mute Main Video'},
					{type: 'slider', propKey: 'playbackRate', label: 'Playback Speed', min: 25, max: 400, step: 25, suffix: '%'},
				],
				resetDefaults: {playbackRate: 100},
			},
			{
				id: 'data',
				label: 'Data',
				icon: React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
					React.createElement('rect', {x: 3, y: 3, width: 18, height: 18, rx: 1}),
					React.createElement('line', {x1: 3, y1: 9, x2: 21, y2: 9}),
					React.createElement('line', {x1: 3, y1: 15, x2: 21, y2: 15}),
					React.createElement('line', {x1: 9, y1: 3, x2: 9, y2: 21}),
				),
				controls: [
					{type: 'table-editor' as const, propKey: 'tableData', label: 'Table Data', headersPropKey: 'tableHeaders'},
					{type: 'text', propKey: 'columnWidths', label: 'Column Width Ratio (comma-sep %)'},
					{type: 'number', propKey: 'tableAppear', label: 'Appear Time (s)', step: 0.1},
				],
				resetDefaults: {
					tableHeaders: 'Order,Player,Club,Nationality,Points',
					columnWidths: '8,25,25,20,12',
					tableAppear: 0,
				},
			},
			{
				id: 'position',
				label: 'Position',
				icon: React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
					React.createElement('path', {d: 'M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3'}),
					React.createElement('line', {x1: 2, y1: 12, x2: 22, y2: 12}),
					React.createElement('line', {x1: 12, y1: 2, x2: 12, y2: 22}),
				),
				controls: [
					{type: 'slider', propKey: 'tableWidth', label: 'Table Width', min: 600, max: 1800, suffix: 'px'},
				],
				resetDefaults: {tableWidth: 1100},
			},
			{
				id: 'style',
				label: 'Style',
				icon: React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
					React.createElement('path', {d: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'}),
				),
				controls: [
					{type: 'select', propKey: 'tableStyle', label: 'Table Style', options: [
						{value: 'classic', label: 'Classic (Gold)'},
						{value: 'tech', label: 'Tech (Blue)'},
						{value: 'dark', label: 'Dark (Black Gold)'},
						{value: 'minimal', label: 'Minimal (Light)'},
						{value: 'custom', label: 'Custom'},
					]},
					{type: 'color', propKey: 'headerBg', label: 'Header Background'},
					{type: 'color', propKey: 'headerColor', label: 'Header Text'},
					{type: 'slider', propKey: 'headerFontSize', label: 'Header Font Size', min: 16, max: 48, suffix: 'px'},
					{type: 'color', propKey: 'rowBg1', label: 'Odd Row Background'},
					{type: 'color', propKey: 'rowBg2', label: 'Even Row Background'},
					{type: 'color', propKey: 'rowColor', label: 'Row Text Color'},
					{type: 'slider', propKey: 'rowFontSize', label: 'Row Font Size', min: 14, max: 40, suffix: 'px'},
					{type: 'slider', propKey: 'rowHeight', label: 'Row Height', min: 30, max: 80, suffix: 'px'},
					{type: 'color', propKey: 'borderColor', label: 'Border Color'},
					{type: 'color', propKey: 'firstRowColor', label: 'First Row Text Color'},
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
				label: 'Highlight',
				icon: React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
					React.createElement('rect', {x: 3, y: 8, width: 18, height: 8, rx: 1}),
					React.createElement('path', {d: 'M7 12h10', strokeWidth: 2}),
				),
				controls: [
					{type: 'text', propKey: 'hlRows', label: 'Highlight Rows (comma-sep, e.g. 1,3,5)'},
					{type: 'number', propKey: 'hlStartTime', label: 'Start Time (s)', step: 0.1},
					{type: 'number', propKey: 'hlInterval', label: 'Row Interval (s)', step: 0.05},
					{type: 'number', propKey: 'hlSweepDuration', label: 'Sweep Speed (s)', step: 0.05},
					{type: 'color', propKey: 'hlColor', label: 'Highlight Color'},
				],
				resetDefaults: {
					hlRows: '1', hlStartTime: 1, hlInterval: 0.3,
					hlSweepDuration: 0.3, hlColor: '#e53e3e',
				},
			},
			{
				id: 'bg',
				label: 'Background',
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
				label: 'Filter',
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
