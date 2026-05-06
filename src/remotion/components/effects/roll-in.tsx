import {interpolate, spring} from 'remotion';
import type {EffectProps} from './types';
import {baseStyle} from './shared';

export const RollInEffect: React.FC<EffectProps> = ({text, fontSize, color, frame, startFrame, fps, strokeWidth, strokeColor, fontFamily, fontWeight, fontStyle, textDecoration, letterSpacing, textAlign, shadowBlur, shadowColor}) => {
	const s = spring({frame: frame - startFrame, fps, config: {damping: 14, stiffness: 120}});
	const y = interpolate(s, [0, 1], [80, 0]);
	const opacity = interpolate(s, [0, 1], [0, 1]);

	return (
		<span style={{
			...baseStyle(fontSize, color, strokeWidth, strokeColor, {fontFamily, fontWeight, fontStyle, textDecoration, letterSpacing, textAlign, shadowBlur, shadowColor}),
			transform: `translateY(${y}px)`,
			opacity,
			clipPath: `inset(0 0 ${interpolate(s, [0, 1], [100, 0])}% 0)`,
		}}>
			{text}
		</span>
	);
};
