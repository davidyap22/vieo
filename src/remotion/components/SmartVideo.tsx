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
}

/**
 * Switches between Video (browser preview, supports blob URLs)
 * and OffthreadVideo (server-side render, requires http URLs).
 * Supports playbackRate for speed control (0.25x – 4x).
 */
export const SmartVideo: React.FC<SmartVideoProps> = ({renderMode, src, style, className, playbackRate = 100}) => {
	const Comp = renderMode === 'render' ? OffthreadVideo : Video;
	const rate = playbackRate / 100;
	return <Comp src={src} style={style} className={className} playbackRate={rate} />;
};
