import {interpolate, spring} from 'remotion';
import {baseStyle} from './shared';

export interface CenterBurstStyleOverrides {
	fontFamily?: string;
	fontSize?: number;
	fontWeight?: number;
	fontStyle?: 'normal' | 'italic';
	color?: string;
	letterSpacing?: number;
}

export interface CenterBurstProps {
	lineA: string;
	lineB: string;
	lineC: string;
	lineD: string;
	fontSizeA: number;
	fontSizeB?: number;
	fontSizeC?: number;
	fontSizeD?: number;
	colorA?: string;
	colorB?: string;
	colorC?: string;
	colorD?: string;
	frame: number;
	/** A shoots out from center */
	startFrameA: number;
	startFrameB: number;
	startFrameC: number;
	/** All return to center */
	returnFrame: number;
	/** D pops up */
	startFrameD: number;
	fps: number;
	fontFamily?: string;
	fontWeight?: number;
	fontStyle?: 'normal' | 'italic';
	letterSpacing?: number;
	shadowBlur?: number;
	shadowColor?: string;
	/** Endpoint positions for A/B/C (% of container) */
	posA?: {x: number; y: number};
	posB?: {x: number; y: number};
	posC?: {x: number; y: number};
	/** Center point position (%) */
	center?: {x: number; y: number};
	/** Line color */
	lineColor?: string;
	/** Return duration in frames */
	returnDuration?: number;
	/** Show guide lines */
	showLines?: boolean;
	styleAOverrides?: CenterBurstStyleOverrides;
	styleBOverrides?: CenterBurstStyleOverrides;
	styleCOverrides?: CenterBurstStyleOverrides;
	styleDOverrides?: CenterBurstStyleOverrides;
}

export const CenterBurstEffect: React.FC<CenterBurstProps> = ({
	lineA,
	lineB,
	lineC,
	lineD,
	fontSizeA,
	fontSizeB,
	fontSizeC,
	fontSizeD,
	colorA = '#F0DFC0',
	colorB = '#F0DFC0',
	colorC = '#F0DFC0',
	colorD = '#FFFFFF',
	frame,
	startFrameA,
	startFrameB,
	startFrameC,
	returnFrame,
	startFrameD,
	fps,
	fontFamily,
	fontWeight,
	fontStyle,
	letterSpacing,
	shadowBlur,
	shadowColor,
	posA = {x: 35, y: 25},
	posB = {x: 70, y: 30},
	posC = {x: 50, y: 78},
	center = {x: 50, y: 50},
	lineColor = '#8B2020',
	returnDuration = 15,
	showLines = true,
	styleAOverrides,
	styleBOverrides,
	styleCOverrides,
	styleDOverrides,
}) => {
	const resolvedSizeB = fontSizeB ?? fontSizeA;
	const resolvedSizeC = fontSizeC ?? fontSizeA;
	const resolvedSizeD = fontSizeD ?? fontSizeA;
	const sharedExtra = {shadowBlur, shadowColor};

	const makeStyle = (
		overrides: CenterBurstStyleOverrides | undefined,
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
	const sD = makeStyle(styleDOverrides, resolvedSizeD, colorD);

	// Helper: compute position & opacity for a line that shoots out then returns
	const computeLine = (startFrame: number, endPos: {x: number; y: number}) => {
		const elapsed = frame - startFrame;
		const active = elapsed >= 0;

		// Shoot out phase
		const shootSpring = active
			? spring({frame: Math.max(0, elapsed), fps, config: {damping: 14, stiffness: 120}})
			: 0;

		// Return phase
		const returnElapsed = frame - returnFrame;
		const returning = returnElapsed >= 0;
		const returnProgress = returning ? Math.min(returnElapsed / returnDuration, 1) : 0;
		const returnEased = returnProgress * returnProgress; // ease-in

		// Position: center → endpoint → center
		let progress = active ? shootSpring : 0;
		if (returning) {
			progress = 1 - returnEased;
		}

		const x = center.x + (endPos.x - center.x) * progress;
		const y = center.y + (endPos.y - center.y) * progress;

		// Opacity: 0 before start, 1 when out, fade during return
		let opacity = active ? 1 : 0;
		if (returning) {
			opacity = 1 - returnEased;
		}

		// After fully returned, hide
		if (returning && returnProgress >= 1) {
			opacity = 0;
		}

		return {x, y, opacity};
	};

	const a = computeLine(startFrameA, posA);
	const b = computeLine(startFrameB, posB);
	const c = computeLine(startFrameC, posC);

	// D: pop up after return
	const elapsedD = frame - startFrameD;
	const activeD = elapsedD >= 0;
	const springD = activeD
		? spring({frame: Math.max(0, elapsedD), fps, config: {damping: 8, stiffness: 150, mass: 0.8}})
		: 0;
	const scaleD = activeD ? interpolate(springD, [0, 1], [0.3, 1]) : 0;
	const opacityD = activeD ? interpolate(springD, [0, 1], [0, 1]) : 0;

	// Line visibility: show from first shoot until return complete
	const linesVisible = frame >= startFrameA && (frame < returnFrame + returnDuration);
	const lineOpacity = linesVisible ? (frame >= returnFrame ? 1 - Math.min((frame - returnFrame) / returnDuration, 1) : 1) : 0;

	return (
		<div style={{
			position: 'absolute',
			inset: 0,
		}}>
			{/* Guide lines from center to endpoints */}
			{showLines && lineOpacity > 0 && (
				<svg style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
					{[posA, posB, posC].map((pos, i) => (
						<line
							key={i}
							x1={`${center.x}%`}
							y1={`${center.y}%`}
							x2={`${pos.x}%`}
							y2={`${pos.y}%`}
							stroke={lineColor}
							strokeWidth={3}
							opacity={lineOpacity * 0.8}
						/>
					))}
					{/* Center circle */}
					<circle
						cx={`${center.x}%`}
						cy={`${center.y}%`}
						r={8}
						fill="none"
						stroke={lineColor}
						strokeWidth={2.5}
						opacity={lineOpacity}
					/>
				</svg>
			)}

			{/* A */}
			<div style={{
				position: 'absolute',
				left: `${a.x}%`,
				top: `${a.y}%`,
				transform: 'translate(-50%, -50%)',
				opacity: a.opacity,
				whiteSpace: 'nowrap',
			}}>
				<span style={sA}>{lineA}</span>
			</div>

			{/* B */}
			<div style={{
				position: 'absolute',
				left: `${b.x}%`,
				top: `${b.y}%`,
				transform: 'translate(-50%, -50%)',
				opacity: b.opacity,
				whiteSpace: 'nowrap',
			}}>
				<span style={sB}>{lineB}</span>
			</div>

			{/* C */}
			<div style={{
				position: 'absolute',
				left: `${c.x}%`,
				top: `${c.y}%`,
				transform: 'translate(-50%, -50%)',
				opacity: c.opacity,
				whiteSpace: 'nowrap',
			}}>
				<span style={sC}>{lineC}</span>
			</div>

			{/* D — pop up at center */}
			<div style={{
				position: 'absolute',
				left: `${center.x}%`,
				top: `${center.y}%`,
				transform: `translate(-50%, -50%) scale(${scaleD})`,
				opacity: opacityD,
				whiteSpace: 'nowrap',
			}}>
				<span style={sD}>{lineD}</span>
			</div>
		</div>
	);
};
