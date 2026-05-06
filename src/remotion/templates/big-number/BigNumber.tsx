import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig, spring} from 'remotion';
import {autoFont, autoSpacing} from '@/lib/font-utils';
import {z} from 'zod';
import {
	SubtitleOverlay, subtitleSchema,
	SmartVideo, speedSchema,
	videoFilterSchema, buildFilterCSS,
} from '@/remotion/components';

export const bigNumberSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,
	...videoFilterSchema.shape,
	...subtitleSchema.shape,
	bgImageSrc: z.string().default(''),
	bgVideoSrc: z.string().default(''),
	webcamSrc: z.string().default(''),
	webcamImageSrc: z.string().default(''),
	number: z.string().default('3000'),
	prefix: z.string().default('$'),
	suffix: z.string().default('亿'),
	topText: z.string().default('预计增加关税收入'),
	numberSize: z.number().default(220),
	numberColor: z.string().default('#c8a84a'),
	prefixSize: z.number().default(80),
	suffixSize: z.number().default(80),
	textColor: z.string().default('#e0d8c0'),
	bgDarken: z.number().default(60),
	webcamSize: z.number().default(160),
	webcamPosX: z.number().default(1700),
	webcamPosY: z.number().default(800),
	webcamBorderColor: z.string().default('rgba(200,168,74,0.6)'),
	cornerLabel: z.string().default('为什么？'),
	cornerSub: z.string().default('Why?'),
});

export type BigNumberProps = z.infer<typeof bigNumberSchema>;

export const BigNumber: React.FC<BigNumberProps> = (props) => {
	const {
		renderMode = 'preview', playbackRate,
		filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate,
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		bgImageSrc, bgVideoSrc, webcamSrc, webcamImageSrc,
		number, prefix, suffix, topText,
		numberSize, numberColor, prefixSize, suffixSize,
		textColor, bgDarken,
		webcamSize, webcamPosX, webcamPosY, webcamBorderColor,
		cornerLabel, cornerSub,
	} = props;
	const bgVideoStartFrom = (props as Record<string, unknown>).bgVideoStartFrom as number | undefined;
	const bgVideoEndAt = (props as Record<string, unknown>).bgVideoEndAt as number | undefined;
	const bgVideoMuted = (props as Record<string, unknown>).bgVideoMuted as boolean | undefined;
	const webcamStartFrom = (props as Record<string, unknown>).webcamStartFrom as number | undefined;
	const webcamEndAt = (props as Record<string, unknown>).webcamEndAt as number | undefined;
	const webcamMuted = (props as Record<string, unknown>).webcamMuted as boolean | undefined;

	const frame = useCurrentFrame();
	const {fps, width} = useVideoConfig();
	const filterCSS = buildFilterCSS({filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate});
	const numSpring = spring({fps, frame, config: {damping: 60}, durationInFrames: 25});
	const wcS = webcamSize;

	const bgStyle: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover' as const};
	const webcamContentStyle: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover' as const};

	return (
		<AbsoluteFill style={{backgroundColor: '#0a0a0a'}}>
			{/* Background image/video */}
			<AbsoluteFill style={{filter: filterCSS, overflow: 'hidden'}}>
				{bgVideoSrc ? (
					<SmartVideo renderMode={renderMode} src={bgVideoSrc} playbackRate={playbackRate} startFrom={bgVideoStartFrom ? Math.round(bgVideoStartFrom * fps) : undefined} endAt={bgVideoEndAt ? Math.round(bgVideoEndAt * fps) : undefined} muted={bgVideoMuted} style={bgStyle} />
				) : bgImageSrc ? (
					<Img src={bgImageSrc} style={bgStyle} />
				) : null}
			</AbsoluteFill>
			<AbsoluteFill style={{backgroundColor: `rgba(0,0,0,${bgDarken / 100})`}} />

			{/* Halftone/grid overlay */}
			<AbsoluteFill style={{
				backgroundImage: 'radial-gradient(rgba(100,100,100,0.15) 1px, transparent 1px)',
				backgroundSize: '20px 20px',
			}} />

			{/* Top text */}
			<div style={{
				position: 'absolute', top: 200, left: 0, right: 0,
				textAlign: 'center',
				fontSize: 36, fontWeight: 600, color: textColor,
				fontFamily: autoFont(topText),
				letterSpacing: autoSpacing(topText, '0.15em', '0.01em'),
				opacity: numSpring,
			}}>
				{topText}
			</div>

			{/* Big number */}
			<AbsoluteFill style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
				<div style={{
					display: 'flex', alignItems: 'baseline', gap: 10,
					transform: `scale(${0.7 + 0.3 * numSpring})`,
					opacity: numSpring,
				}}>
					{prefix && (
						<div style={{
							fontSize: prefixSize, fontWeight: 700, color: numberColor,
							fontFamily: 'serif',
							opacity: 0.8,
						}}>
							{prefix}
						</div>
					)}
					<div style={{
						fontSize: numberSize, fontWeight: 900, color: numberColor,
						fontFamily: '"Georgia", serif',
						letterSpacing: '0.05em',
						textShadow: `0 4px 20px rgba(200,168,74,0.4), 0 2px 4px rgba(0,0,0,0.5)`,
						background: `linear-gradient(180deg, #e8d080 0%, #c8a84a 40%, #a08030 100%)`,
						WebkitBackgroundClip: 'text',
						WebkitTextFillColor: 'transparent',
						backgroundClip: 'text',
					}}>
						{number}
					</div>
					{suffix && (
						<div style={{
							fontSize: suffixSize, fontWeight: 700, color: numberColor,
							fontFamily: autoFont(suffix),
							opacity: 0.8,
						}}>
							{suffix}
						</div>
					)}
				</div>
			</AbsoluteFill>

			{/* Webcam PiP */}
			<div style={{
				position: 'absolute',
				left: webcamPosX, top: webcamPosY,
				width: wcS, height: wcS,
				borderRadius: '50%',
				overflow: 'hidden',
				border: `3px solid ${webcamBorderColor}`,
				boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
			}}>
				{webcamSrc ? (
					<SmartVideo renderMode={renderMode} src={webcamSrc} playbackRate={playbackRate} startFrom={webcamStartFrom ? Math.round(webcamStartFrom * fps) : undefined} endAt={webcamEndAt ? Math.round(webcamEndAt * fps) : undefined} muted={webcamMuted} style={webcamContentStyle} />
				) : webcamImageSrc ? (
					<Img src={webcamImageSrc} style={webcamContentStyle} />
				) : (
					<div style={{width: '100%', height: '100%', background: '#1a1a2e', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666', fontSize: 12}}>PiP</div>
				)}
			</div>

			{/* Corner label */}
			{cornerLabel && (
				<div style={{
					position: 'absolute', left: 30, bottom: 80,
					background: 'rgba(120, 30, 30, 0.9)',
					borderRadius: 8, padding: '8px 16px',
				}}>
					<div style={{fontSize: 16, fontWeight: 700, color: '#e0e0f0', fontFamily: autoFont(cornerLabel)}}>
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
