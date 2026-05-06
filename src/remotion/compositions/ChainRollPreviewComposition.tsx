import {AbsoluteFill, Audio, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {staticFile} from 'remotion';
import {ChainRollEffect} from '@/remotion/components/effects/chain-roll';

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

export interface ChainRollPreviewProps {
	lineA: string;
	lineB: string;
	lineC: string;
	lineD: string;
	fontSizeA?: number;
	fontSizeB?: number;
	fontSizeC?: number;
	fontSizeD?: number;
	colorA?: string;
	colorB?: string;
	colorC?: string;
	colorD?: string;
	fontFamily?: string;
	fontWeight?: number;
	letterSpacing?: number;
	startFrameA?: number;
	startFrameB?: number;
	startFrameC?: number;
	startFrameD?: number;
	endFrameA?: number;
	endFrameB?: number;
	endFrameC?: number;
	endFrameD?: number;
	separatorBC?: string;
	separatorD?: string;
	rowGap?: number;
	styleA?: PerLineStyle;
	styleB?: PerLineStyle;
	styleC?: PerLineStyle;
	styleD?: PerLineStyle;
}

export const ChainRollPreviewComposition: React.FC<ChainRollPreviewProps> = ({
	lineA,
	lineB,
	lineC,
	lineD,
	fontSizeA = 80,
	fontSizeB = 80,
	fontSizeC = 80,
	fontSizeD = 80,
	colorA = '#FFFFFF',
	colorB = '#FFFFFF',
	colorC = '#FFFFFF',
	colorD = '#FFFFFF',
	fontFamily = 'notoSans',
	fontWeight = 900,
	letterSpacing = 6,
	startFrameA = 0,
	startFrameB = 10,
	startFrameC = 20,
	startFrameD = 35,
	endFrameA,
	endFrameB,
	endFrameC,
	endFrameD,
	separatorBC = ' +',
	separatorD = '=',
	rowGap = 16,
	styleA,
	styleB,
	styleC,
	styleD,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	const posX = styleA?.positionX ?? 50;
	const posY = styleA?.positionY ?? 67;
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
				<ChainRollEffect
					lineA={lineA}
					lineB={lineB}
					lineC={lineC}
					lineD={lineD}
					fontSizeA={styleA?.fontSize ?? fontSizeA}
					fontSizeB={styleB?.fontSize ?? fontSizeB}
					fontSizeC={styleC?.fontSize ?? fontSizeC}
					fontSizeD={styleD?.fontSize ?? fontSizeD}
					colorA={styleA?.color ?? colorA}
					colorB={styleB?.color ?? colorB}
					colorC={styleC?.color ?? colorC}
					colorD={styleD?.color ?? colorD}
					frame={frame}
					startFrameA={startFrameA}
					startFrameB={startFrameB}
					startFrameC={startFrameC}
					startFrameD={startFrameD}
					endFrameA={endFrameA}
					endFrameB={endFrameB}
					endFrameC={endFrameC}
					endFrameD={endFrameD}
					fps={fps}
					fontFamily={styleA?.fontFamily ?? fontFamily}
					fontWeight={styleA?.fontWeight ?? fontWeight}
					fontStyle={styleA?.fontStyle}
					letterSpacing={styleA?.letterSpacing ?? letterSpacing}
					shadowBlur={16}
					shadowColor="rgba(0,0,0,0.6)"
					separatorBC={separatorBC}
					separatorD={separatorD}
					rowGap={rowGap}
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
					styleDOverrides={styleD ? {
						fontFamily: styleD.fontFamily,
						fontSize: styleD.fontSize,
						fontWeight: styleD.fontWeight,
						fontStyle: styleD.fontStyle,
						color: styleD.color,
						letterSpacing: styleD.letterSpacing,
					} : undefined}
				/>
			</div>

			{/* A, B, C entrance sounds: 订书机 */}
			<Sequence from={startFrameA} durationInFrames={15}>
				<Audio src={staticFile('sfx/stapler.mp3')} />
			</Sequence>
			<Sequence from={startFrameB} durationInFrames={15}>
				<Audio src={staticFile('sfx/stapler.mp3')} />
			</Sequence>
			<Sequence from={startFrameC} durationInFrames={15}>
				<Audio src={staticFile('sfx/stapler.mp3')} />
			</Sequence>

			{/* D entrance sound: 收银声 */}
			<Sequence from={startFrameD}>
				<Audio src={staticFile('sfx/cashier.mp3')} />
			</Sequence>
		</AbsoluteFill>
	);
};
