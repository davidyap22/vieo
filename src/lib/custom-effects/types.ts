export interface AnimatedProperty {
	enabled: boolean;
	from: number;
	to: number;
}

export interface CustomEffectPreset {
	id: string;
	name: string;
	builtIn: boolean;

	// 6 animatable properties
	translateX: AnimatedProperty;
	translateY: AnimatedProperty;
	scale: AnimatedProperty;
	rotate: AnimatedProperty;
	opacity: AnimatedProperty;
	blur: AnimatedProperty;

	// Spring config
	spring: {damping: number; stiffness: number; mass: number};

	// Mode
	mode: 'whole' | 'perCharacter';
	charDelay: number;
}

export interface CustomEffectsFile {
	version: 1;
	presets: CustomEffectPreset[];
}

export const ANIMATABLE_PROPERTIES = [
	'translateX', 'translateY', 'scale', 'rotate', 'opacity', 'blur',
] as const;

export type AnimatablePropertyName = (typeof ANIMATABLE_PROPERTIES)[number];

export const PROPERTY_LABELS: Record<AnimatablePropertyName, string> = {
	translateX: 'Translate X',
	translateY: 'Translate Y',
	scale: 'Scale',
	rotate: 'Rotate',
	opacity: 'Opacity',
	blur: 'Blur',
};

export const PROPERTY_UNITS: Record<AnimatablePropertyName, string> = {
	translateX: 'px',
	translateY: 'px',
	scale: '',
	rotate: 'deg',
	opacity: '',
	blur: 'px',
};

export function defaultAnimatedProperty(): AnimatedProperty {
	return {enabled: false, from: 0, to: 0};
}

export function defaultPreset(): CustomEffectPreset {
	return {
		id: '',
		name: 'New Effect',
		builtIn: false,
		translateX: {enabled: false, from: 0, to: 0},
		translateY: {enabled: true, from: 20, to: 0},
		scale: {enabled: false, from: 1, to: 1},
		rotate: {enabled: false, from: 0, to: 0},
		opacity: {enabled: true, from: 0, to: 1},
		blur: {enabled: false, from: 0, to: 0},
		spring: {damping: 20, stiffness: 80, mass: 1},
		mode: 'whole',
		charDelay: 2,
	};
}
