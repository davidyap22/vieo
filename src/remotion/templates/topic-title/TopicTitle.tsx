import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';
import {z} from 'zod';
import {autoFont, autoSpacing} from '@/lib/font-utils';
import {
	BackgroundLayer, backgroundSchema, getBackgroundStyle,
	SubtitleOverlay, subtitleSchema,
	SmartVideo, speedSchema,
	videoFilterSchema, buildFilterCSS,
} from '@/remotion/components';

const IMAGE_EXTS = /\.(jpg|jpeg|png|gif|webp|bmp|svg|avif)(\?|#|$)/i;
function isImageSrc(src: string) { return IMAGE_EXTS.test(src); }

function MediaContent({src, renderMode, playbackRate, style}: {src: string; renderMode: 'preview' | 'render'; playbackRate: number; style: React.CSSProperties}) {
	if (isImageSrc(src)) return <Img src={src} style={style} />;
	return <SmartVideo renderMode={renderMode} src={src} playbackRate={playbackRate} style={style} />;
}

export const topicTitleSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,
	...videoFilterSchema.shape,
	...backgroundSchema.shape,
	...subtitleSchema.shape,
	mainVideoSrc: z.string().default(''),
	mainImageSrc: z.string().default(''),
	mainDurationInFrames: z.number().default(0),
	/** Text */
	topLabel: z.string().default('Dutch Disease'),
	topLabelSize: z.number().default(36),
	topLabelColor: z.string().default('#333333'),
	mainTitle: z.string().default('荷 兰 病'),
	mainTitleSize: z.number().default(160),
	mainTitleColor: z.string().default('#1a1a1a'),
	mainTitleWeight: z.number().default(900),
	mainTitleLetterSpacing: z.number().default(30),
	/** Side images */
	leftImageSrc: z.string().default(''),
	leftImageWidth: z.number().default(300),
	leftImageBottom: z.number().default(0),
	rightImageSrc: z.string().default(''),
	rightImageWidth: z.number().default(300),
	rightImageBottom: z.number().default(0),
	leftImageFlip: z.number().default(0),
	rightImageFlip: z.number().default(0),
	/** Animation */
	titleAppear: z.number().default(0),
	leftAppear: z.number().default(0.3),
	rightAppear: z.number().default(0.3),
});

export type TopicTitleProps = z.infer<typeof topicTitleSchema>;

