import {AbsoluteFill, Audio, Sequence} from 'remotion';
import {staticFile} from 'remotion';
import {ScatterSwapEffect} from '@/remotion/components/effects/scatter-swap';
import type {PerLineStyle} from './SplitRevealPreviewComposition';

export interface ScatterSwapPreviewProps {
	lineA: string;
	lineB: string;
	fontSizeA?: number;
	fontSizeB?: number;
	colorA?: string;
	colorB?: string;
	swapFrame?: number;
	styleA?: PerLineStyle;
	styleB?: PerLineStyle;
}

export const ScatterSwapPreviewComposition: React.FC<ScatterSwapPreviewProps> = ({
	lineA,
	lineB,
	fontSizeA = 90,
	fontSizeB = 88,
	colorA = '#F0DFC0',
	colorB = '#FFFFFF',
	swapFrame = 25,
	styleA,
	styleB,
}) => {
	const posX = styleA?.positionX ?? 50;
	const posY = styleA?.positionY ?? 64;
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
				<ScatterSwapEffect
					lineA={lineA}
					lineB={lineB}
					fontSizeA={styleA?.fontSize ?? fontSizeA}
					fontSizeB={styleB?.fontSize ?? fontSizeB}
					colorA={styleA?.color ?? colorA}
					colorB={styleB?.color ?? colorB}
					swapFrame={swapFrame}
					fontFamily={styleA?.fontFamily ?? 'notoSerif'}
					fontWeight={styleA?.fontWeight ?? 700}
					letterSpacing={styleA?.letterSpacing ?? 6}
				/>
			</div>

			{/* Tom drum for Line A appearance */}
			<Sequence from={0}>
				<Audio src={staticFile('sfx/tom.mp3')} />
			</Sequence>

			{/* Swoosh for Line B swap */}
			<Sequence from={swapFrame}>
				<Audio src={staticFile('sfx/swoosh.mp3')} />
			</Sequence>
		</AbsoluteFill>
	);
};
