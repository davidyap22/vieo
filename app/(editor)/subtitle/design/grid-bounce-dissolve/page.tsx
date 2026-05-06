'use client';

import {useState, useMemo, useCallback} from 'react';
import {Player} from '@remotion/player';
import Link from 'next/link';
import {GridBounceDissolvePreviewComposition} from '@/remotion/compositions/GridBounceDissolvePreviewComposition';
import {LinePropertyEditor, SliderRow, defaultLineProps} from '@/components/editor/LinePropertyEditor';
import type {LineProps} from '@/components/editor/LinePropertyEditor';

const FPS = 30;
const COMP_WIDTH = 1080;
const COMP_HEIGHT = 1920;
const DURATION_FRAMES = 120;

const LINES_CONFIG = [
	{badge: 'A', label: 'Tag (Grid Reveal)', badgeClass: 'bg-[var(--accent-violet)]/20 text-[var(--accent-violet)]'},
	{badge: 'B', label: 'Main (Bounce In)', badgeClass: 'bg-[var(--accent-blue)]/20 text-[var(--accent-blue)]'},
	{badge: 'C', label: 'Sub (Dissolve)', badgeClass: 'bg-[var(--accent-cyan)]/20 text-[var(--accent-cyan)]'},
] as const;

const DEFAULT_A = defaultLineProps({text: '空气炸锅', fontSize: 38, color: '#333333', startFrame: 0});
const DEFAULT_B = defaultLineProps({text: '选择', fontSize: 154, color: '#F0DFC0', startFrame: 25});
const DEFAULT_C = defaultLineProps({text: '&误区', fontSize: 154, color: '#F0DFC0', startFrame: 55, lineHeight: 1.0});
const DEFAULTS = [DEFAULT_A, DEFAULT_B, DEFAULT_C] as const;

export default function GridBounceDissolvePreviewPage() {
	const [lineA, setLineA] = useState<LineProps>(() => ({...DEFAULT_A}));
	const [lineB, setLineB] = useState<LineProps>(() => ({...DEFAULT_B}));
	const [lineC, setLineC] = useState<LineProps>(() => ({...DEFAULT_C}));
	const [positionX, setPositionX] = useState(50);
	const [positionY, setPositionY] = useState(57);

	const lines = [lineA, lineB, lineC] as const;
	const setters = [setLineA, setLineB, setLineC] as const;

	const handleChange = useCallback((index: number, value: LineProps) => {
		setters[index](value);
	}, [setters]);

	const inputProps = useMemo(() => ({
		lineA: lineA.text,
		lineB: lineB.text,
		lineC: lineC.text,
		fontSizeA: lineA.fontSize,
		fontSizeB: lineB.fontSize,
		fontSizeC: lineC.fontSize,
		colorA: lineA.color,
		colorB: lineB.color,
		colorC: lineC.color,
		fontFamily: lineA.fontFamily,
		fontWeight: lineA.fontWeight,
		letterSpacing: lineA.letterSpacing,
		startFrameA: lineA.startFrame,
		startFrameB: lineB.startFrame,
		startFrameC: lineC.startFrame,
		endFrameA: lineA.endFrame,
		endFrameB: lineB.endFrame,
		endFrameC: lineC.endFrame,
		styleA: {
			fontFamily: lineA.fontFamily,
			fontSize: lineA.fontSize,
			fontWeight: lineA.fontWeight,
			fontStyle: lineA.fontStyle,
			color: lineA.color,
			letterSpacing: lineA.letterSpacing,
			positionX,
			positionY,
		},
		styleB: {
			fontFamily: lineB.fontFamily,
			fontSize: lineB.fontSize,
			fontWeight: lineB.fontWeight,
			fontStyle: lineB.fontStyle,
			color: lineB.color,
			letterSpacing: lineB.letterSpacing,
		},
		styleC: {
			fontFamily: lineC.fontFamily,
			fontSize: lineC.fontSize,
			fontWeight: lineC.fontWeight,
			fontStyle: lineC.fontStyle,
			color: lineC.color,
			letterSpacing: lineC.letterSpacing,
			textAlign: lineC.textAlign,
			lineHeight: lineC.lineHeight,
		},
	}), [lineA, lineB, lineC, positionX, positionY]);

	return (
		<section className="h-screen pt-16 flex flex-col overflow-hidden">
			{/* Top bar */}
			<div className="flex items-center justify-between px-5 py-2 border-b border-[var(--border-subtle)] shrink-0">
				<div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
					<Link href="/subtitle" className="hover:text-[var(--text-secondary)] transition-colors">
						Subtitle
					</Link>
					<span>/</span>
					<Link href="/subtitle/design" className="hover:text-[var(--text-secondary)] transition-colors">
						Effect Designer
					</Link>
					<span>/</span>
					<span className="text-[var(--text-primary)] font-medium">Grid Bounce Dissolve</span>
				</div>
			</div>

			<div className="flex-1 flex min-h-0">
				{/* Preview */}
				<div className="flex-1 flex flex-col bg-[#0a0a0f] min-w-0">
					<div className="flex-1 flex items-center justify-center p-3 min-h-0">
						<div className="w-full" style={{maxWidth: `calc((100vh - 260px) * ${COMP_WIDTH} / ${COMP_HEIGHT})`}}>
							<div className="overflow-hidden border border-[var(--border-subtle)] shadow-2xl rounded-2xl">
								<Player
									component={GridBounceDissolvePreviewComposition as never}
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
					</div>
				</div>

				{/* Controls */}
				<div className="w-[400px] shrink-0 bg-[var(--bg-card)] border-l border-[var(--border-subtle)] overflow-y-auto overflow-x-hidden">
					<div className="p-4 space-y-4">
						<h3 className="text-sm font-semibold text-[var(--text-primary)]">Grid Bounce Dissolve</h3>
						<p className="text-[10px] text-[var(--text-muted)] leading-relaxed">
							四方格渐显 + 左移弹入 + 碎片溶解
						</p>

						{LINES_CONFIG.map((cfg, i) => (
							<LinePropertyEditor
								key={cfg.badge}
								badge={cfg.badge}
								label={cfg.label}
								badgeClass={cfg.badgeClass}
								line={lines[i]}
								defaults={DEFAULTS[i]}
								fps={FPS}
								onChange={(v) => handleChange(i, v)}
							/>
						))}

						{/* Global Position */}
						<div className="border-t border-[var(--border-subtle)]" />
						<div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3 space-y-3">
							<div className="flex items-center gap-2">
								<span className="text-[10px] font-semibold text-[var(--text-secondary)]">Position</span>
							</div>
							<div className="flex gap-2">
								<div className="flex-1 min-w-0">
									<SliderRow label="X" value={positionX} min={0} max={100} step={1} unit="%" onChange={setPositionX} />
								</div>
								<div className="flex-1 min-w-0">
									<SliderRow label="Y" value={positionY} min={0} max={100} step={1} unit="%" onChange={setPositionY} />
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
