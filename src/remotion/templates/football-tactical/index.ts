import React from 'react';
import {FootballTactical, footballTacticalSchema} from './FootballTactical';
import type {TemplateDefinition} from '@/remotion/types';

const definition: TemplateDefinition = {
	id: 'FootballTactical',
	name: 'Football Tactical Board',
	category: 'Sports',
	group: 'football',
	tags: ['Football', 'Tactics', 'Formation', '2D'],
	ratio: {width: 1080, height: 1920},
	fps: 30,
	defaultDuration: 150,
	schema: footballTacticalSchema,
	component: FootballTactical as React.FC<Record<string, unknown>>,
	defaultProps: {
		renderMode: 'preview',
		title: '4-2-3-1 Formation',
		subtitle: 'Attacking Phase',
		teamColor: '#FF4444',
		opponentColor: '#FFFFFF',
		pitchColor: '#1a3a1a',
		lineColor: 'rgba(255,255,255,0.2)',
		showFormationLines: true,
		showNumbers: true,
	},
	mediaFields: [],
	gradient: 'from-emerald-600/30 via-green-500/20 to-teal-500/30',
	accent: '#10b981',
	editorConfig: {
		tabs: [
			{
				id: 'content',
				label: 'Content',
				icon: React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
					React.createElement('rect', {x: 2, y: 2, width: 20, height: 20, rx: 2}),
					React.createElement('circle', {cx: 12, cy: 12, r: 3}),
				),
				controls: [
					{type: 'text', propKey: 'title', label: 'Title'},
					{type: 'text', propKey: 'subtitle', label: 'Subtitle'},
				],
			},
			{
				id: 'style',
				label: 'Style',
				icon: React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
					React.createElement('circle', {cx: 12, cy: 12, r: 10}),
					React.createElement('path', {d: 'M12 2a10 10 0 0110 10'}),
				),
				controls: [
					{type: 'color', propKey: 'teamColor', label: 'Team Color'},
					{type: 'color', propKey: 'opponentColor', label: 'Opponent Color'},
					{type: 'color', propKey: 'pitchColor', label: 'Pitch Color'},
					{type: 'color-grid', propKey: 'pitchColor', label: 'Pitch Presets', options: [
						{value: '#1a3a1a'}, {value: '#0d2b0d'}, {value: '#1a2a1a'}, {value: '#0f1f0f'}, {value: '#1a1a2e'},
						{value: '#111111'}, {value: '#1a1a1a'}, {value: '#0a0a0a'}, {value: '#2d1a1a'}, {value: '#1a2a3a'},
					]},
				],
			},
		],
		panels: [],
	},
};

export default definition;
export {FootballTactical, footballTacticalSchema} from './FootballTactical';
