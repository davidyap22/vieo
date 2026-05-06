import {OffthreadVideo, Video} from 'remotion';
import {z} from 'zod';

/** playbackRate stored as percentage: 100 = 1x, 50 = 0.5x, 200 = 2x */
export const speedSchema = z.object({
	playbackRate: z.number().min(25).max(400).default(100),
});

export interface SmartVideoProps {
	renderMode: 'preview' | 'render';
	src: string;
	style?: React.CSSProperties;
	className?: string;
	playbackRate?: number;
	/** Start playback from this frame offset */
	startFrom?: number;
	/** End playback at this frame */
	endAt?: number;
	/** Mute audio */
	muted?: boolean;
	/** Volume 0-1 */
	volume?: number;
}

/**
 * Switches between Video (browser preview, supports blob URLs)
 * and OffthreadVideo (server-side render, requires http URLs).
 * Supports playbackRate, startFrom, endAt, muted, volume.
 */
export const SmartVideo: React.FC<SmartVideoProps> = ({renderMode, src, style, className, playbackRate = 100, startFrom, endAt, muted, volume}) => {
	const rate = playbackRate / 100;
	const vol = muted ? 0 : (volume ?? 1);
	if (renderMode === 'render') {
		return <OffthreadVideo src={src} style={style} className={className} playbackRate={rate} startFrom={startFrom} endAt={endAt} volume={vol} />;
	}
	return <Video src={src} style={style} className={className} playbackRate={rate} startFrom={startFrom} endAt={endAt} volume={vol} muted={muted} pauseWhenBuffering />;
};
