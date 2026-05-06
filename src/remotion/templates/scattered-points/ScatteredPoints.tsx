import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {z} from 'zod';
import {autoFont, autoFontSize} from '@/lib/font-utils';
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
	cornerBgColor: string; textColor: string; glowColor: string;
}> = {
	warmRed: {gradientColor1: '#8b3a3a', gradientColor2: '#c46a4a', cornerBgColor: '#6b1a1a', textColor: '#ffffff', glowColor: '#f0c040'},
	oceanBlue: {gradientColor1: '#1a3a5c', gradientColor2: '#2980b9', cornerBgColor: '#0d2137', textColor: '#ffffff', glowColor: '#f39c12'},
	emerald: {gradientColor1: '#1a5c3a', gradientColor2: '#2ecc71', cornerBgColor: '#0d3721', textColor: '#ffffff', glowColor: '#f0c040'},
	purple: {gradientColor1: '#4a1a6b', gradientColor2: '#9b59b6', cornerBgColor: '#2d0d42', textColor: '#ffffff', glowColor: '#2ecc71'},
	darkGold: {gradientColor1: '#2a2000', gradientColor2: '#b8962e', cornerBgColor: '#1a1400', textColor: '#f0d060', glowColor: '#3498db'},
	warmGold: {gradientColor1: '#8b5e3c', gradientColor2: '#c4944a', cornerBgColor: '#6b3a2a', textColor: '#ffffff', glowColor: '#5dade2'},
	slate: {gradientColor1: '#2c3e50', gradientColor2: '#7f8c8d', cornerBgColor: '#1a252f', textColor: '#ecf0f1', glowColor: '#f39c12'},
	sunset: {gradientColor1: '#c0392b', gradientColor2: '#f39c12', cornerBgColor: '#7b241c', textColor: '#ffffff', glowColor: '#2ecc71'},
};

export const scatteredPointsSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,
	...videoFilterSchema.shape,
	...subtitleSchema.shape,
	...backgroundSchema.shape,
	mainVideoSrc: z.string().default(''),
	mainImageSrc: z.string().default(''),
	item1: z.string().default('逆转贸易逆差'),
	item1Sub: z.string().default('Ease the Trade Deficit'),
	item2: z.string().default('增加政府收入'),
	item2Sub: z.string().default('Increase Government Revenue'),
	item3: z.string().default('制造业回流'),
	item3Sub: z.string().default('Reshore Manufacturing'),
	item4: z.string().default('国家安全'),
	item4Sub: z.string().default('National Security'),
	item5: z.string().default('和各国谈判'),
	item5Sub: z.string().default('Negotiation With Other Countries'),
	item6: z.string().default('贸易平衡'),
	item6Sub: z.string().default('Trade Balance'),
	itemCount: z.number().default(5),
	cornerLabel: z.string().default('关税篇'),
	cornerSub: z.string().default('Tariffs'),
	colorPreset: z.string().default('warmRed'),
	gradientColor1: z.string().default('#8b3a3a'),
	gradientColor2: z.string().default('#c46a4a'),
	cornerBgColor: z.string().default('#6b1a1a'),
	textColor: z.string().default('#ffffff'),
	glowColor: z.string().default('#c46a4a'),
	cardScale: z.number().default(100),
	mainZoom: z.number().default(100),
	mainOffsetX: z.number().default(0),
	mainOffsetY: z.number().default(0),
	// Per-item position (% of canvas), scale, timing, highlight
	item1X: z.number().default(10),
	item1Y: z.number().default(12),
	item1Scale: z.number().default(153),
	item1AppearAt: z.number().default(0.3),
	item1HlOn: z.number().default(0),
	item1HlOff: z.number().default(0),
	item2X: z.number().default(63),
	item2Y: z.number().default(12),
	item2Scale: z.number().default(153),
	item2AppearAt: z.number().default(0.8),
	item2HlOn: z.number().default(0),
	item2HlOff: z.number().default(0),
	item3X: z.number().default(10),
	item3Y: z.number().default(38),
	item3Scale: z.number().default(153),
	item3AppearAt: z.number().default(1.3),
	item3HlOn: z.number().default(0),
	item3HlOff: z.number().default(0),
	item4X: z.number().default(63),
	item4Y: z.number().default(38),
	item4Scale: z.number().default(153),
	item4AppearAt: z.number().default(1.8),
	item4HlOn: z.number().default(0),
	item4HlOff: z.number().default(0),
	item5X: z.number().default(10),
	item5Y: z.number().default(63),
	item5Scale: z.number().default(153),
	item5AppearAt: z.number().default(2.3),
	item5HlOn: z.number().default(0),
	item5HlOff: z.number().default(0),
	item6X: z.number().default(63),
	item6Y: z.number().default(63),
	item6Scale: z.number().default(153),
	item6AppearAt: z.number().default(2.8),
	item6HlOn: z.number().default(0),
	item6HlOff: z.number().default(0),
	cornerAppearAt: z.number().default(0),
});

