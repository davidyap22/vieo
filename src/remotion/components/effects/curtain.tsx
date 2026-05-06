import {interpolate, spring} from 'remotion';
import type {EffectProps} from './types';
import {baseStyle} from './shared';

export const CurtainEffect: React.FC<EffectProps> = ({text, fontSize, color, frame, startFrame, fps, strokeWidth, strokeColor, fontFamily, fontWeight, fontStyle, textDecoration, letterSpacing, textAlign, shadowBlur, shadowColor}) => {
	const s = spring({frame: frame - startFrame, fps, config: {damping: 14, stiffness: 100}});
	const clipLeft = interpolate(s, [0, 1], [50, 0]);
	const clipRight = interpolate(s, [0, 1], [50, 0]);

	return (
		<span style={{
			...baseStyle(fontSize, color, strokeWidth, strokeColor, {fontFamily, fontWeight, fontStyle, textDecoration, letterSpacing, textAlign, shadowBlur, shadowColor}),
			clipPath: `inset(0 ${clipRight}% 0 ${clipLeft}%)`,
		}}>
			{text}
		</span>
	);
};
