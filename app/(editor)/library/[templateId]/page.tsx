'use client';

import {Player, type PlayerRef} from '@remotion/player';
import Link from 'next/link';
import {useCallback, useEffect, useMemo, useReducer, useRef, useState} from 'react';
import {useParams, useRouter} from 'next/navigation';
import {registry} from '@/remotion/registry';
import {UploadBox, NumInput, Slider, SectionHeader, ColorPicker, TextInput, TextArea, TableEditorModal, TimecodeInput, VideoTrimControl} from '@/components/editor';
import type {EditorControl} from '@/remotion/types';
import {exportVideo, isElectron} from '@/lib/export-client';

/* ── State reducer ── */
type Action = {type: 'set'; key: string; value: unknown} | {type: 'reset'; defaults: Record<string, unknown>};
function propsReducer(state: Record<string, unknown>, action: Action): Record<string, unknown> {
	if (action.type === 'set') return {...state, [action.key]: action.value};
	if (action.type === 'reset') return {...state, ...action.defaults};
	return state;
}

/* ── Control renderer ── */
function RenderControl({ctrl, state, set, fps}: {ctrl: EditorControl; state: Record<string, unknown>; set: (key: string, value: unknown) => void; fps: number}) {
	const val = state[ctrl.propKey];

	switch (ctrl.type) {
		case 'text':
			return <TextInput label={ctrl.label} value={(val as string) || ''} onChange={(v) => set(ctrl.propKey, v)} />;
		case 'textarea':
			return <TextArea label={ctrl.label} value={(val as string) || ''} onChange={(v) => set(ctrl.propKey, v)} />;
		case 'upload':
			return <UploadBox label={ctrl.label} value={(val as string) || ''} onUpload={(url) => set(ctrl.propKey, url)} onClear={() => set(ctrl.propKey, '')} accept={ctrl.accept} />;
		case 'slider': {
			// Special handling for noise speed (stored as decimal, displayed as integer)
			const isNoiseSpeed = ctrl.propKey === 'bgNoiseSpeed';
			const rawVal = (val as number) ?? (isNoiseSpeed ? 0.01 : ctrl.min ?? 0);
			const displayVal = isNoiseSpeed ? Math.round(rawVal * 1000) : rawVal;
			return <Slider label={ctrl.label} value={displayVal} min={ctrl.min ?? 0} max={ctrl.max ?? 100} step={ctrl.step} onChange={(v) => set(ctrl.propKey, isNoiseSpeed ? v / 1000 : v)} suffix={ctrl.suffix} />;
		}
		case 'number':
			return <NumInput label={ctrl.label} value={val as number} onChange={(v) => set(ctrl.propKey, v)} step={ctrl.step} suffix={ctrl.suffix} />;
		case 'color':
			return <ColorPicker label={ctrl.label} value={(val as string) || '#000000'} onChange={(v) => set(ctrl.propKey, v)} />;
		case 'color-grid':
			return (
				<div className="grid grid-cols-5 gap-1.5">
					{ctrl.options?.map((opt) => (
						<button key={opt.value} onClick={() => set(ctrl.propKey, opt.value)} className={`w-full aspect-square rounded-lg border-2 transition-all ${val === opt.value ? 'border-[var(--accent-violet)] scale-110' : 'border-transparent hover:border-[var(--text-muted)]'}`} style={{backgroundColor: opt.value}} />
					))}
				</div>
			);
		case 'gradient-picker':
			return (
				<div className="grid grid-cols-3 gap-1.5">
					{ctrl.options?.map((opt) => (
						<button key={opt.value} onClick={() => set(ctrl.propKey, opt.value)} className={`w-full aspect-video rounded-lg border-2 transition-all ${val === opt.value ? 'border-[var(--accent-violet)] scale-105' : 'border-transparent hover:border-[var(--text-muted)]'}`} style={{background: opt.value}} />
					))}
				</div>
			);
		case 'select':
			return (
				<div className="grid grid-cols-2 gap-1.5">
					{ctrl.options?.map((opt) => (
						<button key={opt.value} onClick={() => set(ctrl.propKey, opt.value)} className={`px-2 py-2 rounded-xl text-[10px] font-medium transition-all ${val === opt.value ? 'bg-[var(--accent-violet)]/20 text-[var(--accent-violet)] border border-[var(--accent-violet)]/40' : 'bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}>
							{opt.label ?? opt.value}
						</button>
					))}
				</div>
			);
		case 'timecode':
			return <TimecodeInput label={ctrl.label} value={(val as number) ?? 0} fps={fps} onChange={(v) => set(ctrl.propKey, v)} />;
		case 'table-editor':
			return <TableEditorButton ctrl={ctrl} state={state} set={set} />;
		case 'videoTrim':
			return <VideoTrimControl
				label={ctrl.label}
				startValue={(val as number) ?? 0}
				endValue={(state[ctrl.endPropKey ?? ''] as number) ?? 0}
				videoUrl={(state[ctrl.videoPropKey ?? ''] as string) || ''}
				onStartChange={(v) => set(ctrl.propKey, v)}
				onEndChange={(v) => { if (ctrl.endPropKey) set(ctrl.endPropKey, v); }}
			/>;
		case 'videoMute':
			return (
				<label className="flex items-center gap-2 cursor-pointer py-1">
					<input
						type="checkbox"
						checked={!!(val as boolean)}
						onChange={(e) => set(ctrl.propKey, e.target.checked)}
						className="w-3.5 h-3.5 rounded border border-[var(--border-subtle)] accent-[var(--accent-violet)]"
					/>
					<span className="text-[11px] text-[var(--text-secondary)]">{ctrl.label}</span>
				</label>
			);
		default:
			return null;
	}
}

/* ── Table editor button (needs own state for modal) ── */
function TableEditorButton({ctrl, state, set}: {ctrl: EditorControl; state: Record<string, unknown>; set: (key: string, value: unknown) => void}) {
	const [open, setOpen] = useState(false);
	const headers = (state[ctrl.headersPropKey ?? 'tableHeaders'] as string) || '';
	const data = (state[ctrl.propKey] as string) || '';
	const rowCount = data.split('\n').filter((l) => l.trim()).length;

	return (
		<>
			<div>
				<label className="block text-[10px] font-medium text-[var(--text-muted)] mb-1">{ctrl.label}</label>
				<button
					onClick={() => setOpen(true)}
					className="w-full px-3 py-2.5 rounded-lg text-xs font-medium bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-violet)] transition-all flex items-center justify-between"
				>
					<span className="flex items-center gap-2">
						<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
							<rect x="3" y="3" width="18" height="18" rx="1" />
							<line x1="3" y1="9" x2="21" y2="9" />
							<line x1="3" y1="15" x2="21" y2="15" />
							<line x1="9" y1="3" x2="9" y2="21" />
						</svg>
						编辑表格
					</span>
					<span className="text-[10px] text-[var(--text-muted)]">{rowCount} 行</span>
				</button>
			</div>
			{open && (
				<TableEditorModal
					headers={headers}
					data={data}
					onSave={(h, d) => {
						if (ctrl.headersPropKey) set(ctrl.headersPropKey, h);
						set(ctrl.propKey, d);
					}}
					onClose={() => setOpen(false)}
				/>
			)}
		</>
	);
}

/* ── Conditional control visibility for bg tab ── */
function shouldShowControl(ctrl: EditorControl, state: Record<string, unknown>): boolean {
	const bgType = state.bgType as string | undefined;
	if (!bgType) return true;

	// Color controls only when bgType === 'color'
	if ((ctrl.type === 'color' || ctrl.type === 'color-grid') && ctrl.propKey === 'bgColor') return bgType === 'color';
	// Gradient picker for bgGradient only when bgType === 'gradient'
	if (ctrl.type === 'gradient-picker' && ctrl.propKey === 'bgGradient') return bgType === 'gradient';
	// Noise controls only when bgType === 'noise'
	if (ctrl.propKey === 'bgNoiseSpeed' || ctrl.propKey === 'bgNoiseColor1' || ctrl.propKey === 'bgNoiseColor2') return bgType === 'noise';
	// Video upload only when bgType === 'video'
	if (ctrl.propKey === 'bgVideoSrc') return bgType === 'video';

	// Table style: hide individual color controls when using a preset
	const tableStyle = state.tableStyle as string | undefined;
	if (tableStyle && tableStyle !== 'custom') {
		const styleProps = ['headerBg', 'headerColor', 'rowBg1', 'rowBg2', 'rowColor', 'borderColor', 'firstRowColor'];
		if (styleProps.includes(ctrl.propKey)) return false;
	}

	return true;
}

export default function TemplateEditorPage() {
	const params = useParams();
	const router = useRouter();
	const templateId = params.templateId as string;
	const template = registry[templateId];

	const [state, dispatch] = useReducer(propsReducer, template?.defaultProps ?? {});
	const set = useCallback((key: string, value: unknown) => dispatch({type: 'set', key, value}), []);

	const [activeTab, setActiveTab] = useState<string | null>(template?.editorConfig.tabs[0]?.id ?? null);
	const [activePanel, setActivePanel] = useState<string | null>(null);

	const playerRef = useRef<PlayerRef>(null);
	const [playing, setPlaying] = useState(true);
	const [currentFrame, setCurrentFrame] = useState(0);
	const [duration, setDuration] = useState(template?.defaultDuration ?? 300);
	const [rawMediaFrames, setRawMediaFrames] = useState(0); // original video frames (before speed)
	const [rawMainFrames, setRawMainFrames] = useState(0);   // first media's raw frames
	const [exporting, setExporting] = useState(false);
	const [exportProgress, setExportProgress] = useState('');

	const fps = template?.fps ?? 30;
	const playbackRate = (state.playbackRate as number) || 100;
	const fmt = (f: number) => { const totalMs = Math.round(f / fps * 1000); const s = Math.floor(totalMs / 1000); const ms = totalMs % 1000; return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}.${Math.floor(ms / 100)}`; };
	const fmtStopwatch = (f: number) => { const totalMs = Math.round(f / fps * 1000); const s = Math.floor(totalMs / 1000); const ms = totalMs % 1000; return `${s}.${ms.toString().padStart(3, '0')}`; };

	// Duration from clip durations (e.g. Rapid Montage)
	const clipDurationFields = template?.durationFromClips;
	useEffect(() => {
		if (!template || !clipDurationFields?.length) return;
		let totalSec = 0;
		for (const {durationProp, mediaProp} of clipDurationFields) {
			const src = state[mediaProp] as string;
			if (!src) continue;
			const dur = (state[durationProp] as number) || 0;
			totalSec += dur;
		}
		if (totalSec > 0) {
			const frames = Math.max(1, Math.ceil(totalSec * fps));
			setDuration(frames);
		} else {
			setDuration(template.defaultDuration);
		}
	}, [template, clipDurationFields, fps, ...(clipDurationFields?.flatMap(({durationProp, mediaProp}) => [state[durationProp], state[mediaProp]]) ?? [])]);

	// Auto-detect raw duration from uploaded media
	useEffect(() => {
		if (!template) return;
		// Skip standard media duration detection when using clip-based duration
		if (clipDurationFields?.length) return;
		const mediaSrcs = template.mediaFields
			.filter((k) => k !== 'bgVideoSrc')
			.map((k) => state[k] as string)
			.filter(Boolean);

		if (mediaSrcs.length === 0) {
			setRawMediaFrames(0);
			setRawMainFrames(0);
			set('mainDurationInFrames', 0);
			setDuration(template.defaultDuration);
			return;
		}

		let mainFrames = 0;
		let minFrames = Infinity;
		let loaded = 0;
		const total = mediaSrcs.length;

		const IMAGE_RE = /\.(jpe?g|png|gif|webp|bmp|svg|avif|tiff?)(\?|$)/i;
		const tempVideos: HTMLVideoElement[] = [];
		mediaSrcs.forEach((src, i) => {
			// Images have no duration — count them as loaded but don't measure
			if (IMAGE_RE.test(src)) {
				loaded++;
				if (loaded === total) {
					setRawMainFrames(mainFrames);
					setRawMediaFrames(minFrames === Infinity ? mainFrames : minFrames);
				}
				return;
			}
			const video = document.createElement('video');
			video.preload = 'metadata';
			video.src = src;
			tempVideos.push(video);
			video.onloadedmetadata = () => {
				const dur = video.duration;
				const frames = (isFinite(dur) && dur > 0) ? Math.ceil(dur * fps) : 0;
				if (i === 0) mainFrames = frames;
				if (frames > 0) minFrames = Math.min(minFrames, frames);
				loaded++;
				if (loaded === total) {
					setRawMainFrames(mainFrames);
					setRawMediaFrames(minFrames === Infinity ? mainFrames : minFrames);
				}
			};
		});
		return () => {
			tempVideos.forEach((v) => { v.onloadedmetadata = null; v.src = ''; v.load(); });
		};
	}, [template, ...((template?.mediaFields ?? []).map((k) => state[k]))]);

	// Recalculate effective duration when raw frames or playbackRate change
	useEffect(() => {
		if (rawMediaFrames <= 0) return;
		const rate = Math.max(playbackRate, 25) / 100;
		const effectiveMain = Math.ceil(rawMainFrames / rate);
		const effectiveMax = Math.ceil(rawMediaFrames / rate);
		set('mainDurationInFrames', effectiveMain);
		setDuration(Math.max(effectiveMax, 30));
	}, [rawMediaFrames, rawMainFrames, playbackRate]);

	// Player event listeners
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

	// Memoize inputProps so the Player doesn't re-render the composition on every frameupdate
	const inputProps = useMemo(() => ({...state, renderMode: 'preview' as const}), [state]);

	// Upload blob to server
	const uploadToServer = useCallback(async (blobUrl: string, name: string): Promise<string> => {
		const resp = await fetch(blobUrl);
		const blob = await resp.blob();
		const form = new FormData();
		form.append('file', blob, name);
		const res = await fetch('/api/upload', {method: 'POST', body: form});
		const data = await res.json();
		if (!res.ok) throw new Error(data.error || 'Upload failed');
		return data.url;
	}, []);

	// Export
	const handleExport = useCallback(async () => {
		if (!template) return;

		setExporting(true);
		setExportProgress('准备导出...');

		try {
			// Upload all media fields (needed for both Electron IPC and Web)
			const serverUrls: Record<string, string> = {};
			for (const field of template.mediaFields) {
				const src = state[field] as string;
				if (src) {
					// Skip re-uploading if already a server URL
					if (src.startsWith('/uploads/')) {
						serverUrls[field] = src;
						continue;
					}
					const hashName = src.includes('#') ? decodeURIComponent(src.split('#').pop()!) : '';
					const ext = hashName ? hashName.split('.').pop() : 'mp4';
					setExportProgress(`上传 ${field}...`);
					serverUrls[field] = await uploadToServer(src, `${field}.${ext}`);
				} else {
					serverUrls[field] = '';
				}
			}

			setExportProgress('渲染中（请稍候）...');

			console.log('[Export] STATE score keys:', Object.keys(state).filter(k => k.startsWith('score')).map(k => `${k}="${state[k]}"`).join(', '));
			console.log('[Export] STATE all keys:', Object.keys(state).length);
			const exportProps = {
				templateId: template.id,
				mediaFields: template.mediaFields,
				...state,
				...serverUrls,
				durationInFrames: duration,
			};
			console.log('[Export] FINAL score1:', (exportProps as Record<string, unknown>).score1, '| home1:', (exportProps as Record<string, unknown>).home1);

			const {blob, filename} = await exportVideo(
				exportProps,
				isElectron() ? (_progress, message) => setExportProgress(message) : undefined,
			);

			setExportProgress('下载中...');
			const url = URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = filename;
			document.body.appendChild(a);
			a.click();
			setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 1000);
			setExportProgress('完成！');
		} catch (err) {
			console.error('Export error:', err);
			const msg = err instanceof Error ? err.message : (typeof err === 'string' ? err : JSON.stringify(err));
			alert('导出失败: ' + msg);
		}
		setTimeout(() => { setExporting(false); setExportProgress(''); }, 1500);
	}, [template, state, duration, uploadToServer]);

	if (!template) {
		return (
			<section className="h-screen pt-16 flex items-center justify-center">
				<div className="text-center">
					<h2 className="text-xl font-semibold text-[var(--text-primary)] mb-2">Template not found</h2>
					<p className="text-[var(--text-muted)] text-sm mb-4">No template with ID &quot;{templateId}&quot;</p>
					<Link href="/library" className="text-[var(--accent-violet)] text-sm hover:underline">Back to Library</Link>
				</div>
			</section>
		);
	}

	const {editorConfig} = template;
	const activeTabConfig = editorConfig.tabs.find((t) => t.id === activeTab);

	return (
		<section className="h-screen pt-16 flex flex-col overflow-hidden">
			{/* Top bar */}
			<div className="flex items-center justify-between px-5 py-2 border-b border-[var(--border-subtle)] shrink-0">
				<div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
					<button onClick={() => router.back()} className="inline-flex items-center gap-1 hover:text-[var(--text-secondary)] transition-colors">
						<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
						Back
					</button>
					<span>/</span>
					<span className="text-[var(--text-primary)] font-medium">{template.name}</span>
				</div>
				<div className="flex items-center gap-2">
					<button
						onClick={() => {
							const playerEl = document.querySelector('[data-remotion-player]')?.querySelector('div') as HTMLElement | null;
							if (playerEl) {
								import('html-to-image').then(({toPng}) => {
									toPng(playerEl, {quality: 1, pixelRatio: 2}).then((dataUrl) => {
										const a = document.createElement('a');
										a.href = dataUrl;
										a.download = `${templateId}-export.png`;
										a.click();
									});
								}).catch(() => {
									// Fallback: capture from player ref
									playerRef.current?.pause();
									const el = document.querySelector('[style*="aspect-ratio"]') as HTMLElement;
									if (el) {
										const c = document.createElement('canvas');
										c.width = template.ratio.width;
										c.height = template.ratio.height;
										const ctx = c.getContext('2d');
										if (ctx) {
											// Simple screenshot fallback
											alert('Install html-to-image for PNG export: npm i html-to-image');
										}
									}
								});
							}
						}}
						className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] text-xs hover:text-[var(--text-primary)] hover:border-[var(--accent-violet)] transition-all"
					>
						<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="M21 15l-5-5L5 21" /></svg>
						Export Image
					</button>
					<button
						onClick={handleExport}
						disabled={exporting}
						className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white font-semibold text-xs hover:scale-105 transition-transform disabled:opacity-40 disabled:hover:scale-100"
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
			</div>

			<div className="flex-1 flex min-h-0">
				{/* LEFT: Icon strip */}
				<div className="w-16 shrink-0 bg-[#111118] border-r border-[var(--border-subtle)] flex flex-col items-center pt-2 gap-1">
					{editorConfig.tabs.map((tab) => (
						<button
							key={tab.id}
							onClick={() => setActiveTab((prev) => prev === tab.id ? null : tab.id)}
							className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all ${
								activeTab === tab.id
									? 'bg-[var(--accent-violet)]/20 text-[var(--accent-violet)]'
									: 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5'
							}`}
						>
							{tab.icon}
							<span className="text-[9px] font-medium">{tab.label}</span>
						</button>
					))}
				</div>

				{/* LEFT: Expandable panel */}
				{activeTab && activeTabConfig && (
					<div className="w-64 shrink-0 bg-[var(--bg-card)] border-r border-[var(--border-subtle)] overflow-y-auto">
						<div className="p-3 space-y-3">
							<SectionHeader title={activeTabConfig.label} onReset={activeTabConfig.resetDefaults ? () => dispatch({type: 'reset', defaults: activeTabConfig.resetDefaults!}) : undefined} />
							{activeTabConfig.controls
								.filter((ctrl) => shouldShowControl(ctrl, state))
								.map((ctrl) => (
									<RenderControl key={`${ctrl.propKey}-${ctrl.type}`} ctrl={ctrl} state={state} set={set} fps={fps} />
								))}
						</div>
					</div>
				)}

				{/* CENTER: Video player */}
				<div className="flex-1 flex flex-col bg-[#0a0a0f] min-w-0">
					<div className="flex-1 flex items-center justify-center p-3 min-h-0">
						<div className="w-full" style={{maxWidth: `calc((100vh - 220px) * ${template.ratio.width} / ${template.ratio.height})`}}>
							<div className="overflow-hidden border border-[var(--border-subtle)] shadow-2xl relative">
								<Player
									ref={playerRef}
									component={template.component}
									inputProps={inputProps as Record<string, unknown>}
									durationInFrames={duration}
									fps={fps}
									compositionWidth={template.ratio.width}
									compositionHeight={template.ratio.height}
									style={{width: '100%', aspectRatio: `${template.ratio.width}/${template.ratio.height}`}}
									autoPlay
									loop
									acknowledgeRemotionLicense
								/>
								{/* Stopwatch overlay */}
								<div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/60 backdrop-blur-sm pointer-events-none z-10">
									<span className="text-white font-mono text-xs font-bold tabular-nums">{fmtStopwatch(currentFrame)}s</span>
								</div>
							</div>
						</div>
					</div>
					{/* Transport */}
					<div className="shrink-0 px-4 pb-3 pt-1 relative z-10">
						<input type="range" min={0} max={duration - 1} value={currentFrame} onChange={(e) => { const f = Number(e.target.value); playerRef.current?.seekTo(f); setCurrentFrame(f); }} className="w-full h-1 accent-[var(--accent-violet)] cursor-pointer" />
						<div className="flex items-center gap-2 mt-1.5">
							<button onClick={() => { if (playing) playerRef.current?.pause(); else playerRef.current?.play(); }} className="w-7 h-7 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)] hover:text-white transition-colors">
								{playing ? <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></svg> : <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21" /></svg>}
							</button>
							<span className="text-[11px] text-[var(--text-muted)] font-mono">{fmt(currentFrame)} / {fmt(duration)}</span>
						</div>
					</div>
				</div>

				{/* RIGHT: Panels */}
				<div className="w-72 shrink-0 border-l border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-y-auto">
					<div className="p-1">
						{editorConfig.panels.map((panel) => (
							<div key={panel.id}>
								<button
									onClick={() => setActivePanel((prev) => prev === panel.id ? null : panel.id)}
									className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all ${activePanel === panel.id ? 'bg-[var(--accent-violet)]/10 text-[var(--accent-violet)]' : 'text-[var(--text-primary)] hover:bg-white/5'}`}
								>
									<div className="flex items-center gap-2">
										{panel.icon}
										<span className="text-xs font-semibold">{panel.label}</span>
									</div>
									<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={`transition-transform ${activePanel === panel.id ? 'rotate-180' : ''}`}><path d="M6 9l6 6 6-6" /></svg>
								</button>
								{activePanel === panel.id && (
									<div className="px-3 pb-3 pt-1 space-y-2">
										{panel.resetDefaults && (
											<div className="flex justify-end">
												<button onClick={() => dispatch({type: 'reset', defaults: panel.resetDefaults!})} className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors text-[10px] flex items-center gap-1">
													<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 4v6h6" /><path d="M3.51 15a9 9 0 105.42-8.77L1 10" /></svg>
													重置
												</button>
											</div>
										)}
										{panel.controls.map((ctrl) => (
											<RenderControl key={`${ctrl.propKey}-${ctrl.type}`} ctrl={ctrl} state={state} set={set} fps={fps} />
										))}
									</div>
								)}
							</div>
						))}
					</div>
				</div>
			</div>
		</section>
	);
}
