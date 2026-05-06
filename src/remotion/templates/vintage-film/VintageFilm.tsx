import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig} from 'remotion';
import {z} from 'zod';
import {
	SubtitleOverlay, subtitleSchema,
	SmartVideo, speedSchema,
	VignetteOverlay, vignetteSchema,
	FilmGrainOverlay, filmGrainSchema,
	videoFilterSchema, buildFilterCSS,
} from '@/remotion/components';

export const vintageFilmSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,
	...videoFilterSchema.shape,
	...subtitleSchema.shape,
	...vignetteSchema.shape,
	...filmGrainSchema.shape,
	videoSrc: z.string().default(''),
	imageSrc: z.string().default(''),
	videoDurationInFrames: z.number().default(0),
	/** Video adjustments */
	videoZoom: z.number().default(100),
	videoOffsetX: z.number().default(0),
	videoOffsetY: z.number().default(0),
	/** Tint color overlay for aged look */
	tintColor: z.string().default('rgba(180,155,100,0.12)'),
});

export type VintageFilmProps = z.infer<typeof vintageFilmSchema>;

const IMAGE_EXTS = /\.(jpg|jpeg|png|gif|webp|bmp|svg|avif)(\?|#|$)/i;
function isImageSrc(src: string) { return IMAGE_EXTS.test(src); }

export const VintageFilm: React.FC<VintageFilmProps> = (props) => {
	const {
		renderMode = 'preview', playbackRate,
		filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate,
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		vignetteStrength, vignetteColor,
		grainOpacity, scanlineOpacity, scanlineSpacing, flickerIntensity, dustAmount,
		videoSrc, imageSrc, videoDurationInFrames,
		videoZoom, videoOffsetX, videoOffsetY,
		tintColor,
	} = props;
	const videoStartFrom = (props as Record<string, unknown>).videoStartFrom as number | undefined;
	const videoEndAt = (props as Record<string, unknown>).videoEndAt as number | undefined;
	const videoMuted = (props as Record<string, unknown>).videoMuted as boolean | undefined;

	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();

	const filterCSS = buildFilterCSS({filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate});
	const videoEnded = videoDurationInFrames > 0 && frame >= videoDurationInFrames;

	const contentStyle: React.CSSProperties = {
		width: '100%', height: '100%', objectFit: 'cover',
		transform: `scale(${videoZoom / 100}) translate(${videoOffsetX}%, ${videoOffsetY}%)`,
	};

	return (
		<AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#000'}}>
			{/* Video with CSS filters */}
			<div style={{position: 'absolute', inset: 0, filter: filterCSS}}>
				{!videoEnded && videoSrc ? (
					isImageSrc(videoSrc)
						? <Img src={videoSrc} style={contentStyle} />
						: <SmartVideo renderMode={renderMode} src={videoSrc} playbackRate={playbackRate} startFrom={videoStartFrom ? Math.round(videoStartFrom * fps) : undefined} endAt={videoEndAt ? Math.round(videoEndAt * fps) : undefined} muted={videoMuted} style={contentStyle} />
				) : imageSrc ? (
					<Img src={imageSrc} style={contentStyle} />
				) : (
					<div style={{width: '100%', height: '100%', background: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#555', fontSize: 18, fontFamily: 'sans-serif'}}>
						Upload Video
					</div>
				)}
			</div>

			{/* Sepia/warm tint overlay */}
			<div style={{position: 'absolute', inset: 0, backgroundColor: tintColor, pointerEvents: 'none', mixBlendMode: 'multiply'}} />

			{/* Film grain + scanlines + flicker */}
			<FilmGrainOverlay
				width={width} height={height}
				grainOpacity={grainOpacity} scanlineOpacity={scanlineOpacity}
				scanlineSpacing={scanlineSpacing} flickerIntensity={flickerIntensity}
				dustAmount={dustAmount}
			/>

			{/* Vignette */}
			<VignetteOverlay width={width} height={height} strength={vignetteStrength} color={vignetteColor} />

			{/* Subtitles */}
			<SubtitleOverlay
				subtitles={subtitles} subtitleFontSize={subtitleFontSize}
				subtitleColor={subtitleColor} subtitleBg={subtitleBg}
				frame={frame} width={width}
			/>
		</AbsoluteFill>
	);
};
