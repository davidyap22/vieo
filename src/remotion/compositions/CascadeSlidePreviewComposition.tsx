import {AbsoluteFill, Audio, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {staticFile} from 'remotion';
import {CascadeSlideEffect} from '@/remotion/components/effects/cascade-slide';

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

export interface CascadeSlidePreviewProps {
	lineA: string;
	lineB: string;
	lineC: string;
	fontSizeA?: number;
	fontSizeB?: number;
	fontSizeC?: number;
	colorA?: string;
	colorB?: string;
	colorC?: string;
	fontFamily?: string;
	fontWeight?: number;
	letterSpacing?: number;
	startFrameA?: number;
	startFrameB?: number;
	startFrameC?: number;
	endFrameA?: number;
	endFrameB?: number;
	endFrameC?: number;
	rotationA?: number;
	rotationB?: number;
	rotationC?: number;
	rowGap?: number;
	offsetAX?: number;
	offsetBX?: number;
	offsetCX?: number;
	offsetAY?: number;
	offsetBY?: number;
	offsetCY?: number;
	styleA?: PerLineStyle;
	styleB?: PerLineStyle;
	styleC?: PerLineStyle;
}

export const CascadeSlidePreviewComposition: React.FC<CascadeSlidePreviewProps> = ({
	lineA,
	lineB,
	lineC,
	fontSizeA = 62,
	fontSizeB = 62,
	fontSizeC = 62,
	colorA = '#FFFFFF',
	colorB = '#FFFFFF',
	colorC = '#FFFFFF',
	fontFamily = 'notoSans',
	fontWeight = 900,
	letterSpacing = 6,
	startFrameA = 0,
	startFrameB = 12,
	startFrameC = 24,
	endFrameA,
	endFrameB,
	endFrameC,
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
	styleA,
	styleB,
	styleC,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	const posX = styleA?.positionX ?? 50;
	const posY = styleA?.positionY ?? 60;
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
				<CascadeSlideEffect
					lineA={lineA}
					lineB={lineB}
					lineC={lineC}
					fontSizeA={styleA?.fontSize ?? fontSizeA}
					fontSizeB={styleB?.fontSize ?? fontSizeB}
					fontSizeC={styleC?.fontSize ?? fontSizeC}
					colorA={styleA?.color ?? colorA}
					colorB={styleB?.color ?? colorB}
					colorC={styleC?.color ?? colorC}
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
					rotationA={rotationA}
					rotationB={rotationB}
					rotationC={rotationC}
					rowGap={rowGap}
					offsetAX={offsetAX}
					offsetBX={offsetBX}
					offsetCX={offsetCX}
					offsetAY={offsetAY}
					offsetBY={offsetBY}
					offsetCY={offsetCY}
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
					styleCOverrides={styleC ? {
						fontFamily: styleC.fontFamily,
						fontSize: styleC.fontSize,
						fontWeight: styleC.fontWeight,
						fontStyle: styleC.fontStyle,
						color: styleC.color,
						letterSpacing: styleC.letterSpacing,
					} : undefined}
				/>
			</div>

			{/* A/B/C entrance sounds: 综艺咚 */}
			<Sequence from={startFrameA} durationInFrames={15}>
				<Audio src={staticFile('sfx/variety-dong.mp3')} />
			</Sequence>
			<Sequence from={startFrameB} durationInFrames={15}>
				<Audio src={staticFile('sfx/variety-dong.mp3')} />
			</Sequence>
			<Sequence from={startFrameC} durationInFrames={15}>
				<Audio src={staticFile('sfx/variety-dong.mp3')} />
			</Sequence>
		</AbsoluteFill>
	);
};
