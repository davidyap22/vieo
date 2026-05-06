import {AbsoluteFill, Audio, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {staticFile} from 'remotion';
import {SlideShrinkEffect} from '@/remotion/components/effects/slide-shrink';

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

export interface SlideShrinkPreviewProps {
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
	shrinkFrame?: number;
	bigScale?: number;
	slideDistance?: number;
	styleA?: PerLineStyle;
	styleB?: PerLineStyle;
}

export const SlideShrinkPreviewComposition: React.FC<SlideShrinkPreviewProps> = ({
	lineA,
	lineB,
	fontSizeA = 72,
	fontSizeB = 72,
	colorA = '#F0DFC0',
	colorB = '#F0DFC0',
	fontFamily = 'notoSerif',
	fontWeight = 900,
	letterSpacing = 6,
	startFrameA = 0,
	startFrameB = 15,
	shrinkFrame = 30,
	bigScale = 4,
	slideDistance = 200,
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
				<SlideShrinkEffect
					lineA={lineA}
					lineB={lineB}
					fontSizeA={styleA?.fontSize ?? fontSizeA}
					fontSizeB={styleB?.fontSize ?? fontSizeB}
					colorA={styleA?.color ?? colorA}
					colorB={styleB?.color ?? colorB}
					frame={frame}
					startFrameA={startFrameA}
					startFrameB={startFrameB}
					shrinkFrame={shrinkFrame}
					fps={fps}
					fontFamily={styleA?.fontFamily ?? fontFamily}
					fontWeight={styleA?.fontWeight ?? fontWeight}
					fontStyle={styleA?.fontStyle}
					letterSpacing={styleA?.letterSpacing ?? letterSpacing}
					shadowBlur={16}
					shadowColor="rgba(0,0,0,0.6)"
					bigScale={bigScale}
					slideDistance={slideDistance}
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

			{/* A: 翻页 */}
			<Sequence from={startFrameA} durationInFrames={15}>
				<Audio src={staticFile('sfx/page-flip.mp3')} />
			</Sequence>

			{/* B: 咚 */}
			<Sequence from={startFrameB} durationInFrames={15}>
				<Audio src={staticFile('sfx/dong.mp3')} />
			</Sequence>
		</AbsoluteFill>
	);
};
