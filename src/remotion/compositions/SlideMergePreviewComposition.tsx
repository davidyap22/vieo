import {AbsoluteFill, Audio, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {staticFile} from 'remotion';
import {SlideMergeEffect} from '@/remotion/components/effects/slide-merge';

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

export interface SlideMergePreviewProps {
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
	mergeStartFrame?: number;
	endFrameA?: number;
	endFrameB?: number;
	separationY?: number;
	spreadX?: number;
	tiltAngle?: number;
	styleA?: PerLineStyle;
	styleB?: PerLineStyle;
}

export const SlideMergePreviewComposition: React.FC<SlideMergePreviewProps> = ({
	lineA,
	lineB,
	fontSizeA = 80,
	fontSizeB = 80,
	colorA = '#FFFFFF',
	colorB = '#FFFFFF',
	fontFamily = 'notoSans',
	fontWeight = 900,
	letterSpacing = 6,
	startFrameA = 0,
	startFrameB = 18,
	mergeStartFrame = 40,
	endFrameA,
	endFrameB,
	separationY = 0.5,
	spreadX = 60,
	tiltAngle = 5,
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
				<SlideMergeEffect
					lineA={lineA}
					lineB={lineB}
					fontSizeA={styleA?.fontSize ?? fontSizeA}
					fontSizeB={styleB?.fontSize ?? fontSizeB}
					colorA={styleA?.color ?? colorA}
					colorB={styleB?.color ?? colorB}
					frame={frame}
					startFrameA={startFrameA}
					startFrameB={startFrameB}
					mergeStartFrame={mergeStartFrame}
					endFrameA={endFrameA}
					endFrameB={endFrameB}
					fps={fps}
					fontFamily={styleA?.fontFamily ?? fontFamily}
					fontWeight={styleA?.fontWeight ?? fontWeight}
					fontStyle={styleA?.fontStyle}
					letterSpacing={styleA?.letterSpacing ?? letterSpacing}
					shadowBlur={16}
					shadowColor="rgba(0,0,0,0.6)"
					separationY={separationY}
					spreadX={spreadX}
					tiltAngle={tiltAngle}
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

			{/* A entrance: 鼠标敲击声 */}
			<Sequence from={startFrameA} durationInFrames={15}>
				<Audio src={staticFile('sfx/mouse-click.mp3')} />
			</Sequence>

			{/* B entrance: Ker-Ching! */}
			<Sequence from={startFrameB}>
				<Audio src={staticFile('sfx/ker-ching.mp3')} />
			</Sequence>
		</AbsoluteFill>
	);
};
