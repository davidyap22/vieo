import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';
import {z} from 'zod';
import {
	BackgroundLayer, backgroundSchema, getBackgroundStyle,
	SubtitleOverlay, subtitleSchema,
	SmartVideo, speedSchema,
	videoFilterSchema, buildFilterCSS,
} from '@/remotion/components';

/* ── Table style presets ── */
const TABLE_PRESETS: Record<string, {
	headerBg: string; headerColor: string;
	rowBg1: string; rowBg2: string; rowColor: string;
	borderColor: string; firstRowColor: string;
}> = {
	classic: {
		headerBg: '#e8a020', headerColor: '#1a1a1a',
		rowBg1: '#ffffff', rowBg2: '#f5f5f5', rowColor: '#1a1a1a',
		borderColor: '#cccccc', firstRowColor: '#c07000',
	},
	tech: {
		headerBg: '#0a1e3d', headerColor: '#00e5ff',
		rowBg1: '#0b1628', rowBg2: '#0f1f38', rowColor: '#b0d4f1',
		borderColor: '#1a3a5c', firstRowColor: '#00e5ff',
	},
	dark: {
		headerBg: '#1a1a1a', headerColor: '#d4af37',
		rowBg1: '#111111', rowBg2: '#1a1a1a', rowColor: '#d0d0d0',
		borderColor: '#2a2a2a', firstRowColor: '#d4af37',
	},
	minimal: {
		headerBg: '#f0f0f0', headerColor: '#333333',
		rowBg1: '#ffffff', rowBg2: '#fafafa', rowColor: '#444444',
		borderColor: '#e0e0e0', firstRowColor: '#333333',
	},
};

export const tableHighlightSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,
	...videoFilterSchema.shape,
	...backgroundSchema.shape,
	...subtitleSchema.shape,
	mainVideoSrc: z.string().default(''),
	mainDurationInFrames: z.number().default(0),
	/** Table data */
	tableHeaders: z.string().default('Order,Player,Club,Nationality,Points'),
	tableData: z.string().default(
		'1|Cristiano Ronaldo|Real Madrid|Portugal|745\n' +
		'2|Lionel Messi|Barcelona|Argentina|316\n' +
		'3|Antoine Griezmann|Atlético Madrid|France|198\n' +
		'4|Luis Suárez|Barcelona|Uruguay|91\n' +
		'5|Neymar|Barcelona|Brazil|68\n' +
		'6|Gareth Bale|Real Madrid|Wales|60\n' +
		'7|Riyad Mahrez|Leicester City|Algeria|20\n' +
		'8|Jamie Vardy|Leicester City|England|11\n' +
		'9|Gianluigi Buffon|Juventus|Italy|8\n' +
		'10|Pepe|Real Madrid|Portugal|8'
	),
	tableAppear: z.number().default(0),
	/** Table styling */
	tableStyle: z.string().default('classic'),
	tableWidth: z.number().default(1100),
	headerBg: z.string().default('#e8a020'),
	headerColor: z.string().default('#1a1a1a'),
	headerFontSize: z.number().default(28),
	rowBg1: z.string().default('#ffffff'),
	rowBg2: z.string().default('#f5f5f5'),
	rowColor: z.string().default('#1a1a1a'),
	rowFontSize: z.number().default(26),
	rowHeight: z.number().default(54),
	borderColor: z.string().default('#cccccc'),
	firstRowBold: z.boolean().default(true),
	firstRowColor: z.string().default('#c07000'),
	columnWidths: z.string().default('8,25,25,20,12'),
	/** Highlight — sequential sweep */
	hlColor: z.string().default('#e53e3e'),
	hlRows: z.string().default('1'),
	hlStartTime: z.number().default(1),
	hlInterval: z.number().default(0.3),
	hlSweepDuration: z.number().default(0.3),
});

export type TableHighlightProps = z.infer<typeof tableHighlightSchema>;

