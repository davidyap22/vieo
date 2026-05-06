import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig, spring} from 'remotion';
import {z} from 'zod';
import {autoFontSize} from '@/lib/font-utils';
import {
	SubtitleOverlay, subtitleSchema,
	SmartVideo, speedSchema,
	videoFilterSchema, buildFilterCSS,
} from '@/remotion/components';

export const tweetQuoteSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,
	...videoFilterSchema.shape,
	...subtitleSchema.shape,
	personImageSrc: z.string().default(''),
	personVideoSrc: z.string().default(''),
	tweetImageSrc: z.string().default(''),
	webcamSrc: z.string().default(''),
	webcamImageSrc: z.string().default(''),
	translationLine1: z.string().default('这是 黑暗的一天'),
	translationLine2: z.string().default('一个由自由人民组成，为彰显自身价值，捍卫自身利益而团结起来的联盟，最终选择了屈从。'),
	highlightText: z.string().default('黑暗的一天'),
	highlightColor: z.string().default('#e8c840'),
	cornerLabel: z.string().default('美 ↔ 欧盟'),
	cornerSub: z.string().default('US / EU'),
	bgColor: z.string().default('#0a0e1a'),
	personWidth: z.number().default(42),
	textColor: z.string().default('#ffffff'),
	translationBg: z.string().default('rgba(0,0,0,0.75)'),
	webcamSize: z.number().default(130),
	webcamPosX: z.number().default(1740),
	webcamPosY: z.number().default(830),
	personZoom: z.number().default(100),
	personOffsetX: z.number().default(0),
	personOffsetY: z.number().default(0),
	tweetZoom: z.number().default(100),
	tweetOffsetX: z.number().default(0),
	tweetOffsetY: z.number().default(0),
});

export type TweetQuoteProps = z.infer<typeof tweetQuoteSchema>;

