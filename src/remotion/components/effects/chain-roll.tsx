import {interpolate, spring} from 'remotion';
import {baseStyle} from './shared';

export interface ChainRollStyleOverrides {
	fontFamily?: string;
	fontSize?: number;
	fontWeight?: number;
	fontStyle?: 'normal' | 'italic';
	color?: string;
	letterSpacing?: number;
}

export interface ChainRollProps {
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
	startFrameA: number;
	startFrameB: number;
	startFrameC: number;
	startFrameD: number;
	endFrameA?: number;
	endFrameB?: number;
	endFrameC?: number;
	endFrameD?: number;
	fps: number;
	fontFamily?: string;
	fontWeight?: number;
	fontStyle?: 'normal' | 'italic';
	letterSpacing?: number;
	shadowBlur?: number;
	shadowColor?: string;
	separatorBC?: string;
	separatorD?: string;
	rowGap?: number;
	styleAOverrides?: ChainRollStyleOverrides;
	styleBOverrides?: ChainRollStyleOverrides;
	styleCOverrides?: ChainRollStyleOverrides;
	styleDOverrides?: ChainRollStyleOverrides;
}

// ── Chain Appear (A, B, C) — clip-path reveal from left ──
const ChainAppear: React.FC<{
	text: string;
	style: React.CSSProperties;
	frame: number;
	startFrame: number;
	fps: number;
}> = ({text, style, frame, startFrame, fps}) => {
	const elapsed = frame - startFrame;
	const active = elapsed >= 0;

	const s = active
		? spring({
			frame: Math.max(0, elapsed),
			fps,
			config: {damping: 14, stiffness: 120},
		})
		: 0;

	const clipRight = active ? interpolate(s, [0, 1], [100, 0]) : 100;
	const opacity = active ? 1 : 0;

	return (
		<span style={{
			...style,
			clipPath: `inset(0 ${clipRight}% 0 0)`,
			opacity,
		}}>
			{text}
		</span>
	);
};

// ── Roll Reveal (D) — slot-machine style: scrolls fast→slow→stop ──
const ROLL_COPIES = 8; // ghost copies above the final text

const RollReveal: React.FC<{
	text: string;
	style: React.CSSProperties;
	fontSize: number;
	frame: number;
	startFrame: number;
	fps: number;
}> = ({text, style, fontSize, frame, startFrame, fps}) => {
	const elapsed = frame - startFrame;
	const active = elapsed >= 0;

	// Line height for each slot
	const lineH = fontSize * 1.4;
	// Total travel = all ghost copies * lineH (scroll through all copies)
	const totalTravel = ROLL_COPIES * lineH;

	// Spring naturally decelerates: fast → slow → stop
	const s = active
		? spring({
			frame: Math.max(0, elapsed),
			fps,
			config: {damping: 18, stiffness: 80, mass: 1.2},
		})
		: 0;

	// translateY: starts at -totalTravel (ghosts visible), ends at 0 (final text)
	const translateY = active ? interpolate(s, [0, 1], [-totalTravel, 0]) : -totalTravel;
	const opacity = active ? 1 : 0;

	// Motion blur: strong when moving fast, fades as it slows
	const speed = active ? Math.abs(1 - s) : 1;
	const blur = speed * 8;

	return (
		<div style={{
			overflow: 'hidden',
			display: 'inline-block',
			height: lineH,
			opacity,
		}}>
			<div style={{
				transform: `translateY(${translateY}px)`,
				filter: blur > 0.5 ? `blur(${blur}px)` : undefined,
			}}>
				{/* Ghost copies (scroll through these) */}
				{Array.from({length: ROLL_COPIES}).map((_, i) => (
					<span
						key={i}
						style={{
							...style,
							display: 'block',
							height: lineH,
							lineHeight: `${lineH}px`,
							opacity: 1,
						}}
					>
						{text}
					</span>
				))}
				{/* Final text (lands here) */}
				<span style={{
					...style,
					display: 'block',
					height: lineH,
					lineHeight: `${lineH}px`,
				}}>
					{text}
				</span>
			</div>
		</div>
	);
};

export const ChainRollEffect: React.FC<ChainRollProps> = ({
	lineA,
	lineB,
	lineC,
	lineD,
	fontSizeA,
	fontSizeB,
	fontSizeC,
	fontSizeD,
	colorA = '#FFFFFF',
	colorB = '#FFFFFF',
	colorC = '#FFFFFF',
	colorD = '#FFFFFF',
	frame,
	startFrameA,
	startFrameB,
	startFrameC,
	startFrameD,
	fps,
	fontFamily,
	fontWeight,
	fontStyle,
	letterSpacing,
	shadowBlur,
	shadowColor,
	separatorBC = ' +',
	separatorD = '=',
	rowGap = 16,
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
		overrides: ChainRollStyleOverrides | undefined,
		size: number,
		color: string,
	) => {
		const font = overrides?.fontFamily ?? fontFamily;
		const weight = overrides?.fontWeight ?? fontWeight;
		const fStyle = overrides?.fontStyle ?? fontStyle;
		const spacing = overrides?.letterSpacing ?? letterSpacing;
		const resolvedColor = overrides?.color ?? color;
		const resolvedSize = overrides?.fontSize ?? size;
		return baseStyle(resolvedSize, resolvedColor, undefined, undefined, {
			fontFamily: font,
			fontWeight: weight,
			fontStyle: fStyle,
			letterSpacing: spacing,
			...sharedExtra,
		});
	};

	const styleA = makeStyle(styleAOverrides, fontSizeA, colorA);
	const styleB = makeStyle(styleBOverrides, resolvedSizeB, colorB);
	const styleCResolved = makeStyle(styleCOverrides, resolvedSizeC, colorC);
	const styleD = makeStyle(styleDOverrides, resolvedSizeD, colorD);

	return (
		<div style={{
			position: 'relative',
			whiteSpace: 'nowrap',
			width: '100%',
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'center',
		}}>
			{/* Row 1: A + B + C in a chain */}
			<div style={{display: 'flex', alignItems: 'baseline'}}>
				<ChainAppear
					text={lineA}
					style={styleA}
					frame={frame}
					startFrame={startFrameA}
					fps={fps}
				/>
				<ChainAppear
					text={`${separatorBC}${lineB}`}
					style={styleB}
					frame={frame}
					startFrame={startFrameB}
					fps={fps}
				/>
				<ChainAppear
					text={`${separatorBC}${lineC}`}
					style={styleCResolved}
					frame={frame}
					startFrame={startFrameC}
					fps={fps}
				/>
			</div>

			{/* Row 2: D with roll reveal */}
			<div style={{marginTop: rowGap}}>
				<RollReveal
					text={`${separatorD}${lineD}`}
					style={styleD}
					fontSize={resolvedSizeD}
					frame={frame}
					startFrame={startFrameD}
					fps={fps}
				/>
			</div>
		</div>
	);
};
