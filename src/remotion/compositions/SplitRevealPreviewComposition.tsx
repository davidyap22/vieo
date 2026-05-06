import {AbsoluteFill, Audio, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {staticFile} from 'remotion';
import {SplitRevealEffect} from '@/remotion/components/effects/split-reveal';

export interface PerLineStyle {
	fontFamily?: string;
	fontSize?: number;
	fontWeight?: number;
	fontStyle?: 'normal' | 'italic';
	color?: string;
	letterSpacing?: number;
	lineHeight?: number;
	textAlign?: 'left' | 'center' | 'right';
	positionX?: number;
	positionY?: number;
}

export interface SplitRevealPreviewProps {
	line1Left: string;
	line1Right: string;
	line2: string;
	fontSize?: number;
	fontSize2?: number;
	color?: string;
	color2?: string;
	fontFamily?: string;
	fontWeight?: number;
	letterSpacing?: number;
	startFrameA?: number;
	startFrameB?: number;
	startFrameC?: number;
	endFrameA?: number;
	endFrameB?: number;
	endFrameC?: number;
	/** Per-line style overrides */
	styleA?: PerLineStyle;
	styleB?: PerLineStyle;
	styleC?: PerLineStyle;
}

export const SplitRevealPreviewComposition: React.FC<SplitRevealPreviewProps> = ({
	line1Left,
	line1Right,
	line2,
	fontSize = 90,
	fontSize2,
	color = '#F0DFC0',
	color2 = '#FFFFFF',
	fontFamily = 'notoSerif',
	fontWeight = 700,
	letterSpacing = 6,
	startFrameA = 0,
	startFrameB = 0,
	startFrameC = 10,
	endFrameA,
	endFrameB,
	endFrameC,
	styleA,
	styleB,
	styleC,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	// Global position from styleA (set by the page-level Position control)
	const posX = styleA?.positionX ?? 50;
	const posY = styleA?.positionY ?? 45;
	// Convert posX (0-100) to a horizontal shift: 50 = centered, 0 = far left, 100 = far right
	const xShift = (posX - 50) * 2; // -100% to +100%

	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: `${posY}%`,
					transform: `translateY(-50%) translateX(${xShift}%)`,
					display: 'flex',
					justifyContent: 'center',
				}}
			>
				<SplitRevealEffect
					line1Left={line1Left}
					line1Right={line1Right}
					line2={line2}
					fontSize={styleA?.fontSize ?? fontSize}
					fontSize2={styleC?.fontSize ?? fontSize2}
					color={styleA?.color ?? color}
					color2={styleC?.color ?? color2}
					frame={frame}
					startFrameA={startFrameA}
					startFrameB={startFrameB}
					startFrameC={startFrameC}
					endFrameA={endFrameA}
					endFrameB={endFrameB}
					endFrameC={endFrameC}
					fps={fps}
					fontFamily={styleA?.fontFamily ?? fontFamily}
					fontWeight={styleA?.fontWeight ?? fontWeight}
					fontStyle={styleA?.fontStyle}
					letterSpacing={styleA?.letterSpacing ?? letterSpacing}
					shadowBlur={16}
					shadowColor="rgba(0,0,0,0.6)"
					styleBOverrides={styleB ? {
						fontFamily: styleB.fontFamily,
						fontSize: styleB.fontSize,
						fontWeight: styleB.fontWeight,
						fontStyle: styleB.fontStyle,
						color: styleB.color,
						letterSpacing: styleB.letterSpacing,
					} : undefined}
					styleCOverrides={styleC ? {
						fontFamily: styleC.fontFamily,
						fontWeight: styleC.fontWeight,
						fontStyle: styleC.fontStyle,
						letterSpacing: styleC.letterSpacing,
					} : undefined}
				/>
			</div>
			{/* A+B popup sound — triggers at startFrameA */}
			<Sequence from={startFrameA}>
				<Audio src={staticFile('sfx/popup.mp3')} />
			</Sequence>

			{/* C whoosh sound — triggers at startFrameC + 0.25s */}
			<Sequence from={Math.max(0, startFrameC - Math.round(fps * 0.25))}>
				<Audio src={staticFile('sfx/whoosh.mp3')} />
			</Sequence>
		</AbsoluteFill>
	);
};
