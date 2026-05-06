import type {EffectProps} from './types';
import {baseStyle} from './shared';

export const GlitchEffect: React.FC<EffectProps> = ({text, fontSize, color, frame, startFrame, strokeWidth, strokeColor, fontFamily, fontWeight, fontStyle, textDecoration, letterSpacing, textAlign, shadowBlur, shadowColor}) => {
	const elapsed = frame - startFrame;
	const shaking = elapsed < 8;
	const offsetX = shaking ? Math.sin(elapsed * 5) * 8 : 0;
	const offsetY = shaking ? Math.cos(elapsed * 7) * 4 : 0;
	const extra = {fontFamily, fontWeight, fontStyle, textDecoration, letterSpacing, textAlign, shadowBlur, shadowColor} as const;

	return (
		<span style={{
			...baseStyle(fontSize, color, strokeWidth, strokeColor, extra),
			position: 'relative',
			display: 'inline-block',
		}}>
			{/* Red offset layer */}
			{shaking && (
				<span style={{
					...baseStyle(fontSize, color, strokeWidth, strokeColor, extra),
					position: 'absolute',
					left: 0,
					top: 0,
					color: 'rgba(255,0,0,0.7)',
					transform: `translate(${offsetX * 0.6}px, ${-offsetY * 0.4}px)`,
					mixBlendMode: 'screen',
				}}>
					{text}
				</span>
			)}
			{/* Blue offset layer */}
			{shaking && (
				<span style={{
					...baseStyle(fontSize, color, strokeWidth, strokeColor, extra),
					position: 'absolute',
					left: 0,
					top: 0,
					color: 'rgba(0,100,255,0.7)',
					transform: `translate(${-offsetX * 0.6}px, ${offsetY * 0.4}px)`,
					mixBlendMode: 'screen',
				}}>
					{text}
				</span>
			)}
			{/* Main text */}
			<span style={{
				position: 'relative',
				transform: `translate(${offsetX}px, ${offsetY}px)`,
				display: 'inline-block',
			}}>
				{text}
			</span>
		</span>
	);
};
