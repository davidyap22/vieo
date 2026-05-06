import {AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {autoFont, autoSpacing} from '@/lib/font-utils';
import {z} from 'zod';
import {SmartVideo, speedSchema, videoFilterSchema, buildFilterCSS} from '@/remotion/components';

const IMAGE_EXTS = /\.(jpg|jpeg|png|gif|webp|bmp|svg|avif)(\?|#|$)/i;
function isImageSrc(src: string) { return IMAGE_EXTS.test(src); }

export const docProfileSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,
	...videoFilterSchema.shape,

	/** Media — left side */
	videoSrc: z.string().default(''),
	imageSrc: z.string().default(''),
	mediaFit: z.enum(['cover', 'contain']).default('contain'),
	mediaZoom: z.number().default(100),
	mediaOffsetX: z.number().default(0),
	mediaOffsetY: z.number().default(0),

	/** Text content */
	nameEn: z.string().default('Juan Vicente Gómez Chacón'),
	nameCn: z.string().default('胡安·比森特·戈麦斯'),
	bullets: z.string().default('曾为委内瑞拉的总统及独裁者\n三度担任总统（1908 - 1913, 1922 - 1929, 1931 - 1935）\n被称为"安第斯山暴君"'),
	subtitle: z.string().default('戈麦斯'),

	/** Font sizes */
	nameEnSize: z.number().default(24),
	nameCnSize: z.number().default(52),
	bulletSize: z.number().default(22),
	subtitleSize: z.number().default(42),

	/** Colors */
	nameCnColor: z.string().default('#ffffff'),
	nameEnColor: z.string().default('#a0a0a0'),
	bulletColor: z.string().default('#b0b0b0'),
	subtitleColor: z.string().default('#ffffff'),
	subtitleBg: z.string().default('rgba(0,0,0,0.6)'),

	/** Layout */
	panelWidth: z.number().default(35),
	panelBgColor: z.string().default('#000000'),
	panelPadding: z.number().default(60),

	/** Entrance */
	entrance: z.enum(['none', 'fade', 'slide-left', 'slide-up']).default('fade'),
});

export type DocProfileProps = z.infer<typeof docProfileSchema>;

