import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';
import {z} from 'zod';
import {
	BackgroundLayer, backgroundSchema, getBackgroundStyle,
	SubtitleOverlay, subtitleSchema,
	SmartVideo, speedSchema,
	HalftoneOverlay, halftoneSchema,
	videoFilterSchema, buildFilterCSS,
} from '@/remotion/components';

export const tunnelTitleSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	...speedSchema.shape,
	...videoFilterSchema.shape,
	...backgroundSchema.shape,
	...subtitleSchema.shape,
	...halftoneSchema.shape,
	mainVideoSrc: z.string().default(''),
	mainImageSrc: z.string().default(''),
	mainDurationInFrames: z.number().default(0),
	/** Date label */
	dateLabel: z.string().default('· 1983 / 2 / 18 ·'),
	dateLabelSize: z.number().default(24),
	dateLabelColor: z.string().default('rgba(255,255,255,0.7)'),
	/** Title */
	titleText: z.string().default('黑 色 星 期 五'),
	titleSize: z.number().default(120),
	titleColor: z.string().default('#ffffff'),
	titleWeight: z.number().default(900),
	titleLetterSpacing: z.number().default(40),
	/** Title metallic effect (string 'true'/'false' from editor select) */
	titleMetallic: z.union([z.boolean(), z.string()]).default('true'),
	/** Bottom subtitle text */
	bottomText: z.string().default('委内瑞拉迅速陷入了经济危机'),
	bottomTextSize: z.number().default(36),
	bottomTextColor: z.string().default('rgba(255,255,255,0.85)'),
	/** Tunnel */
	tunnelRects: z.number().min(2).max(12).default(6),
	tunnelLineColor: z.string().default('rgba(255,255,255,0.25)'),
	tunnelDotSize: z.number().default(8),
	tunnelDotColor: z.string().default('rgba(255,255,255,0.5)'),
	tunnelSpeed: z.number().min(10).max(500).default(50),
	tunnelDepth: z.number().default(800),
	tunnelRectW: z.number().default(110),
	tunnelRectH: z.number().default(95),
});

export type TunnelTitleProps = z.infer<typeof tunnelTitleSchema>;

/**
 * Project a 3D point onto 2D screen using perspective projection.
 * Camera at z=0, looking down -Z axis. Screen at z=focalLength.
 */
function project3D(
	x3d: number, y3d: number, z3d: number,
	cx: number, cy: number, focalLength: number,
): {x: number; y: number; scale: number} | null {
	const denom = focalLength + z3d;
	if (denom <= 0) return null;
	const scale = focalLength / denom;
	return {
		x: cx + x3d * scale,
		y: cy + y3d * scale,
		scale,
	};
}

