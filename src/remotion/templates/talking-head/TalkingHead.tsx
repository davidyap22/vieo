import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig} from 'remotion';
import {z} from 'zod';
import {
	BackgroundLayer, backgroundSchema, getBackgroundStyle,
	SubtitleOverlay, subtitleSchema,
	WebcamPiP, webcamSchema,
	SmartVideo, speedSchema,
	videoFilterSchema, buildFilterCSS,
} from '@/remotion/components';

export const talkingHeadSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	mainVideoSrc: z.string().default(''),
	...speedSchema.shape,
	mainImageSrc: z.string().default(''),
	mainDurationInFrames: z.number().default(0),
	mainScale: z.number().default(100),
	mainPosX: z.number().default(0),
	mainPosY: z.number().default(0),
	mainRotation: z.number().default(0),
	mainBorderRadius: z.number().default(0),
	...videoFilterSchema.shape,
	...backgroundSchema.shape,
	...subtitleSchema.shape,
	...webcamSchema.shape,
});

export type TalkingHeadProps = z.infer<typeof talkingHeadSchema>;

export const TalkingHead: React.FC<TalkingHeadProps> = (props) => {
	const {
		renderMode = 'preview',
		mainVideoSrc, mainImageSrc, mainDurationInFrames, playbackRate,
		filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate,
		mainScale, mainPosX, mainPosY, mainRotation, mainBorderRadius,
		bgType, bgColor, bgGradient, bgVideoSrc,
		bgNoiseSpeed, bgNoiseColor1, bgNoiseColor2,
		subtitles, subtitleFontSize, subtitleColor, subtitleBg,
		webcamSrc, webcamImageSrc,
		webcamWidth, webcamHeight, webcamScale,
		webcamPosX, webcamPosY, webcamRotation,
		webcamBorderRadius, webcamBorderColor,
		webcamZoom, webcamOffsetY, webcamEntrance,
	} = props;
	const mainVideoStartFrom = (props as Record<string, unknown>).mainVideoStartFrom as number | undefined;
	const mainVideoEndAt = (props as Record<string, unknown>).mainVideoEndAt as number | undefined;
	const mainVideoMuted = (props as Record<string, unknown>).mainVideoMuted as boolean | undefined;
	const webcamStartFrom = (props as Record<string, unknown>).webcamStartFrom as number | undefined;
	const webcamEndAt = (props as Record<string, unknown>).webcamEndAt as number | undefined;
	const webcamMuted = (props as Record<string, unknown>).webcamMuted as boolean | undefined;

	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();

	const mainS = mainScale / 100;
	const mainEnded = mainDurationInFrames > 0 && frame >= mainDurationInFrames;
	const filterCSS = buildFilterCSS({filterGrayscale, filterBrightness, filterContrast, filterSepia, filterHueRotate, filterSaturate});

	return (
		<AbsoluteFill style={getBackgroundStyle(bgType, bgColor, bgGradient)}>
			<BackgroundLayer
				bgType={bgType} bgColor={bgColor} bgGradient={bgGradient} bgVideoSrc={bgVideoSrc}
				bgNoiseSpeed={bgNoiseSpeed} bgNoiseColor1={bgNoiseColor1} bgNoiseColor2={bgNoiseColor2}
				width={width} height={height} frame={frame} renderMode={renderMode} playbackRate={playbackRate}
			/>

			{/* Main video */}
			<div
				style={{
					position: 'absolute',
					left: width / 2 - (width * mainS) / 2 + mainPosX,
					top: height / 2 - (height * mainS) / 2 + mainPosY,
					width: width * mainS,
					height: height * mainS,
					borderRadius: mainBorderRadius,
					overflow: 'hidden',
					filter: filterCSS,
					transform: mainRotation ? `rotate(${mainRotation}deg)` : undefined,
				}}
			>
				{mainEnded ? (
					<div style={{width: '100%', height: '100%', backgroundColor: '#000'}} />
				) : mainVideoSrc ? (
					<SmartVideo renderMode={renderMode} src={mainVideoSrc} playbackRate={playbackRate} startFrom={mainVideoStartFrom ? Math.round(mainVideoStartFrom * fps) : undefined} endAt={mainVideoEndAt ? Math.round(mainVideoEndAt * fps) : undefined} muted={mainVideoMuted} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				) : mainImageSrc ? (
					<Img src={mainImageSrc} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				) : null}
			</div>

			<SubtitleOverlay
				subtitles={subtitles} subtitleFontSize={subtitleFontSize}
				subtitleColor={subtitleColor} subtitleBg={subtitleBg}
				frame={frame} width={width}
			/>

			<WebcamPiP
				webcamSrc={webcamSrc} webcamImageSrc={webcamImageSrc}
				webcamWidth={webcamWidth} webcamHeight={webcamHeight} webcamScale={webcamScale}
				webcamPosX={webcamPosX} webcamPosY={webcamPosY} webcamRotation={webcamRotation}
				webcamBorderRadius={webcamBorderRadius} webcamBorderColor={webcamBorderColor}
				webcamZoom={webcamZoom} webcamOffsetY={webcamOffsetY} webcamEntrance={webcamEntrance}
				frame={frame} fps={fps} renderMode={renderMode} playbackRate={playbackRate}
				webcamStartFrom={webcamStartFrom}
				webcamEndAt={webcamEndAt}
				webcamMuted={webcamMuted}
			/>
		</AbsoluteFill>
	);
};
