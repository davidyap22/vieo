import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';
import {z} from 'zod';
import {
	SubtitleOverlay, subtitleSchema,
	SmartVideo, speedSchema,
	videoFilterSchema, buildFilterCSS,
} from '@/remotion/components';

const IMAGE_EXTS = /\.(jpg|jpeg|png|gif|webp|bmp|svg|avif)(\?|$)/i;
function isImageSrc(src: string) { return IMAGE_EXTS.test(src); }

export const tripleSplitSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,
	...videoFilterSchema.shape,
	...subtitleSchema.shape,
	src1: z.string().default(''),
	src2: z.string().default(''),
	src3: z.string().default(''),
	dividerWidth: z.number().default(3),
	dividerColor: z.string().default('rgba(255,255,255,0.15)'),
	/** Entrance animation */
	enterEffect: z.string().default('none'),
	enterDuration: z.number().default(0.4),
	enterStagger: z.number().default(0.15),
	src1Zoom: z.number().default(100),
	src1OffsetX: z.number().default(0),
	src1OffsetY: z.number().default(0),
	src2Zoom: z.number().default(100),
	src2OffsetX: z.number().default(0),
	src2OffsetY: z.number().default(0),
	src3Zoom: z.number().default(100),
	src3OffsetX: z.number().default(0),
	src3OffsetY: z.number().default(0),
});

export type TripleSplitProps = z.infer<typeof tripleSplitSchema>;

export const TripleSplit: React.FC<TripleSplitProps> = (props) => {
	const {
		renderMode = 'preview', playbackRate,
		filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate,
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		src1, src2, src3,
		dividerWidth, dividerColor,
		enterEffect, enterDuration, enterStagger,
		src1Zoom, src1OffsetX, src1OffsetY,
		src2Zoom, src2OffsetX, src2OffsetY,
		src3Zoom, src3OffsetX, src3OffsetY,
	} = props;
	const src1StartFrom = (props as Record<string, unknown>).src1StartFrom as number | undefined;
	const src1EndAt = (props as Record<string, unknown>).src1EndAt as number | undefined;
	const src1Muted = (props as Record<string, unknown>).src1Muted as boolean | undefined;
	const src2StartFrom = (props as Record<string, unknown>).src2StartFrom as number | undefined;
	const src2EndAt = (props as Record<string, unknown>).src2EndAt as number | undefined;
	const src2Muted = (props as Record<string, unknown>).src2Muted as boolean | undefined;
	const src3StartFrom = (props as Record<string, unknown>).src3StartFrom as number | undefined;
	const src3EndAt = (props as Record<string, unknown>).src3EndAt as number | undefined;
	const src3Muted = (props as Record<string, unknown>).src3Muted as boolean | undefined;

	const frame = useCurrentFrame();
	const {width, fps} = useVideoConfig();
	const filterCSS = buildFilterCSS({filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate});

	const durFrames = Math.max(1, Math.round(enterDuration * fps));

	const getEnterStyle = (index: number): React.CSSProperties => {
		if (enterEffect === 'none') return {};

		const staggerFrame = Math.round(index * enterStagger * fps);
		const localFrame = Math.max(0, frame - staggerFrame);
		const sp = spring({fps, frame: localFrame, config: {damping: 60, stiffness: 120}, durationInFrames: durFrames});

		// Order for right-to-left: reverse (2,1,0)
		const revIndex = 2 - index;
		const revStaggerFrame = Math.round(revIndex * enterStagger * fps);
		const revLocalFrame = Math.max(0, frame - revStaggerFrame);
		const revSp = spring({fps, frame: revLocalFrame, config: {damping: 60, stiffness: 120}, durationInFrames: durFrames});

		if (enterEffect === 'left-to-right') {
			const x = interpolate(sp, [0, 1], [-110, 0]);
			return {transform: `translateX(${x}%)`, opacity: sp};
		}
		if (enterEffect === 'right-to-left') {
			const x = interpolate(revSp, [0, 1], [110, 0]);
			return {transform: `translateX(${x}%)`, opacity: revSp};
		}
		if (enterEffect === 'top-to-bottom') {
			const y = interpolate(sp, [0, 1], [-110, 0]);
			return {transform: `translateY(${y}%)`, opacity: sp};
		}
		if (enterEffect === 'bottom-to-top') {
			const y = interpolate(sp, [0, 1], [110, 0]);
			return {transform: `translateY(${y}%)`, opacity: sp};
		}
		if (enterEffect === 'scale') {
			return {transform: `scale(${interpolate(sp, [0, 1], [0, 1])})`, opacity: sp};
		}
		if (enterEffect === 'alternate') {
			// Odd from top, even from bottom
			const dir = index % 2 === 0 ? -110 : 110;
			const y = interpolate(sp, [0, 1], [dir, 0]);
			return {transform: `translateY(${y}%)`, opacity: sp};
		}
		return {};
	};

	const panels = [
		{src: src1, zoom: src1Zoom, offX: src1OffsetX, offY: src1OffsetY, startFrom: src1StartFrom, endAt: src1EndAt, muted: src1Muted},
		{src: src2, zoom: src2Zoom, offX: src2OffsetX, offY: src2OffsetY, startFrom: src2StartFrom, endAt: src2EndAt, muted: src2Muted},
		{src: src3, zoom: src3Zoom, offX: src3OffsetX, offY: src3OffsetY, startFrom: src3StartFrom, endAt: src3EndAt, muted: src3Muted},
	];

	const panelWidth = 100 / 3;

	return (
		<AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
			<div style={{display: 'flex', width: '100%', height: '100%', filter: filterCSS}}>
				{panels.map((p, i) => {
					const contentStyle: React.CSSProperties = {
						width: '100%', height: '100%', objectFit: 'cover' as const,
						transform: `scale(${p.zoom / 100}) translate(${p.offX}%, ${p.offY}%)`,
					};
					const enterStyle = getEnterStyle(i);
					return (
						<div key={i} style={{
							width: `${panelWidth}%`, height: '100%', overflow: 'hidden',
							borderRight: i < 2 ? `${dividerWidth}px solid ${dividerColor}` : undefined,
							...enterStyle,
						}}>
							{p.src && isImageSrc(p.src) ? (
								<Img src={p.src} style={contentStyle} />
							) : p.src ? (
								<SmartVideo renderMode={renderMode} src={p.src} playbackRate={playbackRate} startFrom={p.startFrom ? Math.round(p.startFrom * fps) : undefined} endAt={p.endAt ? Math.round(p.endAt * fps) : undefined} muted={p.muted} style={contentStyle} />
							) : (
								<div style={{width: '100%', height: '100%', background: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666', fontSize: 16, fontFamily: 'sans-serif'}}>
									Panel {i + 1}
								</div>
							)}
						</div>
					);
				})}
			</div>

			<SubtitleOverlay
				subtitles={subtitles} subtitleFontSize={subtitleFontSize}
				subtitleColor={subtitleColor} subtitleBg={subtitleBg}
				frame={frame} width={width}
			/>
		</AbsoluteFill>
	);
};
