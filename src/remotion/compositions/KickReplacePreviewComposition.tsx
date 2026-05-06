import {AbsoluteFill, Audio, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {staticFile} from 'remotion';
import {KickReplaceEffect} from '@/remotion/components/effects/kick-replace';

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

export interface KickReplacePreviewProps {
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
	zoomScaleA?: number;
	kickDuration?: number;
	styleA?: PerLineStyle;
	styleB?: PerLineStyle;
}

export const KickReplacePreviewComposition: React.FC<KickReplacePreviewProps> = ({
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
	startFrameB = 25,
	zoomScaleA = 1.15,
	kickDuration = 10,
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
				<KickReplaceEffect
					lineA={lineA}
					lineB={lineB}
					fontSizeA={styleA?.fontSize ?? fontSizeA}
					fontSizeB={styleB?.fontSize ?? fontSizeB}
					colorA={styleA?.color ?? colorA}
					colorB={styleB?.color ?? colorB}
					frame={frame}
					startFrameA={startFrameA}
					startFrameB={startFrameB}
					fps={fps}
					fontFamily={styleA?.fontFamily ?? fontFamily}
					fontWeight={styleA?.fontWeight ?? fontWeight}
					fontStyle={styleA?.fontStyle}
					letterSpacing={styleA?.letterSpacing ?? letterSpacing}
					shadowBlur={16}
					shadowColor="rgba(0,0,0,0.6)"
					zoomScaleA={zoomScaleA}
					kickDuration={kickDuration}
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

			{/* A appear sound: 订书机 */}
			<Sequence from={startFrameA} durationInFrames={15}>
				<Audio src={staticFile('sfx/stapler.mp3')} />
			</Sequence>

			{/* B kick sound: 被拳头打 */}
			<Sequence from={startFrameB} durationInFrames={20}>
				<Audio src={staticFile('sfx/punch.mp3')} />
			</Sequence>
		</AbsoluteFill>
	);
};
