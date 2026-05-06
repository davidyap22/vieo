'use client';

import {useState, useMemo, useCallback} from 'react';
import {Player} from '@remotion/player';
import Link from 'next/link';
import {CenterBurstPreviewComposition} from '@/remotion/compositions/CenterBurstPreviewComposition';
import {LinePropertyEditor, SliderRow, defaultLineProps} from '@/components/editor/LinePropertyEditor';
import type {LineProps} from '@/components/editor/LinePropertyEditor';

const FPS = 30;
const COMP_WIDTH = 1080;
const COMP_HEIGHT = 1920;
const DURATION_FRAMES = 120;

const LINES_CONFIG = [
	{badge: 'A', label: 'Word A (Shoot)', badgeClass: 'bg-[var(--accent-violet)]/20 text-[var(--accent-violet)]'},
	{badge: 'B', label: 'Word B (Shoot)', badgeClass: 'bg-[var(--accent-blue)]/20 text-[var(--accent-blue)]'},
	{badge: 'C', label: 'Word C (Shoot)', badgeClass: 'bg-[var(--accent-cyan)]/20 text-[var(--accent-cyan)]'},
	{badge: 'D', label: 'Main (Pop Up)', badgeClass: 'bg-amber-500/20 text-amber-400'},
] as const;

const DEFAULT_A = defaultLineProps({text: '友情', fontSize: 62, color: '#F0DFC0', fontWeight: 900, startFrame: 0});
const DEFAULT_B = defaultLineProps({text: '爱情', fontSize: 62, color: '#F0DFC0', fontWeight: 900, startFrame: 5});
const DEFAULT_C = defaultLineProps({text: '亲情', fontSize: 62, color: '#F0DFC0', fontWeight: 900, startFrame: 10});
const DEFAULT_D = defaultLineProps({text: '怎么排序？', fontSize: 72, color: '#FFFFFF', fontWeight: 900, startFrame: 30});
const DEFAULTS = [DEFAULT_A, DEFAULT_B, DEFAULT_C, DEFAULT_D] as const;

export default function CenterBurstDesignPage() {
	const [lineA, setLineA] = useState<LineProps>(() => ({...DEFAULT_A}));
	const [lineB, setLineB] = useState<LineProps>(() => ({...DEFAULT_B}));
	const [lineC, setLineC] = useState<LineProps>(() => ({...DEFAULT_C}));
	const [lineD, setLineD] = useState<LineProps>(() => ({...DEFAULT_D}));

	const [posAX, setPosAX] = useState(30);
	const [posAY, setPosAY] = useState(60);
	const [posBX, setPosBX] = useState(70);
	const [posBY, setPosBY] = useState(66);
	const [posCX, setPosCX] = useState(50);
	const [posCY, setPosCY] = useState(72);
	const [centerX, setCenterX] = useState(50);
	const [centerY, setCenterY] = useState(65);
	const [returnDuration, setReturnDuration] = useState(2);
	// ABC must finish returning before D starts
	const returnFrame = lineD.startFrame - returnDuration;
	const [showLines, setShowLines] = useState(false);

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
		returnFrame,
		startFrameD: lineD.startFrame,
		posA: {x: posAX, y: posAY},
		posB: {x: posBX, y: posBY},
		posC: {x: posCX, y: posCY},
		center: {x: centerX, y: centerY},
		returnDuration,
		showLines,
		styleA: {
			fontFamily: lineA.fontFamily,
			fontSize: lineA.fontSize,
			fontWeight: lineA.fontWeight,
			fontStyle: lineA.fontStyle,
			color: lineA.color,
			letterSpacing: lineA.letterSpacing,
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
	}), [lineA, lineB, lineC, lineD, posAX, posAY, posBX, posBY, posCX, posCY, centerX, centerY, returnFrame, returnDuration, showLines]);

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
					<span className="text-[var(--text-primary)] font-medium">Center Burst</span>
				</div>
			</div>

			<div className="flex-1 flex min-h-0">
				{/* Preview */}
				<div className="flex-1 flex flex-col bg-[#0a0a0f] min-w-0">
					<div className="flex-1 flex items-center justify-center p-3 min-h-0">
						<div className="w-full" style={{maxWidth: `calc((100vh - 260px) * ${COMP_WIDTH} / ${COMP_HEIGHT})`}}>
							<div className="overflow-hidden border border-[var(--border-subtle)] shadow-2xl rounded-2xl">
								<Player
									component={CenterBurstPreviewComposition as never}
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
						<h3 className="text-sm font-semibold text-[var(--text-primary)]">Center Burst</h3>
						<p className="text-[10px] text-[var(--text-muted)] leading-relaxed">
							中心射出 → 沿线返回消失 → D 弹出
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

						{/* Endpoint Positions */}
						<div className="border-t border-[var(--border-subtle)]" />
						<div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3 space-y-3">
							<span className="text-[10px] font-semibold text-[var(--text-secondary)]">Endpoint Positions</span>

							<div>
								<span className="text-[10px] text-[var(--text-muted)]">A — {lineA.text}</span>
								<div className="flex gap-2">
									<div className="flex-1 min-w-0">
										<SliderRow label="X" value={posAX} min={0} max={100} step={1} unit="%" onChange={setPosAX} />
									</div>
									<div className="flex-1 min-w-0">
										<SliderRow label="Y" value={posAY} min={0} max={100} step={1} unit="%" onChange={setPosAY} />
									</div>
								</div>
							</div>

							<div>
								<span className="text-[10px] text-[var(--text-muted)]">B — {lineB.text}</span>
								<div className="flex gap-2">
									<div className="flex-1 min-w-0">
										<SliderRow label="X" value={posBX} min={0} max={100} step={1} unit="%" onChange={setPosBX} />
									</div>
									<div className="flex-1 min-w-0">
										<SliderRow label="Y" value={posBY} min={0} max={100} step={1} unit="%" onChange={setPosBY} />
									</div>
								</div>
							</div>

							<div>
								<span className="text-[10px] text-[var(--text-muted)]">C — {lineC.text}</span>
								<div className="flex gap-2">
									<div className="flex-1 min-w-0">
										<SliderRow label="X" value={posCX} min={0} max={100} step={1} unit="%" onChange={setPosCX} />
									</div>
									<div className="flex-1 min-w-0">
										<SliderRow label="Y" value={posCY} min={0} max={100} step={1} unit="%" onChange={setPosCY} />
									</div>
								</div>
							</div>
						</div>

						{/* Center & Return */}
						<div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3 space-y-3">
							<span className="text-[10px] font-semibold text-[var(--text-secondary)]">Center & Return</span>
							<div className="flex gap-2">
								<div className="flex-1 min-w-0">
									<SliderRow label="Center X" value={centerX} min={0} max={100} step={1} unit="%" onChange={setCenterX} />
								</div>
								<div className="flex-1 min-w-0">
									<SliderRow label="Center Y" value={centerY} min={0} max={100} step={1} unit="%" onChange={setCenterY} />
								</div>
							</div>
							<SliderRow label="Return Duration" value={returnDuration} min={1} max={40} step={1} unit="f" onChange={setReturnDuration} />
						</div>

						{/* Show Lines Toggle */}
						<div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3">
							<label className="flex items-center gap-2 cursor-pointer">
								<input
									type="checkbox"
									checked={showLines}
									onChange={(e) => setShowLines(e.target.checked)}
									className="accent-[var(--accent-violet)]"
								/>
								<span className="text-[10px] text-[var(--text-secondary)]">Show Guide Lines</span>
							</label>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
