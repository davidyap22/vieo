import React from 'react';
import type {TemplateDefinition} from '@/remotion/types';
import type {EffectType} from '@/remotion/components/effects';
import {SubEffectTemplate, subEffectTemplateSchema} from './SubEffectTemplate';
import {bgTabControls, bgTabDefaults} from '@/remotion/components';

interface EffectTemplateConfig {
	effectType: EffectType;
	id: string;
	name: string;
	tags: string[];
	gradient: string;
	accent: string;
}

/* ── Shared editor icons (created once) ── */

const textIcon = React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
	React.createElement('path', {d: 'M4 7V4h16v3'}),
	React.createElement('line', {x1: 12, y1: 4, x2: 12, y2: 20}),
	React.createElement('line', {x1: 8, y1: 20, x2: 16, y2: 20}),
);

const strokeIcon = React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
	React.createElement('circle', {cx: 12, cy: 12, r: 10}),
	React.createElement('path', {d: 'M12 8v8'}),
	React.createElement('path', {d: 'M8 12h8'}),
);

const positionIcon = React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
	React.createElement('path', {d: 'M12 2v20M2 12h20'}),
	React.createElement('circle', {cx: 12, cy: 12, r: 3}),
);

const bgIcon = React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
	React.createElement('rect', {x: 3, y: 3, width: 18, height: 18, rx: 2}),
	React.createElement('path', {d: 'M3 9h18'}),
	React.createElement('path', {d: 'M9 3v18'}),
);

/* ── Shared default props ── */

const sharedDefaults = {
	renderMode: 'preview' as const,
	text: '示例文字 Sample',
	fontSize: 80,
	fontFamily: 'inter',
	fontWeight: '900',
	fontStyle: 'normal' as const,
	textDecoration: 'none' as const,
	letterSpacing: 0,
	textAlign: 'center' as const,
	color: '#FFFFFF',
	strokeWidth: 0,
	strokeColor: '#000000',
	shadowBlur: 12,
	shadowColor: 'rgba(0,0,0,0.8)',
	positionY: 50,
	...bgTabDefaults,
};

/* ── Factory ── */

export function createEffectTemplate(config: EffectTemplateConfig): TemplateDefinition {
	return {
		id: config.id,
		name: config.name,
		category: 'Sub Effect',
		group: 'sub-effect',
		tags: config.tags,
		ratio: {width: 1920, height: 1080},
		fps: 30,
		defaultDuration: 90, // 3s
		schema: subEffectTemplateSchema,
		component: SubEffectTemplate as React.FC<Record<string, unknown>>,
		defaultProps: {
			...sharedDefaults,
			effectType: config.effectType,
		},
		mediaFields: ['bgVideoSrc'],
		gradient: config.gradient,
		accent: config.accent,
		editorConfig: {
			tabs: [
				{
					id: 'text',
					label: '文本',
					icon: textIcon,
					controls: [
						{type: 'textarea', propKey: 'text', label: '字幕内容'},
						{type: 'select', propKey: 'fontFamily', label: '字体', options: [
							{value: 'inter', label: 'Inter (默认)'},
							{value: 'notoSerif', label: '宋体 Noto Serif'},
							{value: 'notoSans', label: '黑体 Noto Sans'},
							{value: 'mono', label: '等宽 Mono'},
						]},
						{type: 'slider', propKey: 'fontSize', label: '字号', min: 30, max: 200, suffix: 'px'},
						{type: 'select', propKey: 'fontWeight', label: '字重', options: [
							{value: '400', label: 'Normal'},
							{value: '700', label: 'Bold'},
							{value: '900', label: 'Black'},
						]},
						{type: 'select', propKey: 'fontStyle', label: '斜体', options: [
							{value: 'normal', label: '正常'},
							{value: 'italic', label: '斜体'},
						]},
						{type: 'select', propKey: 'textDecoration', label: '下划线', options: [
							{value: 'none', label: '无'},
							{value: 'underline', label: '下划线'},
						]},
						{type: 'color', propKey: 'color', label: '颜色'},
						{type: 'slider', propKey: 'letterSpacing', label: '字间距', min: 0, max: 30, suffix: 'px'},
						{type: 'select', propKey: 'textAlign', label: '对齐', options: [
							{value: 'left', label: '左对齐'},
							{value: 'center', label: '居中'},
							{value: 'right', label: '右对齐'},
						]},
					],
					resetDefaults: {
						text: '示例文字 Sample', fontFamily: 'inter', fontSize: 80,
						fontWeight: '900', fontStyle: 'normal', textDecoration: 'none',
						color: '#FFFFFF', letterSpacing: 0, textAlign: 'center',
					},
				},
				{
					id: 'stroke',
					label: '描边/阴影',
					icon: strokeIcon,
					controls: [
						{type: 'color', propKey: 'strokeColor', label: '描边颜色'},
						{type: 'slider', propKey: 'strokeWidth', label: '描边宽度', min: 0, max: 20, suffix: 'px'},
						{type: 'slider', propKey: 'shadowBlur', label: '阴影模糊', min: 0, max: 30, suffix: 'px'},
						{type: 'color', propKey: 'shadowColor', label: '阴影颜色'},
					],
					resetDefaults: {
						strokeColor: '#000000', strokeWidth: 0,
						shadowBlur: 12, shadowColor: 'rgba(0,0,0,0.8)',
					},
				},
				{
					id: 'position',
					label: '位置',
					icon: positionIcon,
					controls: [
						{type: 'slider', propKey: 'positionY', label: '垂直位置', min: 10, max: 90, suffix: '%'},
					],
					resetDefaults: {positionY: 50},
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
}
