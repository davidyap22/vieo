import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {z} from 'zod';
import {autoFont} from '@/lib/font-utils';
import {
	SubtitleOverlay, subtitleSchema,
	SmartVideo, speedSchema,
	videoFilterSchema, buildFilterCSS,
	backgroundSchema, BackgroundLayer, getBackgroundStyle,
} from '@/remotion/components';

const IMAGE_EXTS = /\.(jpg|jpeg|png|gif|webp|bmp|svg|avif)(\?|$)/i;
function isImageSrc(src: string) { return IMAGE_EXTS.test(src); }

const COLOR_PRESETS: Record<string, {
	gradientColor1: string; gradientColor2: string;
	titleBgColor: string; textColor: string; glowColor: string;
}> = {
	warmGold: {gradientColor1: '#8b5e3c', gradientColor2: '#c4944a', titleBgColor: '#6b3a2a', textColor: '#ffffff', glowColor: '#5dade2'},
	oceanBlue: {gradientColor1: '#1a3a5c', gradientColor2: '#2980b9', titleBgColor: '#0d2137', textColor: '#ffffff', glowColor: '#f39c12'},
	emerald: {gradientColor1: '#1a5c3a', gradientColor2: '#2ecc71', titleBgColor: '#0d3721', textColor: '#ffffff', glowColor: '#f0c040'},
	crimson: {gradientColor1: '#8b1a1a', gradientColor2: '#e74c3c', titleBgColor: '#5c0d0d', textColor: '#ffffff', glowColor: '#f0c040'},
	purple: {gradientColor1: '#4a1a6b', gradientColor2: '#9b59b6', titleBgColor: '#2d0d42', textColor: '#ffffff', glowColor: '#2ecc71'},
	darkGold: {gradientColor1: '#2a2000', gradientColor2: '#b8962e', titleBgColor: '#1a1400', textColor: '#f0d060', glowColor: '#3498db'},
	slate: {gradientColor1: '#2c3e50', gradientColor2: '#7f8c8d', titleBgColor: '#1a252f', textColor: '#ecf0f1', glowColor: '#f39c12'},
	sunset: {gradientColor1: '#c0392b', gradientColor2: '#f39c12', titleBgColor: '#7b241c', textColor: '#ffffff', glowColor: '#2ecc71'},
};

export const numberedListSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,
	...videoFilterSchema.shape,
	...subtitleSchema.shape,
	...backgroundSchema.shape,
	mainVideoSrc: z.string().default(''),
	mainImageSrc: z.string().default(''),
	titleText: z.string().default('全球总览'),
	titleSub: z.string().default('Global Overview'),
	item1: z.string().default('全球关税战'),
	item1Sub: z.string().default('Global Tariff War'),
	item2: z.string().default('主要经济体'),
	item2Sub: z.string().default('Major Economies'),
	item3: z.string().default('全球之最'),
	item3Sub: z.string().default('Best & Worst'),
	item4: z.string().default('项目4'),
	item4Sub: z.string().default('Item 4'),
	item5: z.string().default('项目5'),
	item5Sub: z.string().default('Item 5'),
	itemCount: z.number().default(3),
	footerText: z.string().default('展望 2026'),
	footerSub: z.string().default('2026 Outlook'),
	colorPreset: z.string().default('warmGold'),
	gradientColor1: z.string().default('#8b5e3c'),
	gradientColor2: z.string().default('#c4944a'),
	titleBgColor: z.string().default('#6b3a2a'),
	textColor: z.string().default('#ffffff'),
	glowColor: z.string().default('#c4944a'),
	listScale: z.number().default(100),
	mainZoom: z.number().default(100),
	mainOffsetX: z.number().default(0),
	mainOffsetY: z.number().default(0),
	// Per-item appear times (seconds)
	titleAppearAt: z.number().default(0),
	item1AppearAt: z.number().default(0.5),
	item2AppearAt: z.number().default(1.5),
	item3AppearAt: z.number().default(2.5),
	item4AppearAt: z.number().default(3.5),
	item5AppearAt: z.number().default(4.5),
	footerAppearAt: z.number().default(5),
	// Highlight on/off times (seconds) — instant glow + slight enlarge
	titleHlOn: z.number().default(0),
	titleHlOff: z.number().default(0),
	item1HlOn: z.number().default(0),
	item1HlOff: z.number().default(0),
	item2HlOn: z.number().default(0),
	item2HlOff: z.number().default(0),
	item3HlOn: z.number().default(0),
	item3HlOff: z.number().default(0),
	item4HlOn: z.number().default(0),
	item4HlOff: z.number().default(0),
	item5HlOn: z.number().default(0),
	item5HlOff: z.number().default(0),
	footerHlOn: z.number().default(0),
	footerHlOff: z.number().default(0),
});

export type NumberedListProps = z.infer<typeof numberedListSchema>;

