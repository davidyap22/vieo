import {interpolate, spring} from 'remotion';
import {baseStyle} from './shared';

export interface KeywordBurstStyleOverrides {
	fontFamily?: string;
	fontSize?: number;
	fontWeight?: number;
	fontStyle?: 'normal' | 'italic';
	color?: string;
	letterSpacing?: number;
}

export interface KeywordBurstProps {
	lineA: string;
	lineB: string;
	lineC: string;
	lineD: string;
	lineE: string;
	fontSizeA: number;
	fontSizeB?: number;
	fontSizeC?: number;
	fontSizeD?: number;
	fontSizeE?: number;
	colorA?: string;
	colorB?: string;
	colorC?: string;
	colorD?: string;
	colorE?: string;
	frame: number;
	startFrameA: number;
	startFrameB: number;
	startFrameC: number;
	startFrameD: number;
	startFrameE: number;
	endFrameA?: number;
	endFrameB?: number;
	endFrameC?: number;
	endFrameD?: number;
	endFrameE?: number;
	fps: number;
	fontFamily?: string;
	fontWeight?: number;
	fontStyle?: 'normal' | 'italic';
	letterSpacing?: number;
	shadowBlur?: number;
	shadowColor?: string;
	posA?: {x: number; y: number};
	posB?: {x: number; y: number};
	posC?: {x: number; y: number};
	posD?: {x: number; y: number};
	posE?: {x: number; y: number};
	rotationA?: number;
	rotationB?: number;
	rotationC?: number;
	rotationD?: number;
	keywordDimOpacity?: number;
	styleAOverrides?: KeywordBurstStyleOverrides;
	styleBOverrides?: KeywordBurstStyleOverrides;
	styleCOverrides?: KeywordBurstStyleOverrides;
	styleDOverrides?: KeywordBurstStyleOverrides;
	styleEOverrides?: KeywordBurstStyleOverrides;
}

// ── Keyword Pop-In (A-D) ──
const KeywordPopIn: React.FC<{
	text: string;
	style: React.CSSProperties;
	frame: number;
	startFrame: number;
	fps: number;
	dimAfterFrame: number;
	dimOpacity: number;
}> = ({text, style, frame, startFrame, fps, dimAfterFrame, dimOpacity}) => {
	const elapsed = frame - startFrame;
	const active = elapsed >= 0;

	const s = active
		? spring({
			frame: Math.max(0, elapsed),
			fps,
			config: {damping: 8, stiffness: 150, mass: 0.8},
		})
		: 0;

	const scale = active ? interpolate(s, [0, 1], [0.3, 1]) : 0;
	let opacity = active ? interpolate(s, [0, 1], [0, 1]) : 0;

	// Dim after main sentence appears
	if (active && frame >= dimAfterFrame) {
		const dimElapsed = frame - dimAfterFrame;
		const dimProgress = Math.min(dimElapsed / 10, 1);
		opacity = interpolate(dimProgress, [0, 1], [1, dimOpacity]);
	}

	return (
		<span style={{
			...style,
			transform: `scale(${scale})`,
			transformOrigin: 'center center',
			opacity,
		}}>
			{text}
		</span>
	);
};

// ── Shadow Flash Reveal (E) ──
const ShadowFlashReveal: React.FC<{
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
			config: {damping: 14, stiffness: 100},
		})
		: 0;

	const textOpacity = active ? interpolate(s, [0, 1], [0, 1]) : 0;
	const textScale = active ? interpolate(s, [0, 1], [0.95, 1]) : 0.95;

	// Shadow burst: starts scaled up and blurry, retracts to normal
	const shadowScale = active ? interpolate(s, [0, 1], [1.3, 1]) : 1.3;
	const shadowBlur = active ? interpolate(s, [0, 1], [30, 12]) : 30;
	const shadowOpacity = active ? interpolate(s, [0, 1], [0.8, 0]) : 0;

	return (
		<div style={{position: 'relative', display: 'inline-block'}}>
			{/* Shadow burst layer */}
			<span style={{
				...style,
				position: 'absolute',
				left: 0,
				top: 0,
				transform: `scale(${shadowScale})`,
				transformOrigin: 'center center',
				filter: `blur(${shadowBlur}px)`,
				opacity: shadowOpacity,
				pointerEvents: 'none',
			}}>
				{text}
			</span>
			{/* Clean text layer */}
			<span style={{
				...style,
				transform: `scale(${textScale})`,
				transformOrigin: 'center center',
				opacity: textOpacity,
			}}>
				{text}
			</span>
		</div>
	);
};

