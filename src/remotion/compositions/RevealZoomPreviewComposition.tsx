import {AbsoluteFill, Audio, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {staticFile} from 'remotion';
import {RevealZoomEffect} from '@/remotion/components/effects/reveal-zoom';

export interface PerLineStyle {
	fontFamily?: string;
	fontSize?: number;
	fontWeight?: number;
	fontStyle?: 'normal' | 'italic';
	color?: string;
	letterSpacing?: number;
	positionX?: number;
	positionY?: number;
}

export interface RevealZoomPreviewProps {
	lineA: string;
	lineB: string;
	fontSizeA?: number;
	fontSizeB?: number;
	colorA?: string;
	colorB?: string;
	fontFamily?: string;
	fontWeight?: number;
	letterSpacing?: number;
	startFrameA?: number;
	startFrameB?: number;
	zoomStartFrame?: number;
	zoomScale?: number;
	dimOpacity?: number;
	spreadX?: number;
	spreadY?: number;
	styleA?: PerLineStyle;
	styleB?: PerLineStyle;
}

export const RevealZoomPreviewComposition: React.FC<RevealZoomPreviewProps> = ({
	lineA,
	lineB,
	fontSizeA = 80,
	fontSizeB = 80,
	colorA = '#F0DFC0',
	colorB = '#F0DFC0',
	fontFamily = 'notoSerif',
	fontWeight = 900,
	letterSpacing = 6,
	startFrameA = 0,
	startFrameB = 15,
	zoomStartFrame = 35,
	zoomScale = 1.6,
	dimOpacity = 0.5,
	spreadX = 80,
	spreadY = 30,
	styleA,
	styleB,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	const posX = styleA?.positionX ?? 50;
	const posY = styleA?.positionY ?? 65;
	const xShift = (posX - 50) * 2;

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
				<RevealZoomEffect
					lineA={lineA}
					lineB={lineB}
					fontSizeA={styleA?.fontSize ?? fontSizeA}
					fontSizeB={styleB?.fontSize ?? fontSizeB}
					colorA={styleA?.color ?? colorA}
					colorB={styleB?.color ?? colorB}
					frame={frame}
					startFrameA={startFrameA}
					startFrameB={startFrameB}
					zoomStartFrame={zoomStartFrame}
					fps={fps}
					fontFamily={styleA?.fontFamily ?? fontFamily}
					fontWeight={styleA?.fontWeight ?? fontWeight}
					fontStyle={styleA?.fontStyle}
					letterSpacing={styleA?.letterSpacing ?? letterSpacing}
					shadowBlur={16}
					shadowColor="rgba(0,0,0,0.6)"
					zoomScale={zoomScale}
					dimOpacity={dimOpacity}
					spreadX={spreadX}
					spreadY={spreadY}
					styleAOverrides={styleA ? {
						fontFamily: styleA.fontFamily,
						fontSize: styleA.fontSize,
						fontWeight: styleA.fontWeight,
						fontStyle: styleA.fontStyle,
						color: styleA.color,
						letterSpacing: styleA.letterSpacing,
					} : undefined}
					styleBOverrides={styleB ? {
						fontFamily: styleB.fontFamily,
						fontSize: styleB.fontSize,
						fontWeight: styleB.fontWeight,
						fontStyle: styleB.fontStyle,
						color: styleB.color,
						letterSpacing: styleB.letterSpacing,
					} : undefined}
				/>
			</div>

			{/* A appear: 嗖嗖 (提早0.25s) */}
			<Sequence from={Math.max(0, startFrameA - Math.round(fps * 0.5))} durationInFrames={15}>
				<Audio src={staticFile('sfx/swoosh-double.mp3')} />
			</Sequence>

			{/* A zoom: 齿轮 */}
			<Sequence from={zoomStartFrame}>
				<Audio src={staticFile('sfx/gear.mp3')} />
			</Sequence>
		</AbsoluteFill>
	);
};
