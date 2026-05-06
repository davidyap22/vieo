'use client';

import {useState, useMemo} from 'react';
import {Player} from '@remotion/player';
import {UnifiedSubtitleComposition} from '@/remotion/compositions/UnifiedSubtitleComposition';
import type {SubtitleStyle} from '@/lib/style-library/types';
import type {UnifiedCaptionPage} from '@/remotion/components/unified-caption/types';

const FPS = 30;
const COMP_WIDTH = 1080;
const COMP_HEIGHT = 1920;
const DURATION_FRAMES = 150; // 5 seconds

const FONT_MAP: Record<string, string> = {
	inter: 'Inter',
	notoSerif: 'Noto Serif SC',
	notoSans: 'Noto Sans SC',
	mono: 'JetBrains Mono',
};

interface Props {
	style: SubtitleStyle | null;
}

export function StylePreview({style}: Props) {
	const [sampleText, setSampleText] = useState('敢于筛选，属于自己的圈子');

	const captionPages = useMemo((): UnifiedCaptionPage[] => {
		if (!style) return [];

		const overrides = {
			fontSize: style.visual.fontSize,
			color: style.visual.color,
			strokeWidth: style.visual.strokeWidth,
			strokeColor: style.visual.strokeColor,
			fontFamily: FONT_MAP[style.visual.fontFamily] ?? style.visual.fontFamily,
			fontWeight: style.visual.fontWeight,
			fontStyle: style.visual.fontStyle,
			letterSpacing: style.visual.letterSpacing,
			textAlign: style.visual.textAlign,
			shadowBlur: style.visual.shadowBlur,
			shadowColor: style.visual.shadowColor,
			highlight: style.visual.highlight,
		};

		const captionStyle = style.motion.captionStyle;

		switch (captionStyle) {
			case 'focusReveal': {
				// Split text at midpoint or comma
				const commaIdx = sampleText.indexOf('，');
				const splitIdx = commaIdx > 0 ? commaIdx : Math.floor(sampleText.length / 2);
				const left = sampleText.slice(0, splitIdx).replace(/[，,]$/, '');
				const right = sampleText.slice(splitIdx).replace(/^[，,]/, '');
				return [{
					style: 'focusReveal',
					startMs: 0,
					durationMs: 4000,
					line1Left: left,
					line1Right: right,
					styleOverrides: overrides,
				}];
			}
			case 'subEffect':
				return [{
					style: 'subEffect',
					startMs: 0,
					durationMs: 4000,
					text: sampleText,
					effectType: style.motion.effectType ?? 'fadeIn',
					styleOverrides: overrides,
				}];
			case 'tiktok': {
				const words = sampleText.replace(/[，,]/g, ' ').split(/\s+/).filter(Boolean);
				const msPerWord = 3000 / words.length;
				return [{
					style: 'tiktok',
					startMs: 0,
					durationMs: 4000,
					text: sampleText,
					tokens: words.map((w, i) => ({
						text: w,
						fromMs: Math.round(500 + i * msPerWord),
						toMs: Math.round(500 + (i + 1) * msPerWord),
					})),
					styleOverrides: overrides,
				}];
			}
			case 'hormozi': {
				const words = sampleText.replace(/[，,]/g, ' ').split(/\s+/).filter(Boolean);
				const msPerWord = 3000 / words.length;
				return [{
					style: 'hormozi',
					startMs: 0,
					durationMs: 4000,
					text: sampleText,
					tokens: words.map((w, i) => ({
						text: w,
						fromMs: Math.round(500 + i * msPerWord),
						toMs: Math.round(500 + (i + 1) * msPerWord),
					})),
					keywords: words.length > 1 ? [words[Math.floor(words.length / 2)]] : [],
					styleOverrides: overrides,
				}];
			}
			case 'template':
				return [{
					style: 'template',
					startMs: 0,
					durationMs: 4000,
					text: sampleText,
					styleOverrides: overrides,
				}];
			default:
				return [];
		}
	}, [style, sampleText]);

	const inputProps = useMemo(() => ({
		videoSrc: '',
		audioSrc: '',
		renderMode: 'preview' as const,
		playbackRate: 100,
		captionPages,
		captionPositionY: 70,
	}), [captionPages]);

	return (
		<div className="flex flex-col h-full">
			{/* Preview */}
			<div className="flex-1 flex items-center justify-center p-3 min-h-0">
				{style ? (
					<div className="w-full" style={{maxWidth: `calc((100vh - 260px) * ${COMP_WIDTH} / ${COMP_HEIGHT})`}}>
						<div className="overflow-hidden border border-[var(--border-subtle)] shadow-2xl rounded-2xl">
							<Player
								component={UnifiedSubtitleComposition as never}
								inputProps={inputProps as never}
								durationInFrames={DURATION_FRAMES}
								compositionWidth={COMP_WIDTH}
								compositionHeight={COMP_HEIGHT}
								fps={FPS}
								style={{width: '100%', aspectRatio: `${COMP_WIDTH}/${COMP_HEIGHT}`}}
								loop
								autoPlay
							/>
						</div>
					</div>
				) : (
					<div className="text-center text-[var(--text-muted)] text-sm">
						<p>Select or create a style to preview</p>
					</div>
				)}
			</div>

			{/* Sample text input */}
			<div className="shrink-0 px-4 pb-3">
				<label className="text-[10px] text-[var(--text-muted)] mb-1 block">Sample Text</label>
				<input
					type="text"
					value={sampleText}
					onChange={(e) => setSampleText(e.target.value)}
					className="w-full text-sm bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/50"
					placeholder="Preview text..."
				/>
			</div>
		</div>
	);
}
