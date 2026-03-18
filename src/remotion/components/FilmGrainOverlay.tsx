import {useCurrentFrame} from 'remotion';
import {z} from 'zod';

export const filmGrainSchema = z.object({
	grainOpacity: z.number().default(30),
	scanlineOpacity: z.number().default(15),
	scanlineSpacing: z.number().default(4),
	flickerIntensity: z.number().default(3),
	dustAmount: z.number().default(8),
});

export interface FilmGrainOverlayProps {
	width: number;
	height: number;
	grainOpacity?: number;
	scanlineOpacity?: number;
	scanlineSpacing?: number;
	flickerIntensity?: number;
	dustAmount?: number;
}

/**
 * Vintage film overlay: grain noise + scanlines + subtle flicker.
 * Uses SVG feTurbulence for grain and repeating-linear-gradient for scanlines.
 */
// Simple seeded pseudo-random (deterministic per frame)
function seededRandom(s: number) {
	let v = s;
	return () => {
		v = (v * 16807 + 0) % 2147483647;
		return (v & 0x7fffffff) / 0x7fffffff;
	};
}

export const FilmGrainOverlay: React.FC<FilmGrainOverlayProps> = ({
	width, height,
	grainOpacity = 30,
	scanlineOpacity = 15,
	scanlineSpacing = 4,
	flickerIntensity = 3,
	dustAmount = 8,
}) => {
	const frame = useCurrentFrame();
	// Subtle brightness flicker — oscillates slightly each frame
	const flicker = flickerIntensity > 0
		? 1 - (Math.sin(frame * 0.7) * 0.5 + 0.5) * (flickerIntensity / 100)
		: 1;

	// Shift grain seed every frame for animated noise
	const seed = frame % 100;

	// Generate random dust spots (deterministic per frame)
	const rng = seededRandom(frame * 7919 + 1);
	const dustSpots: {x: number; y: number; r: number; opacity: number}[] = [];
	for (let i = 0; i < dustAmount; i++) {
		dustSpots.push({
			x: rng() * width,
			y: rng() * height,
			r: rng() * 3 + 1,
			opacity: rng() * 0.6 + 0.2,
		});
	}

	return (
		<>
			{/* Film grain via SVG noise */}
			{grainOpacity > 0 && (
				<svg width={width} height={height} style={{position: 'absolute', top: 0, left: 0, pointerEvents: 'none', opacity: grainOpacity / 100}}>
					<filter id={`filmgrain-${seed}`}>
						<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="4" seed={seed} stitchTiles="stitch" />
						<feColorMatrix type="saturate" values="0" />
					</filter>
					<rect width={width} height={height} filter={`url(#filmgrain-${seed})`} />
				</svg>
			)}

			{/* Scanlines */}
			{scanlineOpacity > 0 && (
				<div
					style={{
						position: 'absolute',
						top: 0,
						left: 0,
						width,
						height,
						pointerEvents: 'none',
						opacity: scanlineOpacity / 100,
						background: `repeating-linear-gradient(
							0deg,
							transparent,
							transparent ${scanlineSpacing - 1}px,
							rgba(0,0,0,0.4) ${scanlineSpacing - 1}px,
							rgba(0,0,0,0.4) ${scanlineSpacing}px
						)`,
					}}
				/>
			)}

			{/* Dust & specks */}
			{dustAmount > 0 && (
				<svg width={width} height={height} style={{position: 'absolute', top: 0, left: 0, pointerEvents: 'none'}}>
					{dustSpots.map((d, i) => (
						<circle key={i} cx={d.x} cy={d.y} r={d.r} fill="black" opacity={d.opacity} />
					))}
				</svg>
			)}

			{/* Flicker overlay */}
			{flickerIntensity > 0 && (
				<div
					style={{
						position: 'absolute',
						top: 0,
						left: 0,
						width,
						height,
						pointerEvents: 'none',
						backgroundColor: `rgba(0,0,0,${1 - flicker})`,
					}}
				/>
			)}
		</>
	);
};
