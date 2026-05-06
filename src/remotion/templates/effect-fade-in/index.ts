import {createEffectTemplate} from '../sub-effect-shared/createEffectTemplate';

export default createEffectTemplate({
	effectType: 'fadeIn',
	id: 'EffectFadeIn',
	name: 'Fade In',
	tags: ['渐显', 'fade in', '字幕动画'],
	gradient: 'from-blue-600/30 via-indigo-500/20 to-violet-500/30',
	accent: '#6366f1',
});
