'use client';

import {useState, useMemo, useCallback} from 'react';
import {Player} from '@remotion/player';
import Link from 'next/link';
import {RevealZoomPreviewComposition} from '@/remotion/compositions/RevealZoomPreviewComposition';
import {LinePropertyEditor, SliderRow, defaultLineProps} from '@/components/editor/LinePropertyEditor';
import type {LineProps} from '@/components/editor/LinePropertyEditor';

const FPS = 30;
const COMP_WIDTH = 1080;
const COMP_HEIGHT = 1920;
const DURATION_FRAMES = 120;

const LINES_CONFIG = [
	{badge: 'A', label: 'Line A (Reveal + Zoom)', badgeClass: 'bg-[var(--accent-violet)]/20 text-[var(--accent-violet)]'},
	{badge: 'B', label: 'Line B (Slide + Dim)', badgeClass: 'bg-[var(--accent-blue)]/20 text-[var(--accent-blue)]'},
] as const;

const DEFAULT_A = defaultLineProps({text: '选择', fontSize: 80, color: '#F0DFC0', fontWeight: 900, startFrame: 0});
const DEFAULT_B = defaultLineProps({text: '大于努力', fontSize: 80, color: '#FFFFFF', fontWeight: 900, startFrame: 0});
const DEFAULTS = [DEFAULT_A, DEFAULT_B] as const;

export default function RevealZoomDesignPage() {
	const [lineA, setLineA] = useState<LineProps>(() => ({...DEFAULT_A}));
	const [lineB, setLineB] = useState<LineProps>(() => ({...DEFAULT_B}));

	const [zoomStartFrame, setZoomStartFrame] = useState(15);
	const [zoomScale, setZoomScale] = useState(1.6);
	const [dimOpacity, setDimOpacity] = useState(0.5);
	const [spreadX, setSpreadX] = useState(80);
	const [spreadY, setSpreadY] = useState(30);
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
		zoomStartFrame,
		zoomScale,
		dimOpacity,
		spreadX,
		spreadY,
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
	}), [lineA, lineB, zoomStartFrame, zoomScale, dimOpacity, spreadX, spreadY, positionX, positionY]);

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
					<span className="text-[var(--text-primary)] font-medium">Reveal Zoom</span>
				</div>
			</div>

			<div className="flex-1 flex min-h-0">
				{/* Preview */}
				<div className="flex-1 flex flex-col bg-[#0a0a0f] min-w-0">
					<div className="flex-1 flex items-center justify-center p-3 min-h-0">
						<div className="w-full" style={{maxWidth: `calc((100vh - 260px) * ${COMP_WIDTH} / ${COMP_HEIGHT})`}}>
							<div className="overflow-hidden border border-[var(--border-subtle)] shadow-2xl rounded-2xl">
								<Player
									component={RevealZoomPreviewComposition as never}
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
						<h3 className="text-sm font-semibold text-[var(--text-primary)]">Reveal Zoom</h3>
						<p className="text-[10px] text-[var(--text-muted)] leading-relaxed">
							A 左露出 + B 右滑入 → A 放大 + B 淡化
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

						{/* Zoom Settings */}
						<div className="border-t border-[var(--border-subtle)]" />
						<div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3 space-y-3">
							<span className="text-[10px] font-semibold text-[var(--text-secondary)]">Zoom & Dim</span>
							<SliderRow label="Zoom Start Frame" value={zoomStartFrame} min={0} max={90} step={1} onChange={setZoomStartFrame} />
							<SliderRow label="Zoom Scale" value={zoomScale} min={1} max={3} step={0.1} unit="x" onChange={setZoomScale} />
							<SliderRow label="B Dim Opacity" value={dimOpacity} min={0} max={1} step={0.05} onChange={setDimOpacity} />
						</div>

						{/* Spread */}
						<div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3 space-y-3">
							<span className="text-[10px] font-semibold text-[var(--text-secondary)]">Spread (before zoom)</span>
							<div className="flex gap-2">
								<div className="flex-1 min-w-0">
									<SliderRow label="X" value={spreadX} min={0} max={400} step={10} unit="px" onChange={setSpreadX} />
								</div>
								<div className="flex-1 min-w-0">
									<SliderRow label="Y" value={spreadY} min={0} max={200} step={5} unit="px" onChange={setSpreadY} />
								</div>
							</div>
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
