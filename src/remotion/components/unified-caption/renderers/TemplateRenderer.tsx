import {interpolate, spring} from 'remotion';
import type {TemplateCaptionPage} from '../types';
import type {UnifiedCaptionPage, StyleOverrides} from '../types';

interface Props {
	page: TemplateCaptionPage;
	allPages: UnifiedCaptionPage[];
	currentTimeMs: number;
	frame: number;
	fps: number;
	positionY: number;
	styleOverrides?: StyleOverrides;
}

export const TemplateRenderer: React.FC<Props> = ({page, allPages, currentTimeMs, frame, fps, positionY, styleOverrides}) => {
	const fontSize = styleOverrides?.fontSize ?? 80;
	const baseColor = styleOverrides?.color ?? '#FFFFFF';
	const strokeColor = styleOverrides?.strokeColor ?? '#000000';
	const strokeWidth = styleOverrides?.strokeWidth ?? 8;
	const shadowBlur = styleOverrides?.shadowBlur ?? 12;
	const shadowColor = styleOverrides?.shadowColor ?? 'rgba(0,0,0,0.4)';
	const fontWeight = styleOverrides?.fontWeight ?? 900;
	const fontFamily = styleOverrides?.fontFamily
		? `"${styleOverrides.fontFamily}", "Noto Sans SC", sans-serif`
		: '"Noto Serif SC", "Source Han Serif SC", "SimSun", serif';

	// Find previous template page for title+subtitle effect
	const templatePages = allPages.filter((p): p is TemplateCaptionPage => p.style === 'template');
	const currentIdx = templatePages.indexOf(page);
	const prevPage = currentIdx > 0 ? templatePages[currentIdx - 1] : null;

	const textStyle: React.CSSProperties = {
		fontWeight,
		fontFamily,
		fontStyle: styleOverrides?.fontStyle ?? 'normal',
		...(strokeWidth > 0 ? {
			WebkitTextStroke: `${strokeWidth}px ${strokeColor}`,
			paintOrder: 'stroke fill',
		} : {}),
		textShadow: `0 2px ${shadowBlur * 0.5}px ${shadowColor}`,
		textAlign: styleOverrides?.textAlign ?? 'center',
		lineHeight: 1.4,
	};

	const pageStartFrame = (page.startMs / 1000) * fps;
	const revealSpring = spring({
		frame: frame - pageStartFrame,
		fps,
		config: {damping: 14, stiffness: 120, mass: 0.8},
	});

	return (
		<div
			style={{
				position: 'absolute',
				left: 0,
				right: 0,
				top: `${positionY}%`,
				transform: 'translateY(-50%)',
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				gap: 16,
				padding: '0 40px',
			}}
		>
			{prevPage && currentTimeMs >= prevPage.startMs && (
				<div
					style={{
						...textStyle,
						fontSize: fontSize * 0.9,
						opacity: 0.8,
						color: baseColor,
					}}
				>
					{prevPage.text}
				</div>
			)}
			<div
				style={{
					...textStyle,
					clipPath: `inset(0 0 ${interpolate(revealSpring, [0, 1], [100, 0])}% 0)`,
					opacity: interpolate(revealSpring, [0, 1], [0.3, prevPage ? 0.85 : 1]),
					transform: `translateY(${interpolate(revealSpring, [0, 1], [-20, 0])}px)`,
					fontSize: prevPage ? fontSize * 0.85 : fontSize,
					color: baseColor,
				}}
			>
				{page.text}
			</div>
		</div>
	);
};
