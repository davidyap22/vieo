import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig, spring} from 'remotion';
import {z} from 'zod';
import {autoFont, autoFontSize} from '@/lib/font-utils';
import {
	SubtitleOverlay, subtitleSchema,
	SmartVideo, speedSchema,
	videoFilterSchema, buildFilterCSS,
} from '@/remotion/components';

export const infoPanelSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,
	...videoFilterSchema.shape,
	...subtitleSchema.shape,
	webcamSrc: z.string().default(''),
	webcamImageSrc: z.string().default(''),
	panelTitle: z.string().default('欧盟同意'),
	panelIcon: z.string().default('★'),
	item1: z.string().default('购买能源'),
	item1Detail: z.string().default('3年·7500亿美元'),
	item2: z.string().default('投资美国'),
	item2Detail: z.string().default('6000亿美元'),
	item3: z.string().default('进口优待'),
	item3Detail: z.string().default('如汽车'),
	item4: z.string().default(''),
	item4Detail: z.string().default(''),
	itemCount: z.number().default(3),
	cornerLabel: z.string().default('美 ↔ 欧盟'),
	cornerSub: z.string().default('US / EU'),
	panelBgColor: z.string().default('rgba(10, 15, 40, 0.93)'),
	panelBorderColor: z.string().default('rgba(60, 80, 140, 0.4)'),
	panelHeaderColor: z.string().default('#1a2660'),
	textColor: z.string().default('#e0e0f0'),
	accentColor: z.string().default('#c8a832'),
	splitRatio: z.number().default(42),
	webcamZoom: z.number().default(100),
	webcamOffsetX: z.number().default(0),
	webcamOffsetY: z.number().default(0),
});

export type InfoPanelProps = z.infer<typeof infoPanelSchema>;

export const InfoPanel: React.FC<InfoPanelProps> = (props) => {
	const {
		renderMode = 'preview', playbackRate,
		filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate,
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		webcamSrc, webcamImageSrc,
		panelTitle, panelIcon,
		item1, item1Detail, item2, item2Detail, item3, item3Detail, item4, item4Detail,
		itemCount, cornerLabel, cornerSub,
		panelBgColor, panelBorderColor, panelHeaderColor, textColor, accentColor,
		splitRatio, webcamZoom, webcamOffsetX, webcamOffsetY,
	} = props;
	const webcamStartFrom = (props as Record<string, unknown>).webcamStartFrom as number | undefined;
	const webcamEndAt = (props as Record<string, unknown>).webcamEndAt as number | undefined;
	const webcamMuted = (props as Record<string, unknown>).webcamMuted as boolean | undefined;

	const frame = useCurrentFrame();
	const {fps, width} = useVideoConfig();
	const filterCSS = buildFilterCSS({filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate});

	const items = [
		{text: item1, detail: item1Detail},
		{text: item2, detail: item2Detail},
		{text: item3, detail: item3Detail},
		{text: item4, detail: item4Detail},
	].slice(0, itemCount).filter(i => i.text);

	const panelSpring = spring({fps, frame, config: {damping: 80}, durationInFrames: 22});

	const webcamContentStyle: React.CSSProperties = {
		width: '100%', height: '100%', objectFit: 'cover' as const,
		transform: `scale(${webcamZoom / 100}) translate(${webcamOffsetX}%, ${webcamOffsetY}%)`,
	};

	return (
		<AbsoluteFill style={{backgroundColor: '#0a0a1a'}}>
			{/* Left: Webcam */}
			<div style={{
				position: 'absolute', left: 0, top: 0,
				width: `${splitRatio}%`, height: '100%',
				overflow: 'hidden', filter: filterCSS,
			}}>
				{webcamSrc ? (
					<SmartVideo renderMode={renderMode} src={webcamSrc} playbackRate={playbackRate} startFrom={webcamStartFrom ? Math.round(webcamStartFrom * fps) : undefined} endAt={webcamEndAt ? Math.round(webcamEndAt * fps) : undefined} muted={webcamMuted} style={webcamContentStyle} />
				) : webcamImageSrc ? (
					<Img src={webcamImageSrc} style={webcamContentStyle} />
				) : (
					<div style={{width: '100%', height: '100%', background: '#1a1a2e', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666', fontSize: 16}}>
						Webcam
					</div>
				)}
			</div>

			{/* Right: Info panel */}
			<div style={{
				position: 'absolute',
				left: `${splitRatio}%`, top: 0,
				width: `${100 - splitRatio}%`, height: '100%',
				display: 'flex', alignItems: 'center', justifyContent: 'center',
				padding: '40px 50px',
			}}>
				<div style={{
					width: '100%', maxWidth: 850,
					backgroundColor: panelBgColor,
					border: `1px solid ${panelBorderColor}`,
					borderRadius: 16,
					overflow: 'hidden',
					opacity: panelSpring,
					transform: `translateX(${20 - 20 * panelSpring}px)`,
				}}>
					{/* Decorative header */}
					<div style={{
						backgroundColor: panelHeaderColor,
						padding: '20px 30px',
						display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16,
						position: 'relative',
						overflow: 'hidden', wordBreak: 'break-word' as const,
					}}>
						{/* Decorative stars */}
						<div style={{position: 'absolute', left: 20, top: 8, fontSize: 14, color: accentColor, opacity: 0.6}}>
							{panelIcon} {panelIcon} {panelIcon}
						</div>
						<div style={{
							fontSize: autoFontSize(panelTitle, 32, 350), fontWeight: 700, color: textColor,
							fontFamily: autoFont(panelTitle),
							letterSpacing: '0.1em',
						}}>
							{panelTitle}
						</div>
						<div style={{position: 'absolute', right: 20, top: 8, fontSize: 14, color: accentColor, opacity: 0.6}}>
							{panelIcon} {panelIcon} {panelIcon}
						</div>
					</div>

					{/* Items */}
					<div style={{padding: '24px 30px', display: 'flex', flexDirection: 'column', gap: 16}}>
						{items.map((item, i) => {
							const itemSpring = spring({fps, frame: Math.max(0, frame - 10 - i * 8), config: {damping: 80}, durationInFrames: 18});
							return (
								<div key={i} style={{
									borderBottom: i < items.length - 1 ? `1px solid ${panelBorderColor}` : undefined,
									paddingBottom: i < items.length - 1 ? 16 : 0,
									opacity: itemSpring,
									transform: `translateY(${10 - 10 * itemSpring}px)`,
									overflow: 'hidden', wordBreak: 'break-word' as const,
								}}>
									<div style={{
										fontSize: autoFontSize(item.text, 26, 300), fontWeight: 700, color: textColor,
										fontFamily: autoFont(item.text),
									}}>
										{item.text}
									</div>
									{item.detail && (
										<div style={{
											fontSize: autoFontSize(item.detail, 16, 300), color: 'rgba(224,224,240,0.6)',
											fontFamily: autoFont(item.detail),
											marginTop: 4,
										}}>
											{item.detail}
										</div>
									)}
								</div>
							);
						})}
					</div>
				</div>
			</div>

			{/* Corner label */}
			{cornerLabel && (
				<div style={{
					position: 'absolute', left: 30, bottom: 80,
					background: 'rgba(20, 40, 100, 0.9)',
					borderRadius: 8, padding: '8px 16px',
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
			)}

			<SubtitleOverlay
				subtitles={subtitles} subtitleFontSize={subtitleFontSize}
				subtitleColor={subtitleColor} subtitleBg={subtitleBg}
				frame={frame} width={width}
			/>
		</AbsoluteFill>
	);
};
