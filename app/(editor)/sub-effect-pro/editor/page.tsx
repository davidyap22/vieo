'use client';

import {Player, type PlayerRef} from '@remotion/player';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {SubEffectComposition} from '@/remotion/compositions/SubEffectComposition';
import type {SubEffectPage} from '@/lib/caption-utils';
import {exportVideo} from '@/lib/export-client';
import {EFFECT_TYPES, EFFECT_LABELS, type EffectType} from '@/remotion/components/effects';

const FPS = 30;
const MS_PER_CHAR = 120; // duration per character in ms
const MIN_PAGE_MS = 1200; // minimum duration per sentence

const RATIOS = {
	'9:16': {width: 1080, height: 1920, label: '9:16', desc: 'TikTok / Reels'},
	'16:9': {width: 1920, height: 1080, label: '16:9', desc: 'YouTube'},
} as const;
type RatioKey = keyof typeof RATIOS;

/** Split script text into sentences and auto-assign timing */
function textToPages(text: string): SubEffectPage[] {
	const lines = text
		.split(/\n/)
		.map((l) => l.trim())
		.filter((l) => l.length > 0);
	if (lines.length === 0) return [];

	let currentMs = 0;
	return lines.map((line) => {
		const dur = Math.max(MIN_PAGE_MS, line.length * MS_PER_CHAR);
		const page: SubEffectPage = {
			text: line,
			startMs: currentMs,
			durationMs: dur,
			effectType: 'fadeIn',
		};
		currentMs += dur;
		return page;
	});
}

