import {Composition} from 'remotion';
import {MyComposition, myCompSchema} from './Composition';
import {templateList} from './registry';
import {TikTokSubtitle, tikTokSubtitleSchema} from './compositions/TikTokSubtitle';
import {SubEffectComposition, subEffectSchema} from './compositions/SubEffectComposition';
import {FocusRevealComposition, focusRevealSubSchema} from './compositions/FocusRevealComposition';
import {UnifiedSubtitleComposition, unifiedSubtitleSchema} from './compositions/UnifiedSubtitleComposition';
import {SubtitleEffectsComposition, subtitleEffectsSchema} from './compositions/SubtitleEffectsComposition';
import './style.css';

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<Composition
				id="MyComp"
				component={MyComposition}
				durationInFrames={240}
				fps={30}
				width={1280}
				height={720}
				schema={myCompSchema}
				defaultProps={{
					titleText: 'Welcome to Remotion with Tailwind CSS',
					titleColor: '#000000',
					logoColor: '#00bfff',
				}}
			/>
			<Composition
				id="TikTokSubtitle"
				component={TikTokSubtitle}
				durationInFrames={900}
				fps={30}
				width={1080}
				height={1920}
				schema={tikTokSubtitleSchema}
				defaultProps={{
					videoSrc: '',
					audioSrc: '',
					renderMode: 'preview' as const,
					captionStyleType: 'classic' as const,
					playbackRate: 100,
					captionPages: [],
					captionFontSize: 80,
					captionHighlightColor: '#00FF00',
					captionBaseColor: '#FFFFFF',
					captionStrokeColor: '#000000',
					captionStrokeWidth: 8,
					captionPositionY: 70,
					captionShadowBlur: 12,
					captionKeywordScale: 1.15,
					captionKeywordThreshold: 0.92,
					captionAnimationType: 'bounce' as const,
					captionKeywords: [],
				}}
			/>
			<Composition
				id="SubEffectPro"
				component={SubEffectComposition}
				durationInFrames={900}
				fps={30}
				width={1080}
				height={1920}
				schema={subEffectSchema}
				defaultProps={{
					videoSrc: '',
					audioSrc: '',
					renderMode: 'preview' as const,
					playbackRate: 100,
					captionPages: [],
					captionFontSize: 80,
					captionBaseColor: '#FFFFFF',
					captionStrokeColor: '#000000',
					captionStrokeWidth: 8,
					captionPositionY: 70,
				}}
			/>
			<Composition
				id="FocusRevealSubtitle"
				component={FocusRevealComposition}
				durationInFrames={900}
				fps={30}
				width={1080}
				height={1920}
				schema={focusRevealSubSchema}
				defaultProps={{
					videoSrc: '',
					audioSrc: '',
					renderMode: 'preview' as const,
					playbackRate: 100,
					captionPages: [],
					captionFontSize: 90,
					captionFontSize2: 75,
					captionColor1: '#F0DFC0',
					captionColor2: '#FFFFFF',
					captionFontFamily: 'notoSerif',
					captionFontWeight: '700',
					captionLetterSpacing: 6,
					captionSpreadDistance: 45,
					captionBlurAmount: 20,
					captionPositionX: 50,
					captionPositionY: 45,
				}}
			/>
			<Composition
				id="UnifiedSubtitle"
				component={UnifiedSubtitleComposition}
				durationInFrames={900}
				fps={30}
				width={1080}
				height={1920}
				schema={unifiedSubtitleSchema}
				defaultProps={{
					videoSrc: '',
					audioSrc: '',
					renderMode: 'preview' as const,
					playbackRate: 100,
					captionPages: [],
					captionPositionY: 70,
				}}
			/>
			<Composition
				id="SubtitleEffects"
				component={SubtitleEffectsComposition}
				durationInFrames={900}
				fps={30}
				width={1080}
				height={1920}
				schema={subtitleEffectsSchema}
				defaultProps={{
					videoSrc: '',
					renderMode: 'render' as const,
					assignments: [],
					customPresets: [],
				}}
			/>
			{templateList.map((t) => (
				<Composition
					key={t.id}
					id={t.id}
					component={t.component}
					durationInFrames={t.defaultDuration}
					fps={t.fps}
					width={t.ratio.width}
					height={t.ratio.height}
					schema={t.schema}
					defaultProps={t.defaultProps}
				/>
			))}
		</>
	);
};
