'use client';

import {Player, type PlayerRef} from '@remotion/player';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {useParams, useRouter} from 'next/navigation';
import {UploadBox} from '@/components/editor/UploadBox';
import {TikTokSubtitle} from '@/remotion/compositions/TikTokSubtitle';
import {whisperToCaptions, buildTikTokPages, splitLongPages, type WhisperResult} from '@/lib/caption-utils';
import {transcribeVideo} from '@/lib/transcribe-client';
import {exportVideo} from '@/lib/export-client';
import {extractKeywords} from '@/lib/keywords-client';
import type {TikTokPage} from '@remotion/captions';

const FPS = 30;

const RATIOS = {
	'9:16': {width: 1080, height: 1920, label: '9:16', desc: 'TikTok / Reels'},
	'16:9': {width: 1920, height: 1080, label: '16:9', desc: 'YouTube / 横屏'},
} as const;
type RatioKey = keyof typeof RATIOS;

const MODELS = ['tiny', 'base', 'small', 'medium', 'large-v3'] as const;

const STYLE_DEFAULTS: Record<string, {highlightColor: string; baseColor?: string; positionY?: number; strokeWidth?: number; fontSize?: number}> = {
	classic: {highlightColor: '#00FF00'},
	hormozi: {highlightColor: '#00FFFF'},
	template: {highlightColor: '#06B6D4', baseColor: '#F0E0CC', positionY: 35, strokeWidth: 0, fontSize: 120},
};

