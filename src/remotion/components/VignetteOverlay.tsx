import {z} from 'zod';

export const vignetteSchema = z.object({
	vignetteStrength: z.number().default(60),
	vignetteColor: z.string().default('#000000'),
});

export interface VignetteOverlayProps {
	width: number;
	height: number;
	strength?: number;
	color?: string;
}

/**
 * Top + bottom gradient fog/vignette overlay.
 */
export const VignetteOverlay: React.FC<VignetteOverlayProps> = ({
	width, height, strength = 60, color = '#000000',
}) => {
	const pct = strength / 100;
	const h = height * 0.35; // fog covers 35% from each edge

	return (
		<>
			{/* Top fog */}
			<div
				style={{
					position: 'absolute', top: 0, left: 0, width, height: h,
					background: `linear-gradient(to bottom, ${color} 0%, transparent 100%)`,
					opacity: pct,
					pointerEvents: 'none',
				}}
			/>
			{/* Bottom fog */}
			<div
				style={{
					position: 'absolute', bottom: 0, left: 0, width, height: h,
					background: `linear-gradient(to top, ${color} 0%, transparent 100%)`,
					opacity: pct,
					pointerEvents: 'none',
				}}
			/>
		</>
	);
};
