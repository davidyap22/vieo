import {AbsoluteFill, Audio} from 'remotion';
import {z} from 'zod';
import {SmartVideo, speedSchema} from '../components/SmartVideo';
import {SubEffectOverlay, subEffectCaptionSchema} from '../components/SubEffectOverlay';

export const subEffectSchema = z.object({
	videoSrc: z.string().default(''),
	audioSrc: z.string().default(''),
	renderMode: z.enum(['preview', 'render']).default('preview'),
}).merge(speedSchema).merge(subEffectCaptionSchema);

export type SubEffectProps = z.infer<typeof subEffectSchema>;

export const SubEffectComposition: React.FC<SubEffectProps> = ({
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
			<SubEffectOverlay {...captionProps} />
		</AbsoluteFill>
	);
};
