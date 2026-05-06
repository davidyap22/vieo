import {interpolate, spring} from 'remotion';
import type {FocusRevealCaptionPage} from '../types';
import type {StyleOverrides} from '../types';

const FONT_MAP: Record<string, string> = {
	inter: '"Inter", "Noto Sans SC", "PingFang SC", sans-serif',
	notoSerif: '"Noto Serif SC", "STSong", serif',
	notoSans: '"Noto Sans SC", "PingFang SC", sans-serif',
	mono: '"JetBrains Mono", "SF Mono", monospace',
};

interface Props {
	page: FocusRevealCaptionPage;
	localFrame: number;
	fps: number;
	styleOverrides?: StyleOverrides;
}

export const FocusRevealRenderer: React.FC<Props> = ({page, localFrame, fps, styleOverrides}) => {
	const fontSize = styleOverrides?.fontSize ?? 90;
	const fontSize2 = Math.round(fontSize * 0.83);
	const color1 = styleOverrides?.color ?? '#F0DFC0';
	const color2 = '#FFFFFF';
	const fontFamily = styleOverrides?.fontFamily ?? 'notoSerif';
	const fontWeight = styleOverrides?.fontWeight ?? 700;
	const letterSpacing = styleOverrides?.letterSpacing ?? 6;
	const spreadDistance = 45;
	const blurAmount = 20;
	const shadowBlur = styleOverrides?.shadowBlur ?? 16;
	const shadowColor = styleOverrides?.shadowColor ?? 'rgba(0,0,0,0.6)';
	const fontStyle = styleOverrides?.fontStyle ?? 'normal';

	const resolvedFont = FONT_MAP[fontFamily] ?? FONT_MAP.notoSerif;

	const s = spring({frame: Math.max(0, localFrame), fps, config: {damping: 18, stiffness: 80}});
	const opacity = interpolate(s, [0, 1], [0, 1]);
	const blur = interpolate(s, [0, 1], [blurAmount, 0]);
	const scale = interpolate(s, [0, 1], [0.85, 1]);
	const leftX = interpolate(s, [0, 1], [spreadDistance, 0]);
	const rightX = interpolate(s, [0, 1], [-spreadDistance, 0]);

	// Line 2 slide-down animation (delayed)
	const s2 = spring({frame: Math.max(0, localFrame - 6), fps, config: {damping: 16, stiffness: 90}});
	const line2Opacity = interpolate(s2, [0, 1], [0, 1]);
	const line2Y = interpolate(s2, [0, 1], [-15, 0]);

	const baseTextStyle: React.CSSProperties = {
		fontFamily: resolvedFont,
		fontSize,
		fontWeight,
		fontStyle,
		color: color1,
		letterSpacing: `${letterSpacing}px`,
		textShadow: `0 4px ${shadowBlur}px ${shadowColor}`,
		whiteSpace: 'nowrap',
		display: 'inline-block',
	};

	return (
		<div
			style={{
				position: 'absolute',
				left: '50%',
				top: '45%',
				transform: 'translate(-50%, -50%)',
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				opacity,
				filter: `blur(${blur}px)`,
			}}
		>
			<div style={{transform: `scale(${scale})`, display: 'flex', alignItems: 'baseline'}}>
				{page.line1Left && (
					<span style={{...baseTextStyle, transform: `translateX(${leftX}px)`}}>
						{page.line1Left}
					</span>
				)}
				{page.line1Right && (
					<span style={{...baseTextStyle, transform: `translateX(${rightX}px)`}}>
						{page.line1Right}
					</span>
				)}
			</div>
			{page.line2 && (
				<div
					style={{
						fontFamily: resolvedFont,
						fontSize: fontSize2,
						fontWeight,
						fontStyle,
						color: color2,
						letterSpacing: `${letterSpacing}px`,
						textShadow: `0 4px ${shadowBlur}px ${shadowColor}`,
						opacity: line2Opacity,
						transform: `translateY(${line2Y}px)`,
						marginTop: 12,
					}}
				>
					{page.line2}
				</div>
			)}
		</div>
	);
};
