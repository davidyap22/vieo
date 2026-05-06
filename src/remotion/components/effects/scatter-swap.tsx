import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {baseStyle} from './shared';

export interface ScatterSwapProps {
	lineA: string;
	lineB: string;
	fontSizeA?: number;
	fontSizeB?: number;
	colorA?: string;
	colorB?: string;
	swapFrame?: number;
	fadeInDuration?: number;
	fontFamily?: string;
	fontWeight?: number;
	letterSpacing?: number;
	shadowBlur?: number;
	shadowColor?: string;
}

export const ScatterSwapEffect: React.FC<ScatterSwapProps> = ({
	lineA,
	lineB,
	fontSizeA = 90,
	fontSizeB = 120,
	colorA = '#F0DFC0',
	colorB = '#FFFFFF',
	swapFrame = 25,
	fadeInDuration = 12,
	fontFamily = 'notoSerif',
	fontWeight = 700,
	letterSpacing = 6,
	shadowBlur = 16,
	shadowColor = 'rgba(0,0,0,0.6)',
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	const styleExtra = {fontFamily, fontWeight, letterSpacing, shadowBlur, shadowColor} as const;

	// --- Phase 1: Line A fade in ---
	const fadeProgress = interpolate(frame, [0, fadeInDuration], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});

	// --- Phase 2: Slice open + B scale up ---
	const sliceProgress = frame >= swapFrame
		? spring({frame: frame - swapFrame, fps, config: {damping: 12, stiffness: 120, mass: 0.6}})
		: 0;

	// Line A opacity: full before swap, drops to 0.6 after
	const lineAOpacity = frame < swapFrame
		? fadeProgress
		: interpolate(sliceProgress, [0, 1], [1, 0.6]);

	// Split distance for A's halves
	const splitY = fontSizeA * 0.4 * sliceProgress;

	// Line B: scale from 0 to 1, opacity from 0 to 1
	const lineBScale = interpolate(sliceProgress, [0, 1], [0.15, 1]);
	const lineBOpacity = interpolate(sliceProgress, [0, 0.3, 1], [0, 0.6, 1]);

	return (
		<div style={{position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
			{/* Line A — behind, sliced open uniformly */}
			<div style={{position: 'absolute', zIndex: 1}}>
				{/* Top half — shifts up */}
				<div
					style={{
						...baseStyle(fontSizeA, colorA, undefined, undefined, styleExtra as Parameters<typeof baseStyle>[4]),
						clipPath: 'inset(0 0 50% 0)',
						opacity: lineAOpacity,
						transform: `translateY(${-splitY}px)`,
						whiteSpace: 'nowrap',
					}}
				>
					{lineA}
				</div>
				{/* Bottom half — shifts down */}
				<div
					style={{
						...baseStyle(fontSizeA, colorA, undefined, undefined, styleExtra as Parameters<typeof baseStyle>[4]),
						position: 'absolute',
						left: 0,
						top: 0,
						clipPath: 'inset(50% 0 0 0)',
						opacity: lineAOpacity,
						transform: `translateY(${splitY}px)`,
						whiteSpace: 'nowrap',
					}}
				>
					{lineA}
				</div>
			</div>

			{/* Line B — in front, scales up from center of the gap */}
			{frame >= swapFrame - 2 && (
				<div style={{position: 'relative', zIndex: 2}}>
					<span
						style={{
							...baseStyle(fontSizeB, colorB, undefined, undefined, styleExtra as Parameters<typeof baseStyle>[4]),
							opacity: lineBOpacity,
							transform: `scale(${lineBScale})`,
							display: 'inline-block',
							whiteSpace: 'nowrap',
						}}
					>
						{lineB}
					</span>
				</div>
			)}
		</div>
	);
};
