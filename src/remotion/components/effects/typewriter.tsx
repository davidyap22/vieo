import type {EffectProps} from './types';
import {baseStyle} from './shared';

export const TypewriterEffect: React.FC<EffectProps> = ({text, fontSize, color, frame, startFrame, strokeWidth, strokeColor, fontFamily, fontWeight, fontStyle, textDecoration, letterSpacing, textAlign, shadowBlur, shadowColor}) => {
	const chars = text.split('');
	const elapsed = frame - startFrame;
	const visibleCount = Math.min(chars.length, Math.floor(elapsed / 2));

	return (
		<span style={baseStyle(fontSize, color, strokeWidth, strokeColor, {fontFamily, fontWeight, fontStyle, textDecoration, letterSpacing, textAlign, shadowBlur, shadowColor})}>
			{chars.map((ch, i) => (
				<span key={i} style={{opacity: i < visibleCount ? 1 : 0}}>
					{ch}
				</span>
			))}
			{visibleCount < chars.length && elapsed % 6 < 3 && (
				<span style={{opacity: 0.8}}>|</span>
			)}
		</span>
	);
};
