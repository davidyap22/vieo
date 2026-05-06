import {AbsoluteFill, Audio} from 'remotion';
import {z} from 'zod';
import {SmartVideo, speedSchema} from '../components/SmartVideo';
import {FocusRevealOverlay, focusRevealCaptionSchema} from '../components/FocusRevealOverlay';

export const focusRevealSubSchema = z.object({
	videoSrc: z.string().default(''),
	audioSrc: z.string().default(''),
	renderMode: z.enum(['preview', 'render']).default('preview'),
}).merge(speedSchema).merge(focusRevealCaptionSchema);

export type FocusRevealSubProps = z.infer<typeof focusRevealSubSchema>;

export const FocusRevealComposition: React.FC<FocusRevealSubProps> = ({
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
			<FocusRevealOverlay {...captionProps} />
		</AbsoluteFill>
	);
};
