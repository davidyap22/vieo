'use client';

import {useState, useMemo, useCallback} from 'react';
import {Player} from '@remotion/player';
import Link from 'next/link';
import {SlideShrinkPreviewComposition} from '@/remotion/compositions/SlideShrinkPreviewComposition';
import {LinePropertyEditor, SliderRow, defaultLineProps} from '@/components/editor/LinePropertyEditor';
import type {LineProps} from '@/components/editor/LinePropertyEditor';

const FPS = 30;
const COMP_WIDTH = 1080;
const COMP_HEIGHT = 1920;
const DURATION_FRAMES = 120;

const LINES_CONFIG = [
	{badge: 'A', label: 'Line A (Slide)', badgeClass: 'bg-[var(--accent-violet)]/20 text-[var(--accent-violet)]'},
	{badge: 'B', label: 'Line B (Big → Shrink)', badgeClass: 'bg-[var(--accent-blue)]/20 text-[var(--accent-blue)]'},
] as const;

const DEFAULT_A = defaultLineProps({text: '一日之计', fontSize: 72, color: '#FFFFFF', fontWeight: 900, startFrame: 0});
const DEFAULT_B = defaultLineProps({text: '在于晨', fontSize: 72, color: '#F0DFC0', fontWeight: 900, startFrame: 8});
const DEFAULTS = [DEFAULT_A, DEFAULT_B] as const;

export default function SlideShrinkDesignPage() {
	const [lineA, setLineA] = useState<LineProps>(() => ({...DEFAULT_A}));
	const [lineB, setLineB] = useState<LineProps>(() => ({...DEFAULT_B}));

	const [shrinkFrame, setShrinkFrame] = useState(8);
	const [bigScale, setBigScale] = useState(4);
	const [slideDistance, setSlideDistance] = useState(200);
	const [positionX, setPositionX] = useState(50);
	const [positionY, setPositionY] = useState(65);

	const lines = [lineA, lineB] as const;
	const setters = [setLineA, setLineB] as const;

	const handleChange = useCallback((index: number, value: LineProps) => {
		setters[index](value);
	}, [setters]);

	const inputProps = useMemo(() => ({
		lineA: lineA.text,
		lineB: lineB.text,
		fontSizeA: lineA.fontSize,
		fontSizeB: lineB.fontSize,
		colorA: lineA.color,
		colorB: lineB.color,
		fontFamily: lineA.fontFamily,
		fontWeight: lineA.fontWeight,
		letterSpacing: lineA.letterSpacing,
		startFrameA: lineA.startFrame,
		startFrameB: lineB.startFrame,
		shrinkFrame,
		bigScale,
		slideDistance,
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
	}), [lineA, lineB, shrinkFrame, bigScale, slideDistance, positionX, positionY]);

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
					<span className="text-[var(--text-primary)] font-medium">Slide Shrink</span>
				</div>
			</div>

			<div className="flex-1 flex min-h-0">
				{/* Preview */}
				<div className="flex-1 flex flex-col bg-[#0a0a0f] min-w-0">
					<div className="flex-1 flex items-center justify-center p-3 min-h-0">
						<div className="w-full" style={{maxWidth: `calc((100vh - 260px) * ${COMP_WIDTH} / ${COMP_HEIGHT})`}}>
							<div className="overflow-hidden border border-[var(--border-subtle)] shadow-2xl rounded-2xl">
								<Player
									component={SlideShrinkPreviewComposition as never}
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
						<h3 className="text-sm font-semibold text-[var(--text-primary)]">Slide Shrink</h3>
						<p className="text-[10px] text-[var(--text-muted)] leading-relaxed">
							A 左滑入 + B 巨大出现缩小 → 合成一句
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

						{/* Animation Settings */}
						<div className="border-t border-[var(--border-subtle)]" />
						<div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3 space-y-3">
							<span className="text-[10px] font-semibold text-[var(--text-secondary)]">Animation</span>
							<SliderRow label="Shrink Start Frame" value={shrinkFrame} min={0} max={90} step={1} onChange={setShrinkFrame} />
							<SliderRow label="B Big Scale" value={bigScale} min={2} max={8} step={0.5} unit="x" onChange={setBigScale} />
							<SliderRow label="A Slide Distance" value={slideDistance} min={50} max={500} step={10} unit="px" onChange={setSlideDistance} />
						</div>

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
