import {baseStyle} from './shared';

export interface SimpleTextProps {
	text: string;
	fontSize: number;
	color?: string;
	frame: number;
	startFrame: number;
	endFrame?: number;
	fps: number;
	fontFamily?: string;
	fontWeight?: number;
	fontStyle?: 'normal' | 'italic';
	letterSpacing?: number;
	shadowBlur?: number;
	shadowColor?: string;
}

export const SimpleTextEffect: React.FC<SimpleTextProps> = ({
	text,
	fontSize,
	color = '#FFFFFF',
	frame,
	startFrame,
	endFrame,
	fps,
	fontFamily,
	fontWeight,
	fontStyle,
	letterSpacing,
	shadowBlur,
	shadowColor,
}) => {
	const active = frame >= startFrame;
	const visible = endFrame != null ? frame <= endFrame : true;
	const opacity = active && visible ? 1 : 0;

	const style = baseStyle(fontSize, color, undefined, undefined, {
		fontFamily,
		fontWeight,
		fontStyle,
		letterSpacing,
		shadowBlur,
		shadowColor,
	});

	return (
		<span style={{
			...style,
			opacity,
			display: 'inline-block',
			whiteSpace: 'nowrap',
		}}>
			{text}
		</span>
	);
};
