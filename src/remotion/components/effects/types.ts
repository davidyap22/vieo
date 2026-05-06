export type BuiltInEffectType =
	| 'typewriter' | 'fadeIn' | 'rollIn' | 'bounceIn'
	| 'blurReveal' | 'stagger' | 'curtain' | 'glitch'
	| 'scaleUp' | 'drop' | 'shine' | 'rotateIn';

export type EffectType = BuiltInEffectType | `custom:${string}`;

export const EFFECT_TYPES: BuiltInEffectType[] = [
	'typewriter', 'fadeIn', 'rollIn', 'bounceIn',
	'blurReveal', 'stagger', 'curtain', 'glitch',
	'scaleUp', 'drop', 'shine', 'rotateIn',
];

export const EFFECT_LABELS: Record<BuiltInEffectType, string> = {
	typewriter: 'Typewriter',
	fadeIn: 'Fade In',
	rollIn: 'Roll In',
	bounceIn: 'Bounce In',
	blurReveal: 'Blur Reveal',
	stagger: 'Stagger',
	curtain: 'Curtain',
	glitch: 'Glitch',
	scaleUp: 'Scale Up',
	drop: 'Drop',
	shine: 'Shine',
	rotateIn: 'Rotate In',
};

export interface EffectProps {
	text: string;
	fontSize: number;
	color: string;
	frame: number;
	startFrame: number;
	fps: number;
	strokeWidth?: number;
	strokeColor?: string;
	fontFamily?: string;
	fontWeight?: number;
	fontStyle?: 'normal' | 'italic';
	textDecoration?: 'none' | 'underline';
	letterSpacing?: number;
	textAlign?: 'left' | 'center' | 'right';
	shadowBlur?: number;
	shadowColor?: string;
}
