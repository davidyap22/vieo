import {interpolate, spring} from 'remotion';
import {baseStyle} from './shared';

export interface SlideShrinkStyleOverrides {
	fontFamily?: string;
	fontSize?: number;
	fontWeight?: number;
	fontStyle?: 'normal' | 'italic';
	color?: string;
	letterSpacing?: number;
}

export interface SlideShrinkProps {
	lineA: string;
	lineB: string;
	fontSizeA: number;
	fontSizeB?: number;
	colorA?: string;
	colorB?: string;
	frame: number;
	/** A slides in from left */
	startFrameA: number;
	/** B appears huge then shrinks */
	startFrameB: number;
	/** B starts shrinking to merge with A */
	shrinkFrame: number;
	fps: number;
	fontFamily?: string;
	fontWeight?: number;
	fontStyle?: 'normal' | 'italic';
	letterSpacing?: number;
	shadowBlur?: number;
	shadowColor?: string;
	/** How big B starts (scale multiplier) */
	bigScale?: number;
	/** A slide distance (px) */
	slideDistance?: number;
	styleAOverrides?: SlideShrinkStyleOverrides;
	styleBOverrides?: SlideShrinkStyleOverrides;
}

export const SlideShrinkEffect: React.FC<SlideShrinkProps> = ({
	lineA,
	lineB,
	fontSizeA,
	fontSizeB,
	colorA = '#F0DFC0',
	colorB = '#F0DFC0',
	frame,
	startFrameA,
	startFrameB,
	shrinkFrame,
	fps,
	fontFamily,
	fontWeight,
	fontStyle,
	letterSpacing,
	shadowBlur,
	shadowColor,
	bigScale = 4,
	slideDistance = 200,
	styleAOverrides,
	styleBOverrides,
}) => {
	const resolvedSizeB = fontSizeB ?? fontSizeA;
	const sharedExtra = {shadowBlur, shadowColor};

	const makeStyle = (
		overrides: SlideShrinkStyleOverrides | undefined,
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

	// ── A: slides from center-left to right ──
	const elapsedA = frame - startFrameA;
	const activeA = elapsedA >= 0;
	const springA = activeA
		? spring({frame: Math.max(0, elapsedA), fps, config: {damping: 14, stiffness: 120}})
		: 0;
	const slideAX = activeA ? interpolate(springA, [0, 1], [-slideDistance, 0]) : -slideDistance;
	const opacityA = activeA ? interpolate(springA, [0, 1], [0, 1]) : 0;

	// ── B: appears huge ──
	const elapsedB = frame - startFrameB;
	const activeB = elapsedB >= 0;
	const springBIn = activeB
		? spring({frame: Math.max(0, elapsedB), fps, config: {damping: 10, stiffness: 80}})
		: 0;
	const opacityB = activeB ? interpolate(springBIn, [0, 1], [0, 1]) : 0;

	// ── B shrinks to normal in 3 frames ──
	const elapsedShrink = frame - shrinkFrame;
	const activeShrink = elapsedShrink >= 0;
	const shrinkProgress = activeShrink ? Math.min(elapsedShrink / 10, 1) : 0;
	const shrinkEased = shrinkProgress * shrinkProgress * (3 - 2 * shrinkProgress); // smoothstep

	// Scale: bigScale → 1
	const scaleB = activeShrink
		? interpolate(shrinkEased, [0, 1], [bigScale, 1])
		: (activeB ? bigScale : bigScale);

	// B opacity during big phase: slightly transparent to not fully block
	const bigOpacity = activeShrink
		? interpolate(shrinkEased, [0, 1], [0.6, 1])
		: 0.6;
	const finalOpacityB = opacityB * bigOpacity;

	return (
		<div style={{
			position: 'relative',
			display: 'flex',
			flexDirection: 'row',
			alignItems: 'baseline',
			whiteSpace: 'nowrap',
		}}>
			{/* A — slides in from left */}
			<span style={{
				...sA,
				display: 'inline-block',
				transform: `translateX(${slideAX}px)`,
				opacity: opacityA,
			}}>
				{lineA}
			</span>

			{/* B — starts huge, shrinks to inline */}
			<span style={{
				...sB,
				display: 'inline-block',
				transform: `scale(${scaleB})`,
				transformOrigin: 'left center',
				opacity: finalOpacityB,
			}}>
				{lineB}
			</span>
		</div>
	);
};