export default function SubtitleEditorPage() {
	const params = useParams();
	const router = useRouter();
	const styleParam = params.style as string;

	// Validate style param
	useEffect(() => {
		if (styleParam !== 'classic' && styleParam !== 'hormozi' && styleParam !== 'template') {
			router.replace('/subtitle');
		}
	}, [styleParam, router]);

	const playerRef = useRef<PlayerRef>(null);

	// Video / audio state
	const [videoUrl, setVideoUrl] = useState('');
	const [audioUrl, setAudioUrl] = useState('');
	const [duration, setDuration] = useState(900); // frames
	const [ratio, setRatio] = useState<RatioKey>('9:16');
	const {width: compWidth, height: compHeight} = RATIOS[ratio];

	// Transport state
	const [currentFrame, setCurrentFrame] = useState(0);
	const [playing, setPlaying] = useState(true);

	// Transcription state
	const [model, setModel] = useState<string>('base');
	const [transcribing, setTranscribing] = useState(false);
	const [transcribeProgress, setTranscribeProgress] = useState(0);
	const [whisperResult, setWhisperResult] = useState<WhisperResult | null>(null);
	const [captionPages, setCaptionPages] = useState<TikTokPage[]>([]);
	const [captionKeywords, setCaptionKeywords] = useState<string[]>([]);
	const [transcribeError, setTranscribeError] = useState('');
	const [transcribeStatus, setTranscribeStatus] = useState('');
	const [keywordStatus, setKeywordStatus] = useState('');

	// Style state — initialize from URL param
	const [captionStyleType, setCaptionStyleType] = useState<'classic' | 'hormozi' | 'template'>(
		styleParam === 'hormozi' ? 'hormozi' : styleParam === 'template' ? 'template' : 'classic'
	);
	const styleDefaults = STYLE_DEFAULTS[styleParam] ?? STYLE_DEFAULTS.classic;
	const [captionFontSize, setCaptionFontSize] = useState(styleDefaults.fontSize ?? 80);
	const [captionHighlightColor, setCaptionHighlightColor] = useState(
		styleDefaults.highlightColor ?? '#00FF00'
	);
	const [captionBaseColor, setCaptionBaseColor] = useState(styleDefaults.baseColor ?? '#FFFFFF');
	const [captionStrokeColor, setCaptionStrokeColor] = useState('#000000');
	const [captionStrokeWidth, setCaptionStrokeWidth] = useState(styleDefaults.strokeWidth ?? 8);
	const [captionPositionY, setCaptionPositionY] = useState(styleDefaults.positionY ?? 70);
	const [captionShadowBlur, setCaptionShadowBlur] = useState(12);
	const [sentenceMode, setSentenceMode] = useState(false);
	const [captionKeywordScale, setCaptionKeywordScale] = useState(1.15);
	const [captionKeywordThreshold, setCaptionKeywordThreshold] = useState(0.92);
	const [captionAnimationType, setCaptionAnimationType] = useState<'bounce' | 'scale' | 'none'>('bounce');

	// Export state
	const [exporting, setExporting] = useState(false);
	const [exportProgress, setExportProgress] = useState('');

	// Time formatting helper
	const fmt = (f: number) => { const totalMs = Math.round(f / FPS * 1000); const s = Math.floor(totalMs / 1000); const ms = totalMs % 1000; return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}.${Math.floor(ms / 100)}`; };

	// Auto-detect media duration (video or audio)
	useEffect(() => {
		const src = videoUrl || audioUrl;
		if (!src) return;
		const el = videoUrl ? document.createElement('video') : document.createElement('audio');
		el.src = src;
		el.onloadedmetadata = () => {
			const frames = Math.max(1, Math.ceil(el.duration * FPS));
			setDuration(frames);
		};
	}, [videoUrl, audioUrl]);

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

	// Convert whisper result to caption pages
	useEffect(() => {
		if (!whisperResult) {
			setCaptionPages([]);
			return;
		}
		const captions = whisperToCaptions(whisperResult);
		const combineMs = captionStyleType === 'hormozi' ? 400 : captionStyleType === 'template' ? 2500 : sentenceMode ? 2500 : 150;
		const kw = captionStyleType === 'hormozi' ? captionKeywords : [];
		const rawPages = buildTikTokPages(captions, combineMs, kw);
		const pages = splitLongPages(rawPages, 10);
		console.log('[Captions] Built', pages.length, 'pages (style:', captionStyleType, ', keywords:', kw.length, ')');
		setCaptionPages(pages);
	}, [whisperResult, captionStyleType, captionKeywords, sentenceMode]);

	const handleTranscribe = useCallback(async () => {
		const mediaSrc = audioUrl || videoUrl;
		if (!mediaSrc) return;
		setWhisperResult(null);
		setCaptionPages([]);
		setCaptionKeywords([]);
		setKeywordStatus('');
		setTranscribing(true);
		setTranscribeProgress(0);
		setTranscribeError('');
		setTranscribeStatus(`Loading ${model} model...`);
		try {
			console.log('[Transcribe] Starting with model:', model);
			const result = await transcribeVideo(
				mediaSrc, model,
				(p) => setTranscribeProgress(p),
				(s) => setTranscribeStatus(s),
			);
			console.log('[Transcribe] Result:', JSON.stringify(result).slice(0, 500));
			setWhisperResult(result);

			const fullText = result.segments
				.flatMap((s) => s.words.map((w) => w.word))
				.join(' ');
			if (fullText.length > 10) {
				setTranscribeStatus('Extracting keywords...');
				try {
					const keywords = await extractKeywords(fullText);
					console.log('[Keywords]', keywords);
					setCaptionKeywords(keywords);
					setKeywordStatus(`${keywords.length} keywords: ${keywords.join(', ')}`);
				} catch (kwErr) {
					console.warn('[Keywords] Failed:', kwErr);
					setKeywordStatus('Keywords failed: ' + (kwErr instanceof Error ? kwErr.message : 'unknown error'));
				}
			}
		} catch (err) {
			setTranscribeError(err instanceof Error ? err.message : 'Transcription failed');
		} finally {
			setTranscribing(false);
		}
	}, [videoUrl, audioUrl, model]);

	const handleExport = useCallback(async () => {
		if (!videoUrl && !audioUrl) return;
		setExporting(true);
		setExportProgress('Preparing...');
		try {
			const {blob, filename} = await exportVideo(
				{
					templateId: 'TikTokSubtitle',
					mediaFields: ['videoSrc', ...(audioUrl ? ['audioSrc'] : [])],
					durationInFrames: duration,
					compositionWidth: compWidth,
					compositionHeight: compHeight,
					videoSrc: videoUrl,
					audioSrc: audioUrl,
					renderMode: 'render',
					playbackRate: 100,
					captionStyleType,
					captionPages,
					captionFontSize,
					captionHighlightColor,
					captionBaseColor,
					captionStrokeColor,
					captionStrokeWidth,
					captionPositionY,
					captionShadowBlur,
					captionKeywordScale,
					captionKeywordThreshold,
					captionAnimationType,
					captionKeywords,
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
	}, [videoUrl, audioUrl, duration, captionStyleType, captionPages, captionFontSize, captionHighlightColor, captionBaseColor, captionStrokeColor, captionStrokeWidth, captionPositionY, captionShadowBlur, captionKeywordScale, captionKeywordThreshold, captionAnimationType]);

	const inputProps = useMemo(() => ({
		videoSrc: videoUrl,
		audioSrc: audioUrl,
		renderMode: 'preview' as const,
		playbackRate: 100,
		captionStyleType,
		captionPages,
		captionFontSize,
		captionHighlightColor,
		captionBaseColor,
		captionStrokeColor,
		captionStrokeWidth,
		captionPositionY,
		captionShadowBlur,
		captionKeywordScale,
		captionKeywordThreshold,
		captionAnimationType,
		captionKeywords,
	}), [videoUrl, audioUrl, captionStyleType, captionPages, captionFontSize, captionHighlightColor, captionBaseColor, captionStrokeColor, captionStrokeWidth, captionPositionY, captionShadowBlur, captionKeywordScale, captionKeywordThreshold, captionAnimationType, captionKeywords]);

	if (styleParam !== 'classic' && styleParam !== 'hormozi' && styleParam !== 'template') {
		return null;
	}

	return (
		<section className="h-screen pt-16 flex flex-col overflow-hidden">
			{/* Top bar */}
			<div className="flex items-center justify-between px-5 py-2 border-b border-[var(--border-subtle)] shrink-0">
				<div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
					<span className="text-[var(--text-primary)] font-medium">Subtitle Generator</span>
				</div>
				<button
					onClick={handleExport}
					disabled={(!videoUrl && !audioUrl) || exporting}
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
						{/* Upload */}
						<Section title="Upload Media">
							<UploadBox
								label="Video file"
								value={videoUrl}
								onUpload={setVideoUrl}
								onClear={() => {
									setVideoUrl('');
									setWhisperResult(null);
									setCaptionPages([]);
								}}
							/>
							{captionStyleType === 'template' && (
								<div className="mt-2">
									<UploadBox
										label="Audio file (optional, for audio-only)"
										value={audioUrl}
										onUpload={setAudioUrl}
										onClear={() => { setAudioUrl(''); }}
										accept="audio/*"
									/>
								</div>
							)}
							<label className="text-[11px] text-[var(--text-muted)] mb-1 block mt-3">Aspect Ratio</label>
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

						{/* Transcribe */}
						<Section title="Transcribe">
							<label className="text-[11px] text-[var(--text-muted)] mb-1 block">Model</label>
							<div className="grid grid-cols-3 gap-1.5 mb-3">
								{MODELS.map((m) => (
									<button
										key={m}
										onClick={() => setModel(m)}
										className={`px-2 py-1.5 rounded-lg text-[10px] font-medium transition-all ${
											model === m
												? 'bg-[var(--accent-violet)]/20 text-[var(--accent-violet)] border border-[var(--accent-violet)]/40'
												: 'bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
										}`}
									>
										{m}
									</button>
								))}
							</div>
							<button
								onClick={handleTranscribe}
								disabled={(!videoUrl && !audioUrl) || transcribing}
								className="w-full px-4 py-2.5 rounded-xl text-sm font-medium bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white hover:opacity-90 transition-opacity disabled:opacity-40"
							>
								{transcribing ? 'Transcribing...' : 'Transcribe'}
							</button>
							{transcribing && (
								<div className="mt-2">
									<div className="w-full h-1.5 bg-[var(--bg-secondary)] rounded-full overflow-hidden">
										<div
											className="h-full bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] transition-all duration-300"
											style={{width: `${transcribeProgress * 100}%`}}
										/>
									</div>
									<p className="text-[10px] text-[var(--text-muted)] mt-1">{transcribeStatus || `${(transcribeProgress * 100).toFixed(0)}%`}</p>
								</div>
							)}
							{transcribeError && (
								<p className="text-[11px] text-red-400 mt-2">{transcribeError}</p>
							)}
							{whisperResult && !transcribing && (
								<p className="text-[11px] text-green-400 mt-2">
									Transcribed [{model}] ({whisperResult.language}) — {captionPages.length} caption pages
								</p>
							)}
							{keywordStatus && !transcribing && (
								<p className={`text-[10px] mt-1 ${captionKeywords.length > 0 ? 'text-[var(--text-muted)]' : 'text-amber-400'}`}>
									{keywordStatus}
								</p>
							)}
						</Section>

						{/* Style Controls */}
						<Section title="Style">
							<div className="space-y-3">
								<div>
									<label className="text-[11px] text-[var(--text-muted)] mb-1 block">Caption Style</label>
									<div className="grid grid-cols-3 gap-1.5">
										{([
											{key: 'classic' as const, label: 'Classic', desc: 'Single word'},
											{key: 'hormozi' as const, label: 'Hormozi', desc: 'Purple highlight'},
											{key: 'template' as const, label: 'Template', desc: 'Fold & reveal'},
										]).map(({key, label, desc}) => (
											<button
												key={key}
												onClick={() => setCaptionStyleType(key)}
												className={`px-2 py-2 rounded-lg text-[10px] font-medium transition-all ${
													captionStyleType === key
														? 'bg-[var(--accent-violet)]/20 text-[var(--accent-violet)] border border-[var(--accent-violet)]/40'
														: 'bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
												}`}
											>
												<div>{label}</div>
												<div className="text-[9px] opacity-60">{desc}</div>
											</button>
										))}
									</div>
								</div>
								<SliderControl label="Font Size" value={captionFontSize} min={30} max={150} onChange={setCaptionFontSize} />
								<label className="flex items-center gap-2 cursor-pointer py-1">
									<input
										type="checkbox"
										checked={sentenceMode}
										onChange={(e) => setSentenceMode(e.target.checked)}
										className="w-3.5 h-3.5 rounded accent-[var(--accent-violet)]"
									/>
									<span className="text-[11px] text-[var(--text-secondary)]">Sentence Mode (show full phrase)</span>
								</label>
								<ColorControl label="Highlight Color" value={captionHighlightColor} onChange={setCaptionHighlightColor} />
								<ColorControl label="Base Color" value={captionBaseColor} onChange={setCaptionBaseColor} />
								<ColorControl label="Stroke Color" value={captionStrokeColor} onChange={setCaptionStrokeColor} />
								<SliderControl label="Stroke Width" value={captionStrokeWidth} min={0} max={20} onChange={setCaptionStrokeWidth} />
								<SliderControl label="Position Y (%)" value={captionPositionY} min={10} max={90} onChange={setCaptionPositionY} />
								<SliderControl label="Shadow Blur" value={captionShadowBlur} min={0} max={30} onChange={setCaptionShadowBlur} />
								<SliderControl label="Keyword Scale" value={captionKeywordScale} min={1} max={1.5} step={0.05} onChange={setCaptionKeywordScale} />
								<SliderControl label="Keyword Threshold" value={captionKeywordThreshold} min={0.5} max={1} step={0.01} onChange={setCaptionKeywordThreshold} />
								<div>
									<label className="text-[11px] text-[var(--text-muted)] mb-1 block">Animation</label>
									<div className="grid grid-cols-3 gap-1.5">
										{(['bounce', 'scale', 'none'] as const).map((t) => (
											<button
												key={t}
												onClick={() => setCaptionAnimationType(t)}
												className={`px-2 py-1.5 rounded-lg text-[10px] font-medium transition-all ${
													captionAnimationType === t
														? 'bg-[var(--accent-violet)]/20 text-[var(--accent-violet)] border border-[var(--accent-violet)]/40'
														: 'bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
												}`}
											>
												{t}
											</button>
										))}
									</div>
								</div>
							</div>
						</Section>
					</div>
				</div>

				{/* CENTER: Video player */}
				<div className="flex-1 flex flex-col bg-[#0a0a0f] min-w-0">
					<div className="flex-1 flex items-center justify-center p-3 min-h-0">
						<div className="w-full" style={{maxWidth: `calc((100vh - 220px) * ${compWidth} / ${compHeight})`}}>
							<div className="overflow-hidden border border-[var(--border-subtle)] shadow-2xl rounded-2xl relative">
								<Player
									ref={playerRef}
									component={TikTokSubtitle as never}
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
			<input
				type="range"
				min={min}
				max={max}
				step={step ?? 1}
				value={value}
				onChange={(e) => onChange(Number(e.target.value))}
				className="w-full h-1 bg-[var(--bg-secondary)] rounded-full appearance-none cursor-pointer accent-[var(--accent-violet)]"
			/>
		</div>
	);
}

function ColorControl({label, value, onChange}: {label: string; value: string; onChange: (v: string) => void}) {
	return (
		<div className="flex items-center justify-between">
			<label className="text-[11px] text-[var(--text-muted)]">{label}</label>
			<input
				type="color"
				value={value}
				onChange={(e) => onChange(e.target.value)}
				className="w-8 h-6 rounded border border-[var(--border-subtle)] cursor-pointer bg-transparent"
			/>
		</div>
	);
}
