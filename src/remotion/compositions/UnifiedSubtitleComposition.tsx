import {AbsoluteFill, Audio} from 'remotion';
import {z} from 'zod';
import {SmartVideo, speedSchema} from '../components/SmartVideo';
import {UnifiedCaptionOverlay} from '../components/unified-caption';
import {unifiedCaptionSchema} from '../components/unified-caption';
import type {UnifiedCaptionPage} from '../components/unified-caption';

export const unifiedSubtitleSchema = z.object({
	videoSrc: z.string().default(''),
	audioSrc: z.string().default(''),
	renderMode: z.enum(['preview', 'render']).default('preview'),
}).merge(speedSchema).merge(unifiedCaptionSchema);

export type UnifiedSubtitleProps = z.infer<typeof unifiedSubtitleSchema>;

export const UnifiedSubtitleComposition: React.FC<UnifiedSubtitleProps> = ({
	videoSrc,
	audioSrc,
	renderMode,
	playbackRate,
	...captionProps
}) => {
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			{videoSrc && (
				<SmartVideo
					renderMode={renderMode}
					src={videoSrc}
					style={{width: '100%', height: '100%', objectFit: 'cover'}}
					playbackRate={playbackRate}
				/>
			)}
			{audioSrc && !videoSrc && <Audio src={audioSrc} />}
			<UnifiedCaptionOverlay captionPages={captionProps.captionPages as UnifiedCaptionPage[]} captionPositionY={captionProps.captionPositionY} />
		</AbsoluteFill>
	);
};
