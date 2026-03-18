import {interpolate} from 'remotion';
import {noise3D} from '@remotion/noise';
import {z} from 'zod';

export const noiseSchema = z.object({
	bgNoiseSpeed: z.number().default(0.01),
	bgNoiseColor1: z.string().default('#1a1a2e'),
	bgNoiseColor2: z.string().default('#6c63ff'),
});

export interface NoiseBgProps {
	width: number;
	height: number;
	frame: number;
	speed: number;
	color1: string;
	color2: string;
}

export const NoiseBg: React.FC<NoiseBgProps> = ({width, height, frame, speed, color1, color2}) => {
	const cols = 24;
	const rows = 14;
	const spacingX = width / cols;
	const spacingY = height / rows;
	const t = frame * speed;
	const dots: React.ReactNode[] = [];

	for (let y = 0; y < rows; y++) {
		for (let x = 0; x < cols; x++) {
			const n = noise3D('dots', x * 0.3, y * 0.3, t);
			const offsetX = n * spacingX * 0.4;
			const offsetY = noise3D('dots-y', x * 0.3, y * 0.3, t) * spacingY * 0.4;
			const size = interpolate(n, [-1, 1], [2, 7]);
			const opacity = interpolate(n, [-1, 1], [0.15, 0.6]);
			dots.push(
				<circle
					key={`${x}-${y}`}
					cx={spacingX * (x + 0.5) + offsetX}
					cy={spacingY * (y + 0.5) + offsetY}
					r={size}
					fill={color2}
					opacity={opacity}
				/>
			);
		}
	}

	return (
		<svg width={width} height={height} style={{position: 'absolute', top: 0, left: 0}}>
			<rect width={width} height={height} fill={color1} />
			{dots}
		</svg>
	);
};
