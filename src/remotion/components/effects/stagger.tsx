import {interpolate, spring} from 'remotion';
import type {EffectProps} from './types';
import {baseStyle} from './shared';

export const StaggerEffect: React.FC<EffectProps> = ({text, fontSize, color, frame, startFrame, fps, strokeWidth, strokeColor, fontFamily, fontWeight, fontStyle, textDecoration, letterSpacing, textAlign, shadowBlur, shadowColor}) => {
	const chars = text.split('');

	return (
		<span style={baseStyle(fontSize, color, strokeWidth, strokeColor, {fontFamily, fontWeight, fontStyle, textDecoration, letterSpacing, textAlign, shadowBlur, shadowColor})}>
			{chars.map((ch, i) => {
				const delay = i * 2;
				const localFrame = frame - startFrame - delay;
				if (localFrame < 0) return <span key={i} style={{opacity: 0}}>{ch}</span>;

				const s = spring({frame: localFrame, fps, config: {damping: 12, stiffness: 180}});
				const y = interpolate(s, [0, 1], [30, 0]);
				const opacity = interpolate(s, [0, 1], [0, 1]);

				return (
					<span key={i} style={{
						display: 'inline-block',
						transform: `translateY(${y}px)`,
						opacity,
					}}>
						{ch === ' ' ? '\u00A0' : ch}
					</span>
				);
			})}
		</span>
	);
};
