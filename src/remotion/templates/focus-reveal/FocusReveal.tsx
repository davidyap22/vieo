import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';
import {z} from 'zod';
import {autoFont, autoSerifFont} from '@/lib/font-utils';
import {BackgroundLayer, backgroundSchema} from '@/remotion/components';

/* ── Schema ── */

export const focusRevealSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	line1Left: z.string().default('敢于'),
	line1Right: z.string().default('筛选'),
	line2: z.string().default('属于自己的圈子'),
	line1FontSize: z.number().default(120),
	line2FontSize: z.number().default(100),
	line1Color: z.string().default('#F0DFC0'),
	line2Color: z.string().default('#FFFFFF'),
	fontFamily: z.string().default('notoSerif'),
	fontWeight: z.string().default('700'),
	letterSpacing: z.number().default(8),
	lineGap: z.number().default(10),
	spreadDistance: z.number().default(60),
	line2Delay: z.number().default(21),
	blurAmount: z.number().default(20),
	positionX: z.number().default(50),
	positionY: z.number().default(45),
	...backgroundSchema.shape,
});

export type FocusRevealProps = z.infer<typeof focusRevealSchema>;

/* ── Font mapping ── */

function resolveFont(key: string, text: string): string {
	if (key === 'mono') return '"JetBrains Mono", "SF Mono", monospace';
	if (key === 'notoSerif') return autoSerifFont(text);
	// inter, notoSans, or fallback → sans-serif auto
	return autoFont(text);
}

/* ── Main Component ── */

export const FocusReveal: React.FC<FocusRevealProps> = (props) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const fw = Number(props.fontWeight) || 700;
	const primaryText = `${props.line1Left}${props.line1Right}${props.line2}`;
	const resolvedFont = resolveFont(props.fontFamily, primaryText);

	/* ── A: line1 split-spread animation ── */
	const sA = spring({frame, fps, config: {damping: 18, stiffness: 80}});
	const opacityA = interpolate(sA, [0, 1], [0, 1]);
	const blurA = interpolate(sA, [0, 1], [props.blurAmount, 0]);
	const scaleA = interpolate(sA, [0, 1], [0.85, 1]);
	const leftX = interpolate(sA, [0, 1], [props.spreadDistance, 0]);
	const rightX = interpolate(sA, [0, 1], [-props.spreadDistance, 0]);

	/* ── B: line2 slides down from behind A ── */
	const elapsedB = frame - props.line2Delay;
	const sB = elapsedB >= 0
		? spring({frame: elapsedB, fps, config: {damping: 16, stiffness: 100}})
		: 0;
	// B starts at Y=0 (behind A) and slides down by line1 height + gap
	const slideDown = interpolate(sB, [0, 1], [0, props.line1FontSize + props.lineGap]);
	const opacityB = interpolate(sB, [0, 1], [0, 1]);

	const baseTextStyle: React.CSSProperties = {
		fontFamily: resolvedFont,
		letterSpacing: `${props.letterSpacing}px`,
		textShadow: '0 4px 16px rgba(0,0,0,0.6)',
		whiteSpace: 'nowrap',
		display: 'inline-block',
	};

	return (
		<AbsoluteFill>
			<BackgroundLayer
				bgType={props.bgType}
				bgColor={props.bgColor}
				bgGradient={props.bgGradient}
				bgVideoSrc={props.bgVideoSrc}
				bgNoiseSpeed={props.bgNoiseSpeed}
				bgNoiseColor1={props.bgNoiseColor1}
				bgNoiseColor2={props.bgNoiseColor2}
				width={width}
				height={height}
				frame={frame}
				renderMode={props.renderMode}
			/>

			{/* Container — position is fixed, no flex column gap to avoid A shifting */}
			<div
				style={{
					position: 'absolute',
					left: `${props.positionX}%`,
					top: `${props.positionY}%`,
					transform: 'translate(-50%, -50%)',
				}}
			>
				{/* A (line1) — always at this fixed position, z-index above B */}
				<div
					style={{
						position: 'relative',
						zIndex: 2,
						display: 'flex',
						justifyContent: 'center',
						alignItems: 'baseline',
						opacity: opacityA,
						filter: `blur(${blurA}px)`,
						transform: `scale(${scaleA})`,
					}}
				>
					{props.line1Left && (
						<span style={{
							...baseTextStyle,
							fontSize: props.line1FontSize,
							fontWeight: fw,
							color: props.line1Color,
							transform: `translateX(${leftX}px)`,
						}}>
							{props.line1Left}
						</span>
					)}
					{props.line1Right && (
						<span style={{
							...baseTextStyle,
							fontSize: props.line1FontSize,
							fontWeight: fw,
							color: props.line1Color,
							transform: `translateX(${rightX}px)`,
						}}>
							{props.line1Right}
						</span>
					)}
				</div>

				{/* B (line2) — absolute, starts at same Y as A (behind it), slides down */}
				{props.line2 && (
					<div
						style={{
							position: 'absolute',
							top: 0,
							left: 0,
							right: 0,
							zIndex: 1,
							display: 'flex',
							justifyContent: 'center',
							transform: `translateY(${slideDown}px)`,
							opacity: opacityB,
						}}
					>
						<span style={{
							...baseTextStyle,
							fontSize: props.line2FontSize,
							fontWeight: fw,
							color: props.line2Color,
						}}>
							{props.line2}
						</span>
					</div>
				)}
			</div>
		</AbsoluteFill>
	);
};
