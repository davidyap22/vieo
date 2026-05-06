'use client';

import {useState, useMemo, useCallback} from 'react';
import {Player} from '@remotion/player';
import Link from 'next/link';
import {KeywordBurstPreviewComposition} from '@/remotion/compositions/KeywordBurstPreviewComposition';
import {LinePropertyEditor, SliderRow, defaultLineProps} from '@/components/editor/LinePropertyEditor';
import type {LineProps} from '@/components/editor/LinePropertyEditor';

const FPS = 30;
const COMP_WIDTH = 1080;
const COMP_HEIGHT = 1920;
const DURATION_FRAMES = 120;

const LINES_CONFIG = [
	{badge: 'A', label: 'Keyword A (Pop-In)', badgeClass: 'bg-[var(--accent-violet)]/20 text-[var(--accent-violet)]'},
	{badge: 'B', label: 'Keyword B (Pop-In)', badgeClass: 'bg-[var(--accent-blue)]/20 text-[var(--accent-blue)]'},
	{badge: 'C', label: 'Keyword C (Pop-In)', badgeClass: 'bg-[var(--accent-cyan)]/20 text-[var(--accent-cyan)]'},
	{badge: 'D', label: 'Keyword D (Pop-In)', badgeClass: 'bg-amber-500/20 text-amber-400'},
	{badge: 'E', label: 'Main Sentence (Shadow Flash)', badgeClass: 'bg-rose-500/20 text-rose-400'},
] as const;

const DEFAULT_A = defaultLineProps({text: '敏感', fontSize: 62, color: '#F0DFC0', startFrame: 0});
const DEFAULT_B = defaultLineProps({text: '易怒', fontSize: 62, color: '#F0DFC0', startFrame: 8});
const DEFAULT_C = defaultLineProps({text: '免疫力低下', fontSize: 62, color: '#F0DFC0', startFrame: 16});
const DEFAULT_D = defaultLineProps({text: '说话紧张', fontSize: 62, color: '#F0DFC0', startFrame: 24});
const DEFAULT_E = defaultLineProps({text: '你可能缺维生素B了', fontSize: 58, color: '#FFFFFF', startFrame: 36});
const DEFAULTS = [DEFAULT_A, DEFAULT_B, DEFAULT_C, DEFAULT_D, DEFAULT_E] as const;

