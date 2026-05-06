import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {SimpleTextEffect} from '@/remotion/components/effects/simple-text';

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

export interface SimpleTextPreviewProps {
	text: string;
	fontSize?: number;
	color?: string;
	fontFamily?: string;
	fontWeight?: number;
	letterSpacing?: number;
	startFrame?: number;
	endFrame?: number;
	styleA?: PerLineStyle;
}

export const SimpleTextPreviewComposition: React.FC<SimpleTextPreviewProps> = ({
	text,
	fontSize = 72,
	color = '#FFFFFF',
	fontFamily = 'notoSerif',
	fontWeight = 900,
	letterSpacing = 6,
	startFrame = 0,
	endFrame,
	styleA,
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
				<SimpleTextEffect
					text={text}
					fontSize={styleA?.fontSize ?? fontSize}
					color={styleA?.color ?? color}
					frame={frame}
					startFrame={startFrame}
					endFrame={endFrame}
					fps={fps}
					fontFamily={styleA?.fontFamily ?? fontFamily}
					fontWeight={styleA?.fontWeight ?? fontWeight}
					fontStyle={styleA?.fontStyle}
					letterSpacing={styleA?.letterSpacing ?? letterSpacing}
					shadowBlur={16}
					shadowColor="rgba(0,0,0,0.6)"
				/>
			</div>
		</AbsoluteFill>
	);
};