export const TunnelTitle: React.FC<TunnelTitleProps> = (props) => {
	const {
		renderMode = 'preview', playbackRate,
		filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate,
		bgType, bgColor, bgGradient, bgVideoSrc,
		bgNoiseSpeed, bgNoiseColor1, bgNoiseColor2,
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		halftoneSize, halftoneSpacing, halftoneOpacity,
		mainVideoSrc, mainImageSrc, mainDurationInFrames,
		dateLabel, dateLabelSize, dateLabelColor,
		titleText, titleSize, titleColor, titleWeight, titleLetterSpacing, titleMetallic: rawMetallic,
		bottomText, bottomTextSize, bottomTextColor,
		tunnelRects, tunnelLineColor, tunnelDotSize, tunnelDotColor, tunnelSpeed,
		tunnelDepth, tunnelRectW, tunnelRectH,
	} = props;
	const mainVideoStartFrom = (props as Record<string, unknown>).mainVideoStartFrom as number | undefined;
	const mainVideoEndAt = (props as Record<string, unknown>).mainVideoEndAt as number | undefined;
	const mainVideoMuted = (props as Record<string, unknown>).mainVideoMuted as boolean | undefined;

	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();

	const titleMetallic = rawMetallic === 'false' || rawMetallic === false ? false : true;
	const filterCSS = buildFilterCSS({filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate});
	const mainEnded = mainDurationInFrames > 0 && frame >= mainDurationInFrames;

	const cx = width / 2;
	const cy = height / 2;
	const focalLength = 600;

	// 3D tunnel: rectangles placed at different Z depths, moving toward camera
	const halfW = (tunnelRectW ?? 75) / 100 * width / 2;
	const halfH = (tunnelRectH ?? 65) / 100 * height / 2;
	const maxZ = tunnelDepth ?? 800;
	const speed = (tunnelSpeed ?? 50) / 100;
	// Title entrance
	const titleSp = spring({fps, frame, config: {damping: 80}, durationInFrames: 30});
	const titleOpacity = interpolate(titleSp, [0, 1], [0, 1]);
	const titleScale = interpolate(titleSp, [0, 1], [0.85, 1]);

	// Each rect has a Z position that cycles: starts far away, moves toward camera, recycles
	type RectData = {z: number; corners2D: {x: number; y: number}[]; opacity: number};
	const rectDataList: RectData[] = [];

	// 3D corners of the rectangle at a given Z
	const corners3D = [
		[-halfW, -halfH], [halfW, -halfH],
		[halfW, halfH], [-halfW, halfH],
	];

	for (let i = 0; i < tunnelRects; i++) {
		// Each rect cycles through Z from maxZ (far) to 0 (camera)
		const cycleOffset = (i / tunnelRects);
		const rawZ = ((cycleOffset + frame * speed * 0.005) % 1) * maxZ;
		// Invert: 0 = near camera, maxZ = far away
		const z = maxZ - rawZ;

		// Project all 4 corners
		const corners2D: {x: number; y: number}[] = [];
		let valid = true;
		for (const [x3, y3] of corners3D) {
			const p = project3D(x3, y3, z, cx, cy, focalLength);
			if (!p) { valid = false; break; }
			corners2D.push({x: p.x, y: p.y});
		}
		if (!valid) continue;

		// Opacity: fade in from far, fade out near camera
		const zNorm = z / maxZ; // 0 = near, 1 = far
		const opacity = zNorm < 0.05
			? interpolate(zNorm, [0, 0.05], [0, 1])
			: zNorm > 0.9
			? interpolate(zNorm, [0.9, 1], [1, 0.3])
			: 1;

		rectDataList.push({z, corners2D, opacity});
	}

	// Sort far to near (draw far first)
	rectDataList.sort((a, b) => b.z - a.z);

	return (
		<AbsoluteFill style={{...getBackgroundStyle(bgType, bgColor, bgGradient), overflow: 'hidden'}}>
			<BackgroundLayer
				bgType={bgType} bgColor={bgColor} bgGradient={bgGradient} bgVideoSrc={bgVideoSrc}
				bgNoiseSpeed={bgNoiseSpeed} bgNoiseColor1={bgNoiseColor1} bgNoiseColor2={bgNoiseColor2}
				width={width} height={height} frame={frame} renderMode={renderMode} playbackRate={playbackRate}
			/>

			{/* Main video (with filter) */}
			{!mainEnded && mainVideoSrc ? (
				<div style={{position: 'absolute', inset: 0, filter: filterCSS}}>
					<SmartVideo renderMode={renderMode} src={mainVideoSrc} playbackRate={playbackRate} startFrom={mainVideoStartFrom ? Math.round(mainVideoStartFrom * fps) : undefined} endAt={mainVideoEndAt ? Math.round(mainVideoEndAt * fps) : undefined} muted={mainVideoMuted} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				</div>
			) : mainImageSrc ? (
				<div style={{position: 'absolute', inset: 0, filter: filterCSS}}>
					<Img src={mainImageSrc} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				</div>
			) : null}

			{/* Halftone overlay */}
			<HalftoneOverlay width={width} height={height} dotSize={halftoneSize} spacing={halftoneSpacing} opacity={halftoneOpacity} />

			{/* Dark overlay for contrast */}
			<div style={{position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)'}} />

			{/* 3D Tunnel wireframe */}
			<svg
				width={width}
				height={height}
				viewBox={`0 0 ${width} ${height}`}
				style={{position: 'absolute', inset: 0}}
			>
				{/* Connecting lines between adjacent rects (corridor edges) */}
				{rectDataList.map((rect, idx) => {
					if (idx === 0) return null;
					const prev = rectDataList[idx - 1];
					const avgOpacity = (rect.opacity + prev.opacity) / 2 * 0.5;
					return rect.corners2D.map((c, ci) => (
						<line
							key={`edge-${idx}-${ci}`}
							x1={prev.corners2D[ci].x} y1={prev.corners2D[ci].y}
							x2={c.x} y2={c.y}
							stroke={tunnelLineColor}
							strokeWidth={1}
							opacity={avgOpacity}
						/>
					));
				})}

				{/* Diagonal lines from outermost corners to vanishing point (innermost) */}
				{rectDataList.length >= 2 && (() => {
					const outer = rectDataList[rectDataList.length - 1];
					const inner = rectDataList[0];
					return outer.corners2D.map((c, i) => (
						<line
							key={`diag-${i}`}
							x1={c.x} y1={c.y}
							x2={inner.corners2D[i].x} y2={inner.corners2D[i].y}
							stroke={tunnelLineColor}
							strokeWidth={0.5}
							opacity={0.2}
						/>
					));
				})()}

				{/* Rectangles */}
				{rectDataList.map((rect, idx) => {
					const pts = rect.corners2D.map(c => `${c.x},${c.y}`).join(' ');
					return (
						<g key={idx} opacity={rect.opacity}>
							<polygon points={pts} fill="none" stroke={tunnelLineColor} strokeWidth={1.5} />
							{rect.corners2D.map((c, ci) => (
								<circle key={ci} cx={c.x} cy={c.y} r={tunnelDotSize / 2} fill={tunnelDotColor} />
							))}
						</g>
					);
				})}

				{/* Cross diagonals on the outermost rect */}
				{rectDataList.length > 0 && (() => {
					const outer = rectDataList[rectDataList.length - 1];
					const c = outer.corners2D;
					return (
						<g opacity={outer.opacity * 0.3}>
							<line x1={c[0].x} y1={c[0].y} x2={c[2].x} y2={c[2].y} stroke={tunnelLineColor} strokeWidth={0.5} />
							<line x1={c[1].x} y1={c[1].y} x2={c[3].x} y2={c[3].y} stroke={tunnelLineColor} strokeWidth={0.5} />
						</g>
					);
				})()}
			</svg>

			{/* Date label */}
			{dateLabel && (
				<div style={{
					position: 'absolute',
					top: '10%',
					left: 0, right: 0,
					textAlign: 'center',
					fontSize: dateLabelSize,
					color: dateLabelColor,
					fontFamily: 'sans-serif',
					fontWeight: 400,
					letterSpacing: 6,
					opacity: titleOpacity,
				}}>
					{dateLabel}
				</div>
			)}

			{/* Main title */}
			<div style={{
				position: 'absolute', inset: 0,
				display: 'flex', alignItems: 'center', justifyContent: 'center',
				opacity: titleOpacity,
				transform: `scale(${titleScale})`,
			}}>
				<div style={{
					fontSize: titleSize,
					fontWeight: titleWeight,
					color: titleMetallic ? 'transparent' : titleColor,
					fontFamily: 'sans-serif',
					letterSpacing: titleLetterSpacing,
					lineHeight: 1.2,
					textAlign: 'center',
					...(titleMetallic ? {
						background: 'linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(180,180,180,0.6) 30%, rgba(255,255,255,1) 50%, rgba(160,160,160,0.5) 70%, rgba(220,220,220,0.8) 100%)',
						WebkitBackgroundClip: 'text',
						WebkitTextFillColor: 'transparent',
						textShadow: 'none',
						filter: 'drop-shadow(0 2px 8px rgba(255,255,255,0.15))',
					} : {
						textShadow: '0 4px 30px rgba(0,0,0,0.5)',
					}),
				}}>
					{titleText}
				</div>
			</div>

			{/* Bottom text */}
			{bottomText && (
				<div style={{
					position: 'absolute',
					bottom: '8%',
					left: 0, right: 0,
					textAlign: 'center',
					fontSize: bottomTextSize,
					color: bottomTextColor,
					fontFamily: 'sans-serif',
					fontWeight: 700,
					letterSpacing: 4,
					opacity: titleOpacity,
				}}>
					{bottomText}
				</div>
			)}

			{/* Subtitles */}
			<SubtitleOverlay
				subtitles={subtitles} subtitleFontSize={subtitleFontSize}
				subtitleColor={subtitleColor} subtitleBg={subtitleBg}
				frame={frame} width={width}
			/>
		</AbsoluteFill>
	);
};
