import React from 'react';
import type {BuiltInEffectType, EffectType, EffectProps} from './types';
import {TypewriterEffect} from './typewriter';
import {FadeInEffect} from './fade-in';
import {RollInEffect} from './roll-in';
import {BounceInEffect} from './bounce-in';
import {BlurRevealEffect} from './blur-reveal';
import {StaggerEffect} from './stagger';
import {CurtainEffect} from './curtain';
import {GlitchEffect} from './glitch';
import {ScaleUpEffect} from './scale-up';
import {DropEffect} from './drop';
import {ShineEffect} from './shine';
import {RotateInEffect} from './rotate-in';
import {DataDrivenEffect} from './data-driven';
import type {CustomEffectPreset} from '@/lib/custom-effects/types';

export type {EffectType, BuiltInEffectType, EffectProps};
export {EFFECT_TYPES, EFFECT_LABELS} from './types';

export const effectMap: Record<BuiltInEffectType, React.FC<EffectProps>> = {
	typewriter: TypewriterEffect,
	fadeIn: FadeInEffect,
	rollIn: RollInEffect,
	bounceIn: BounceInEffect,
	blurReveal: BlurRevealEffect,
	stagger: StaggerEffect,
	curtain: CurtainEffect,
	glitch: GlitchEffect,
	scaleUp: ScaleUpEffect,
	drop: DropEffect,
	shine: ShineEffect,
	rotateIn: RotateInEffect,
};

export function getEffectComponent(
	effectType: EffectType,
	customPresets?: CustomEffectPreset[],
): React.FC<EffectProps> {
	if (effectType in effectMap) {
		return effectMap[effectType as BuiltInEffectType];
	}
	if (effectType.startsWith('custom:') && customPresets) {
		const presetId = effectType.slice(7);
		const preset = customPresets.find((p) => p.id === presetId);
		if (preset) {
			const WrappedComponent: React.FC<EffectProps> = (props) =>
				React.createElement(DataDrivenEffect, {...props, preset});
			WrappedComponent.displayName = `CustomEffect_${presetId}`;
			return WrappedComponent;
		}
	}
	return effectMap.fadeIn;
}