export const TableHighlight: React.FC<TableHighlightProps> = (props) => {
	const {
		renderMode = 'preview', playbackRate,
		filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate,
		bgType, bgColor, bgGradient, bgVideoSrc,
		bgNoiseSpeed, bgNoiseColor1, bgNoiseColor2,
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		mainVideoSrc, mainDurationInFrames,
		tableHeaders, tableData, tableAppear,
		tableStyle, tableWidth,
		headerFontSize, rowFontSize, rowHeight,
		firstRowBold, columnWidths,
		hlColor, hlRows, hlStartTime, hlInterval, hlSweepDuration,
	} = props;

	// Resolve style colors (preset or custom)
	const preset = tableStyle !== 'custom' ? TABLE_PRESETS[tableStyle] : null;
	const sHeaderBg = preset?.headerBg ?? props.headerBg;
	const sHeaderColor = preset?.headerColor ?? props.headerColor;
	const sRowBg1 = preset?.rowBg1 ?? props.rowBg1;
	const sRowBg2 = preset?.rowBg2 ?? props.rowBg2;
	const sRowColor = preset?.rowColor ?? props.rowColor;
	const sBorderColor = preset?.borderColor ?? props.borderColor;
	const sFirstRowColor = preset?.firstRowColor ?? props.firstRowColor;

	const mainVideoStartFrom = (props as Record<string, unknown>).mainVideoStartFrom as number | undefined;
	const mainVideoEndAt = (props as Record<string, unknown>).mainVideoEndAt as number | undefined;
	const mainVideoMuted = (props as Record<string, unknown>).mainVideoMuted as boolean | undefined;

	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();

	const filterCSS = buildFilterCSS({filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate});
	const mainEnded = mainDurationInFrames > 0 && frame >= mainDurationInFrames;

	// Parse table
	const headers = tableHeaders.split(',').map((h) => h.trim());
	const rows = tableData.split('\n').filter((r) => r.trim()).map((r) => r.split('|').map((c) => c.trim()));
	const colWidths = columnWidths.split(',').map((w) => parseFloat(w.trim()) || 10);

	// Table entrance
	const appearFrame = Math.max(0, frame - Math.round(tableAppear * fps));
	const tableSp = spring({fps, frame: appearFrame, config: {damping: 60, stiffness: 100}, durationInFrames: 25});
	const tableOpacity = interpolate(tableSp, [0, 1], [0, 1]);
	const tableScale = interpolate(tableSp, [0, 1], [0.92, 1]);

	// Parse highlight rows — comma-separated row numbers (1-based)
	const hlRowList = hlRows
		.split(',')
		.map((s) => parseInt(s.trim(), 10))
		.filter((n) => !isNaN(n) && n > 0);
	const sweepFrames = Math.max(1, Math.round(hlSweepDuration * fps));

	const getRowHighlight = (rowIdx: number): {active: boolean; sweepProgress: number} => {
		const rowNum = rowIdx + 1; // 1-based
		const orderIdx = hlRowList.indexOf(rowNum);
		if (orderIdx === -1) return {active: false, sweepProgress: 0};
		const hlFrame = Math.round((hlStartTime + orderIdx * hlInterval) * fps);
		if (frame < hlFrame) return {active: false, sweepProgress: 0};
		const progress = interpolate(
			frame,
			[hlFrame, hlFrame + sweepFrames],
			[0, 100],
			{extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
		);
		return {active: true, sweepProgress: progress};
	};

	return (
		<AbsoluteFill style={{...getBackgroundStyle(bgType, bgColor, bgGradient), overflow: 'hidden'}}>
			<BackgroundLayer
				bgType={bgType} bgColor={bgColor} bgGradient={bgGradient} bgVideoSrc={bgVideoSrc}
				bgNoiseSpeed={bgNoiseSpeed} bgNoiseColor1={bgNoiseColor1} bgNoiseColor2={bgNoiseColor2}
				width={width} height={height} frame={frame} renderMode={renderMode} playbackRate={playbackRate}
			/>

			{/* Full-screen main video */}
			{!mainEnded && mainVideoSrc ? (
				<div style={{position: 'absolute', inset: 0, filter: filterCSS}}>
					<SmartVideo renderMode={renderMode} src={mainVideoSrc} playbackRate={playbackRate} startFrom={mainVideoStartFrom ? Math.round(mainVideoStartFrom * fps) : undefined} endAt={mainVideoEndAt ? Math.round(mainVideoEndAt * fps) : undefined} muted={mainVideoMuted} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				</div>
			) : null}

			{/* Table — centered */}
			<div style={{
				position: 'absolute',
				left: '50%',
				top: '50%',
				width: tableWidth,
				opacity: tableOpacity,
				transform: `translate(-50%, -50%) scale(${tableScale})`,
				transformOrigin: 'center center',
				zIndex: 2,
				border: `2px solid ${sBorderColor}`,
				borderRadius: 4,
				overflow: 'hidden',
				boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
			}}>
				{/* Header row */}
				<div style={{
					display: 'flex',
					background: sHeaderBg,
					borderBottom: `2px solid ${sBorderColor}`,
				}}>
					{headers.map((h, ci) => (
						<div key={ci} style={{
							width: `${colWidths[ci] || 10}%`,
							padding: '10px 12px',
							fontSize: headerFontSize,
							fontWeight: 700,
							fontStyle: 'italic',
							color: sHeaderColor,
							fontFamily: 'sans-serif',
						}}>
							{h}
						</div>
					))}
				</div>

				{/* Data rows */}
				{rows.map((row, ri) => {
					const hl = getRowHighlight(ri);
					const isFirst = ri === 0 && firstRowBold;
					const baseBg = ri % 2 === 0 ? sRowBg1 : sRowBg2;

					// Row entrance: stagger
					const rowDelay = Math.round(tableAppear * fps) + ri * 2;
					const rowFrame = Math.max(0, frame - rowDelay);
					const rowSp = spring({fps, frame: rowFrame, config: {damping: 80, stiffness: 150}, durationInFrames: 15});
					const rowOpacity = interpolate(rowSp, [0, 1], [0, 1]);

					return (
						<div key={ri} style={{
							display: 'flex',
							height: rowHeight,
							alignItems: 'center',
							borderBottom: ri < rows.length - 1 ? `1px solid ${sBorderColor}` : 'none',
							opacity: rowOpacity,
							position: 'relative',
						}}>
							{/* Base background */}
							<div style={{
								position: 'absolute', inset: 0,
								background: baseBg,
								zIndex: 0,
							}} />

							{/* Highlight sweep overlay — left to right */}
							{hl.active && (
								<div style={{
									position: 'absolute', inset: 0,
									background: hlColor,
									clipPath: `inset(0 ${100 - hl.sweepProgress}% 0 0)`,
									zIndex: 1,
								}} />
							)}

							{/* Cell content */}
							{row.map((cell, ci) => (
								<div key={ci} style={{
									width: `${colWidths[ci] || 10}%`,
									padding: '0 12px',
									fontSize: rowFontSize,
									fontWeight: isFirst ? 800 : (hl.active && hl.sweepProgress > 50 ? 700 : 400),
									color: isFirst ? sFirstRowColor : (hl.active && hl.sweepProgress > 50 ? '#ffffff' : sRowColor),
									fontFamily: 'sans-serif',
									position: 'relative',
									zIndex: 2,
									whiteSpace: 'nowrap',
									overflow: 'hidden',
									textOverflow: 'ellipsis',
								}}>
									{cell}
								</div>
							))}
						</div>
					);
				})}
			</div>

			<SubtitleOverlay
				subtitles={subtitles} subtitleFontSize={subtitleFontSize}
				subtitleColor={subtitleColor} subtitleBg={subtitleBg}
				frame={frame} width={width}
			/>
		</AbsoluteFill>
	);
};
