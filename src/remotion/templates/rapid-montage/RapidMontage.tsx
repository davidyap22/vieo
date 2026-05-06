import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {z} from 'zod';
import {
	BackgroundLayer, backgroundSchema, getBackgroundStyle,
	SubtitleOverlay, subtitleSchema,
	SmartVideo, speedSchema,
	videoFilterSchema, buildFilterCSS,
} from '@/remotion/components';

const IMAGE_EXTS = /\.(jpg|jpeg|png|gif|webp|bmp|svg|avif)(\?|#|$)/i;
function isImageSrc(src: string) { return IMAGE_EXTS.test(src); }

const CLIP_COUNT = 10;

/** Per-clip schema fields */
const clipFields: Record<string, z.ZodTypeAny> = {};
for (let i = 1; i <= CLIP_COUNT; i++) {
	clipFields[`clip${i}Src`] = z.string().default('');
	clipFields[`clip${i}Duration`] = z.number().default(0.5); // seconds
}

export const rapidMontageSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,
	...videoFilterSchema.shape,
	...backgroundSchema.shape,
	...subtitleSchema.shape,
	/** Transition */
	transitionType: z.enum(['cut', 'zoom', 'slide', 'fade']).default('zoom'),
	transitionFrames: z.number().default(6),
	/** Ken Burns: slow zoom during each clip */
	kenBurnsAmount: z.number().default(8), // % zoom over clip duration
	/** Flash between clips */
	flashEnabled: z.boolean().default(true),
	flashColor: z.string().default('#ffffff'),
	...clipFields,
});

export type RapidMontageProps = z.infer<typeof rapidMontageSchema>;

/** Get clip src & duration (in frames) from props by index (1-based) */
function getClip(props: Record<string, unknown>, i: number, fps: number) {
	const durationSec = (props[`clip${i}Duration`] as number) || 0.5;
	return {
		src: (props[`clip${i}Src`] as string) || '',
		duration: Math.max(1, Math.round(durationSec * fps)),
		startFrom: props[`clip${i}StartFrom`] as number | undefined,
		endAt: props[`clip${i}EndAt`] as number | undefined,
		muted: props[`clip${i}Muted`] as boolean | undefined,
	};
}

export const RapidMontage: React.FC<RapidMontageProps> = (props) => {
	const {
		renderMode = 'preview', playbackRate,
		filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate,
		bgType, bgColor, bgGradient, bgVideoSrc,
		bgNoiseSpeed, bgNoiseColor1, bgNoiseColor2,
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		transitionType, transitionFrames, kenBurnsAmount, flashEnabled, flashColor,
	} = props;

	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();

	const filterCSS = buildFilterCSS({filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate});

	// Build clip timeline
	const clips: {src: string; start: number; duration: number; startFrom?: number; endAt?: number; muted?: boolean}[] = [];
	let cursor = 0;
	for (let i = 1; i <= CLIP_COUNT; i++) {
		const c = getClip(props as Record<string, unknown>, i, fps);
		if (c.src) {
			clips.push({src: c.src, start: cursor, duration: c.duration, startFrom: c.startFrom, endAt: c.endAt, muted: c.muted});
			cursor += c.duration;
		}
	}

	// Find current & next clip
	let currentIdx = -1;
	for (let i = clips.length - 1; i >= 0; i--) {
		if (frame >= clips[i].start) { currentIdx = i; break; }
	}

	const trans = transitionFrames;
	const kenBurns = (kenBurnsAmount ?? 8) / 100;

	const renderClip = (clipIdx: number, zOrder: number) => {
		if (clipIdx < 0 || clipIdx >= clips.length) return null;
		const clip = clips[clipIdx];
		const localFrame = frame - clip.start;
		const progress = clip.duration > 0 ? localFrame / clip.duration : 0;

		// Ken Burns: slow zoom from 1.0 to 1.0+kenBurns
		const scale = 1 + kenBurns * progress;

		// Entrance / exit based on transition type
		let opacity = 1;
		let translateX = 0;
		let translateY = 0;
		let clipScale = scale;

		// Fade in at start of clip
		if (localFrame < trans && clipIdx > 0) {
			const t = localFrame / trans;
			if (transitionType === 'fade') {
				opacity = interpolate(t, [0, 1], [0, 1], {extrapolateRight: 'clamp'});
			} else if (transitionType === 'zoom') {
				clipScale = interpolate(t, [0, 1], [scale * 1.15, scale], {extrapolateRight: 'clamp'});
				opacity = interpolate(t, [0, 1], [0, 1], {extrapolateRight: 'clamp'});
			} else if (transitionType === 'slide') {
				translateX = interpolate(t, [0, 1], [width, 0], {extrapolateRight: 'clamp'});
			}
			// 'cut' = no transition
		}

		const isImg = isImageSrc(clip.src);

		return (
			<div key={clipIdx} style={{
				position: 'absolute', inset: 0, zIndex: zOrder,
				opacity,
				transform: `translate(${translateX}px, ${translateY}px) scale(${clipScale})`,
				filter: filterCSS,
			}}>
				{isImg ? (
					<Img src={clip.src} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				) : (
					<SmartVideo
						renderMode={renderMode} src={clip.src} playbackRate={playbackRate}
						startFrom={clip.startFrom ? Math.round(clip.startFrom * fps) : undefined}
						endAt={clip.endAt ? Math.round(clip.endAt * fps) : undefined}
						muted={clip.muted}
						style={{width: '100%', height: '100%', objectFit: 'cover'}}
					/>
				)}
			</div>
		);
	};

	// Flash overlay between cuts (skip for hard cut — truly instant)
	let flashOpacity = 0;
	if (flashEnabled && transitionType !== 'cut' && currentIdx >= 0 && currentIdx < clips.length) {
		const localFrame = frame - clips[currentIdx].start;
		if (localFrame < trans && currentIdx > 0) {
			flashOpacity = interpolate(localFrame, [0, trans * 0.3, trans], [0.8, 0.3, 0], {extrapolateRight: 'clamp'});
		}
	}

	return (
		<AbsoluteFill style={{...getBackgroundStyle(bgType, bgColor, bgGradient), overflow: 'hidden'}}>
			<BackgroundLayer
				bgType={bgType} bgColor={bgColor} bgGradient={bgGradient} bgVideoSrc={bgVideoSrc}
				bgNoiseSpeed={bgNoiseSpeed} bgNoiseColor1={bgNoiseColor1} bgNoiseColor2={bgNoiseColor2}
				width={width} height={height} frame={frame} renderMode={renderMode} playbackRate={playbackRate}
			/>

			{/* Previous clip (underneath during transition) */}
			{currentIdx > 0 && transitionType !== 'cut' && renderClip(currentIdx - 1, 1)}

			{/* Current clip */}
			{renderClip(currentIdx, 2)}

			{/* Flash overlay */}
			{flashOpacity > 0 && (
				<div style={{
					position: 'absolute', inset: 0, zIndex: 3,
					background: flashColor,
					opacity: flashOpacity,
					pointerEvents: 'none',
				}} />
			)}

			<SubtitleOverlay
				subtitles={subtitles} subtitleFontSize={subtitleFontSize}
				subtitleColor={subtitleColor} subtitleBg={subtitleBg}
				frame={frame} width={width}
			/>
		</AbsoluteFill>
	);
};