export default function KeywordBurstDesignPage() {
	const [lineA, setLineA] = useState<LineProps>(() => ({...DEFAULT_A}));
	const [lineB, setLineB] = useState<LineProps>(() => ({...DEFAULT_B}));
	const [lineC, setLineC] = useState<LineProps>(() => ({...DEFAULT_C}));
	const [lineD, setLineD] = useState<LineProps>(() => ({...DEFAULT_D}));
	const [lineE, setLineE] = useState<LineProps>(() => ({...DEFAULT_E}));

	const [posAX, setPosAX] = useState(71);
	const [posAY, setPosAY] = useState(61);
	const [posBX, setPosBX] = useState(28);
	const [posBY, setPosBY] = useState(69);
	const [posCX, setPosCX] = useState(36);
	const [posCY, setPosCY] = useState(61);
	const [posDX, setPosDX] = useState(71);
	const [posDY, setPosDY] = useState(72);
	const [rotA, setRotA] = useState(-7);
	const [rotB, setRotB] = useState(-3);
	const [rotC, setRotC] = useState(-8);
	const [rotD, setRotD] = useState(20);
	const [posEX, setPosEX] = useState(50);
	const [posEY, setPosEY] = useState(65);
	const [keywordDimOpacity, setKeywordDimOpacity] = useState(0.5);
	const [positionX, setPositionX] = useState(50);
	const [positionY, setPositionY] = useState(50);

	const lines = [lineA, lineB, lineC, lineD, lineE] as const;
	const setters = [setLineA, setLineB, setLineC, setLineD, setLineE] as const;

	const handleChange = useCallback((index: number, value: LineProps) => {
		setters[index](value);
	}, [setters]);

	const inputProps = useMemo(() => ({
		lineA: lineA.text,
		lineB: lineB.text,
		lineC: lineC.text,
		lineD: lineD.text,
		lineE: lineE.text,
		fontSizeA: lineA.fontSize,
		fontSizeB: lineB.fontSize,
		fontSizeC: lineC.fontSize,
		fontSizeD: lineD.fontSize,
		fontSizeE: lineE.fontSize,
		colorA: lineA.color,
		colorB: lineB.color,
		colorC: lineC.color,
		colorD: lineD.color,
		colorE: lineE.color,
		fontFamily: lineA.fontFamily,
		fontWeight: lineA.fontWeight,
		letterSpacing: lineA.letterSpacing,
		startFrameA: lineA.startFrame,
		startFrameB: lineB.startFrame,
		startFrameC: lineC.startFrame,
		startFrameD: lineD.startFrame,
		startFrameE: lineE.startFrame,
		endFrameA: lineA.endFrame,
		endFrameB: lineB.endFrame,
		endFrameC: lineC.endFrame,
		endFrameD: lineD.endFrame,
		endFrameE: lineE.endFrame,
		posA: {x: posAX, y: posAY},
		posB: {x: posBX, y: posBY},
		posC: {x: posCX, y: posCY},
		posD: {x: posDX, y: posDY},
		keywordDimOpacity,
		styleA: {
			fontFamily: lineA.fontFamily,
			fontSize: lineA.fontSize,
			fontWeight: lineA.fontWeight,
			fontStyle: lineA.fontStyle,
			color: lineA.color,
			letterSpacing: lineA.letterSpacing,
			positionX: posAX,
			positionY: posAY,
			rotation: rotA,
		},
		styleB: {
			fontFamily: lineB.fontFamily,
			fontSize: lineB.fontSize,
			fontWeight: lineB.fontWeight,
			fontStyle: lineB.fontStyle,
			color: lineB.color,
			letterSpacing: lineB.letterSpacing,
			positionX: posBX,
			positionY: posBY,
			rotation: rotB,
		},
		styleC: {
			fontFamily: lineC.fontFamily,
			fontSize: lineC.fontSize,
			fontWeight: lineC.fontWeight,
			fontStyle: lineC.fontStyle,
			color: lineC.color,
			letterSpacing: lineC.letterSpacing,
			positionX: posCX,
			positionY: posCY,
			rotation: rotC,
		},
		styleD: {
			fontFamily: lineD.fontFamily,
			fontSize: lineD.fontSize,
			fontWeight: lineD.fontWeight,
			fontStyle: lineD.fontStyle,
			color: lineD.color,
			letterSpacing: lineD.letterSpacing,
			positionX: posDX,
			positionY: posDY,
			rotation: rotD,
		},
		styleE: {
			fontFamily: lineE.fontFamily,
			fontSize: lineE.fontSize,
			fontWeight: lineE.fontWeight,
			fontStyle: lineE.fontStyle,
			color: lineE.color,
			letterSpacing: lineE.letterSpacing,
			positionX: posEX,
			positionY: posEY,
		},
	}), [lineA, lineB, lineC, lineD, lineE, posAX, posAY, posBX, posBY, posCX, posCY, posDX, posDY, posEX, posEY, rotA, rotB, rotC, rotD, keywordDimOpacity]);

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
					<span className="text-[var(--text-primary)] font-medium">Keyword Burst</span>
				</div>
			</div>

			<div className="flex-1 flex min-h-0">
				{/* Preview */}
				<div className="flex-1 flex flex-col bg-[#0a0a0f] min-w-0">
					<div className="flex-1 flex items-center justify-center p-3 min-h-0">
						<div className="w-full" style={{maxWidth: `calc((100vh - 260px) * ${COMP_WIDTH} / ${COMP_HEIGHT})`}}>
							<div className="overflow-hidden border border-[var(--border-subtle)] shadow-2xl rounded-2xl">
								<Player
									component={KeywordBurstPreviewComposition as never}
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
						<h3 className="text-sm font-semibold text-[var(--text-primary)]">Keyword Burst</h3>
						<p className="text-[10px] text-[var(--text-muted)] leading-relaxed">
							关键词散布弹入 + 主句影子闪现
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

						{/* Keyword Positions */}
						<div className="border-t border-[var(--border-subtle)]" />
						<div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3 space-y-3">
							<span className="text-[10px] font-semibold text-[var(--text-secondary)]">Keyword Positions</span>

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
								<SliderRow label="Rotation" value={rotA} min={-180} max={180} step={1} unit="°" onChange={setRotA} />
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
								<SliderRow label="Rotation" value={rotB} min={-180} max={180} step={1} unit="°" onChange={setRotB} />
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
								<SliderRow label="Rotation" value={rotC} min={-180} max={180} step={1} unit="°" onChange={setRotC} />
							</div>

							<div>
								<span className="text-[10px] text-[var(--text-muted)]">D — {lineD.text}</span>
								<div className="flex gap-2">
									<div className="flex-1 min-w-0">
										<SliderRow label="X" value={posDX} min={0} max={100} step={1} unit="%" onChange={setPosDX} />
									</div>
									<div className="flex-1 min-w-0">
										<SliderRow label="Y" value={posDY} min={0} max={100} step={1} unit="%" onChange={setPosDY} />
									</div>
								</div>
								<SliderRow label="Rotation" value={rotD} min={-180} max={180} step={1} unit="°" onChange={setRotD} />
							</div>
						</div>

						{/* E Position */}
						<div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3 space-y-3">
							<span className="text-[10px] font-semibold text-[var(--text-secondary)]">Main Sentence Position</span>
							<div>
								<span className="text-[10px] text-[var(--text-muted)]">E — {lineE.text}</span>
								<div className="flex gap-2">
									<div className="flex-1 min-w-0">
										<SliderRow label="X" value={posEX} min={0} max={100} step={1} unit="%" onChange={setPosEX} />
									</div>
									<div className="flex-1 min-w-0">
										<SliderRow label="Y" value={posEY} min={0} max={100} step={1} unit="%" onChange={setPosEY} />
									</div>
								</div>
							</div>
						</div>

						{/* Dim Opacity */}
						<div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3 space-y-3">
							<SliderRow
								label="Keyword Dim Opacity"
								value={keywordDimOpacity}
								min={0}
								max={1}
								step={0.05}
								onChange={setKeywordDimOpacity}
							/>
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
