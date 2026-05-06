import {Img, interpolate, spring} from 'remotion';
import {z} from 'zod';
import {SmartVideo} from './SmartVideo';

export const webcamSchema = z.object({
	webcamSrc: z.string().default(''),
	webcamImageSrc: z.string().default(''),
	webcamWidth: z.number().default(220),
	webcamHeight: z.number().default(170),
	webcamScale: z.number().default(100),
	webcamPosX: z.number().default(20),
	webcamPosY: z.number().default(890),
	webcamRotation: z.number().default(0),
	webcamBorderRadius: z.number().default(10),
	webcamBorderColor: z.string().default('rgba(255,255,255,0.15)'),
	webcamZoom: z.number().default(100),
	webcamOffsetY: z.number().default(0),
	webcamEntrance: z.enum(['none', 'spring', 'fade', 'slide-up']).default('none'),
});

export interface WebcamPiPProps {
	webcamSrc: string;
	webcamImageSrc: string;
	webcamWidth: number;
	webcamHeight: number;
	webcamScale: number;
	webcamPosX: number;
	webcamPosY: number;
	webcamRotation: number;
	webcamBorderRadius: number;
	webcamBorderColor: string;
	webcamZoom: number;
	webcamOffsetY: number;
	webcamEntrance: 'none' | 'spring' | 'fade' | 'slide-up';
	frame: number;
	fps: number;
	renderMode: 'preview' | 'render';
	playbackRate?: number;
	webcamStartFrom?: number;
	webcamEndAt?: number;
	webcamMuted?: boolean;
}

export const WebcamPiP: React.FC<WebcamPiPProps> = ({
	webcamSrc, webcamImageSrc,
	webcamWidth, webcamHeight, webcamScale,
	webcamPosX, webcamPosY, webcamRotation,
	webcamBorderRadius, webcamBorderColor,
	webcamZoom, webcamOffsetY, webcamEntrance,
	frame, fps, renderMode, playbackRate, webcamStartFrom, webcamEndAt, webcamMuted,
}) => {
	const springProgress = spring({fps, frame, config: {damping: 80}, durationInFrames: 20});
	let entranceScale = 1;
	let webcamOpacity = 1;
	let entranceTranslateY = 0;

	if (webcamEntrance === 'spring') {
		entranceScale = interpolate(springProgress, [0, 1], [0.5, 1]);
		webcamOpacity = interpolate(springProgress, [0, 1], [0, 1]);
	} else if (webcamEntrance === 'fade') {
		webcamOpacity = interpolate(springProgress, [0, 1], [0, 1]);
	} else if (webcamEntrance === 'slide-up') {
		entranceTranslateY = interpolate(springProgress, [0, 1], [40, 0]);
		webcamOpacity = interpolate(springProgress, [0, 1], [0, 1]);
	}

	const wcS = (webcamScale / 100) * entranceScale;
	const zoom = webcamZoom >= 10 ? webcamZoom / 100 : webcamZoom;
	const contentStyle: React.CSSProperties = {
		width: '100%', height: '100%', objectFit: 'cover',
		transform: `scale(${zoom}) translateY(${webcamOffsetY}%)`,
	};

	return (
		<div
			style={{
				position: 'absolute',
				left: webcamPosX,
				top: webcamPosY,
				width: webcamWidth,
				height: webcamHeight,
				borderRadius: webcamBorderRadius,
				overflow: 'hidden',
				border: `3px solid ${webcamBorderColor}`,
				boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
				transform: `scale(${wcS}) rotate(${webcamRotation}deg) translateY(${entranceTranslateY}px)`,
				opacity: webcamOpacity,
			}}
		>
			{webcamSrc ? (
				<SmartVideo renderMode={renderMode} src={webcamSrc} playbackRate={playbackRate} startFrom={webcamStartFrom ? Math.round(webcamStartFrom * fps) : undefined} endAt={webcamEndAt ? Math.round(webcamEndAt * fps) : undefined} muted={webcamMuted} style={contentStyle} />
			) : webcamImageSrc ? (
				<Img src={webcamImageSrc} style={contentStyle} />
			) : (
				<div style={{width: '100%', height: '100%', background: 'linear-gradient(135deg, #2a2a4a, #1a1a3a)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888', fontSize: 12, fontFamily: 'sans-serif'}}>
					Webcam
				</div>
			)}
		</div>
	);
};
