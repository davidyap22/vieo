import {interpolate, spring} from 'remotion';
import {baseStyle} from './shared';

export interface SplitRevealStyleOverrides {
	fontFamily?: string;
	fontSize?: number;
	fontWeight?: number;
	fontStyle?: 'normal' | 'italic';
	color?: string;
	letterSpacing?: number;
}

export interface SplitRevealProps {
	line1Left: string;
	line1Right: string;
	line2: string;
	fontSize: number;
	fontSize2?: number;
	color: string;
	color2?: string;
	frame: number;
	startFrameA: number;
	startFrameB: number;
	startFrameC: number;
	endFrameA?: number;
	endFrameB?: number;
	endFrameC?: number;
	fps: number;
	strokeWidth?: number;
	strokeColor?: string;
	fontFamily?: string;
	fontWeight?: number;
	fontStyle?: 'normal' | 'italic';
	letterSpacing?: number;
	shadowBlur?: number;
	shadowColor?: string;
	/** Per-line B style overrides (A is the base) */
	styleBOverrides?: SplitRevealStyleOverrides;
	/** Per-line C style overrides (beyond fontSize2/color2) */
	styleCOverrides?: SplitRevealStyleOverrides;
}

export const SplitRevealEffect: React.FC<SplitRevealProps> = ({
	line1Left,
	line1Right,
	line2,
	fontSize,
	fontSize2,
	color,
	color2,
	frame,
	startFrameA,
	startFrameB,
	startFrameC,
	endFrameA,
	endFrameB,
	endFrameC,
	fps,
	strokeWidth,
	strokeColor,
	fontFamily,
	fontWeight,
	fontStyle,
	letterSpacing,
	shadowBlur,
	shadowColor,
	styleBOverrides,
	styleCOverrides,
}) => {
	const resolvedFontSize2 = fontSize2 ?? Math.round(fontSize * 0.85);
	const resolvedColor2 = color2 ?? '#FFFFFF';

	// Helper: only apply end-frame cutoff when endFrame is set and > startFrame
	const isVisible = (start: number, end: number | undefined) =>
		end != null && end > start ? frame <= end : true;

	// ── A: clip reveal from center -> left ──
	const elapsedA = frame - startFrameA;
	const visibleA = isVisible(startFrameA, endFrameA);
	const sA = spring({
		frame: Math.max(0, elapsedA),
		fps,
		config: {damping: 14, stiffness: 80},
	});
	const clipA = interpolate(sA, [0, 1], [100, 0]);
	const opacityA = elapsedA >= 0 && visibleA ? interpolate(sA, [0, 1], [0, 1]) : 0;

	// ── B: clip reveal from center -> right ──
	const elapsedB = frame - startFrameB;
	const visibleB = isVisible(startFrameB, endFrameB);
	const sB = spring({
		frame: Math.max(0, elapsedB),
		fps,
		config: {damping: 14, stiffness: 80},
	});
	const clipB = interpolate(sB, [0, 1], [100, 0]);
	const opacityB = elapsedB >= 0 && visibleB ? interpolate(sB, [0, 1], [0, 1]) : 0;

	// ── C: slides down from behind A+B ──
	const elapsedC = frame - startFrameC;
	const visibleC = isVisible(startFrameC, endFrameC);
	const sC = spring({
		frame: Math.max(0, elapsedC),
		fps,
		config: {damping: 14, stiffness: 90},
	});
	const lineHeight = fontSize * 1.3;
	const cTranslateY = interpolate(sC, [0, 1], [-lineHeight, 0]);
	const cClipTop = interpolate(sC, [0, 1], [100, 0]);
	const opacityC = elapsedC >= 0 && visibleC ? 1 : 0;

	const sharedExtra = {shadowBlur, shadowColor};

	// Style A (base line1 style)
	const styleA = baseStyle(fontSize, color, strokeWidth, strokeColor, {
		fontFamily,
		fontWeight,
		fontStyle,
		letterSpacing,
		...sharedExtra,
	});

	// Style B: use A as base, then override with styleBOverrides
	const bFont = styleBOverrides?.fontFamily ?? fontFamily;
	const bSize = styleBOverrides?.fontSize ?? fontSize;
	const bWeight = styleBOverrides?.fontWeight ?? fontWeight;
	const bFontStyle = styleBOverrides?.fontStyle ?? fontStyle;
	const bColor = styleBOverrides?.color ?? color;
	const bSpacing = styleBOverrides?.letterSpacing ?? letterSpacing;
	const styleB = baseStyle(bSize, bColor, strokeWidth, strokeColor, {
		fontFamily: bFont,
		fontWeight: bWeight,
		fontStyle: bFontStyle,
		letterSpacing: bSpacing,
		...sharedExtra,
	});

	// Style C: line2 base + overrides
	const cFont = styleCOverrides?.fontFamily ?? fontFamily;
	const cWeight = styleCOverrides?.fontWeight ?? fontWeight;
	const cFontStyle = styleCOverrides?.fontStyle ?? fontStyle;
	const cSpacing = styleCOverrides?.letterSpacing ?? letterSpacing;
	const styleC = baseStyle(resolvedFontSize2, resolvedColor2, strokeWidth, strokeColor, {
		fontFamily: cFont,
		fontWeight: cWeight,
		fontStyle: cFontStyle,
		letterSpacing: cSpacing,
		...sharedExtra,
	});

	return (
		<div style={{
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'center',
			whiteSpace: 'nowrap',
			gap: 0,
		}}>
			{/* Line 1: A + B */}
			<div style={{
				position: 'relative',
				zIndex: 2,
				display: 'flex',
				justifyContent: 'center',
				alignItems: 'baseline',
			}}>
				{/* A — reveals from center to left */}
				<span style={{
					...styleA,
					clipPath: `inset(0 0 0 ${clipA}%)`,
					opacity: opacityA,
				}}>
					{line1Left}
				</span>
				{/* B — reveals from center to right */}
				<span style={{
					...styleB,
					clipPath: `inset(0 ${clipB}% 0 0)`,
					opacity: opacityB,
				}}>
					{line1Right}
				</span>
			</div>

			{/* Line 2: C — slides down from behind A+B */}
			<div style={{
				position: 'relative',
				zIndex: 1,
				transform: `translateY(${cTranslateY}px)`,
				clipPath: `inset(${cClipTop}% 0 0 0)`,
				opacity: opacityC,
				marginTop: 8,
			}}>
				<span style={styleC}>
					{line2}
				</span>
			</div>
		</div>
	);
};
