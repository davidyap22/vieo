import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {UnifiedCaptionPage} from './types';
import {FocusRevealRenderer} from './renderers/FocusRevealRenderer';
import {SubEffectRenderer} from './renderers/SubEffectRenderer';
import {TikTokRenderer} from './renderers/TikTokRenderer';
import {HormoziRenderer} from './renderers/HormoziRenderer';
import {TemplateRenderer} from './renderers/TemplateRenderer';

interface Props {
	captionPages: UnifiedCaptionPage[];
	captionPositionY?: number;
}

export const UnifiedCaptionOverlay: React.FC<Props> = ({
	captionPages,
	captionPositionY = 70,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const currentTimeMs = (frame / fps) * 1000;

	// Find active page
	const activePage = captionPages.find((page, idx) => {
		const pageEnd = idx < captionPages.length - 1
			? captionPages[idx + 1].startMs
			: page.startMs + page.durationMs;
		return currentTimeMs >= page.startMs && currentTimeMs < pageEnd;
	});

	if (!activePage) return null;

	const pageStartFrame = (activePage.startMs / 1000) * fps;
	const localFrame = frame - pageStartFrame;

	const overrides = activePage.styleOverrides;

	// Guard: tiktok/hormozi require tokens — fallback to subEffect if missing
	if ((activePage.style === 'tiktok' || activePage.style === 'hormozi') && !('tokens' in activePage && Array.isArray(activePage.tokens) && activePage.tokens.length > 0)) {
		const fallback = {style: 'subEffect' as const, text: 'text' in activePage ? (activePage as {text: string}).text : '', startMs: activePage.startMs, durationMs: activePage.durationMs, effectType: 'fadeIn' as const};
		return <SubEffectRenderer page={fallback} frame={frame} localFrame={localFrame} fps={fps} positionY={captionPositionY} styleOverrides={overrides} />;
	}

	switch (activePage.style) {
		case 'focusReveal':
			return <FocusRevealRenderer page={activePage} localFrame={localFrame} fps={fps} styleOverrides={overrides} />;
		case 'subEffect':
			return <SubEffectRenderer page={activePage} frame={frame} localFrame={localFrame} fps={fps} positionY={captionPositionY} styleOverrides={overrides} />;
		case 'tiktok':
			return <TikTokRenderer page={activePage} currentTimeMs={currentTimeMs} frame={frame} fps={fps} positionY={captionPositionY} styleOverrides={overrides} />;
		case 'hormozi':
			return <HormoziRenderer page={activePage} currentTimeMs={currentTimeMs} frame={frame} fps={fps} positionY={captionPositionY} styleOverrides={overrides} />;
		case 'template':
			return <TemplateRenderer page={activePage} allPages={captionPages} currentTimeMs={currentTimeMs} frame={frame} fps={fps} positionY={captionPositionY} styleOverrides={overrides} />;
		default:
			return null;
	}
};
