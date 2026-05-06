import {createEffectTemplate} from '../sub-effect-shared/createEffectTemplate';

export default createEffectTemplate({
	effectType: 'curtain',
	id: 'EffectCurtain',
	name: 'Curtain',
	tags: ['开幕', 'curtain', '字幕动画'],
	gradient: 'from-red-600/30 via-rose-500/20 to-pink-500/30',
	accent: '#ef4444',
});