export const NumberedList: React.FC<NumberedListProps> = (props) => {
	const {
		renderMode = 'preview', playbackRate,
		filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate,
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		bgType, bgColor, bgGradient, bgVideoSrc, bgNoiseSpeed, bgNoiseColor1, bgNoiseColor2,
		mainVideoSrc, mainImageSrc,
		titleText, titleSub, footerText, footerSub,
		item1, item1Sub, item2, item2Sub, item3, item3Sub, item4, item4Sub, item5, item5Sub,
		itemCount, colorPreset,
		listScale, mainZoom, mainOffsetX, mainOffsetY,
		titleAppearAt, item1AppearAt, item2AppearAt, item3AppearAt, item4AppearAt, item5AppearAt, footerAppearAt,
		titleHlOn, titleHlOff, footerHlOn, footerHlOff,
		item1HlOn, item1HlOff, item2HlOn, item2HlOff, item3HlOn, item3HlOff,
		item4HlOn, item4HlOff, item5HlOn, item5HlOff,
	} = props;
	const mainVideoStartFrom = (props as Record<string, unknown>).mainVideoStartFrom as number | undefined;
	const mainVideoEndAt = (props as Record<string, unknown>).mainVideoEndAt as number | undefined;
	const mainVideoMuted = (props as Record<string, unknown>).mainVideoMuted as boolean | undefined;

	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const filterCSS = buildFilterCSS({filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate});

	// Resolve colors: preset overrides custom, 'custom' uses individual color props
	const preset = colorPreset !== 'custom' ? COLOR_PRESETS[colorPreset] : null;
	const gradientColor1 = preset?.gradientColor1 ?? props.gradientColor1;
	const gradientColor2 = preset?.gradientColor2 ?? props.gradientColor2;
	const titleBgColor = preset?.titleBgColor ?? props.titleBgColor;
	const textColor = preset?.textColor ?? props.textColor;
	const glowColor = preset?.glowColor ?? props.glowColor;

	const cardBgGradient = `linear-gradient(135deg, ${gradientColor1}, ${gradientColor2})`;
	const bgStyle = getBackgroundStyle(bgType, bgColor, bgGradient);

	const items = [
		{text: item1, sub: item1Sub},
		{text: item2, sub: item2Sub},
		{text: item3, sub: item3Sub},
		{text: item4, sub: item4Sub},
		{text: item5, sub: item5Sub},
	].slice(0, itemCount);

	const itemAppearAts = [item1AppearAt, item2AppearAt, item3AppearAt, item4AppearAt, item5AppearAt];
	const hlOns = [item1HlOn, item2HlOn, item3HlOn, item4HlOn, item5HlOn];
	const hlOffs = [item1HlOff, item2HlOff, item3HlOff, item4HlOff, item5HlOff];

	const fadeDur = 8; // ~0.27s fade-in

	const getFade = (appearAt: number) => {
		const startF = Math.round(appearAt * fps);
		if (frame < startF) return 0;
		return interpolate(frame, [startF, startF + fadeDur], [0, 1], {extrapolateRight: 'clamp'});
	};

	// Smooth glow on/off — onSec=0 means disabled; offSec=0 means stay on forever
	const glowDur = 6; // smooth ramp frames
	const getGlow = (onSec: number, offSec: number) => {
		if (onSec <= 0) return 0;
		const onF = Math.round(onSec * fps);
		const offF = offSec > 0 ? Math.round(offSec * fps) : Infinity;
		if (frame < onF) return 0;
		if (frame >= offF) return Math.max(0, interpolate(frame, [offF, offF + glowDur], [1, 0], {extrapolateRight: 'clamp'}));
		return interpolate(frame, [onF, onF + glowDur], [0, 1], {extrapolateRight: 'clamp'});
	};

	const mainContentStyle: React.CSSProperties = {
		width: '100%', height: '100%', objectFit: 'cover' as const,
		transform: `scale(${mainZoom / 100}) translate(${mainOffsetX}%, ${mainOffsetY}%)`,
	};

	const mainSrc = mainVideoSrc || mainImageSrc;

	return (
		<AbsoluteFill style={{backgroundColor: '#000', ...bgStyle}}>
			{/* Background layer (noise / video bg) */}
			<BackgroundLayer
				bgType={bgType} bgColor={bgColor} bgGradient={bgGradient} bgVideoSrc={bgVideoSrc}
				bgNoiseSpeed={bgNoiseSpeed} bgNoiseColor1={bgNoiseColor1} bgNoiseColor2={bgNoiseColor2}
				width={width} height={height} frame={frame} renderMode={renderMode} playbackRate={playbackRate}
			/>
			{/* Full-screen video */}
			<AbsoluteFill style={{filter: filterCSS, overflow: 'hidden'}}>
				{mainSrc && isImageSrc(mainSrc) ? (
					<Img src={mainSrc} style={mainContentStyle} />
				) : mainSrc ? (
					<SmartVideo renderMode={renderMode} src={mainSrc} playbackRate={playbackRate} startFrom={mainVideoStartFrom ? Math.round(mainVideoStartFrom * fps) : undefined} endAt={mainVideoEndAt ? Math.round(mainVideoEndAt * fps) : undefined} muted={mainVideoMuted} style={mainContentStyle} />
				) : null}
			</AbsoluteFill>

			{/* Left column - numbered list */}
			<div style={{
				position: 'absolute', left: 40, top: 60,
				display: 'flex', flexDirection: 'column', gap: 10,
				width: 280,
				transform: `scale(${listScale / 100})`,
				transformOrigin: 'top left',
			}}>
				{/* Title card */}
				{(() => {
					const fade = getFade(titleAppearAt);
					if (fade <= 0) return null;
					const hl = getGlow(titleHlOn, titleHlOff);
					const scale = 1 + 0.08 * hl;
					return (
						<div style={{position: 'relative'}}>
							{hl > 0 && (
								<div style={{
									position: 'absolute', inset: -6, borderRadius: 14,
									background: glowColor, opacity: 0.5 * hl, filter: 'blur(12px)',
								}} />
							)}
							<div style={{
								position: 'relative',
								background: titleBgColor,
								borderRadius: 8, padding: '12px 16px',
								opacity: fade,
								transform: `translateX(${-30 + 30 * fade}px) scale(${scale})`,
								transformOrigin: 'left center',
							}}>
								<div style={{fontSize: 22, fontWeight: 700, color: textColor, fontFamily: autoFont(titleText)}}>
									{titleText}
								</div>
								{titleSub && (
									<div style={{fontSize: 11, color: 'rgba(255,255,255,0.6)', fontFamily: 'sans-serif', marginTop: 2}}>
										{titleSub}
									</div>
								)}
							</div>
						</div>
					);
				})()}

				{/* Numbered items */}
				{items.map((item, i) => {
					const fade = getFade(itemAppearAts[i]);
					if (fade <= 0) return null;
					const hlProgress = getGlow(hlOns[i], hlOffs[i]);
					const scale = 1 + 0.08 * hlProgress;
					return (
						<div key={i} style={{position: 'relative'}}>
							{/* Glow layer */}
							{hlProgress > 0 && (
								<div style={{
									position: 'absolute', inset: -6, borderRadius: 14,
									background: glowColor, opacity: 0.5 * hlProgress,
									filter: 'blur(12px)',
								}} />
							)}
							<div style={{
								position: 'relative',
								display: 'flex', alignItems: 'center', gap: 10,
								background: cardBgGradient,
								borderRadius: 8, padding: '10px 14px',
								opacity: fade,
								transform: `translateX(${-30 + 30 * fade}px) scale(${scale})`,
								transformOrigin: 'left center',
								transition: 'transform 0.1s',
							}}>
								<div style={{
									fontSize: 28, fontWeight: 900, color: textColor,
									fontFamily: 'sans-serif', minWidth: 30,
								}}>
									{i + 1}
								</div>
								<div>
									<div style={{fontSize: 18, fontWeight: 700, color: textColor, fontFamily: autoFont(item.text)}}>
										{item.text}
									</div>
									{item.sub && (
										<div style={{fontSize: 10, color: 'rgba(255,255,255,0.6)', fontFamily: 'sans-serif', marginTop: 1}}>
											{item.sub}
										</div>
									)}
								</div>
							</div>
						</div>
					);
				})}

				{/* Footer */}
				{footerText && (() => {
					const fade = getFade(footerAppearAt);
					if (fade <= 0) return null;
					const hl = getGlow(footerHlOn, footerHlOff);
					const scale = 1 + 0.08 * hl;
					return (
						<div style={{position: 'relative'}}>
							{hl > 0 && (
								<div style={{
									position: 'absolute', inset: -6, borderRadius: 14,
									background: glowColor, opacity: 0.5 * hl, filter: 'blur(12px)',
								}} />
							)}
							<div style={{
								position: 'relative',
								background: titleBgColor,
								borderRadius: 8, padding: '10px 14px',
								opacity: fade,
								transform: `translateX(${-30 + 30 * fade}px) scale(${scale})`,
								transformOrigin: 'left center',
							}}>
								<div style={{fontSize: 18, fontWeight: 700, color: textColor, fontFamily: autoFont(footerText)}}>
									{footerText}
								</div>
								{footerSub && (
									<div style={{fontSize: 10, color: 'rgba(255,255,255,0.6)', fontFamily: 'sans-serif', marginTop: 1}}>
										{footerSub}
									</div>
								)}
							</div>
						</div>
					);
				})()}
			</div>

			<SubtitleOverlay
				subtitles={subtitles} subtitleFontSize={subtitleFontSize}
				subtitleColor={subtitleColor} subtitleBg={subtitleBg}
				frame={frame} width={width}
			/>
		</AbsoluteFill>
	);
};
