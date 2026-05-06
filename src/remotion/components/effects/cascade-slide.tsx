import {interpolate, spring} from 'remotion';
import {baseStyle} from './shared';

export interface CascadeSlideStyleOverrides {
	fontFamily?: string;
	fontSize?: number;
	fontWeight?: number;
	fontStyle?: 'normal' | 'italic';
	color?: string;
	letterSpacing?: number;
}

export interface CascadeSlideProps {
	lineA: string;
	lineB: string;
	lineC: string;
	fontSizeA: number;
	fontSizeB?: number;
	fontSizeC?: number;
	colorA?: string;
	colorB?: string;
	colorC?: string;
	frame: number;
	startFrameA: number;
	startFrameB: number;
	startFrameC: number;
	endFrameA?: number;
	endFrameB?: number;
	endFrameC?: number;
	fps: number;
	fontFamily?: string;
	fontWeight?: number;
	fontStyle?: 'normal' | 'italic';
	letterSpacing?: number;
	shadowBlur?: number;
	shadowColor?: string;
	/** Rotation per line (degrees) */
	rotationA?: number;
	rotationB?: number;
	rotationC?: number;
	/** Vertical gap between lines (px) */
	rowGap?: number;
	/** Horizontal offset per line (px) — stagger left/right */
	offsetAX?: number;
	offsetBX?: number;
	offsetCX?: number;
	offsetAY?: number;
	offsetBY?: number;
	offsetCY?: number;
	styleAOverrides?: CascadeSlideStyleOverrides;
	styleBOverrides?: CascadeSlideStyleOverrides;
	styleCOverrides?: CascadeSlideStyleOverrides;
}

// ── Single line that slides down from behind the previous ──
const SlideDownLine: React.FC<{
	text: string;
	style: React.CSSProperties;
	frame: number;
	startFrame: number;
	fps: number;
	rotation: number;
	offsetX: number;
	offsetY: number;
	zIndex: number;
}> = ({text, style, frame, startFrame, fps, rotation, offsetX, offsetY, zIndex}) => {
	const elapsed = frame - startFrame;
	const active = elapsed >= 0;

	const s = active
		? spring({
			frame: Math.max(0, elapsed),
			fps,
			config: {damping: 14, stiffness: 100},
		})
		: 0;

	// Slide from above (negative Y) to resting position (0)
	const translateY = active ? interpolate(s, [0, 1], [-120, 0]) : -120;
	const opacity = active ? interpolate(s, [0, 1], [0, 1]) : 0;

	return (
		<div style={{
			position: 'relative',
			zIndex,
			transform: `translateX(${offsetX}px) translateY(${translateY + offsetY}px) rotate(${rotation}deg)`,
			opacity,
			whiteSpace: 'nowrap',
		}}>
			<span style={style}>{text}</span>
		</div>
	);
};

export const CascadeSlideEffect: React.FC<CascadeSlideProps> = ({
	lineA,
	lineB,
	lineC,
	fontSizeA,
	fontSizeB,
	fontSizeC,
	colorA = '#FFFFFF',
	colorB = '#FFFFFF',
	colorC = '#FFFFFF',
	frame,
	startFrameA,
	startFrameB,
	startFrameC,
	fps,
	fontFamily,
	fontWeight,
	fontStyle,
	letterSpacing,
	shadowBlur,
	shadowColor,
	rotationA = 0,
	rotationB = 0,
	rotationC = 0,
	rowGap = 20,
	offsetAX = 0,
	offsetBX = 0,
	offsetCX = 0,
	offsetAY = 0,
	offsetBY = 0,
	offsetCY = 0,
	styleAOverrides,
	styleBOverrides,
	styleCOverrides,
}) => {
	const resolvedSizeB = fontSizeB ?? fontSizeA;
	const resolvedSizeC = fontSizeC ?? fontSizeA;
	const sharedExtra = {shadowBlur, shadowColor};

	const makeStyle = (
		overrides: CascadeSlideStyleOverrides | undefined,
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
	const sC = makeStyle(styleCOverrides, resolvedSizeC, colorC);

	return (
		<div style={{
			position: 'relative',
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'center',
			gap: rowGap,
		}}>
			{/* A — slides down first, on top (highest z-index) */}
			<SlideDownLine
				text={lineA}
				style={sA}
				frame={frame}
				startFrame={startFrameA}
				fps={fps}
				rotation={rotationA}
				offsetX={offsetAX}
				offsetY={offsetAY}
				zIndex={3}
			/>
			{/* B — slides down from behind A */}
			<SlideDownLine
				text={lineB}
				style={sB}
				frame={frame}
				startFrame={startFrameB}
				fps={fps}
				rotation={rotationB}
				offsetX={offsetBX}
				offsetY={offsetBY}
				zIndex={2}
			/>
			{/* C — slides down from behind B */}
			<SlideDownLine
				text={lineC}
				style={sC}
				frame={frame}
				startFrame={startFrameC}
				fps={fps}
				rotation={rotationC}
				offsetX={offsetCX}
				offsetY={offsetCY}
				zIndex={1}
			/>
		</div>
	);
};
