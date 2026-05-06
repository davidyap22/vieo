import React from 'react';
import {FootballPrediction, footballPredictionSchema} from './FootballPrediction';
import type {TemplateDefinition} from '@/remotion/types';

function matchTab(n: number) {
	return {
		id: `match${n}`,
		label: `Match ${n}`,
		icon: React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
			React.createElement('circle', {cx: 12, cy: 12, r: 10}),
		),
		controls: [
			{type: 'text' as const, propKey: `home${n}`, label: 'Home Team'},
			{type: 'upload' as const, propKey: `homeLogo${n}`, label: 'Home Logo', accept: 'image/*'},
			{type: 'text' as const, propKey: `score${n}`, label: 'Score (e.g. 2 : 1)'},
			{type: 'text' as const, propKey: `away${n}`, label: 'Away Team'},
			{type: 'upload' as const, propKey: `awayLogo${n}`, label: 'Away Logo', accept: 'image/*'},
			{type: 'text' as const, propKey: `time${n}`, label: 'Kick-off Time'},
		],
	};
}

const definition: TemplateDefinition = {
	id: 'FootballPrediction',
	name: 'Football Prediction Sheet',
	category: 'Sports',
	group: 'football',
	tags: ['Football', 'Prediction', 'Fixtures', 'Match Day'],
	ratio: {width: 1080, height: 1920},
	fps: 30,
	defaultDuration: 150,
	schema: footballPredictionSchema,
	component: FootballPrediction as React.FC<Record<string, unknown>>,
	defaultProps: {
		renderMode: 'preview',
		title: 'Match Day Predictions',
		date: 'Saturday, 12 April 2025',
		bgColor: '#FFFFFF',
		textColor: '#1a1a1a',
		accentColor: '#DC2626',
		dividerColor: '#e5e5e5',
		channelLogo: '',
		channelName: '@YourChannel',
		fixtureCount: 1,
		home1: 'Atletico Madrid', homeLogo1: '', away1: 'Real Madrid', awayLogo1: '', score1: '2 : 1', time1: '15:00',
		home2: 'Roma', homeLogo2: '', away2: 'Hellas Verona', awayLogo2: '', score2: '1 : 0', time2: '18:00',
		home3: 'Newcastle', homeLogo3: '', away3: 'Arsenal', awayLogo3: '', score3: '0 : 2', time3: '20:00',
		home4: 'Barcelona', homeLogo4: '', away4: 'Real Sociedad', awayLogo4: '', score4: '3 : 1', time4: '21:00',
		home5: 'Milan', homeLogo5: '', away5: 'Napoli', awayLogo5: '', score5: '1 : 1', time5: '',
		home6: 'Liverpool', homeLogo6: '', away6: 'Man City', awayLogo6: '', score6: '2 : 0', time6: '',
	},
	mediaFields: ['channelLogo', 'homeLogo1', 'awayLogo1', 'homeLogo2', 'awayLogo2', 'homeLogo3', 'awayLogo3', 'homeLogo4', 'awayLogo4', 'homeLogo5', 'awayLogo5', 'homeLogo6', 'awayLogo6'],
	gradient: 'from-red-600/30 via-orange-500/20 to-amber-500/30',
	accent: '#DC2626',
	previewVideo: '/template_video/FootballPrediction-export.mp4',
	editorConfig: {
		tabs: [
			{
				id: 'content',
				label: 'Content',
				icon: React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
					React.createElement('rect', {x: 2, y: 2, width: 20, height: 20, rx: 2}),
					React.createElement('path', {d: 'M7 7h10M7 12h10M7 17h10'}),
				),
				controls: [
					{type: 'text', propKey: 'title', label: 'Title'},
					{type: 'text', propKey: 'date', label: 'Date'},
					{type: 'slider', propKey: 'fixtureCount', label: 'Number of Fixtures', min: 1, max: 6, step: 1},
				],
			},
			matchTab(1), matchTab(2), matchTab(3), matchTab(4), matchTab(5), matchTab(6),
			{
				id: 'style',
				label: 'Style',
				icon: React.createElement('svg', {width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5},
					React.createElement('circle', {cx: 12, cy: 12, r: 10}),
					React.createElement('path', {d: 'M12 2a10 10 0 0110 10'}),
				),
				controls: [
					{type: 'color', propKey: 'bgColor', label: 'Background'},
					{type: 'color', propKey: 'textColor', label: 'Text Color'},
					{type: 'color', propKey: 'accentColor', label: 'Accent Color'},
					{type: 'color', propKey: 'dividerColor', label: 'Divider Color'},
					{type: 'upload', propKey: 'channelLogo', label: 'Channel Logo', accept: 'image/*'},
					{type: 'text', propKey: 'channelName', label: 'Channel Name'},
				],
			},
		],
		panels: [],
	},
};

export default definition;
export {FootballPrediction, footballPredictionSchema} from './FootballPrediction';
