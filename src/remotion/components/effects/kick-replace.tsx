import {interpolate, spring} from 'remotion';
import {baseStyle} from './shared';

export interface KickReplaceStyleOverrides {
	fontFamily?: string;
	fontSize?: number;
	fontWeight?: number;
	fontStyle?: 'normal' | 'italic';
	color?: string;
	letterSpacing?: number;
}

export interface KickReplaceProps {
	lineA: string;
	lineB: string;
	fontSizeA: number;
	fontSizeB?: number;
	colorA?: string;
	colorB?: string;
	frame: number;
	/** A appears */
	startFrameA: number;
	/** B slides down, kicks A away */
	startFrameB: number;
	fps: number;
	fontFamily?: string;
	fontWeight?: number;
	fontStyle?: 'normal' | 'italic';
	letterSpacing?: number;
	shadowBlur?: number;
	shadowColor?: string;
	/** A zoom scale */
	zoomScaleA?: number;
	/** How fast A gets kicked down (frames) */
	kickDuration?: number;
	styleAOverrides?: KickReplaceStyleOverrides;
	styleBOverrides?: KickReplaceStyleOverrides;
}

export const KickReplaceEffect: React.FC<KickReplaceProps> = ({
	lineA,
	lineB,
	fontSizeA,
	fontSizeB,
	colorA = '#F0DFC0',
	colorB = '#F0DFC0',
	frame,
	startFrameA,
	startFrameB,
	fps,
	fontFamily,
	fontWeight,
	fontStyle,
	letterSpacing,
	shadowBlur,
	shadowColor,
	zoomScaleA = 1.15,
	kickDuration = 10,
	styleAOverrides,
	styleBOverrides,
}) => {
	const resolvedSizeB = fontSizeB ?? fontSizeA;
	const sharedExtra = {shadowBlur, shadowColor};

	const makeStyle = (
		overrides: KickReplaceStyleOverrides | undefined,
		size: number,
		color: string,
	) => {
		return baseStyle(
			overrides?.fontSize ?? size,
			overrides?.color ?? color,
			undefined, undefined,
			{
				fontFamily: overrides?.fontFamily ?? fontFamily,
				fontWeight: overrides?.fontWeight ?? fontWeight,
				fontStyle: overrides?.fontStyle ?? fontStyle,
				letterSpacing: overrides?.letterSpacing ?? letterSpacing,
				...sharedExtra,
			},
		);
	};

	const sA = makeStyle(styleAOverrides, fontSizeA, colorA);
	const sB = makeStyle(styleBOverrides, resolvedSizeB, colorB);

	// ── A: appears with slight zoom ──
	const elapsedA = frame - startFrameA;
	const activeA = elapsedA >= 0;
	const springAIn = activeA
		? spring({frame: Math.max(0, elapsedA), fps, config: {damping: 14, stiffness: 120}})
		: 0;

	// A zoom: scales from 0.9 to zoomScaleA
	const scaleAIn = activeA ? interpolate(springAIn, [0, 1], [0.9, zoomScaleA]) : 0.9;
	const opacityAIn = activeA ? interpolate(springAIn, [0, 1], [0, 1]) : 0;

	// ── B kicks A: B slides from above, A gets pushed down ──
	const elapsedB = frame - startFrameB;
	const activeB = elapsedB >= 0;

	// B slides down from above
	const springBIn = activeB
		? spring({frame: Math.max(0, elapsedB), fps, config: {damping: 12, stiffness: 150}})
		: 0;
	const bY = activeB ? interpolate(springBIn, [0, 1], [-300, 0]) : -300;
	const opacityB = activeB ? interpolate(springBIn, [0, 1], [0, 1]) : 0;

	// A gets kicked down and fades out
	const kickProgress = activeB ? Math.min(elapsedB / kickDuration, 1) : 0;
	const kickEased = kickProgress * kickProgress; // ease-in (accelerating fall)
	const aKickY = kickEased * 400;
	const aKickOpacity = 1 - kickEased;
	const aKickScale = interpolate(kickEased, [0, 1], [zoomScaleA, 0.7]);

	// Final A state
	const finalScaleA = activeB ? aKickScale : scaleAIn;
	const finalOpacityA = activeB ? (opacityAIn * aKickOpacity) : opacityAIn;
	const finalAY = activeB ? aKickY : 0;

	return (
		<div style={{
			position: 'relative',
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'center',
			whiteSpace: 'nowrap',
		}}>
			{/* B — slides down from above to center */}
			<div style={{
				transform: `translateY(${bY}px)`,
				opacity: opacityB,
				zIndex: 2,
			}}>
				<span style={sB}>{lineB}</span>
			</div>

			{/* A — starts at center, gets kicked down */}
			<div style={{
				position: 'absolute',
				top: 0,
				transform: `translateY(${finalAY}px) scale(${finalScaleA})`,
				opacity: finalOpacityA,
				zIndex: 1,
			}}>
				<span style={sA}>{lineA}</span>
			</div>
		</div>
	);
};