export const DocProfile: React.FC<DocProfileProps> = (props) => {
	const {
		renderMode = 'preview', playbackRate,
		videoSrc, imageSrc, mediaFit, mediaZoom, mediaOffsetX, mediaOffsetY,
		nameEn, nameCn, bullets, subtitle,
		nameEnSize, nameCnSize, bulletSize, subtitleSize,
		nameCnColor, nameEnColor, bulletColor, subtitleColor, subtitleBg,
		panelWidth, panelBgColor, panelPadding,
		filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate,
		entrance,
	} = props;
	const videoStartFrom = (props as Record<string, unknown>).videoStartFrom as number | undefined;
	const videoEndAt = (props as Record<string, unknown>).videoEndAt as number | undefined;
	const videoMuted = (props as Record<string, unknown>).videoMuted as boolean | undefined;

	const frame = useCurrentFrame();
	const {fps, width} = useVideoConfig();

	const springProgress = spring({fps, frame, config: {damping: 80}, durationInFrames: 25});
	let panelOpacity = 1;
	let panelTranslateX = 0;
	let panelTranslateY = 0;

	if (entrance === 'fade') {
		panelOpacity = interpolate(springProgress, [0, 1], [0, 1]);
	} else if (entrance === 'slide-left') {
		panelTranslateX = interpolate(springProgress, [0, 1], [80, 0]);
		panelOpacity = interpolate(springProgress, [0, 1], [0, 1]);
	} else if (entrance === 'slide-up') {
		panelTranslateY = interpolate(springProgress, [0, 1], [60, 0]);
		panelOpacity = interpolate(springProgress, [0, 1], [0, 1]);
	}

	const subSpring = spring({fps, frame: Math.max(0, frame - 15), config: {damping: 80}, durationInFrames: 20});
	const subOpacity = entrance === 'none' ? 1 : interpolate(subSpring, [0, 1], [0, 1]);

	const bulletLines = bullets.split('\n').filter(Boolean);
	const pw = (panelWidth / 100) * width;
	const filterCSS = buildFilterCSS({filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate});

	const scale = (mediaZoom ?? 100) / 100;
	const mediaStyle: React.CSSProperties = {
		width: '100%', height: '100%', objectFit: mediaFit ?? 'contain',
		transform: `scale(${scale}) translate(${mediaOffsetX ?? 0}px, ${mediaOffsetY ?? 0}px)`,
		transformOrigin: 'center center',
	};

	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			{/* Left side — image/video */}
			<div
				style={{
					position: 'absolute', top: 0, left: 0,
					width: width - pw, height: '100%',
					filter: filterCSS,
					overflow: 'hidden',
				}}
			>
				{videoSrc ? (
					isImageSrc(videoSrc)
						? <Img src={videoSrc} style={mediaStyle} />
						: <SmartVideo renderMode={renderMode} src={videoSrc} playbackRate={playbackRate} startFrom={videoStartFrom ? Math.round(videoStartFrom * fps) : undefined} endAt={videoEndAt ? Math.round(videoEndAt * fps) : undefined} muted={videoMuted} style={mediaStyle} />
				) : imageSrc ? (
					<Img src={imageSrc} style={mediaStyle} />
				) : (
					<div style={{width: '100%', height: '100%', background: 'linear-gradient(135deg, #2a2a2a, #1a1a1a)'}} />
				)}
			</div>

			{/* Right side — info panel */}
			<div
				style={{
					position: 'absolute', top: 0, right: 0,
					width: pw, height: '100%',
					backgroundColor: panelBgColor,
					display: 'flex', flexDirection: 'column', justifyContent: 'center',
					padding: panelPadding,
					opacity: panelOpacity,
					transform: `translateX(${panelTranslateX}px) translateY(${panelTranslateY}px)`,
				}}
			>
				{nameEn && (
					<div style={{color: nameEnColor, fontSize: nameEnSize, fontWeight: 400, fontFamily: '"Inter", "Syne", sans-serif', marginBottom: 12, lineHeight: 1.3}}>
						{nameEn}
					</div>
				)}
				{nameCn && (
					<div style={{color: nameCnColor, fontSize: nameCnSize, fontWeight: 900, fontFamily: autoFont(nameCn), lineHeight: 1.2, marginBottom: 28, letterSpacing: 2}}>
						{nameCn}
					</div>
				)}
				{bulletLines.length > 0 && (
					<div style={{display: 'flex', flexDirection: 'column', gap: 8}}>
						{bulletLines.map((line, i) => (
							<div key={i} style={{color: bulletColor, fontSize: bulletSize, fontFamily: autoFont(line), lineHeight: 1.5, display: 'flex', alignItems: 'flex-start', gap: 10}}>
								<span style={{flexShrink: 0, marginTop: 2}}>·</span>
								<span>{line}</span>
							</div>
						))}
					</div>
				)}
			</div>

			{/* Bottom subtitle */}
			{subtitle && (
				<div style={{position: 'absolute', bottom: 40, left: 0, width: width - pw, display: 'flex', justifyContent: 'center', opacity: subOpacity}}>
					<div style={{background: subtitleBg, padding: '8px 28px', borderRadius: 6, backdropFilter: 'blur(8px)'}}>
						<span style={{color: subtitleColor, fontSize: subtitleSize, fontWeight: 700, fontFamily: autoFont(subtitle), letterSpacing: autoSpacing(subtitle, '4px', '1px'), textShadow: '0 2px 8px rgba(0,0,0,0.6)'}}>
							{subtitle}
						</span>
					</div>
				</div>
			)}
		</AbsoluteFill>
	);
};