export const KeywordBurstEffect: React.FC<KeywordBurstProps> = ({
	lineA,
	lineB,
	lineC,
	lineD,
	lineE,
	fontSizeA,
	fontSizeB,
	fontSizeC,
	fontSizeD,
	fontSizeE,
	colorA = '#F0DFC0',
	colorB = '#F0DFC0',
	colorC = '#F0DFC0',
	colorD = '#F0DFC0',
	colorE = '#FFFFFF',
	frame,
	startFrameA,
	startFrameB,
	startFrameC,
	startFrameD,
	startFrameE,
	fps,
	fontFamily,
	fontWeight,
	fontStyle,
	letterSpacing,
	shadowBlur,
	shadowColor,
	posA = {x: 71, y: 61},
	posB = {x: 28, y: 69},
	posC = {x: 36, y: 61},
	posD = {x: 71, y: 72},
	posE = {x: 50, y: 65},
	rotationA = -7,
	rotationB = -3,
	rotationC = -8,
	rotationD = 20,
	keywordDimOpacity = 0.5,
	styleAOverrides,
	styleBOverrides,
	styleCOverrides,
	styleDOverrides,
	styleEOverrides,
}) => {
	const resolvedSizeB = fontSizeB ?? fontSizeA;
	const resolvedSizeC = fontSizeC ?? fontSizeA;
	const resolvedSizeD = fontSizeD ?? fontSizeA;
	const resolvedSizeE = fontSizeE ?? 120;

	const sharedExtra = {shadowBlur, shadowColor};

	const makeStyle = (
		overrides: KeywordBurstStyleOverrides | undefined,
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
	const styleE = makeStyle(styleEOverrides, resolvedSizeE, colorE);

	const keywords = [
		{text: lineA, style: styleA, startFrame: startFrameA, pos: posA, rotation: rotationA},
		{text: lineB, style: styleB, startFrame: startFrameB, pos: posB, rotation: rotationB},
		{text: lineC, style: styleCResolved, startFrame: startFrameC, pos: posC, rotation: rotationC},
		{text: lineD, style: styleD, startFrame: startFrameD, pos: posD, rotation: rotationD},
	];

	return (
		<div style={{
			position: 'absolute',
			inset: 0,
		}}>
			{/* Keywords A-D at scattered positions */}
			{keywords.map((kw, i) => (
				<div
					key={i}
					style={{
						position: 'absolute',
						left: `${kw.pos.x}%`,
						top: `${kw.pos.y}%`,
						transform: `translate(-50%, -50%) rotate(${kw.rotation}deg)`,
						whiteSpace: 'nowrap',
					}}
				>
					<KeywordPopIn
						text={kw.text}
						style={kw.style}
						frame={frame}
						startFrame={kw.startFrame}
						fps={fps}
						dimAfterFrame={startFrameE}
						dimOpacity={keywordDimOpacity}
					/>
				</div>
			))}

			{/* Main sentence E */}
			<div style={{
				position: 'absolute',
				left: `${posE.x}%`,
				top: `${posE.y}%`,
				transform: 'translate(-50%, -50%)',
				whiteSpace: 'nowrap',
			}}>
				<ShadowFlashReveal
					text={lineE}
					style={styleE}
					frame={frame}
					startFrame={startFrameE}
					fps={fps}
				/>
			</div>
		</div>
	);
};
