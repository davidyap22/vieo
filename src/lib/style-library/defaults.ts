import type {StyleVisual, StyleTiming, StyleAIRules, StyleLibrary} from './types';

export const DEFAULT_VISUAL: StyleVisual = {
	fontSize: 80,
	color: '#FFFFFF',
	strokeWidth: 4,
	strokeColor: '#000000',
	fontFamily: 'notoSans',
	fontWeight: 700,
	fontStyle: 'normal',
	letterSpacing: 0,
	textAlign: 'center',
	shadowBlur: 12,
	shadowColor: 'rgba(0,0,0,0.8)',
	highlight: false,
};

export const DEFAULT_TIMING: StyleTiming = {
	maxChars: 20,
	lineLimit: 2,
	entranceDurationMs: 300,
	holdMs: 800,
	exitDurationMs: 200,
};

export const DEFAULT_AI_RULES: StyleAIRules = {
	useFor: [],
	avoidFor: [],
	emotionTags: [],
	sentenceRoles: [],
};

export const INITIAL_LIBRARY: StyleLibrary = {
	version: 1,
	baseDefaults: DEFAULT_VISUAL,
	styles: [],
};