export default function SubEffectProEditorPage() {
	const playerRef = useRef<PlayerRef>(null);

	// Script text input
	const [scriptText, setScriptText] = useState('');

	// Layout
	const [ratio, setRatio] = useState<RatioKey>('9:16');
	const {width: compWidth, height: compHeight} = RATIOS[ratio];

	// Transport
	const [currentFrame, setCurrentFrame] = useState(0);
	const [playing, setPlaying] = useState(true);

	// Caption pages with per-sentence effects
	const [captionPages, setCaptionPages] = useState<SubEffectPage[]>([]);
	const [assigning, setAssigning] = useState(false);
	const [assignStatus, setAssignStatus] = useState('');

	// Style
	const [captionFontSize, setCaptionFontSize] = useState(80);
	const [captionBaseColor, setCaptionBaseColor] = useState('#FFFFFF');
	const [captionStrokeColor, setCaptionStrokeColor] = useState('#000000');
	const [captionStrokeWidth, setCaptionStrokeWidth] = useState(8);
	const [captionPositionY, setCaptionPositionY] = useState(70);

	// Export
	const [exporting, setExporting] = useState(false);
	const [exportProgress, setExportProgress] = useState('');

	// Derived duration from pages
	const duration = useMemo(() => {
		if (captionPages.length === 0) return 150; // 5s default
		const last = captionPages[captionPages.length - 1];
		return Math.max(150, Math.ceil(((last.startMs + last.durationMs) / 1000) * FPS));
	}, [captionPages]);

	const fmt = (f: number) => {
		const totalMs = Math.round(f / FPS * 1000);
		const s = Math.floor(totalMs / 1000);
		const ms = totalMs % 1000;
		return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}.${Math.floor(ms / 100)}`;
	};

	// Player events
	useEffect(() => {
		const p = playerRef.current;
		if (!p) return;
		const onFrame = () => setCurrentFrame(p.getCurrentFrame());
		const onPlay = () => setPlaying(true);
		const onPause = () => setPlaying(false);
		p.addEventListener('frameupdate', onFrame);
		p.addEventListener('play', onPlay);
		p.addEventListener('pause', onPause);
		return () => { p.removeEventListener('frameupdate', onFrame); p.removeEventListener('play', onPlay); p.removeEventListener('pause', onPause); };
	}, [duration]);

	// Generate pages from text → AI assign effects
	const handleGenerate = useCallback(async () => {
		if (!scriptText.trim()) return;

		const pages = textToPages(scriptText);
		setCaptionPages(pages);
		setAssignStatus('');

		// AI assign effects
		setAssigning(true);
		setAssignStatus('AI analyzing script...');
		try {
			const resp = await fetch('/api/assign-effects', {
				method: 'POST',
				headers: {'Content-Type': 'application/json'},
				body: JSON.stringify({pages: pages.map((p) => ({text: p.text, startMs: p.startMs, durationMs: p.durationMs}))}),
			});
			if (resp.ok) {
				const {assignments} = await resp.json();
				const updated = [...pages];
				for (const a of assignments) {
					if (a.pageIndex >= 0 && a.pageIndex < updated.length && EFFECT_TYPES.includes(a.effectType)) {
						updated[a.pageIndex] = {...updated[a.pageIndex], effectType: a.effectType};
					}
				}
				setCaptionPages(updated);
				setAssignStatus(`AI assigned ${assignments.length} effects`);
			} else {
				const err = await resp.json();
				setAssignStatus(`AI failed: ${err.error}`);
			}
		} catch (e) {
			setAssignStatus('AI failed: ' + (e instanceof Error ? e.message : 'unknown'));
		} finally {
			setAssigning(false);
		}
	}, [scriptText]);

	// Change effect for a specific page
	const setPageEffect = useCallback((pageIndex: number, effectType: EffectType) => {
		setCaptionPages((prev) => prev.map((p, i) => i === pageIndex ? {...p, effectType} : p));
	}, []);

	// Export
	const handleExport = useCallback(async () => {
		if (captionPages.length === 0) return;
		setExporting(true);
		setExportProgress('Preparing...');
		try {
			const {blob, filename} = await exportVideo(
				{
					templateId: 'SubEffectPro',
					mediaFields: [],
					durationInFrames: duration,
					compositionWidth: compWidth,
					compositionHeight: compHeight,
					videoSrc: '',
					audioSrc: '',
					renderMode: 'render',
					playbackRate: 100,
					captionPages,
					captionFontSize,
					captionBaseColor,
					captionStrokeColor,
					captionStrokeWidth,
					captionPositionY,
				},
				(progress, message) => setExportProgress(message || `${(progress * 100).toFixed(0)}%`),
			);
			const url = URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = filename;
			a.click();
			URL.revokeObjectURL(url);
		} catch (err) {
			setExportProgress(err instanceof Error ? err.message : 'Export failed');
		} finally {
			setExporting(false);
		}
	}, [duration, compWidth, compHeight, captionPages, captionFontSize, captionBaseColor, captionStrokeColor, captionStrokeWidth, captionPositionY]);

	const inputProps = useMemo(() => ({
		videoSrc: '',
		audioSrc: '',
		renderMode: 'preview' as const,
		playbackRate: 100,
		captionPages,
		captionFontSize,
		captionBaseColor,
		captionStrokeColor,
		captionStrokeWidth,
		captionPositionY,
	}), [captionPages, captionFontSize, captionBaseColor, captionStrokeColor, captionStrokeWidth, captionPositionY]);

	// Current active page index for timeline highlight
	const currentTimeMs = (currentFrame / FPS) * 1000;
	const activePageIndex = captionPages.findIndex((page, idx) => {
		const pageEnd = idx < captionPages.length - 1 ? captionPages[idx + 1].startMs : page.startMs + page.durationMs;
		return currentTimeMs >= page.startMs && currentTimeMs < pageEnd;
	});

	return (
		<section className="h-screen pt-16 flex flex-col overflow-hidden">
			{/* Top bar */}
			<div className="flex items-center justify-between px-5 py-2 border-b border-[var(--border-subtle)] shrink-0">
				<div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
					<span className="text-[var(--text-primary)] font-medium">Sub Effect Pro</span>
					<span className="text-[var(--accent-cyan)]">Smart Subtitle Animations</span>
				</div>
				<button
					onClick={handleExport}
					disabled={captionPages.length === 0 || exporting}
					className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold text-xs hover:scale-105 transition-transform disabled:opacity-40 disabled:hover:scale-100"
				>
					{exporting ? (
						<>
							<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="animate-spin"><circle cx="12" cy="12" r="10" strokeDasharray="32" strokeDashoffset="12" /></svg>
							{exportProgress || 'Exporting...'}
						</>
					) : (
						<>
							<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
							Export Video
						</>
					)}
				</button>
			</div>

			<div className="flex-1 flex min-h-0">
				{/* LEFT: Controls panel */}
				<div className="w-72 shrink-0 bg-[var(--bg-card)] border-r border-[var(--border-subtle)] overflow-y-auto">
					<div className="p-3 space-y-3">
						{/* Script Input */}
						<Section title="Script">
							<textarea
								value={scriptText}
								onChange={(e) => setScriptText(e.target.value)}
								placeholder={'每行一句字幕，例如：\n敢于筛选\n属于自己的圈子\n砰！就是这么简单'}
								className="w-full h-40 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-sm p-3 resize-none focus:outline-none focus:border-[var(--accent-violet)]/60 placeholder:text-[var(--text-muted)]/50"
							/>
							<button
								onClick={handleGenerate}
								disabled={!scriptText.trim() || assigning}
								className="w-full mt-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white hover:opacity-90 transition-opacity disabled:opacity-40"
							>
								{assigning ? 'AI Assigning...' : 'Generate & Auto-Assign'}
							</button>
							{assignStatus && !assigning && (
								<p className="text-[10px] text-[var(--text-muted)] mt-1.5">{assignStatus}</p>
							)}
							{captionPages.length > 0 && !assigning && (
								<p className="text-[11px] text-green-400 mt-1">
									{captionPages.length} sentences ready
								</p>
							)}
						</Section>

						{/* Aspect Ratio */}
						<Section title="Layout">
							<label className="text-[11px] text-[var(--text-muted)] mb-1 block">Aspect Ratio</label>
							<div className="grid grid-cols-2 gap-1.5">
								{(Object.keys(RATIOS) as RatioKey[]).map((key) => (
									<button
										key={key}
										onClick={() => setRatio(key)}
										className={`px-2 py-2 rounded-lg text-[10px] font-medium transition-all ${
											ratio === key
												? 'bg-[var(--accent-violet)]/20 text-[var(--accent-violet)] border border-[var(--accent-violet)]/40'
												: 'bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
										}`}
									>
										<div>{RATIOS[key].label}</div>
										<div className="text-[9px] opacity-60">{RATIOS[key].desc}</div>
									</button>
								))}
							</div>
						</Section>

						{/* Style Controls */}
						<Section title="Style">
							<div className="space-y-3">
								<SliderControl label="Font Size" value={captionFontSize} min={30} max={150} onChange={setCaptionFontSize} />
								<ColorControl label="Text Color" value={captionBaseColor} onChange={setCaptionBaseColor} />
								<ColorControl label="Stroke Color" value={captionStrokeColor} onChange={setCaptionStrokeColor} />
								<SliderControl label="Stroke Width" value={captionStrokeWidth} min={0} max={20} onChange={setCaptionStrokeWidth} />
								<SliderControl label="Position Y (%)" value={captionPositionY} min={10} max={90} onChange={setCaptionPositionY} />
							</div>
						</Section>
					</div>
				</div>

				{/* CENTER: Preview + timeline */}
				<div className="flex-1 flex flex-col bg-[#0a0a0f] min-w-0">
					<div className="flex-1 flex items-center justify-center p-3 min-h-0">
						<div className="w-full" style={{maxWidth: `calc((100vh - 320px) * ${compWidth} / ${compHeight})`}}>
							<div className="overflow-hidden border border-[var(--border-subtle)] shadow-2xl rounded-2xl relative">
								<Player
									ref={playerRef}
									component={SubEffectComposition as never}
									inputProps={inputProps as never}
									durationInFrames={duration}
									compositionWidth={compWidth}
									compositionHeight={compHeight}
									fps={FPS}
									style={{width: '100%', aspectRatio: `${compWidth}/${compHeight}`}}
									loop
									autoPlay
								/>
							</div>
						</div>
					</div>

					{/* Transport */}
					<div className="shrink-0 px-4 pb-1 pt-1 relative z-10">
						<input type="range" min={0} max={duration - 1} value={currentFrame} onChange={(e) => { const f = Number(e.target.value); playerRef.current?.seekTo(f); setCurrentFrame(f); }} className="w-full h-1 accent-[var(--accent-violet)] cursor-pointer" />
						<div className="flex items-center gap-2 mt-1">
							<button onClick={() => { if (playing) playerRef.current?.pause(); else playerRef.current?.play(); }} className="w-7 h-7 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)] hover:text-white transition-colors">
								{playing ? <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></svg> : <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21" /></svg>}
							</button>
							<span className="text-[11px] text-[var(--text-muted)] font-mono">{fmt(currentFrame)} / {fmt(duration)}</span>
						</div>
					</div>

					{/* Sentence Timeline */}
					{captionPages.length > 0 && (
						<div className="shrink-0 border-t border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-x-auto">
							<div className="flex gap-1 p-2 min-w-max">
								{captionPages.map((page, idx) => (
									<div
										key={idx}
										className={`flex flex-col gap-1 px-2.5 py-1.5 rounded-lg border cursor-pointer transition-all min-w-[140px] max-w-[220px] ${
											idx === activePageIndex
												? 'border-[var(--accent-violet)] bg-[var(--accent-violet)]/10'
												: 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] hover:border-[var(--text-muted)]'
										}`}
										onClick={() => {
											const targetFrame = Math.round((page.startMs / 1000) * FPS);
											playerRef.current?.seekTo(targetFrame);
											setCurrentFrame(targetFrame);
										}}
									>
										<span className="text-[10px] text-[var(--text-muted)] font-mono">
											{fmt(Math.round((page.startMs / 1000) * FPS))}
										</span>
										<span className="text-[11px] text-[var(--text-primary)] truncate">{page.text}</span>
										<select
											value={page.effectType}
											onChange={(e) => setPageEffect(idx, e.target.value as EffectType)}
											onClick={(e) => e.stopPropagation()}
											className="text-[10px] bg-[var(--bg-primary)] border border-[var(--border-subtle)] rounded px-1 py-0.5 text-[var(--text-secondary)] cursor-pointer"
										>
											{EFFECT_TYPES.map((et) => (
												<option key={et} value={et}>{EFFECT_LABELS[et]}</option>
											))}
										</select>
									</div>
								))}
							</div>
						</div>
					)}
				</div>
			</div>
		</section>
	);
}

/* ── Inline helper components ── */

function Section({title, children}: {title: string; children: React.ReactNode}) {
	return (
		<div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/50 p-4">
			<h3 className="text-xs font-semibold text-[var(--text-primary)] mb-3">{title}</h3>
			{children}
		</div>
	);
}

function SliderControl({label, value, min, max, step, onChange}: {label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void}) {
	return (
		<div>
			<div className="flex justify-between items-center mb-1">
				<label className="text-[11px] text-[var(--text-muted)]">{label}</label>
				<span className="text-[10px] text-[var(--text-muted)] font-mono">{value}</span>
			</div>
			<input type="range" min={min} max={max} step={step ?? 1} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full h-1 bg-[var(--bg-secondary)] rounded-full appearance-none cursor-pointer accent-[var(--accent-violet)]" />
		</div>
	);
}

function ColorControl({label, value, onChange}: {label: string; value: string; onChange: (v: string) => void}) {
	return (
		<div className="flex items-center justify-between">
			<label className="text-[11px] text-[var(--text-muted)]">{label}</label>
			<input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="w-8 h-6 rounded border border-[var(--border-subtle)] cursor-pointer bg-transparent" />
		</div>
	);
}
