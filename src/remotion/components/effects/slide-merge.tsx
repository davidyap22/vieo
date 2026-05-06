import {interpolate, spring} from 'remotion';
import {baseStyle} from './shared';

export interface SlideMergeStyleOverrides {
	fontFamily?: string;
	fontSize?: number;
	fontWeight?: number;
	fontStyle?: 'normal' | 'italic';
	color?: string;
	letterSpacing?: number;
}

export interface SlideMergeProps {
	lineA: string;
	lineB: string;
	fontSizeA: number;
	fontSizeB?: number;
	colorA?: string;
	colorB?: string;
	frame: number;
	/** A slides in from left */
	startFrameA: number;
	/** B pops in */
	startFrameB: number;
	/** A & B start tilting + merging into one line */
	mergeStartFrame: number;
	endFrameA?: number;
	endFrameB?: number;
	fps: number;
	fontFamily?: string;
	fontWeight?: number;
	fontStyle?: 'normal' | 'italic';
	letterSpacing?: number;
	shadowBlur?: number;
	shadowColor?: string;
	/** Vertical offset before merge (fraction of fontSize, e.g. 0.5) */
	separationY?: number;
	/** Horizontal spread before merge (px) — A goes left, B goes right */
	spreadX?: number;
	/** Peak tilt angle during merge (degrees) */
	tiltAngle?: number;
	styleAOverrides?: SlideMergeStyleOverrides;
	styleBOverrides?: SlideMergeStyleOverrides;
}

export const SlideMergeEffect: React.FC<SlideMergeProps> = ({
	lineA,
	lineB,
	fontSizeA,
	fontSizeB,
	colorA = '#FFFFFF',
	colorB = '#FFFFFF',
	frame,
	startFrameA,
	startFrameB,
	mergeStartFrame,
	fps,
	fontFamily,
	fontWeight,
	fontStyle,
	letterSpacing,
	shadowBlur,
	shadowColor,
	separationY = 0.5,
	spreadX = 60,
	tiltAngle = 5,
	styleAOverrides,
	styleBOverrides,
}) => {
	const resolvedSizeB = fontSizeB ?? fontSizeA;
	const sharedExtra = {shadowBlur, shadowColor};

	const makeStyle = (
		overrides: SlideMergeStyleOverrides | undefined,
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

	const gapPx = separationY * fontSizeA;

	// ── Phase 1: A slides in from left ──
	const elapsedA = frame - startFrameA;
	const activeA = elapsedA >= 0;
	const springA = activeA
		? spring({frame: Math.max(0, elapsedA), fps, config: {damping: 14, stiffness: 90}})
		: 0;
	const slideAX = activeA ? interpolate(springA, [0, 1], [-600, 0]) : -600;
	const opacityA = activeA ? (springA > 0.05 ? 1 : 0) : 0;

	// ── Phase 2: B pops in ──
	const elapsedB = frame - startFrameB;
	const activeB = elapsedB >= 0;
	const scaleB = activeB ? 1 : 0;
	const opacityB = activeB ? 1 : 0;

	// ── Phase 3: Tilt + Merge into one line ──
	const elapsedMerge = frame - mergeStartFrame;
	const activeMerge = elapsedMerge >= 0;

	const mergeProgress = activeMerge ? Math.min(elapsedMerge / 5, 1) : 0;
	const eased = mergeProgress * mergeProgress * (3 - 2 * mergeProgress); // smoothstep

	const springTilt = eased;
	const springConverge = eased;

	// Tilt peaks then returns to 0
	const tiltCurve = springTilt * (1 - springConverge);
	const rotA = tiltAngle * tiltCurve;
	const rotB = -tiltAngle * tiltCurve;

	// Before merge: A is offset up-left, B is offset down-right
	// After merge: both at translateX(0) translateY(0) → side by side in one row
	const aX = activeMerge
		? interpolate(springConverge, [0, 1], [-spreadX, 0])
		: -spreadX;
	const aY = activeMerge
		? interpolate(springConverge, [0, 1], [-gapPx, 0])
		: -gapPx;
	const bX = activeMerge
		? interpolate(springConverge, [0, 1], [spreadX, 0])
		: spreadX;
	const bY = activeMerge
		? interpolate(springConverge, [0, 1], [gapPx, 0])
		: gapPx;

	return (
		<div style={{
			position: 'relative',
			display: 'flex',
			flexDirection: 'row',
			alignItems: 'center',
			whiteSpace: 'nowrap',
		}}>
			{/* A — slides in, then merges from up-left to inline position */}
			<span style={{
				...sA,
				display: 'inline-block',
				transform: `translateX(${slideAX + aX}px) translateY(${aY}px) rotate(${rotA}deg)`,
				transformOrigin: 'right center',
				opacity: opacityA,
			}}>
				{lineA}
			</span>

			{/* B — pops in, then merges from down-right to inline position */}
			<span style={{
				...sB,
				display: 'inline-block',
				transform: `translateX(${bX}px) translateY(${bY}px) rotate(${rotB}deg) scale(${scaleB})`,
				transformOrigin: 'left center',
				opacity: opacityB,
			}}>
				{lineB}
			</span>
		</div>
	);
};
