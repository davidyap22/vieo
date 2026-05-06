import {interpolate, spring} from 'remotion';
import {baseStyle} from './shared';

export interface GridBounceDissolveStyleOverrides {
	fontFamily?: string;
	fontSize?: number;
	fontWeight?: number;
	fontStyle?: 'normal' | 'italic';
	color?: string;
	letterSpacing?: number;
}

export interface GridBounceDissolveProps {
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
	styleBOverrides?: GridBounceDissolveStyleOverrides;
	styleCOverrides?: GridBounceDissolveStyleOverrides;
	alignC?: 'left' | 'center' | 'right';
	rowGap?: number;
}

// Deterministic pseudo-random using seed
function seededRandom(seed: number): number {
	const x = Math.sin(seed * 9301 + 49297) * 49297;
	return x - Math.floor(x);
}


// ── Grid Reveal Tag (A) ──
const GridRevealTag: React.FC<{
	text: string;
	fontSize: number;
	color: string;
	frame: number;
	startFrame: number;
	fps: number;
	fontFamily?: string;
	fontWeight?: number;
	letterSpacing?: number;
}> = ({text, fontSize, color, frame, startFrame, fps, fontFamily, fontWeight, letterSpacing}) => {
	const elapsed = frame - startFrame;

	const s = spring({
		frame: Math.max(0, elapsed),
		fps,
		config: {damping: 14, stiffness: 120},
	});
	// Slide in from left: clipPath reveals left-to-right
	const clipRight = elapsed >= 0 ? interpolate(s, [0, 1], [100, 0]) : 100;
	const opacity = elapsed >= 0 ? 1 : 0;

	return (
		<div style={{
			position: 'relative',
			display: 'inline-flex',
			alignItems: 'center',
			justifyContent: 'center',
			background: '#FFFFFF',
			borderRadius: 6,
			padding: `${fontSize * 0.18}px ${fontSize * 0.36}px`,
			clipPath: `inset(0 ${clipRight}% 0 0)`,
			opacity,
		}}>
			<span style={{
				...baseStyle(fontSize, color, undefined, undefined, {
					fontFamily,
					fontWeight: fontWeight ?? 700,
					letterSpacing,
					shadowBlur: 0,
					shadowColor: 'transparent',
				}),
				textShadow: 'none',
			}}>
				{text}
			</span>
		</div>
	);
};

// ── Bounce Scale-In (B) ──
const BounceIn: React.FC<{
	text: string;
	style: React.CSSProperties;
	frame: number;
	startFrame: number;
	fps: number;
	endFrame?: number;
}> = ({text, style, frame, startFrame, fps, endFrame}) => {
	const elapsed = frame - startFrame;
	const visible = endFrame != null && endFrame > startFrame ? frame <= endFrame : true;
	const active = elapsed >= 0 && visible;

	const s = active
		? spring({
			frame: Math.max(0, elapsed),
			fps,
			config: {damping: 8, stiffness: 150, mass: 0.8},
		})
		: 0;
	const scale = active ? interpolate(s, [0, 1], [0.3, 1]) : 0;
	const opacity = active ? interpolate(s, [0, 1], [0, 1]) : 0;

	return (
		<span style={{
			...style,
			transform: `scale(${scale})`,
			transformOrigin: 'right center',
			opacity,
		}}>
			{text}
		</span>
	);
};

// ── Dissolve Tile Assembly (C) ──
const DissolveAssembly: React.FC<{
	text: string;
	style: React.CSSProperties;
	fontSize: number;
	frame: number;
	startFrame: number;
	fps: number;
	endFrame?: number;
}> = ({text, style, fontSize, frame, startFrame, fps, endFrame}) => {
	const cols = 8;
	const rows = 3;
	const tileCount = cols * rows;
	const elapsed = frame - startFrame;
	const visible = endFrame != null && endFrame > startFrame ? frame <= endFrame : true;
	if (elapsed < 0 || !visible) return null;

	return (
		<div style={{position: 'relative', display: 'inline-block'}}>
			{/* Invisible text for sizing */}
			<span style={{...style, visibility: 'hidden'}}>{text}</span>
			{/* Tile fragments */}
			{Array.from({length: tileCount}).map((_, i) => {
				const col = i % cols;
				const row = Math.floor(i / cols);
				const seed = (i * 17 + 5) % 100;
				const dx = ((seed % 10) - 5) * fontSize * 0.3;
				const dy = ((seed % 7) - 3) * fontSize * 0.4;
				const staggerDelay = (seededRandom(i + 13) * 4); // 0-4 frame stagger

				const tileElapsed = Math.max(0, elapsed - staggerDelay);
				const s = spring({
					frame: tileElapsed,
					fps,
					config: {damping: 12, stiffness: 120, mass: 0.6},
				});
				const tx = interpolate(s, [0, 1], [dx, 0]);
				const ty = interpolate(s, [0, 1], [dy, 0]);
				const opacity = interpolate(s, [0, 1], [0, 1]);

				const clipLeft = `${(col / cols) * 100}%`;
				const clipRight = `${100 - ((col + 1) / cols) * 100}%`;
				const clipTop = `${(row / rows) * 100}%`;
				const clipBottom = `${100 - ((row + 1) / rows) * 100}%`;

				return (
					<span
						key={i}
						style={{
							...style,
							position: 'absolute',
							left: 0,
							top: 0,
							clipPath: `inset(${clipTop} ${clipRight} ${clipBottom} ${clipLeft})`,
							transform: `translate(${tx}px, ${ty}px)`,
							opacity,
						}}
					>
						{text}
					</span>
				);
			})}
		</div>
	);
};