export type ScatteredPointsProps = z.infer<typeof scatteredPointsSchema>;

export const ScatteredPoints: React.FC<ScatteredPointsProps> = (props) => {
	const {
		renderMode = 'preview', playbackRate,
		filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate,
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		bgType, bgColor, bgGradient, bgVideoSrc, bgNoiseSpeed, bgNoiseColor1, bgNoiseColor2,
		mainVideoSrc, mainImageSrc,
		item1, item1Sub, item2, item2Sub, item3, item3Sub, item4, item4Sub, item5, item5Sub, item6, item6Sub,
		itemCount, cornerLabel, cornerSub, colorPreset, cardScale,
		mainZoom, mainOffsetX, mainOffsetY,
		item1X, item1Y, item1Scale, item1AppearAt, item1HlOn, item1HlOff,
		item2X, item2Y, item2Scale, item2AppearAt, item2HlOn, item2HlOff,
		item3X, item3Y, item3Scale, item3AppearAt, item3HlOn, item3HlOff,
		item4X, item4Y, item4Scale, item4AppearAt, item4HlOn, item4HlOff,
		item5X, item5Y, item5Scale, item5AppearAt, item5HlOn, item5HlOff,
		item6X, item6Y, item6Scale, item6AppearAt, item6HlOn, item6HlOff,
		cornerAppearAt,
	} = props;
	const mainVideoStartFrom = (props as Record<string, unknown>).mainVideoStartFrom as number | undefined;
	const mainVideoEndAt = (props as Record<string, unknown>).mainVideoEndAt as number | undefined;
	const mainVideoMuted = (props as Record<string, unknown>).mainVideoMuted as boolean | undefined;

	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const filterCSS = buildFilterCSS({filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate});

	const preset = colorPreset !== 'custom' ? COLOR_PRESETS[colorPreset] : null;
	const gradientColor1 = preset?.gradientColor1 ?? props.gradientColor1;
	const gradientColor2 = preset?.gradientColor2 ?? props.gradientColor2;
	const cornerBgColor = preset?.cornerBgColor ?? props.cornerBgColor;
	const textColor = preset?.textColor ?? props.textColor;
	const glowColor = preset?.glowColor ?? props.glowColor;

	const cardBgGradient = `linear-gradient(135deg, ${gradientColor1}, ${gradientColor2})`;
	const bgStyle = getBackgroundStyle(bgType, bgColor, bgGradient);

	const allItems = [
		{text: item1, sub: item1Sub, x: item1X, y: item1Y, s: item1Scale, appear: item1AppearAt, hlOn: item1HlOn, hlOff: item1HlOff},
		{text: item2, sub: item2Sub, x: item2X, y: item2Y, s: item2Scale, appear: item2AppearAt, hlOn: item2HlOn, hlOff: item2HlOff},
		{text: item3, sub: item3Sub, x: item3X, y: item3Y, s: item3Scale, appear: item3AppearAt, hlOn: item3HlOn, hlOff: item3HlOff},
		{text: item4, sub: item4Sub, x: item4X, y: item4Y, s: item4Scale, appear: item4AppearAt, hlOn: item4HlOn, hlOff: item4HlOff},
		{text: item5, sub: item5Sub, x: item5X, y: item5Y, s: item5Scale, appear: item5AppearAt, hlOn: item5HlOn, hlOff: item5HlOff},
		{text: item6, sub: item6Sub, x: item6X, y: item6Y, s: item6Scale, appear: item6AppearAt, hlOn: item6HlOn, hlOff: item6HlOff},
	];
	const items = allItems.slice(0, itemCount);

	const fadeDur = 8;
	const getFade = (appearAt: number) => {
		const startF = Math.round(appearAt * fps);
		if (frame < startF) return 0;
		return interpolate(frame, [startF, startF + fadeDur], [0, 1], {extrapolateRight: 'clamp'});
	};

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
	const baseScale = cardScale / 100;

	return (
		<AbsoluteFill style={{backgroundColor: '#000', ...bgStyle}}>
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

			{/* Scattered point cards */}
			{items.map((item, i) => {
				const fade = getFade(item.appear);
				if (fade <= 0) return null;
				const hlProgress = getGlow(item.hlOn, item.hlOff);
				const hlScale = 1 + 0.08 * hlProgress;
				const itemScale = (item.s / 100) * baseScale * hlScale;
				return (
					<div key={i} style={{
						position: 'absolute',
						left: `${item.x}%`,
						top: `${item.y}%`,
						transform: `scale(${itemScale})`,
						transformOrigin: 'top left',
					}}>
						{hlProgress > 0 && (
							<div style={{
								position: 'absolute', inset: -8, borderRadius: 18,
								background: glowColor, opacity: 0.5 * hlProgress, filter: 'blur(14px)',
							}} />
						)}
						<div style={{
							position: 'relative',
							background: cardBgGradient,
							borderRadius: 12, padding: '18px 24px',
							display: 'flex', alignItems: 'center', gap: 14,
							opacity: fade,
							transform: `scale(${0.8 + 0.2 * fade})`,
							boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
							overflow: 'hidden', wordBreak: 'break-word' as const,
						}}>
							<div style={{fontSize: 38, fontWeight: 900, color: textColor, fontFamily: 'sans-serif', minWidth: 36}}>
								{i + 1}
							</div>
							<div>
								<div style={{fontSize: autoFontSize(item.text, 30, 250), fontWeight: 700, color: textColor, fontFamily: autoFont(item.text)}}>
									{item.text}
								</div>
								{item.sub && (
									<div style={{fontSize: 13, color: 'rgba(255,255,255,0.6)', fontFamily: 'sans-serif', marginTop: 3}}>
										{item.sub}
									</div>
								)}
							</div>
						</div>
					</div>
				);
			})}

			{/* Corner label */}
			{cornerLabel && (() => {
				const fade = getFade(cornerAppearAt);
				if (fade <= 0) return null;
				return (
					<div style={{
						position: 'absolute', left: 30, bottom: 80,
						background: cornerBgColor,
						borderRadius: 8, padding: '8px 16px',
						opacity: fade,
						boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
					}}>
						<div style={{fontSize: 16, fontWeight: 700, color: textColor, fontFamily: autoFont(cornerLabel)}}>
							{cornerLabel}
						</div>
						{cornerSub && (
							<div style={{fontSize: 10, color: 'rgba(255,255,255,0.5)', fontFamily: 'sans-serif'}}>
								{cornerSub}
							</div>
						)}
					</div>
				);
			})()}

			<SubtitleOverlay
				subtitles={subtitles} subtitleFontSize={subtitleFontSize}
				subtitleColor={subtitleColor} subtitleBg={subtitleBg}
				frame={frame} width={width}
			/>
		</AbsoluteFill>
	);
};
