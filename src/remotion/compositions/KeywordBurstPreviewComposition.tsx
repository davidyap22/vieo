import {AbsoluteFill, Audio, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {staticFile} from 'remotion';
import {KeywordBurstEffect} from '@/remotion/components/effects/keyword-burst';

export interface PerLineStyle {
	fontFamily?: string;
	fontSize?: number;
	fontWeight?: number;
	fontStyle?: 'normal' | 'italic';
	color?: string;
	letterSpacing?: number;
	positionX?: number;
	positionY?: number;
	rotation?: number;
}

export interface KeywordBurstPreviewProps {
	lineA: string;
	lineB: string;
	lineC: string;
	lineD: string;
	lineE: string;
	fontSizeA?: number;
	fontSizeB?: number;
	fontSizeC?: number;
	fontSizeD?: number;
	fontSizeE?: number;
	colorA?: string;
	colorB?: string;
	colorC?: string;
	colorD?: string;
	colorE?: string;
	fontFamily?: string;
	fontWeight?: number;
	letterSpacing?: number;
	startFrameA?: number;
	startFrameB?: number;
	startFrameC?: number;
	startFrameD?: number;
	startFrameE?: number;
	endFrameA?: number;
	endFrameB?: number;
	endFrameC?: number;
	endFrameD?: number;
	endFrameE?: number;
	posA?: {x: number; y: number};
	posB?: {x: number; y: number};
	posC?: {x: number; y: number};
	posD?: {x: number; y: number};
	keywordDimOpacity?: number;
	styleA?: PerLineStyle;
	styleB?: PerLineStyle;
	styleC?: PerLineStyle;
	styleD?: PerLineStyle;
	styleE?: PerLineStyle;
}

export const KeywordBurstPreviewComposition: React.FC<KeywordBurstPreviewProps> = ({
	lineA,
	lineB,
	lineC,
	lineD,
	lineE,
	fontSizeA = 62,
	fontSizeB = 62,
	fontSizeC = 62,
	fontSizeD = 62,
	fontSizeE = 58,
	colorA = '#F0DFC0',
	colorB = '#F0DFC0',
	colorC = '#F0DFC0',
	colorD = '#F0DFC0',
	colorE = '#FFFFFF',
	fontFamily = 'notoSerif',
	fontWeight = 700,
	letterSpacing = 6,
	startFrameA = 0,
	startFrameB = 8,
	startFrameC = 16,
	startFrameD = 24,
	startFrameE = 36,
	endFrameA,
	endFrameB,
	endFrameC,
	endFrameD,
	endFrameE,
	posA = {x: 71, y: 61},
	posB = {x: 28, y: 69},
	posC = {x: 36, y: 61},
	posD = {x: 71, y: 72},
	keywordDimOpacity = 0.5,
	styleA,
	styleB,
	styleC,
	styleD,
	styleE,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	// Apply per-line position overrides to keyword positions
	const resolvedPosA = {
		x: styleA?.positionX ?? posA.x,
		y: styleA?.positionY ?? posA.y,
	};
	const resolvedPosB = {
		x: styleB?.positionX ?? posB.x,
		y: styleB?.positionY ?? posB.y,
	};
	const resolvedPosC = {
		x: styleC?.positionX ?? posC.x,
		y: styleC?.positionY ?? posC.y,
	};
	const resolvedPosD = {
		x: styleD?.positionX ?? posD.x,
		y: styleD?.positionY ?? posD.y,
	};

	const resolvedPosE = {
		x: styleE?.positionX ?? 50,
		y: styleE?.positionY ?? 65,
	};

	const resolvedRotA = styleA?.rotation ?? 0;
	const resolvedRotB = styleB?.rotation ?? 0;
	const resolvedRotC = styleC?.rotation ?? 0;
	const resolvedRotD = styleD?.rotation ?? 0;

	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<KeywordBurstEffect
				lineA={lineA}
				lineB={lineB}
				lineC={lineC}
				lineD={lineD}
				lineE={lineE}
				fontSizeA={styleA?.fontSize ?? fontSizeA}
				fontSizeB={styleB?.fontSize ?? fontSizeB}
				fontSizeC={styleC?.fontSize ?? fontSizeC}
				fontSizeD={styleD?.fontSize ?? fontSizeD}
				fontSizeE={styleE?.fontSize ?? fontSizeE}
				colorA={styleA?.color ?? colorA}
				colorB={styleB?.color ?? colorB}
				colorC={styleC?.color ?? colorC}
				colorD={styleD?.color ?? colorD}
				colorE={styleE?.color ?? colorE}
				frame={frame}
				startFrameA={startFrameA}
				startFrameB={startFrameB}
				startFrameC={startFrameC}
				startFrameD={startFrameD}
				startFrameE={startFrameE}
				endFrameA={endFrameA}
				endFrameB={endFrameB}
				endFrameC={endFrameC}
				endFrameD={endFrameD}
				endFrameE={endFrameE}
				fps={fps}
				fontFamily={styleA?.fontFamily ?? fontFamily}
				fontWeight={styleA?.fontWeight ?? fontWeight}
				fontStyle={styleA?.fontStyle}
				letterSpacing={styleA?.letterSpacing ?? letterSpacing}
				shadowBlur={16}
				shadowColor="rgba(0,0,0,0.6)"
				posA={resolvedPosA}
				posB={resolvedPosB}
				posC={resolvedPosC}
				posD={resolvedPosD}
				posE={resolvedPosE}
				rotationA={resolvedRotA}
				rotationB={resolvedRotB}
				rotationC={resolvedRotC}
				rotationD={resolvedRotD}
				keywordDimOpacity={keywordDimOpacity}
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
				styleEOverrides={styleE ? {
					fontFamily: styleE.fontFamily,
					fontSize: styleE.fontSize,
					fontWeight: styleE.fontWeight,
					fontStyle: styleE.fontStyle,
					color: styleE.color,
					letterSpacing: styleE.letterSpacing,
				} : undefined}
			/>

			{/* Keyword entrance sounds: 开心消消乐掉落 — one pop per keyword */}
			<Sequence from={startFrameA} durationInFrames={15}>
				<Audio src={staticFile('sfx/happy-drop.mp3')} />
			</Sequence>
			<Sequence from={startFrameB} durationInFrames={15}>
				<Audio src={staticFile('sfx/happy-drop.mp3')} />
			</Sequence>
			<Sequence from={startFrameC} durationInFrames={15}>
				<Audio src={staticFile('sfx/happy-drop.mp3')} />
			</Sequence>
			<Sequence from={startFrameD} durationInFrames={15}>
				<Audio src={staticFile('sfx/happy-drop.mp3')} />
			</Sequence>

			{/* Main sentence entrance sound: 拔剑 */}
			<Sequence from={startFrameE}>
				<Audio src={staticFile('sfx/sword-draw.mp3')} />
			</Sequence>
		</AbsoluteFill>
	);
};
