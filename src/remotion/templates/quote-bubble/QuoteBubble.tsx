import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {z} from 'zod';
import {autoFont, autoFontSize} from '@/lib/font-utils';
import {
	SubtitleOverlay, subtitleSchema,
	speedSchema,
	videoFilterSchema,
} from '@/remotion/components';

export const quoteBubbleSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,
	...videoFilterSchema.shape,
	...subtitleSchema.shape,
	avatarSrc: z.string().default(''),
	quoteText: z.string().default('如果一件事情做不了10年\n做不了20年，那就做不了1年'),
	speakerName: z.string().default(''),
	bgColor: z.string().default('#1a1a2e'),
	bubbleColor: z.string().default('rgba(40, 40, 60, 0.95)'),
	bubbleBorderColor: z.string().default('rgba(150, 150, 180, 0.4)'),
	textColor: z.string().default('#e0e0f0'),
	dotColor: z.string().default('rgba(100, 100, 140, 0.25)'),
	avatarSize: z.number().default(140),
	/** Animation */
	animation: z.string().default('fade'),
	avatarAppearAt: z.number().default(0),
	bubbleAppearAt: z.number().default(0.3),
	animDuration: z.number().default(0.5),
});

export type QuoteBubbleProps = z.infer<typeof quoteBubbleSchema>;

function getAnimStyle(
	animation: string, frame: number, fps: number,
	appearAt: number, duration: number,
): {opacity: number; transform: string} {
	const startFrame = Math.round(appearAt * fps);
	const durFrames = Math.max(1, Math.round(duration * fps));
	const localFrame = Math.max(0, frame - startFrame);

	if (frame < startFrame) return {opacity: 0, transform: ''};

	if (animation === 'none') return {opacity: 1, transform: ''};

	if (animation === 'fade') {
		const o = interpolate(localFrame, [0, durFrames], [0, 1], {extrapolateRight: 'clamp'});
		return {opacity: o, transform: ''};
	}

	if (animation === 'scale') {
		const sp = spring({fps, frame: localFrame, config: {damping: 60, stiffness: 100}, durationInFrames: durFrames});
		return {opacity: sp, transform: `scale(${interpolate(sp, [0, 1], [0.3, 1])})`};
	}

	if (animation === 'bounce') {
		const sp = spring({fps, frame: localFrame, config: {damping: 30, stiffness: 200, mass: 0.8}, durationInFrames: durFrames});
		return {opacity: sp, transform: `scale(${interpolate(sp, [0, 1], [0.3, 1])})`};
	}

	if (animation === 'slide-up') {
		const sp = spring({fps, frame: localFrame, config: {damping: 60, stiffness: 100}, durationInFrames: durFrames});
		return {opacity: sp, transform: `translateY(${interpolate(sp, [0, 1], [80, 0])}px)`};
	}

	if (animation === 'slide-down') {
		const sp = spring({fps, frame: localFrame, config: {damping: 60, stiffness: 100}, durationInFrames: durFrames});
		return {opacity: sp, transform: `translateY(${interpolate(sp, [0, 1], [-80, 0])}px)`};
	}

	if (animation === 'slide-left') {
		const sp = spring({fps, frame: localFrame, config: {damping: 60, stiffness: 100}, durationInFrames: durFrames});
		return {opacity: sp, transform: `translateX(${interpolate(sp, [0, 1], [-120, 0])}px)`};
	}

	if (animation === 'slide-right') {
		const sp = spring({fps, frame: localFrame, config: {damping: 60, stiffness: 100}, durationInFrames: durFrames});
		return {opacity: sp, transform: `translateX(${interpolate(sp, [0, 1], [120, 0])}px)`};
	}

	if (animation === 'flip') {
		const sp = spring({fps, frame: localFrame, config: {damping: 60, stiffness: 100}, durationInFrames: durFrames});
		return {opacity: sp, transform: `rotateY(${interpolate(sp, [0, 1], [90, 0])}deg)`};
	}

	if (animation === 'zoom-rotate') {
		const sp = spring({fps, frame: localFrame, config: {damping: 50, stiffness: 120}, durationInFrames: durFrames});
		return {opacity: sp, transform: `scale(${interpolate(sp, [0, 1], [0, 1])}) rotate(${interpolate(sp, [0, 1], [-15, 0])}deg)`};
	}

	return {opacity: 1, transform: ''};
}

