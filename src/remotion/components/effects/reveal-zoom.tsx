import {interpolate, spring} from 'remotion';
import {baseStyle} from './shared';

export interface RevealZoomStyleOverrides {
	fontFamily?: string;
	fontSize?: number;
	fontWeight?: number;
	fontStyle?: 'normal' | 'italic';
	color?: string;
	letterSpacing?: number;
}

export interface RevealZoomProps {
	lineA: string;
	lineB: string;
	fontSizeA: number;
	fontSizeB?: number;
	colorA?: string;
	colorB?: string;
	frame: number;
	/** A reveals from left */
	startFrameA: number;
	/** B slides in from right */
	startFrameB: number;
	/** A zooms up, B dims */
	zoomStartFrame: number;
	fps: number;
	fontFamily?: string;
	fontWeight?: number;
	fontStyle?: 'normal' | 'italic';
	letterSpacing?: number;
	shadowBlur?: number;
	shadowColor?: string;
	/** How much A scales up during zoom phase */
	zoomScale?: number;
	/** B opacity after zoom */
	dimOpacity?: number;
	/** Horizontal spread before zoom (px) */
	spreadX?: number;
	/** Vertical spread before zoom (px) */
	spreadY?: number;
	styleAOverrides?: RevealZoomStyleOverrides;
	styleBOverrides?: RevealZoomStyleOverrides;
}

export const RevealZoomEffect: React.FC<RevealZoomProps> = ({
	lineA,
	lineB,
	fontSizeA,
	fontSizeB,
	colorA = '#F0DFC0',
	colorB = '#F0DFC0',
	frame,
	startFrameA,
	startFrameB,
	zoomStartFrame,
	fps,
	fontFamily,
	fontWeight,
	fontStyle,
	letterSpacing,
	shadowBlur,
	shadowColor,
	zoomScale = 1.6,
	dimOpacity = 0.5,
	spreadX = 80,
	spreadY = 30,
	styleAOverrides,
	styleBOverrides,
}) => {
	const resolvedSizeB = fontSizeB ?? fontSizeA;
	const sharedExtra = {shadowBlur, shadowColor};

	const makeStyle = (
		overrides: RevealZoomStyleOverrides | undefined,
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

	// ── Phase 1: A reveals from left (clip-path) ──
	const elapsedA = frame - startFrameA;
	const activeA = elapsedA >= 0;
	const springA = activeA
		? spring({frame: Math.max(0, elapsedA), fps, config: {damping: 14, stiffness: 200}})
		: 0;
	const clipRightA = activeA ? interpolate(springA, [0, 1], [100, 0]) : 100;
	const opacityA = activeA ? 1 : 0;

	// ── Phase 2: B slides in from right ──
	const elapsedB = frame - startFrameB;
	const activeB = elapsedB >= 0;
	const springB = activeB
		? spring({frame: Math.max(0, elapsedB), fps, config: {damping: 14, stiffness: 180}})
		: 0;
	const slideBX = activeB ? interpolate(springB, [0, 1], [400, 0]) : 400;
	const opacityB = activeB ? interpolate(springB, [0, 1], [0, 1]) : 0;

	// ── Phase 3: Zoom A + dim B + converge ──
	const elapsedZoom = frame - zoomStartFrame;
	const activeZoom = elapsedZoom >= 0;
	const springZoom = activeZoom
		? spring({frame: Math.max(0, elapsedZoom), fps, config: {damping: 14, stiffness: 160}})
		: 0;

	// A scales up
	const scaleA = activeZoom
		? interpolate(springZoom, [0, 1], [1, zoomScale])
		: 1;

	// B dims
	const currentOpacityB = activeZoom
		? interpolate(springZoom, [0, 1], [1, dimOpacity])
		: 1;

	// A position: starts offset top-left, converges to inline during zoom
	const aX = activeZoom
		? interpolate(springZoom, [0, 1], [-spreadX, 0])
		: -spreadX;
	const aY = activeZoom
		? interpolate(springZoom, [0, 1], [-spreadY, 0])
		: -spreadY;
	// B stays in place — only dims, does not move
	const bX = spreadX;
	const bY = spreadY;

	return (
		<div style={{
			position: 'relative',
			display: 'flex',
			flexDirection: 'row',
			alignItems: 'baseline',
			whiteSpace: 'nowrap',
		}}>
			{/* A — reveals from left, then zooms up */}
			<span style={{
				...sA,
				display: 'inline-block',
				clipPath: `inset(0 ${clipRightA}% 0 0)`,
				transform: `translateX(${aX}px) translateY(${aY}px) scale(${scaleA})`,
				transformOrigin: 'right baseline',
				opacity: opacityA,
			}}>
				{lineA}
			</span>

			{/* B — slides from right, then dims */}
			<span style={{
				...sB,
				display: 'inline-block',
				transform: `translateX(${slideBX + bX}px) translateY(${bY}px)`,
				opacity: opacityB * currentOpacityB,
			}}>
				{lineB}
			</span>
		</div>
	);
};
