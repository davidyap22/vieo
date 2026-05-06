import {interpolate, spring} from 'remotion';
import type {EffectProps} from './types';
import {baseStyle} from './shared';

export const ShineEffect: React.FC<EffectProps> = ({text, fontSize, color, frame, startFrame, fps, strokeWidth, strokeColor, fontFamily, fontWeight, fontStyle, textDecoration, letterSpacing, textAlign, shadowBlur, shadowColor}) => {
	const s = spring({frame: frame - startFrame, fps, config: {damping: 20, stiffness: 80}});
	const opacity = interpolate(s, [0, 1], [0, 1]);

	// Shine sweep position: from -100% to 200% over ~20 frames after appearing
	const elapsed = frame - startFrame;
	const sweepProgress = Math.min(1, elapsed / 20);
	const shineX = interpolate(sweepProgress, [0, 1], [-100, 200]);

	return (
		<span style={{
			...baseStyle(fontSize, color, strokeWidth, strokeColor, {fontFamily, fontWeight, fontStyle, textDecoration, letterSpacing, textAlign, shadowBlur, shadowColor}),
			opacity,
			position: 'relative',
			overflow: 'hidden',
			display: 'inline-block',
		}}>
			{text}
			<span style={{
				position: 'absolute',
				top: 0,
				left: 0,
				right: 0,
				bottom: 0,
				background: `linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.4) 50%, transparent 60%)`,
				backgroundSize: '200% 100%',
				backgroundPosition: `${shineX}% 0`,
				pointerEvents: 'none',
			}} />
		</span>
	);
};
