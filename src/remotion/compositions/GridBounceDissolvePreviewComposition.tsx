import {AbsoluteFill, Audio, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {staticFile} from 'remotion';
import {GridBounceDissolveEffect} from '@/remotion/components/effects/grid-bounce-dissolve';

export interface PerLineStyle {
	fontFamily?: string;
	fontSize?: number;
	fontWeight?: number;
	fontStyle?: 'normal' | 'italic';
	color?: string;
	letterSpacing?: number;
	positionX?: number;
	positionY?: number;
	textAlign?: 'left' | 'center' | 'right';
	lineHeight?: number;
}

export interface GridBounceDissolvePreviewProps {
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
	styleA?: PerLineStyle;
	styleB?: PerLineStyle;
	styleC?: PerLineStyle;
}

export const GridBounceDissolvePreviewComposition: React.FC<GridBounceDissolvePreviewProps> = ({
	lineA,
	lineB,
	lineC,
	fontSizeA = 38,
	fontSizeB = 154,
	fontSizeC = 154,
	colorA = '#333333',
	colorB = '#F0DFC0',
	colorC = '#F0DFC0',
	fontFamily = 'notoSerif',
	fontWeight = 700,
	letterSpacing = 6,
	startFrameA = 0,
	startFrameB = 12,
	startFrameC = 25,
	endFrameA,
	endFrameB,
	endFrameC,
	styleA,
	styleB,
	styleC,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	const posX = styleA?.positionX ?? 50;
	const posY = styleA?.positionY ?? 45;
	const xShift = (posX - 50) * 2;

	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: `${posY}%`,
					transform: `translateX(${xShift}%)`,
					display: 'flex',
					justifyContent: 'center',
				}}
			>
				<GridBounceDissolveEffect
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
				alignC={styleC?.textAlign}
				rowGap={styleC?.lineHeight != null ? Math.round((styleC.lineHeight - 1) * 100) : undefined}
				/>
			</div>

			{/* A entrance: PPT切换 sound */}
			<Sequence from={startFrameA}>
				<Audio src={staticFile('sfx/ppt-switch.mp3')} />
			</Sequence>

			{/* B entrance: 短出现 sound */}
			<Sequence from={startFrameB}>
				<Audio src={staticFile('sfx/short-appear.mp3')} />
			</Sequence>

			{/* C entrance: 综艺卡通挤压 sound */}
			<Sequence from={Math.max(0, startFrameC - Math.round(fps * 0.1))}>
				<Audio src={staticFile('sfx/cartoon-squeeze.mp3')} />
			</Sequence>
		</AbsoluteFill>
	);
};
