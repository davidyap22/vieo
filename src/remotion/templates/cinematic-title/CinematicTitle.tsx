import {AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {autoSerifFont} from '@/lib/font-utils';
import {z} from 'zod';
import {SmartVideo, speedSchema, videoFilterSchema, buildFilterCSS, HalftoneOverlay, halftoneSchema, VignetteOverlay, vignetteSchema} from '@/remotion/components';

export const cinematicTitleSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,

	/** Media */
	videoSrc: z.string().default(''),
	imageSrc: z.string().default(''),

	/** Titles */
	titleEn: z.string().default('SYSTEMIC FAILURE'),
	titleCn: z.string().default('制度失灵'),
	titleEnSize: z.number().default(22),
	titleCnSize: z.number().default(120),
	titleEnSpacing: z.number().default(16),
	titleEnColor: z.string().default('#c8c8c8'),

	/** Metallic text gradient */
	metalColor1: z.string().default('#d4a574'),
	metalColor2: z.string().default('#e8c9a8'),
	metalColor3: z.string().default('#8b6914'),

	/** Decorative lines */
	lineColor: z.string().default('rgba(180,130,90,0.6)'),
	lineWidth: z.number().default(400),

	/** Video filter */
	...videoFilterSchema.shape,

	/** Overlays */
	...halftoneSchema.shape,
	...vignetteSchema.shape,

	/** Title entrance */
	entrance: z.enum(['none', 'fade', 'scale', 'slide-up']).default('fade'),
});

export type CinematicTitleProps = z.infer<typeof cinematicTitleSchema>;

const IMAGE_EXTS = /\.(jpg|jpeg|png|gif|webp|bmp|svg|avif)(\?|#|$)/i;
function isImageSrc(src: string) { return IMAGE_EXTS.test(src); }

export const CinematicTitle: React.FC<CinematicTitleProps> = (props) => {
	const {
		renderMode = 'preview', playbackRate,
		videoSrc, imageSrc,
		titleEn, titleCn, titleEnSize, titleCnSize, titleEnSpacing, titleEnColor,
		metalColor1, metalColor2, metalColor3,
		lineColor, lineWidth,
		filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate,
		halftoneSize, halftoneSpacing, halftoneOpacity,
		vignetteStrength, vignetteColor,
		entrance,
	} = props;
	const videoStartFrom = (props as Record<string, unknown>).videoStartFrom as number | undefined;
	const videoEndAt = (props as Record<string, unknown>).videoEndAt as number | undefined;
	const videoMuted = (props as Record<string, unknown>).videoMuted as boolean | undefined;

	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();

	// Entrance animation
	const springProgress = spring({fps, frame, config: {damping: 80}, durationInFrames: 30});
	let titleOpacity = 1;
	let titleScale = 1;
	let titleTranslateY = 0;

	if (entrance === 'fade') {
		titleOpacity = interpolate(springProgress, [0, 1], [0, 1]);
	} else if (entrance === 'scale') {
		titleScale = interpolate(springProgress, [0, 1], [0.8, 1]);
		titleOpacity = interpolate(springProgress, [0, 1], [0, 1]);
	} else if (entrance === 'slide-up') {
		titleTranslateY = interpolate(springProgress, [0, 1], [60, 0]);
		titleOpacity = interpolate(springProgress, [0, 1], [0, 1]);
	}

	const metalGradient = `linear-gradient(180deg, ${metalColor1} 0%, ${metalColor2} 40%, ${metalColor3} 70%, ${metalColor1} 100%)`;
	const filterCSS = buildFilterCSS({filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate});

	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			{/* Background video/image with desaturation + darkness */}
			<div
				style={{
					position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
					filter: filterCSS,
				}}
			>
				{videoSrc ? (
					isImageSrc(videoSrc)
						? <Img src={videoSrc} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
						: <SmartVideo renderMode={renderMode} src={videoSrc} playbackRate={playbackRate} startFrom={videoStartFrom ? Math.round(videoStartFrom * fps) : undefined} endAt={videoEndAt ? Math.round(videoEndAt * fps) : undefined} muted={videoMuted} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				) : imageSrc ? (
					<Img src={imageSrc} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				) : (
					<div style={{width: '100%', height: '100%', background: 'linear-gradient(135deg, #1a1a1a, #2d2d2d)'}} />
				)}
			</div>

			{/* Halftone dot overlay */}
			<HalftoneOverlay width={width} height={height} dotSize={halftoneSize} spacing={halftoneSpacing} opacity={halftoneOpacity} />

			{/* Vignette fog */}
			<VignetteOverlay width={width} height={height} strength={vignetteStrength} color={vignetteColor} />

			{/* Title block */}
			<div
				style={{
					position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
					display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
					opacity: titleOpacity,
					transform: `scale(${titleScale}) translateY(${titleTranslateY}px)`,
				}}
			>
				{/* English title */}
				{titleEn && (
					<div
						style={{
							color: titleEnColor,
							fontSize: titleEnSize,
							fontWeight: 400,
							letterSpacing: titleEnSpacing,
							fontFamily: '"Syne", "Inter", sans-serif',
							textTransform: 'uppercase',
							marginBottom: 24,
							textShadow: '0 2px 12px rgba(0,0,0,0.8)',
						}}
					>
						{titleEn}
					</div>
				)}

				{/* Chinese title with metallic effect + decorative lines */}
				<div style={{display: 'flex', alignItems: 'center', gap: 0}}>
					{/* Left decorative line */}
					<div
						style={{
							width: lineWidth,
							height: 2,
							background: `linear-gradient(to left, ${lineColor}, transparent)`,
							marginRight: -20,
						}}
					/>

					{/* Main Chinese text */}
					<div
						style={{
							fontSize: titleCnSize,
							fontWeight: 900,
							fontFamily: autoSerifFont(titleCn),
							letterSpacing: titleCnSize * 0.15,
							background: metalGradient,
							WebkitBackgroundClip: 'text',
							WebkitTextFillColor: 'transparent',
							backgroundClip: 'text',
							textShadow: 'none',
							filter: 'drop-shadow(0 4px 16px rgba(0,0,0,0.7)) drop-shadow(0 1px 2px rgba(180,130,90,0.3))',
							position: 'relative',
							zIndex: 1,
							padding: '0 24px',
						}}
					>
						{titleCn}
					</div>

					{/* Right decorative line */}
					<div
						style={{
							width: lineWidth,
							height: 2,
							background: `linear-gradient(to right, ${lineColor}, transparent)`,
							marginLeft: -20,
						}}
					/>
				</div>
			</div>
		</AbsoluteFill>
	);
};
