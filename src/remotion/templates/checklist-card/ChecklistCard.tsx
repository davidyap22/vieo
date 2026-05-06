import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig, spring} from 'remotion';
import {z} from 'zod';
import {autoFont, autoFontSize} from '@/lib/font-utils';
import {
	SubtitleOverlay, subtitleSchema,
	SmartVideo, speedSchema,
	videoFilterSchema, buildFilterCSS,
} from '@/remotion/components';

export const checklistCardSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,
	...videoFilterSchema.shape,
	...subtitleSchema.shape,
	webcamSrc: z.string().default(''),
	webcamImageSrc: z.string().default(''),
	title: z.string().default('为什么发起全球关税战？'),
	titleEn: z.string().default('Why launch a global tariff war?'),
	item1: z.string().default('逆转贸易逆差'),
	item1Sub: z.string().default('Ease the Trade Deficit'),
	item1Checked: z.number().default(0),
	item2: z.string().default('增加政府收入'),
	item2Sub: z.string().default('Increase Government Revenue'),
	item2Checked: z.number().default(1),
	item3: z.string().default('制造业回流'),
	item3Sub: z.string().default('Reshore Manufacturing'),
	item3Checked: z.number().default(0),
	item4: z.string().default('国家安全'),
	item4Sub: z.string().default('National Security'),
	item4Checked: z.number().default(0),
	item5: z.string().default('和各国谈判'),
	item5Sub: z.string().default('Negotiation With Other Countries'),
	item5Checked: z.number().default(0),
	itemCount: z.number().default(5),
	cornerLabel: z.string().default('为什么？'),
	cornerSub: z.string().default('Tariff'),
	cardBgColor: z.string().default('rgba(15, 20, 40, 0.92)'),
	cardBorderColor: z.string().default('rgba(80, 80, 120, 0.3)'),
	textColor: z.string().default('#e0e0f0'),
	accentColor: z.string().default('#c44040'),
	splitRatio: z.number().default(38),
	webcamZoom: z.number().default(100),
	webcamOffsetX: z.number().default(0),
	webcamOffsetY: z.number().default(0),
});

export type ChecklistCardProps = z.infer<typeof checklistCardSchema>;

export const ChecklistCard: React.FC<ChecklistCardProps> = (props) => {
	const {
		renderMode = 'preview', playbackRate,
		filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate,
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		webcamSrc, webcamImageSrc,
		title, titleEn,
		item1, item1Sub, item1Checked,
		item2, item2Sub, item2Checked,
		item3, item3Sub, item3Checked,
		item4, item4Sub, item4Checked,
		item5, item5Sub, item5Checked,
		itemCount, cornerLabel, cornerSub,
		cardBgColor, cardBorderColor, textColor, accentColor,
		splitRatio, webcamZoom, webcamOffsetX, webcamOffsetY,
	} = props;
	const webcamStartFrom = (props as Record<string, unknown>).webcamStartFrom as number | undefined;
	const webcamEndAt = (props as Record<string, unknown>).webcamEndAt as number | undefined;
	const webcamMuted = (props as Record<string, unknown>).webcamMuted as boolean | undefined;

	const frame = useCurrentFrame();
	const {fps, width} = useVideoConfig();
	const filterCSS = buildFilterCSS({filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate});

	const items = [
		{text: item1, sub: item1Sub, checked: item1Checked},
		{text: item2, sub: item2Sub, checked: item2Checked},
		{text: item3, sub: item3Sub, checked: item3Checked},
		{text: item4, sub: item4Sub, checked: item4Checked},
		{text: item5, sub: item5Sub, checked: item5Checked},
	].slice(0, itemCount);

	const webcamContentStyle: React.CSSProperties = {
		width: '100%', height: '100%', objectFit: 'cover' as const,
		transform: `scale(${webcamZoom / 100}) translate(${webcamOffsetX}%, ${webcamOffsetY}%)`,
	};

	const cardSpring = spring({fps, frame, config: {damping: 80}, durationInFrames: 20});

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

			{/* Right: Checklist card */}
			<div style={{
				position: 'absolute',
				left: `${splitRatio}%`, top: 0,
				width: `${100 - splitRatio}%`, height: '100%',
				display: 'flex', alignItems: 'center', justifyContent: 'center',
				padding: '40px 50px',
			}}>
				<div style={{
					width: '100%', maxWidth: 900,
					backgroundColor: cardBgColor,
					border: `1px solid ${cardBorderColor}`,
					borderRadius: 16,
					padding: '36px 40px',
					opacity: cardSpring,
					transform: `scale(${0.95 + 0.05 * cardSpring})`,
				}}>
					{/* Title */}
					<div style={{marginBottom: 8, overflow: 'hidden', wordBreak: 'break-word' as const}}>
						<div style={{
							fontSize: autoFontSize(title, 28, 350), fontWeight: 700, color: textColor,
							fontFamily: autoFont(title),
						}}>
							{title}
						</div>
						{titleEn && (
							<div style={{fontSize: 14, color: 'rgba(224,224,240,0.5)', fontFamily: 'sans-serif', marginTop: 4}}>
								{titleEn}
							</div>
						)}
					</div>

					{/* Items */}
					<div style={{display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 20}}>
						{items.map((item, i) => {
							const itemSpring = spring({fps, frame: Math.max(0, frame - 8 - i * 6), config: {damping: 80}, durationInFrames: 18});
							return (
								<div key={i} style={{
									display: 'flex', alignItems: 'center', gap: 10,
									padding: '10px 16px',
									borderRadius: 8,
									border: `1px solid ${cardBorderColor}`,
									opacity: itemSpring,
									position: 'relative',
									width: 'calc(50% - 6px)',
									overflow: 'hidden', wordBreak: 'break-word' as const,
								}}>
									<div style={{
										fontSize: 24, fontWeight: 900, color: textColor,
										fontFamily: 'sans-serif', minWidth: 24,
									}}>
										{i + 1}
									</div>
									<div>
										<div style={{
											fontSize: autoFontSize(item.text, 18, 300), fontWeight: 600, color: textColor,
											fontFamily: autoFont(item.text),
										}}>
											{item.text}
										</div>
										{item.sub && (
											<div style={{fontSize: 10, color: 'rgba(224,224,240,0.5)', fontFamily: 'sans-serif'}}>
												{item.sub}
											</div>
										)}
									</div>
									{/* X mark for checked items */}
									{item.checked && (
										<div style={{
											position: 'absolute', right: 12, top: '50%',
											transform: 'translateY(-50%)',
											fontSize: 32, fontWeight: 900, color: accentColor,
											fontFamily: 'sans-serif',
										}}>
											✕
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
					background: 'rgba(120, 30, 30, 0.9)',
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
