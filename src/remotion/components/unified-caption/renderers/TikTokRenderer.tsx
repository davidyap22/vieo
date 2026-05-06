import {spring} from 'remotion';
import type {TikTokCaptionPage} from '../types';
import type {StyleOverrides} from '../types';

interface Props {
	page: TikTokCaptionPage;
	currentTimeMs: number;
	frame: number;
	fps: number;
	positionY: number;
	styleOverrides?: StyleOverrides;
}

export const TikTokRenderer: React.FC<Props> = ({page, currentTimeMs, frame, fps, positionY, styleOverrides}) => {
	const fontSize = styleOverrides?.fontSize ?? 80;
	const highlightColor = styleOverrides?.highlight !== false ? '#00FF00' : (styleOverrides?.color ?? '#00FF00');
	const baseColor = styleOverrides?.color ?? '#FFFFFF';
	const strokeColor = styleOverrides?.strokeColor ?? '#000000';
	const strokeWidth = styleOverrides?.strokeWidth ?? 8;
	const shadowBlur = styleOverrides?.shadowBlur ?? 12;
	const shadowColor = styleOverrides?.shadowColor ?? 'rgba(0,0,0,0.8)';
	const fontWeight = styleOverrides?.fontWeight ?? 900;
	const fontFamily = styleOverrides?.fontFamily
		? `"${styleOverrides.fontFamily}", "Noto Sans SC", "PingFang SC", sans-serif`
		: '"Inter", "Noto Sans SC", "PingFang SC", sans-serif';

	return (
		<div
			style={{
				position: 'absolute',
				left: 0,
				right: 0,
				top: `${positionY}%`,
				display: 'flex',
				justifyContent: 'center',
				flexWrap: 'wrap',
				gap: 12,
				padding: '0 40px',
			}}
		>
			{page.tokens.map((token, tokenIdx) => {
				const isActive = currentTimeMs >= token.fromMs && currentTimeMs < token.toMs;
				const isFuture = currentTimeMs < token.fromMs;

				let animScale = 1;
				if (isActive) {
					const tokenStartFrame = (token.fromMs / 1000) * fps;
					const s = spring({
						frame: frame - tokenStartFrame,
						fps,
						config: {damping: 12, stiffness: 200, mass: 0.5},
					});
					animScale = 0.85 + s * 0.15;
				}

				const color = isActive ? highlightColor : baseColor;
				const opacity = isFuture ? 0.6 : 1;

				return (
					<span
						key={tokenIdx}
						style={{
							fontSize,
							fontWeight,
							fontFamily,
							fontStyle: styleOverrides?.fontStyle ?? 'normal',
							color,
							opacity,
							WebkitTextStroke: `${strokeWidth}px ${strokeColor}`,
							paintOrder: 'stroke fill',
							textShadow: `0 4px ${shadowBlur}px ${shadowColor}`,
							transform: `scale(${animScale})`,
							display: 'inline-block',
							transition: !isFuture && !isActive ? 'color 0.1s' : undefined,
						}}
					>
						{token.text}
					</span>
				);
			})}
		</div>
	);
};
