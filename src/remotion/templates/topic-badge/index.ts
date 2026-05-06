import React from 'react';
import {TopicBadge, topicBadgeSchema} from './TopicBadge';
import type {TemplateDefinition} from '@/remotion/types';
import {videoFilterDefaults, bgTabControls, bgTabDefaults} from '@/remotion/components';

const definition: TemplateDefinition = {
	id: 'TopicBadge',
	name: 'Topic Badge',
	category: 'Social Media',
	group: 'xiaolin',
	tags: ['Label', 'Topic', 'Topic', 'Badge', 'Card'],
	ratio: {width: 1920, height: 1080},
	fps: 30,
	defaultDuration: 300,
	schema: topicBadgeSchema,
	component: TopicBadge as React.FC<Record<string, unknown>>,
	defaultProps: {
		renderMode: 'preview',
		playbackRate: 100,
		...videoFilterDefaults,
		subtitles: [],
		subtitleFontSize: 40,
		subtitleColor: '#ffffff',
		subtitleBg: 'rgba(0,0,0,0.6)',
		category: '8 FUNCTIONS',
		titleCn: '第一功能',
		titleEn: 'FIRST FUNCTION',
		badgeText: 'NI',
		badgeImageSrc: '',
		badgeImageStartFrom: 0,
		badgeImageEndAt: 0,
		badgeImageMuted: false,
		bgColor: '#0a0e1a',
		cardBgColor: 'rgba(10, 14, 30, 0.9)',
		cardBorderColor: 'rgba(100, 100, 140, 0.4)',
		accentColor: '#5b5d8e',
		textColor: '#e0e0f0',
		categoryBgColor: 'rgba(70, 70, 120, 0.6)',
	},
	mediaFields: ['badgeImageSrc'],
	gradient: 'from-indigo-600/20 via-slate-500/20 to-purple-600/30',
	accent: '#6366f1',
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
					{type: 'upload', propKey: 'badgeImageSrc', label: 'Badge Image (Optional)'},
					{type: 'videoTrim', propKey: 'badgeImageStartFrom', label: 'Select Range', videoPropKey: 'badgeImageSrc', endPropKey: 'badgeImageEndAt'},
					{type: 'videoMute', propKey: 'badgeImageMuted', label: 'Mute Badge'},
				],
				resetDefaults: {},
			},
			{
				id: 'text',
				label: 'Text',
				icon: React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
					React.createElement('path', {d: 'M4 7V4h16v3'}),
					React.createElement('path', {d: 'M9 20h6'}),
					React.createElement('path', {d: 'M12 4v16'}),
				),
				controls: [
					{type: 'text', propKey: 'category', label: 'Category Label'},
					{type: 'text', propKey: 'titleCn', label: 'Chinese Title'},
					{type: 'text', propKey: 'titleEn', label: 'English Subtitle'},
					{type: 'text', propKey: 'badgeText', label: 'Badge Text'},
				],
				resetDefaults: {category: '8 FUNCTIONS', titleCn: '第一功能', titleEn: 'FIRST FUNCTION', badgeText: 'NI'},
			},
			{
				id: 'style',
				label: 'Style',
				icon: React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
					React.createElement('path', {d: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'}),
				),
				controls: [
					{type: 'color', propKey: 'bgColor', label: 'Background Color'},
					{type: 'color', propKey: 'accentColor', label: 'Accent Color'},
					{type: 'color', propKey: 'textColor', label: 'Text Color'},
					{type: 'color', propKey: 'cardBorderColor', label: 'Border Color'},
					{type: 'color', propKey: 'categoryBgColor', label: 'Label Background'},
				],
				resetDefaults: {bgColor: '#0a0e1a', accentColor: '#5b5d8e', textColor: '#e0e0f0', cardBorderColor: 'rgba(100, 100, 140, 0.4)', categoryBgColor: 'rgba(70, 70, 120, 0.6)'},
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
			],
		panels: [],
	},
};

export default definition;
export {TopicBadge, topicBadgeSchema} from './TopicBadge';
export type {TopicBadgeProps} from './TopicBadge';
