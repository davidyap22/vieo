import type {CustomEffectPreset} from './types';

const off = {enabled: false, from: 0, to: 0};

function builtIn(id: string, name: string, partial: Partial<CustomEffectPreset>): CustomEffectPreset {
	return {
		id,
		name,
		builtIn: true,
		translateX: off,
		translateY: off,
		scale: {enabled: false, from: 1, to: 1},
		rotate: off,
		opacity: {enabled: false, from: 1, to: 1},
		blur: off,
		spring: {damping: 20, stiffness: 80, mass: 1},
		mode: 'whole',
		charDelay: 2,
		...partial,
	};
}

/** The 10 parametric built-in effects expressed as preset data */
export const BUILT_IN_PRESETS: CustomEffectPreset[] = [
	builtIn('fadeIn', 'Fade In', {
		translateY: {enabled: true, from: 20, to: 0},
		opacity: {enabled: true, from: 0, to: 1},
		spring: {damping: 20, stiffness: 80, mass: 1},
	}),
	builtIn('rollIn', 'Roll In', {
		translateY: {enabled: true, from: 80, to: 0},
		opacity: {enabled: true, from: 0, to: 1},
		spring: {damping: 14, stiffness: 120, mass: 1},
	}),
	builtIn('bounceIn', 'Bounce In', {
		translateY: {enabled: true, from: 60, to: 0},
		scale: {enabled: true, from: 0.3, to: 1},
		spring: {damping: 8, stiffness: 200, mass: 1},
	}),
	builtIn('blurReveal', 'Blur Reveal', {
		blur: {enabled: true, from: 20, to: 0},
		opacity: {enabled: true, from: 0, to: 1},
		spring: {damping: 16, stiffness: 100, mass: 1},
	}),
	builtIn('stagger', 'Stagger', {
		translateY: {enabled: true, from: 30, to: 0},
		opacity: {enabled: true, from: 0, to: 1},
		spring: {damping: 12, stiffness: 180, mass: 1},
		mode: 'perCharacter',
		charDelay: 2,
	}),
	builtIn('scaleUp', 'Scale Up', {
		scale: {enabled: true, from: 0, to: 1},
		opacity: {enabled: true, from: 0, to: 1},
		spring: {damping: 10, stiffness: 160, mass: 1},
	}),
	builtIn('drop', 'Drop', {
		translateY: {enabled: true, from: -120, to: 0},
		opacity: {enabled: true, from: 0, to: 1},
		spring: {damping: 8, stiffness: 120, mass: 1.2},
	}),
	builtIn('rotateIn', 'Rotate In', {
		rotate: {enabled: true, from: -90, to: 0},
		scale: {enabled: true, from: 0.5, to: 1},
		opacity: {enabled: true, from: 0, to: 1},
		spring: {damping: 10, stiffness: 140, mass: 1},
	}),
	builtIn('typewriter', 'Typewriter', {
		opacity: {enabled: true, from: 0, to: 1},
		spring: {damping: 20, stiffness: 200, mass: 1},
		mode: 'perCharacter',
		charDelay: 3,
	}),
	builtIn('curtain', 'Curtain', {
		opacity: {enabled: true, from: 0, to: 1},
		spring: {damping: 14, stiffness: 100, mass: 1},
	}),
];

/** glitch and shine are non-parametric (frame math / gradient sweeps) */
export const NON_PARAMETRIC_EFFECTS = ['glitch', 'shine'] as const;
