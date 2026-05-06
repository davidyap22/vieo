'use client';

import {useState, useMemo} from 'react';
import {Player} from '@remotion/player';
import {EffectDesignPreviewComposition} from '@/remotion/compositions/EffectDesignPreviewComposition';
import type {CustomEffectPreset} from '@/lib/custom-effects/types';
import {defaultPreset} from '@/lib/custom-effects/types';

const FPS = 30;
const COMP_WIDTH = 1080;
const COMP_HEIGHT = 1920;
const DURATION_FRAMES = 120; // 4 seconds

interface Props {
	preset: CustomEffectPreset | null;
}

export function EffectPreview({preset}: Props) {
	const [sampleText, setSampleText] = useState('敢于筛选，属于自己的圈子');

	const inputProps = useMemo(() => ({
		preset: preset ?? defaultPreset(),
		sampleText,
		positionY: 70,
	}), [preset, sampleText]);

	return (
		<div className="flex flex-col h-full">
			{/* Preview */}
			<div className="flex-1 flex items-center justify-center p-3 min-h-0">
				{preset ? (
					<div className="w-full" style={{maxWidth: `calc((100vh - 260px) * ${COMP_WIDTH} / ${COMP_HEIGHT})`}}>
						<div className="overflow-hidden border border-[var(--border-subtle)] shadow-2xl rounded-2xl">
							<Player
								component={EffectDesignPreviewComposition as never}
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
						<p>Select or create an effect to preview</p>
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
