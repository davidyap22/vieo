import type {EffectType} from '@/remotion/components/effects/types';
import type {CaptionStyle} from '@/remotion/components/unified-caption/types';

/** Visual properties — aligned with EffectProps */
export interface StyleVisual {
	fontSize: number;
	color: string;
	strokeWidth: number;
	strokeColor: string;
	fontFamily: string;
	fontWeight: number;
	fontStyle: 'normal' | 'italic';
	letterSpacing: number;
	textAlign: 'left' | 'center' | 'right';
	shadowBlur: number;
	shadowColor: string;
	highlight: boolean;
}

/** Animation / renderer */
export interface StyleMotion {
	captionStyle: CaptionStyle;
	effectType?: EffectType;
}

/** AI selection rules */
export interface StyleAIRules {
	useFor: string[];
	avoidFor: string[];
	emotionTags: string[];
	sentenceRoles: string[];
}

/** Timing constraints */
export interface StyleTiming {
	maxChars: number;
	lineLimit: number;
	entranceDurationMs: number;
	holdMs: number;
	exitDurationMs: number;
}

/** Single subtitle style */
export interface SubtitleStyle {
	styleId: string;
	styleName: string;
	visual: StyleVisual;
	motion: StyleMotion;
	aiRules: StyleAIRules;
	timing: StyleTiming;
}

/** Complete Library file structure */
export interface StyleLibrary {
	version: 1;
	baseDefaults: StyleVisual;
	styles: SubtitleStyle[];
}
