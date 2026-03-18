import {z} from 'zod';

export const halftoneSchema = z.object({
	halftoneSize: z.number().default(3),
	halftoneSpacing: z.number().default(8),
	halftoneOpacity: z.number().default(40),
});

export interface HalftoneOverlayProps {
	width: number;
	height: number;
	dotSize?: number;
	spacing?: number;
	opacity?: number;
}

/**
 * SVG halftone dot-pattern overlay.
 * Creates a repeating circle grid on top of the content.
 */
export const HalftoneOverlay: React.FC<HalftoneOverlayProps> = ({
	width, height, dotSize = 3, spacing = 8, opacity = 40,
}) => {
	return (
		<svg
			width={width}
			height={height}
			style={{position: 'absolute', top: 0, left: 0, pointerEvents: 'none'}}
		>
			<defs>
				<pattern id="halftone" x="0" y="0" width={spacing} height={spacing} patternUnits="userSpaceOnUse">
					<circle cx={spacing / 2} cy={spacing / 2} r={dotSize / 2} fill="black" />
				</pattern>
			</defs>
			<rect width={width} height={height} fill="url(#halftone)" opacity={opacity / 100} />
		</svg>
	);
};
