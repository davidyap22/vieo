import type {TemplateDefinition, TemplateGroup} from './types';
import talkingHead from './templates/talking-head';
import cinematicTitle from './templates/cinematic-title';
import docProfile from './templates/doc-profile';
import imageShowcase from './templates/image-showcase';
import splitScreen from './templates/split-screen';
import vintageFilm from './templates/vintage-film';
import timelineVideo from './templates/timeline-video';
import animatedCounter from './templates/animated-counter';
import tunnelTitle from './templates/tunnel-title';
import cardCompare from './templates/card-compare';
import tripleCard from './templates/triple-card';
import flowCycle from './templates/flow-cycle';
import topicTitle from './templates/topic-title';
import dualLabel from './templates/dual-label';
import rapidMontage from './templates/rapid-montage';
import yearZoom from './templates/year-zoom';
import tableHighlight from './templates/table-highlight';
import bigTextOverlay from './templates/big-text-overlay';
import bigTextTalking from './templates/big-text-talking';
import progressCards from './templates/progress-cards';
import actionCompare from './templates/action-compare';
import topicBadge from './templates/topic-badge';
import quoteBubble from './templates/quote-bubble';
import talkingProgress from './templates/talking-progress';
import tripleSplit from './templates/triple-split';
import numberedList from './templates/numbered-list';
import scatteredPoints from './templates/scattered-points';
import checklistCard from './templates/checklist-card';
import bigNumber from './templates/big-number';
import infoPanel from './templates/info-panel';
import tweetQuote from './templates/tweet-quote';

export const registry: Record<string, TemplateDefinition> = {
	[talkingHead.id]: talkingHead,
	[cinematicTitle.id]: cinematicTitle,
	[docProfile.id]: docProfile,
	[imageShowcase.id]: imageShowcase,
	[splitScreen.id]: splitScreen,
	[vintageFilm.id]: vintageFilm,
	[timelineVideo.id]: timelineVideo,
	[animatedCounter.id]: animatedCounter,
	[tunnelTitle.id]: tunnelTitle,
	[cardCompare.id]: cardCompare,
	[tripleCard.id]: tripleCard,
	[flowCycle.id]: flowCycle,
	[topicTitle.id]: topicTitle,
	[dualLabel.id]: dualLabel,
	[rapidMontage.id]: rapidMontage,
	[yearZoom.id]: yearZoom,
	[tableHighlight.id]: tableHighlight,
	[bigTextOverlay.id]: bigTextOverlay,
	[bigTextTalking.id]: bigTextTalking,
	[progressCards.id]: progressCards,
	[actionCompare.id]: actionCompare,
	[topicBadge.id]: topicBadge,
	[quoteBubble.id]: quoteBubble,
	[talkingProgress.id]: talkingProgress,
	[tripleSplit.id]: tripleSplit,
	[numberedList.id]: numberedList,
	[scatteredPoints.id]: scatteredPoints,
	[checklistCard.id]: checklistCard,
	[bigNumber.id]: bigNumber,
	[infoPanel.id]: infoPanel,
	[tweetQuote.id]: tweetQuote,
};

export const templateList = Object.values(registry);

/* ── Template Groups ── */

export const templateGroups: TemplateGroup[] = [
	{
		id: 'xiaolin',
		name: '小Lin说 · 口播解说',
		description: '适合 YouTube 知识类口播，搭配标题卡、对比卡、时间轴等叠加元素',
		gradient: 'from-rose-600/30 via-amber-500/20 to-orange-500/30',
		accent: '#f59e0b',
	},
];
