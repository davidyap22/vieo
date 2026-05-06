import {interpolate, spring} from 'remotion';
import type {EffectProps} from './types';
import {baseStyle} from './shared';

export const FadeInEffect: React.FC<EffectProps> = ({text, fontSize, color, frame, startFrame, fps, strokeWidth, strokeColor, fontFamily, fontWeight, fontStyle, textDecoration, letterSpacing, textAlign, shadowBlur, shadowColor}) => {
	const s = spring({frame: frame - startFrame, fps, config: {damping: 20, stiffness: 80}});
	const opacity = interpolate(s, [0, 1], [0, 1]);
	const y = interpolate(s, [0, 1], [20, 0]);

	return (
		<span style={{
			...baseStyle(fontSize, color, strokeWidth, strokeColor, {fontFamily, fontWeight, fontStyle, textDecoration, letterSpacing, textAlign, shadowBlur, shadowColor}),
			opacity,
			transform: `translateY(${y}px)`,
		}}>
			{text}
		</span>
	);
};
