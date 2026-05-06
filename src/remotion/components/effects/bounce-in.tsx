import {interpolate, spring} from 'remotion';
import type {EffectProps} from './types';
import {baseStyle} from './shared';

export const BounceInEffect: React.FC<EffectProps> = ({text, fontSize, color, frame, startFrame, fps, strokeWidth, strokeColor, fontFamily, fontWeight, fontStyle, textDecoration, letterSpacing, textAlign, shadowBlur, shadowColor}) => {
	const s = spring({frame: frame - startFrame, fps, config: {damping: 8, stiffness: 200}});
	const scale = interpolate(s, [0, 1], [0.3, 1]);
	const y = interpolate(s, [0, 1], [60, 0]);

	return (
		<span style={{
			...baseStyle(fontSize, color, strokeWidth, strokeColor, {fontFamily, fontWeight, fontStyle, textDecoration, letterSpacing, textAlign, shadowBlur, shadowColor}),
			transform: `scale(${scale}) translateY(${y}px)`,
		}}>
			{text}
		</span>
	);
};
