import {interpolate, spring} from 'remotion';
import type {EffectProps} from './types';
import {baseStyle} from './shared';
import type {CustomEffectPreset} from '@/lib/custom-effects/types';

interface DataDrivenProps extends EffectProps {
	preset: CustomEffectPreset;
}

function computeStyle(s: number, preset: CustomEffectPreset): React.CSSProperties {
	const transforms: string[] = [];

	if (preset.translateX.enabled) {
		transforms.push(`translateX(${interpolate(s, [0, 1], [preset.translateX.from, preset.translateX.to])}px)`);
	}
	if (preset.translateY.enabled) {
		transforms.push(`translateY(${interpolate(s, [0, 1], [preset.translateY.from, preset.translateY.to])}px)`);
	}
	if (preset.scale.enabled) {
		transforms.push(`scale(${interpolate(s, [0, 1], [preset.scale.from, preset.scale.to])})`);
	}
	if (preset.rotate.enabled) {
		transforms.push(`rotate(${interpolate(s, [0, 1], [preset.rotate.from, preset.rotate.to])}deg)`);
	}

	const css: React.CSSProperties = {};

	if (transforms.length > 0) {
		css.transform = transforms.join(' ');
	}
	if (preset.opacity.enabled) {
		css.opacity = interpolate(s, [0, 1], [preset.opacity.from, preset.opacity.to]);
	}
	if (preset.blur.enabled) {
		css.filter = `blur(${interpolate(s, [0, 1], [preset.blur.from, preset.blur.to])}px)`;
	}
	if (preset.rotate.enabled || preset.scale.enabled) {
		css.transformOrigin = 'center center';
	}

	return css;
}

export const DataDrivenEffect: React.FC<DataDrivenProps> = ({
	text, fontSize, color, frame, startFrame, fps,
	strokeWidth, strokeColor, fontFamily, fontWeight, fontStyle,
	textDecoration, letterSpacing, textAlign, shadowBlur, shadowColor,
	preset,
}) => {
	const base = baseStyle(fontSize, color, strokeWidth, strokeColor, {
		fontFamily, fontWeight, fontStyle, textDecoration, letterSpacing, textAlign, shadowBlur, shadowColor,
	});
	const springConfig = {
		damping: preset.spring.damping,
		stiffness: preset.spring.stiffness,
		mass: preset.spring.mass,
	};

	if (preset.mode === 'perCharacter') {
		const chars = text.split('');
		return (
			<span style={base}>
				{chars.map((ch, i) => {
					const delay = i * preset.charDelay;
					const localFrame = frame - startFrame - delay;
					if (localFrame < 0) {
						return <span key={i} style={{opacity: 0, display: 'inline-block'}}>{ch === ' ' ? '\u00A0' : ch}</span>;
					}
					const s = spring({frame: localFrame, fps, config: springConfig});
					const animStyle = computeStyle(s, preset);
					return (
						<span key={i} style={{display: 'inline-block', ...animStyle}}>
							{ch === ' ' ? '\u00A0' : ch}
						</span>
					);
				})}
			</span>
		);
	}

	// Whole-text mode
	const s = spring({frame: frame - startFrame, fps, config: springConfig});
	const animStyle = computeStyle(s, preset);

	return (
		<span style={{...base, ...animStyle}}>
			{text}
		</span>
	);
};
