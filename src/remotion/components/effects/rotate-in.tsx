import {interpolate, spring} from 'remotion';
import type {EffectProps} from './types';
import {baseStyle} from './shared';

export const RotateInEffect: React.FC<EffectProps> = ({text, fontSize, color, frame, startFrame, fps, strokeWidth, strokeColor, fontFamily, fontWeight, fontStyle, textDecoration, letterSpacing, textAlign, shadowBlur, shadowColor}) => {
	const s = spring({frame: frame - startFrame, fps, config: {damping: 10, stiffness: 140}});
	const rotate = interpolate(s, [0, 1], [-90, 0]);
	const scale = interpolate(s, [0, 1], [0.5, 1]);
	const opacity = interpolate(s, [0, 1], [0, 1]);

	return (
		<span style={{
			...baseStyle(fontSize, color, strokeWidth, strokeColor, {fontFamily, fontWeight, fontStyle, textDecoration, letterSpacing, textAlign, shadowBlur, shadowColor}),
			transform: `rotate(${rotate}deg) scale(${scale})`,
			opacity,
			transformOrigin: 'center center',
		}}>
			{text}
		</span>
	);
};
