import {AbsoluteFill, Audio} from 'remotion';
import {z} from 'zod';
import {SmartVideo, speedSchema} from '../components/SmartVideo';
import {TikTokCaptionOverlay, tikTokCaptionSchema} from '../components/TikTokCaptionOverlay';
import {HormoziCaptionOverlay} from '../components/HormoziCaptionOverlay';
import {TemplateCaptionOverlay} from '../components/TemplateCaptionOverlay';

export const tikTokSubtitleSchema = z.object({
	videoSrc: z.string().default(''),
	audioSrc: z.string().default(''),
	renderMode: z.enum(['preview', 'render']).default('preview'),
	captionStyleType: z.enum(['classic', 'hormozi', 'template']).default('classic'),
}).merge(speedSchema).merge(tikTokCaptionSchema);

export type TikTokSubtitleProps = z.infer<typeof tikTokSubtitleSchema>;

const overlayMap = {
	classic: TikTokCaptionOverlay,
	hormozi: HormoziCaptionOverlay,
	template: TemplateCaptionOverlay,
} as const;

export const TikTokSubtitle: React.FC<TikTokSubtitleProps> = ({
	videoSrc,
	audioSrc,
	renderMode,
	playbackRate,
	captionStyleType,
	...captionProps
}) => {
	const Overlay = overlayMap[captionStyleType];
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
			<Overlay {...captionProps} />
		</AbsoluteFill>
	);
};
