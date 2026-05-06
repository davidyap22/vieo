import {interpolate, spring} from 'remotion';
import type {EffectProps} from './types';
import {baseStyle} from './shared';

export const BlurRevealEffect: React.FC<EffectProps> = ({text, fontSize, color, frame, startFrame, fps, strokeWidth, strokeColor, fontFamily, fontWeight, fontStyle, textDecoration, letterSpacing, textAlign, shadowBlur, shadowColor}) => {
	const s = spring({frame: frame - startFrame, fps, config: {damping: 16, stiffness: 100}});
	const blur = interpolate(s, [0, 1], [20, 0]);
	const opacity = interpolate(s, [0, 1], [0, 1]);

	return (
		<span style={{
			...baseStyle(fontSize, color, strokeWidth, strokeColor, {fontFamily, fontWeight, fontStyle, textDecoration, letterSpacing, textAlign, shadowBlur, shadowColor}),
			filter: `blur(${blur}px)`,
			opacity,
		}}>
			{text}
		</span>
	);
};
