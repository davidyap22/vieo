'use client';

import {useState, useMemo, useCallback} from 'react';
import {Player} from '@remotion/player';
import Link from 'next/link';
import {ChainRollPreviewComposition} from '@/remotion/compositions/ChainRollPreviewComposition';
import {LinePropertyEditor, SliderRow, defaultLineProps} from '@/components/editor/LinePropertyEditor';
import type {LineProps} from '@/components/editor/LinePropertyEditor';

const FPS = 30;
const COMP_WIDTH = 1080;
const COMP_HEIGHT = 1920;
const DURATION_FRAMES = 120;

const LINES_CONFIG = [
	{badge: 'A', label: 'Word A (Chain)', badgeClass: 'bg-[var(--accent-violet)]/20 text-[var(--accent-violet)]'},
	{badge: 'B', label: 'Word B (Chain)', badgeClass: 'bg-[var(--accent-blue)]/20 text-[var(--accent-blue)]'},
	{badge: 'C', label: 'Word C (Chain)', badgeClass: 'bg-[var(--accent-cyan)]/20 text-[var(--accent-cyan)]'},
	{badge: 'D', label: 'Result (Roll)', badgeClass: 'bg-amber-500/20 text-amber-400'},
] as const;

const DEFAULT_A = defaultLineProps({text: '选对', fontSize: 80, color: '#FFFFFF', fontWeight: 900, startFrame: 0});
const DEFAULT_B = defaultLineProps({text: '足量', fontSize: 80, color: '#FFFFFF', fontWeight: 900, startFrame: 10});
const DEFAULT_C = defaultLineProps({text: '坚持', fontSize: 80, color: '#FFFFFF', fontWeight: 900, startFrame: 20});
const DEFAULT_D = defaultLineProps({text: '硬道理', fontSize: 80, color: '#F0DFC0', fontWeight: 900, startFrame: 35});
const DEFAULTS = [DEFAULT_A, DEFAULT_B, DEFAULT_C, DEFAULT_D] as const;

export default function ChainRollDesignPage() {
	const [lineA, setLineA] = useState<LineProps>(() => ({...DEFAULT_A}));
	const [lineB, setLineB] = useState<LineProps>(() => ({...DEFAULT_B}));
	const [lineC, setLineC] = useState<LineProps>(() => ({...DEFAULT_C}));
	const [lineD, setLineD] = useState<LineProps>(() => ({...DEFAULT_D}));

	const [separatorBC, setSeparatorBC] = useState(' +');
	const [separatorD, setSeparatorD] = useState('=');
	const [rowGap, setRowGap] = useState(16);
	const [positionX, setPositionX] = useState(50);
	const [positionY, setPositionY] = useState(67);

	const lines = [lineA, lineB, lineC, lineD] as const;
	const setters = [setLineA, setLineB, setLineC, setLineD] as const;

	const handleChange = useCallback((index: number, value: LineProps) => {
		setters[index](value);
	}, [setters]);

	const inputProps = useMemo(() => ({
		lineA: lineA.text,
		lineB: lineB.text,
		lineC: lineC.text,
		lineD: lineD.text,
		fontSizeA: lineA.fontSize,
		fontSizeB: lineB.fontSize,
		fontSizeC: lineC.fontSize,
		fontSizeD: lineD.fontSize,
		colorA: lineA.color,
		colorB: lineB.color,
		colorC: lineC.color,
		colorD: lineD.color,
		fontFamily: lineA.fontFamily,
		fontWeight: lineA.fontWeight,
		letterSpacing: lineA.letterSpacing,
		startFrameA: lineA.startFrame,
		startFrameB: lineB.startFrame,
		startFrameC: lineC.startFrame,
		startFrameD: lineD.startFrame,
		endFrameA: lineA.endFrame,
		endFrameB: lineB.endFrame,
		endFrameC: lineC.endFrame,
		endFrameD: lineD.endFrame,
		separatorBC,
		separatorD,
		rowGap,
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
		},
		styleD: {
			fontFamily: lineD.fontFamily,
			fontSize: lineD.fontSize,
			fontWeight: lineD.fontWeight,
			fontStyle: lineD.fontStyle,
			color: lineD.color,
			letterSpacing: lineD.letterSpacing,
		},
	}), [lineA, lineB, lineC, lineD, separatorBC, separatorD, rowGap, positionX, positionY]);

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
					<span className="text-[var(--text-primary)] font-medium">Chain Roll</span>
				</div>
			</div>

			<div className="flex-1 flex min-h-0">
				{/* Preview */}
				<div className="flex-1 flex flex-col bg-[#0a0a0f] min-w-0">
					<div className="flex-1 flex items-center justify-center p-3 min-h-0">
						<div className="w-full" style={{maxWidth: `calc((100vh - 260px) * ${COMP_WIDTH} / ${COMP_HEIGHT})`}}>
							<div className="overflow-hidden border border-[var(--border-subtle)] shadow-2xl rounded-2xl">
								<Player
									component={ChainRollPreviewComposition as never}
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
						<h3 className="text-sm font-semibold text-[var(--text-primary)]">Chain Roll</h3>
						<p className="text-[10px] text-[var(--text-muted)] leading-relaxed">
							A+B+C 连锁出现 + D 滚动揭示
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

						{/* Separators */}
						<div className="border-t border-[var(--border-subtle)]" />
						<div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3 space-y-3">
							<span className="text-[10px] font-semibold text-[var(--text-secondary)]">Separators</span>
							<div className="flex gap-2">
								<div className="flex-1 min-w-0">
									<span className="text-[10px] text-[var(--text-muted)] block mb-1">B/C prefix</span>
									<input
										type="text"
										value={separatorBC}
										onChange={(e) => setSeparatorBC(e.target.value)}
										className="w-full text-sm bg-[var(--bg-primary)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-[var(--text-primary)]"
									/>
								</div>
								<div className="flex-1 min-w-0">
									<span className="text-[10px] text-[var(--text-muted)] block mb-1">D prefix</span>
									<input
										type="text"
										value={separatorD}
										onChange={(e) => setSeparatorD(e.target.value)}
										className="w-full text-sm bg-[var(--bg-primary)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-[var(--text-primary)]"
									/>
								</div>
							</div>
						</div>

						{/* Row Gap */}
						<div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3 space-y-3">
							<SliderRow label="Row Gap" value={rowGap} min={0} max={80} step={2} unit="px" onChange={setRowGap} />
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