export const GridBounceDissolveEffect: React.FC<GridBounceDissolveProps> = ({
	lineA,
	lineB,
	lineC,
	fontSizeA,
	fontSizeB,
	fontSizeC,
	colorA = '#333333',
	colorB = '#F0DFC0',
	colorC = '#F0DFC0',
	frame,
	startFrameA,
	startFrameB,
	startFrameC,
	endFrameA,
	endFrameB,
	endFrameC,
	fps,
	fontFamily,
	fontWeight,
	fontStyle,
	letterSpacing,
	shadowBlur,
	shadowColor,
	styleBOverrides,
	styleCOverrides,
	alignC = 'center',
	rowGap = 8,
}) => {
	const resolvedFontSizeB = fontSizeB ?? 154;
	const resolvedFontSizeC = fontSizeC ?? 154;

	const sharedExtra = {shadowBlur, shadowColor};

	// Style B
	const bFont = styleBOverrides?.fontFamily ?? fontFamily;
	const bSize = styleBOverrides?.fontSize ?? resolvedFontSizeB;
	const bWeight = styleBOverrides?.fontWeight ?? fontWeight;
	const bFontStyle = styleBOverrides?.fontStyle ?? fontStyle;
	const bColor = styleBOverrides?.color ?? colorB;
	const bSpacing = styleBOverrides?.letterSpacing ?? letterSpacing;
	const styleB = baseStyle(bSize, bColor, undefined, undefined, {
		fontFamily: bFont,
		fontWeight: bWeight,
		fontStyle: bFontStyle,
		letterSpacing: bSpacing,
		...sharedExtra,
	});

	// Style C
	const cFont = styleCOverrides?.fontFamily ?? fontFamily;
	const cSize = styleCOverrides?.fontSize ?? resolvedFontSizeC;
	const cWeight = styleCOverrides?.fontWeight ?? fontWeight;
	const cFontStyle = styleCOverrides?.fontStyle ?? fontStyle;
	const cColor = styleCOverrides?.color ?? colorC;
	const cSpacing = styleCOverrides?.letterSpacing ?? letterSpacing;
	const styleC = baseStyle(cSize, cColor, undefined, undefined, {
		fontFamily: cFont,
		fontWeight: cWeight,
		fontStyle: cFontStyle,
		letterSpacing: cSpacing,
		...sharedExtra,
	});

	return (
		<div style={{
			position: 'relative',
			whiteSpace: 'nowrap',
			width: '100%',
		}}>
			{/* Row 1: B (large, left) + A (small tag, bottom-right of B) */}
			<div style={{
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				gap: 10,
			}}>
				<BounceIn
					text={lineB}
					style={styleB}
					frame={frame}
					startFrame={startFrameB}
					fps={fps}
					endFrame={endFrameB}
				/>
				<GridRevealTag
					text={lineA}
					fontSize={fontSizeA}
					color={colorA}
					frame={frame}
					startFrame={startFrameA}
					fps={fps}
					fontFamily={fontFamily}
					fontWeight={fontWeight}
					letterSpacing={letterSpacing}
				/>
			</div>

			{/* Row 2: C (dissolve assembly) */}
			<div style={{
				display: 'flex',
				justifyContent: alignC === 'left' ? 'flex-start' : alignC === 'right' ? 'flex-end' : 'center',
				marginTop: rowGap,
			}}>
				<DissolveAssembly
					text={lineC}
					style={styleC}
					fontSize={resolvedFontSizeC}
					frame={frame}
					startFrame={startFrameC}
					fps={fps}
					endFrame={endFrameC}
				/>
			</div>
		</div>
	);
};
