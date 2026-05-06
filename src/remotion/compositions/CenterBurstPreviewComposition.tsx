import {AbsoluteFill, Audio, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {staticFile} from 'remotion';
import {CenterBurstEffect} from '@/remotion/components/effects/center-burst';

export interface PerLineStyle {
	fontFamily?: string;
	fontSize?: number;
	fontWeight?: number;
	fontStyle?: 'normal' | 'italic';
	color?: string;
	letterSpacing?: number;
}

export interface CenterBurstPreviewProps {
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
	returnFrame?: number;
	startFrameD?: number;
	posA?: {x: number; y: number};
	posB?: {x: number; y: number};
	posC?: {x: number; y: number};
	center?: {x: number; y: number};
	lineColor?: string;
	returnDuration?: number;
	showLines?: boolean;
	styleA?: PerLineStyle;
	styleB?: PerLineStyle;
	styleC?: PerLineStyle;
	styleD?: PerLineStyle;
}

export const CenterBurstPreviewComposition: React.FC<CenterBurstPreviewProps> = ({
	lineA,
	lineB,
	lineC,
	lineD,
	fontSizeA = 62,
	fontSizeB = 62,
	fontSizeC = 62,
	fontSizeD = 72,
	colorA = '#F0DFC0',
	colorB = '#F0DFC0',
	colorC = '#F0DFC0',
	colorD = '#FFFFFF',
	fontFamily = 'notoSerif',
	fontWeight = 900,
	letterSpacing = 6,
	startFrameA = 0,
	startFrameB = 10,
	startFrameC = 20,
	returnFrame = 50,
	startFrameD = 70,
	posA = {x: 35, y: 25},
	posB = {x: 70, y: 30},
	posC = {x: 50, y: 78},
	center = {x: 50, y: 50},
	lineColor = '#8B2020',
	returnDuration = 15,
	showLines = true,
	styleA,
	styleB,
	styleC,
	styleD,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<CenterBurstEffect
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
				returnFrame={returnFrame}
				startFrameD={startFrameD}
				fps={fps}
				fontFamily={styleA?.fontFamily ?? fontFamily}
				fontWeight={styleA?.fontWeight ?? fontWeight}
				fontStyle={styleA?.fontStyle}
				letterSpacing={styleA?.letterSpacing ?? letterSpacing}
				shadowBlur={16}
				shadowColor="rgba(0,0,0,0.6)"
				posA={posA}
				posB={posB}
				posC={posC}
				center={center}
				lineColor={lineColor}
				returnDuration={returnDuration}
				showLines={showLines}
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

			{/* A/B/C shoot sounds: 开心消消乐 */}
			<Sequence from={startFrameA} durationInFrames={15}>
				<Audio src={staticFile('sfx/happy-drop.mp3')} />
			</Sequence>
			<Sequence from={startFrameB} durationInFrames={15}>
				<Audio src={staticFile('sfx/happy-drop.mp3')} />
			</Sequence>
			<Sequence from={startFrameC} durationInFrames={15}>
				<Audio src={staticFile('sfx/happy-drop.mp3')} />
			</Sequence>

			{/* D pop up sound: 一滴水滴声长 */}
			<Sequence from={startFrameD}>
				<Audio src={staticFile('sfx/water-drop.mp3')} />
			</Sequence>
		</AbsoluteFill>
	);
};