export const TopicTitle: React.FC<TopicTitleProps> = (props) => {
	const {
		renderMode = 'preview', playbackRate,
		filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate,
		bgType, bgColor, bgGradient, bgVideoSrc,
		bgNoiseSpeed, bgNoiseColor1, bgNoiseColor2,
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		mainVideoSrc, mainImageSrc, mainDurationInFrames,
		topLabel, topLabelSize, topLabelColor,
		mainTitle, mainTitleSize, mainTitleColor, mainTitleWeight, mainTitleLetterSpacing,
		leftImageSrc, leftImageWidth, leftImageBottom,
		rightImageSrc, rightImageWidth, rightImageBottom, leftImageFlip, rightImageFlip,
		titleAppear, leftAppear, rightAppear,
	} = props;
	const mainVideoStartFrom = (props as Record<string, unknown>).mainVideoStartFrom as number | undefined;
	const mainVideoEndAt = (props as Record<string, unknown>).mainVideoEndAt as number | undefined;
	const mainVideoMuted = (props as Record<string, unknown>).mainVideoMuted as boolean | undefined;

	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();

	const filterCSS = buildFilterCSS({filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate});
	const mainEnded = mainDurationInFrames > 0 && frame >= mainDurationInFrames;

	// Title entrance
	const titleFrame = Math.max(0, frame - titleAppear * fps);
	const titleSp = spring({fps, frame: titleFrame, config: {damping: 60, stiffness: 100}, durationInFrames: 30});
	const titleOpacity = interpolate(titleSp, [0, 1], [0, 1]);
	const titleScale = interpolate(titleSp, [0, 1], [0.85, 1]);

	// Top label entrance (slightly before title)
	const labelSp = spring({fps, frame: titleFrame, config: {damping: 80, stiffness: 120}, durationInFrames: 25});
	const labelOpacity = interpolate(labelSp, [0, 1], [0, 1]);
	const labelY = interpolate(labelSp, [0, 1], [-20, 0]);

	// Left image entrance
	const leftFrame = Math.max(0, frame - leftAppear * fps);
	const leftSp = spring({fps, frame: leftFrame, config: {damping: 50, stiffness: 100}, durationInFrames: 30});
	const leftX = interpolate(leftSp, [0, 1], [-leftImageWidth, 0]);
	const leftOpacity = interpolate(leftSp, [0, 1], [0, 1]);

	// Right image entrance
	const rightFrame = Math.max(0, frame - rightAppear * fps);
	const rightSp = spring({fps, frame: rightFrame, config: {damping: 50, stiffness: 100}, durationInFrames: 30});
	const rightX = interpolate(rightSp, [0, 1], [rightImageWidth, 0]);
	const rightOpacity = interpolate(rightSp, [0, 1], [0, 1]);

	return (
		<AbsoluteFill style={{...getBackgroundStyle(bgType, bgColor, bgGradient), overflow: 'hidden'}}>
			<BackgroundLayer
				bgType={bgType} bgColor={bgColor} bgGradient={bgGradient} bgVideoSrc={bgVideoSrc}
				bgNoiseSpeed={bgNoiseSpeed} bgNoiseColor1={bgNoiseColor1} bgNoiseColor2={bgNoiseColor2}
				width={width} height={height} frame={frame} renderMode={renderMode} playbackRate={playbackRate}
			/>

			{!mainEnded && mainVideoSrc ? (
				<div style={{position: 'absolute', inset: 0, filter: filterCSS}}>
					<SmartVideo renderMode={renderMode} src={mainVideoSrc} playbackRate={playbackRate} startFrom={mainVideoStartFrom ? Math.round(mainVideoStartFrom * fps) : undefined} endAt={mainVideoEndAt ? Math.round(mainVideoEndAt * fps) : undefined} muted={mainVideoMuted} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				</div>
			) : mainImageSrc ? (
				<div style={{position: 'absolute', inset: 0, filter: filterCSS}}>
					<Img src={mainImageSrc} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				</div>
			) : null}

			{/* Center text block */}
			<div style={{
				position: 'absolute', inset: 0,
				display: 'flex', flexDirection: 'column',
				alignItems: 'center', justifyContent: 'center',
				zIndex: 2,
			}}>
				{/* Top label */}
				<div style={{
					fontSize: topLabelSize,
					color: topLabelColor,
					fontFamily: autoFont(topLabel),
					fontStyle: 'italic',
					fontWeight: 400,
					letterSpacing: autoSpacing(topLabel, '4px', '1px'),
					marginBottom: 20,
					opacity: labelOpacity,
					transform: `translateY(${labelY}px)`,
				}}>
					{topLabel}
				</div>

				{/* Main title */}
				<div style={{
					fontSize: mainTitleSize,
					color: mainTitleColor,
					fontFamily: autoFont(mainTitle),
					fontWeight: mainTitleWeight,
					letterSpacing: mainTitleLetterSpacing,
					lineHeight: 1.1,
					textAlign: 'center',
					opacity: titleOpacity,
					transform: `scale(${titleScale})`,
				}}>
					{mainTitle}
				</div>
			</div>

			{/* Left side image */}
			{leftImageSrc ? (
				<div style={{
					position: 'absolute',
					left: 0,
					bottom: leftImageBottom,
					width: leftImageWidth,
					zIndex: 3,
					opacity: leftOpacity,
					transform: `translateX(${leftX}px)`,
				}}>
					<MediaContent
						src={leftImageSrc} renderMode={renderMode} playbackRate={playbackRate}
						style={{width: '100%', height: 'auto', display: 'block', ...(leftImageFlip ? {transform: 'scaleX(-1)'} : {})}}
					/>
				</div>
			) : null}

			{/* Right side image */}
			{rightImageSrc ? (
				<div style={{
					position: 'absolute',
					right: 0,
					bottom: rightImageBottom,
					width: rightImageWidth,
					zIndex: 3,
					opacity: rightOpacity,
					transform: `translateX(${rightX}px)`,
				}}>
					<MediaContent
						src={rightImageSrc} renderMode={renderMode} playbackRate={playbackRate}
						style={{width: '100%', height: 'auto', display: 'block', ...(rightImageFlip ? {transform: 'scaleX(-1)'} : {})}}
					/>
				</div>
			) : null}

			<SubtitleOverlay
				subtitles={subtitles} subtitleFontSize={subtitleFontSize}
				subtitleColor={subtitleColor} subtitleBg={subtitleBg}
				frame={frame} width={width}
			/>
		</AbsoluteFill>
	);
};