export const QuoteBubble: React.FC<QuoteBubbleProps> = (props) => {
	const {
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		avatarSrc, quoteText, speakerName,
		bgColor, bubbleColor, bubbleBorderColor, textColor, dotColor, avatarSize,
		animation, avatarAppearAt, bubbleAppearAt, animDuration,
	} = props;

	const frame = useCurrentFrame();
	const {fps, width} = useVideoConfig();

	const avatarAnim = getAnimStyle(animation, frame, fps, avatarAppearAt, animDuration);
	const bubbleAnim = getAnimStyle(animation, frame, fps, bubbleAppearAt, animDuration);

	return (
		<AbsoluteFill style={{backgroundColor: bgColor}}>
			{/* Dot pattern background */}
			<AbsoluteFill style={{
				backgroundImage: `radial-gradient(${dotColor} 1.5px, transparent 1.5px)`,
				backgroundSize: '30px 30px',
			}} />

			{/* Quote layout */}
			<AbsoluteFill style={{display: 'flex', alignItems: 'center', justifyContent: 'center', perspective: 1200}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 0, transform: 'rotateY(-12deg) rotateX(3deg)'}}>
					{/* Avatar */}
					<div style={{
						width: avatarSize, height: avatarSize,
						borderRadius: '50%',
						overflow: 'hidden',
						border: `3px solid ${bubbleBorderColor}`,
						flexShrink: 0,
						opacity: avatarAnim.opacity,
						transform: avatarAnim.transform || undefined,
						zIndex: 2,
					}}>
						{avatarSrc ? (
							<Img src={avatarSrc} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
						) : (
							<div style={{width: '100%', height: '100%', background: 'linear-gradient(135deg, #4a4a6a, #2a2a4a)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888', fontSize: 14}}>
								Avatar
							</div>
						)}
					</div>

					{/* Bubble */}
					<div style={{
						position: 'relative',
						marginLeft: -10,
						opacity: bubbleAnim.opacity,
						transform: bubbleAnim.transform || undefined,
					}}>
						{/* Bubble pointer */}
						<div style={{
							position: 'absolute', left: -12, top: '50%', marginTop: -12,
							width: 0, height: 0,
							borderTop: '12px solid transparent',
							borderBottom: '12px solid transparent',
							borderRight: `14px solid ${bubbleBorderColor}`,
						}} />
						<div style={{
							position: 'absolute', left: -10, top: '50%', marginTop: -11,
							width: 0, height: 0,
							borderTop: '11px solid transparent',
							borderBottom: '11px solid transparent',
							borderRight: `13px solid ${bubbleColor}`,
						}} />

						{/* Bubble body */}
						<div style={{
							backgroundColor: bubbleColor,
							border: `1.5px solid ${bubbleBorderColor}`,
							borderRadius: 20,
							padding: '40px 50px',
							maxWidth: 900,
							overflow: 'hidden', wordBreak: 'break-word' as const,
						}}>
							<div style={{
								fontSize: autoFontSize(quoteText, 38, 500), color: textColor, lineHeight: 1.6,
								fontFamily: autoFont(quoteText),
								whiteSpace: 'pre-line',
							}}>
								{quoteText}
							</div>
							{speakerName && (
								<div style={{
									marginTop: 16, fontSize: 18, color: 'rgba(224,224,240,0.5)',
									fontFamily: 'sans-serif', textAlign: 'right',
								}}>
									— {speakerName}
								</div>
							)}
						</div>
					</div>
				</div>
			</AbsoluteFill>

			<SubtitleOverlay
				subtitles={subtitles} subtitleFontSize={subtitleFontSize}
				subtitleColor={subtitleColor} subtitleBg={subtitleBg}
				frame={frame} width={width}
			/>
		</AbsoluteFill>
	);
};