export const TweetQuote: React.FC<TweetQuoteProps> = (props) => {
	const {
		renderMode = 'preview', playbackRate,
		filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate,
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		personImageSrc, personVideoSrc, tweetImageSrc,
		webcamSrc, webcamImageSrc,
		translationLine1, translationLine2, highlightText, highlightColor,
		cornerLabel, cornerSub, bgColor, personWidth, textColor, translationBg,
		webcamSize, webcamPosX, webcamPosY,
		personZoom, personOffsetX, personOffsetY,
		tweetZoom, tweetOffsetX, tweetOffsetY,
	} = props;
	const personVideoStartFrom = (props as Record<string, unknown>).personVideoStartFrom as number | undefined;
	const personVideoEndAt = (props as Record<string, unknown>).personVideoEndAt as number | undefined;
	const personVideoMuted = (props as Record<string, unknown>).personVideoMuted as boolean | undefined;
	const webcamStartFrom = (props as Record<string, unknown>).webcamStartFrom as number | undefined;
	const webcamEndAt = (props as Record<string, unknown>).webcamEndAt as number | undefined;
	const webcamMuted = (props as Record<string, unknown>).webcamMuted as boolean | undefined;

	const frame = useCurrentFrame();
	const {fps, width} = useVideoConfig();
	const filterCSS = buildFilterCSS({filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate});
	const tweetSpring = spring({fps, frame, config: {damping: 80}, durationInFrames: 20});
	const transSpring = spring({fps, frame: Math.max(0, frame - 10), config: {damping: 80}, durationInFrames: 20});

	const personContentStyle: React.CSSProperties = {
		width: '100%', height: '100%', objectFit: 'cover' as const,
		transform: `scale(${personZoom / 100}) translate(${personOffsetX}%, ${personOffsetY}%)`,
	};

	const tweetContentStyle: React.CSSProperties = {
		width: '100%', height: '100%', objectFit: 'contain' as const,
		transform: `scale(${tweetZoom / 100}) translate(${tweetOffsetX}%, ${tweetOffsetY}%)`,
	};

	const webcamContentStyle: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover' as const};

	// Highlight function
	const renderTranslation = (text: string) => {
		if (!highlightText || !text.includes(highlightText)) {
			return text;
		}
		const parts = text.split(highlightText);
		return (
			<>
				{parts[0]}
				<span style={{color: highlightColor, fontWeight: 900}}>{highlightText}</span>
				{parts.slice(1).join(highlightText)}
			</>
		);
	};

	return (
		<AbsoluteFill style={{backgroundColor: bgColor}}>
			{/* Dot pattern */}
			<AbsoluteFill style={{
				backgroundImage: 'radial-gradient(rgba(80,80,100,0.2) 1px, transparent 1px)',
				backgroundSize: '24px 24px',
			}} />

			{/* Left: Person */}
			<div style={{
				position: 'absolute', left: 0, top: 0,
				width: `${personWidth}%`, height: '100%',
				overflow: 'hidden', filter: filterCSS,
			}}>
				{personVideoSrc ? (
					<SmartVideo renderMode={renderMode} src={personVideoSrc} playbackRate={playbackRate} startFrom={personVideoStartFrom ? Math.round(personVideoStartFrom * fps) : undefined} endAt={personVideoEndAt ? Math.round(personVideoEndAt * fps) : undefined} muted={personVideoMuted} style={personContentStyle} />
				) : personImageSrc ? (
					<Img src={personImageSrc} style={personContentStyle} />
				) : (
					<div style={{width: '100%', height: '100%', background: '#1a1a2e', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666', fontSize: 16}}>
						Person
					</div>
				)}
			</div>

			{/* Right: Tweet screenshot */}
			<div style={{
				position: 'absolute', left: `${personWidth}%`, top: 0,
				width: `${100 - personWidth}%`, height: '65%',
				overflow: 'hidden',
				display: 'flex', alignItems: 'center', justifyContent: 'center',
				padding: 30,
				opacity: tweetSpring,
			}}>
				{tweetImageSrc ? (
					<Img src={tweetImageSrc} style={tweetContentStyle} />
				) : (
					<div style={{width: '80%', height: '70%', background: '#1a1a2e', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666', fontSize: 16, border: '1px solid rgba(100,100,140,0.3)'}}>
						Tweet Screenshot
					</div>
				)}
			</div>

			{/* Translation overlay at bottom */}
			<div style={{
				position: 'absolute', left: 0, right: 0, bottom: 80,
				backgroundColor: translationBg,
				padding: '24px 40px',
				opacity: transSpring,
				transform: `translateY(${10 - 10 * transSpring}px)`,
				overflow: 'hidden', wordBreak: 'break-word' as const,
			}}>
				{translationLine1 && (
					<div style={{
						fontSize: autoFontSize(translationLine1, 32, 800), fontWeight: 800, color: textColor,
						fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
						marginBottom: 8,
					}}>
						{renderTranslation(translationLine1)}
					</div>
				)}
				{translationLine2 && (
					<div style={{
						fontSize: autoFontSize(translationLine2, 20, 800), color: 'rgba(255,255,255,0.85)',
						fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
						lineHeight: 1.5,
					}}>
						{translationLine2}
					</div>
				)}
			</div>

			{/* Webcam PiP */}
			{(webcamSrc || webcamImageSrc) && (
				<div style={{
					position: 'absolute',
					left: webcamPosX, top: webcamPosY,
					width: webcamSize, height: webcamSize,
					borderRadius: '50%',
					overflow: 'hidden',
					border: '2px solid rgba(255,255,255,0.3)',
					boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
				}}>
					{webcamSrc ? (
						<SmartVideo renderMode={renderMode} src={webcamSrc} playbackRate={playbackRate} startFrom={webcamStartFrom ? Math.round(webcamStartFrom * fps) : undefined} endAt={webcamEndAt ? Math.round(webcamEndAt * fps) : undefined} muted={webcamMuted} style={webcamContentStyle} />
					) : webcamImageSrc ? (
						<Img src={webcamImageSrc} style={webcamContentStyle} />
					) : null}
				</div>
			)}

			{/* Corner label */}
			{cornerLabel && (
				<div style={{
					position: 'absolute', left: 30, bottom: 200,
					background: 'rgba(20, 40, 100, 0.9)',
					borderRadius: 8, padding: '8px 16px',
				}}>
					<div style={{fontSize: 16, fontWeight: 700, color: '#e0e0f0', fontFamily: '"Noto Sans SC", sans-serif'}}>
						{cornerLabel}
					</div>
					{cornerSub && (
						<div style={{fontSize: 10, color: 'rgba(255,255,255,0.5)', fontFamily: 'sans-serif'}}>
							{cornerSub}
						</div>
					)}
				</div>
			)}

			<SubtitleOverlay
				subtitles={subtitles} subtitleFontSize={subtitleFontSize}
				subtitleColor={subtitleColor} subtitleBg={subtitleBg}
				frame={frame} width={width}
			/>
		</AbsoluteFill>
	);
};
