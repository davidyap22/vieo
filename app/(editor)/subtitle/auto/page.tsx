'use client';

import {Player, type PlayerRef} from '@remotion/player';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import Link from 'next/link';
import {UploadBox} from '@/components/editor/UploadBox';
import {UnifiedSubtitleComposition} from '@/remotion/compositions/UnifiedSubtitleComposition';
import {SubtitleEffectsComposition} from '@/remotion/compositions/SubtitleEffectsComposition';
import type {WhisperResult} from '@/lib/caption-utils';
import type {ResolvedEffectSegment} from '@/lib/subtitle-pipeline';
import type {CustomEffectPreset} from '@/lib/custom-effects/types';
import {transcribeVideo} from '@/lib/transcribe-client';
import {exportVideo} from '@/lib/export-client';
import type {UnifiedCaptionPage, CaptionStyle} from '@/remotion/components/unified-caption';
import {STYLE_LABELS} from '@/remotion/components/unified-caption';

const FPS = 30;
const COMP_WIDTH = 1080;
const COMP_HEIGHT = 1920;

export default function AutoSubtitlePage() {
	const playerRef = useRef<PlayerRef>(null);

	// Video state
	const [videoUrl, setVideoUrl] = useState('');
	const [duration, setDuration] = useState(900);

	// Transport
	const [currentFrame, setCurrentFrame] = useState(0);
	const [playing, setPlaying] = useState(true);

	// Transcription
	const [transcribing, setTranscribing] = useState(false);
	const [transcribeProgress, setTranscribeProgress] = useState(0);
	const [transcribeStatus, setTranscribeStatus] = useState('');
	const [transcribeError, setTranscribeError] = useState('');
	const [whisperResult, setWhisperResult] = useState<WhisperResult | null>(null);
	const [captionPages, setCaptionPages] = useState<UnifiedCaptionPage[]>([]);
	const [stylingCaptions] = useState(false);

	// Mode toggle: unified (existing) vs effects (advanced)
	const [mode, setMode] = useState<'unified' | 'effects'>('unified');
	const [effectAssignments, setEffectAssignments] = useState<ResolvedEffectSegment[]>([]);
	const [rawAssignments, setRawAssignments] = useState<Array<{text: string; presetId: string; sfx?: string}>>([]);
	const [customPresets, setCustomPresets] = useState<CustomEffectPreset[]>([]);

	// Caption controls
	const [captionFontSize, setCaptionFontSize] = useState(80);
	const [captionPositionY, setCaptionPositionY] = useState(70);
	const [selectedCaptions, setSelectedCaptions] = useState<Set<number>>(new Set());
	const [selectedEffect, setSelectedEffect] = useState('fadeIn');
	const [editingCaptionIdx, setEditingCaptionIdx] = useState<number | null>(null);
	const [editingCaptionText, setEditingCaptionText] = useState('');

	// Format subtitles
	const [formatting, setFormatting] = useState(false);
	const [formattedSubtitles, setFormattedSubtitles] = useState<string[]>([]);
	const [showFormatted, setShowFormatted] = useState(false);

	// Transcript editor
	const [editingTranscript, setEditingTranscript] = useState(false);
	const [editText, setEditText] = useState('');

	// Export
	const [exporting, setExporting] = useState(false);
	const [exportProgress, setExportProgress] = useState('');

	const fmt = (f: number) => {
		const totalMs = Math.round((f / FPS) * 1000);
		const s = Math.floor(totalMs / 1000);
		const ms = totalMs % 1000;
		return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}.${Math.floor(ms / 100)}`;
	};

	// Load custom presets on mount
	useEffect(() => {
		fetch('/api/custom-effects').then((r) => r.json()).then((data) => {
			if (data.presets) setCustomPresets(data.presets);
		}).catch(() => {});
	}, []);

	// Auto-detect video duration
	useEffect(() => {
		if (!videoUrl) return;
		const video = document.createElement('video');
		video.src = videoUrl;
		video.onloadedmetadata = () => {
			setDuration(Math.max(1, Math.ceil(video.duration * FPS)));
		};
	}, [videoUrl]);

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
		return () => {
			p.removeEventListener('frameupdate', onFrame);
			p.removeEventListener('play', onPlay);
			p.removeEventListener('pause', onPause);
		};
	}, [duration]);

	// Process whisper result into effects mode segments
	const processEffects = useCallback(async (result: WhisperResult) => {
		// Extract words with timestamps, strip CJK punctuation
		const CJK_PUNCT = /[，。！？、；：""''（）【】《》…—·]+/g;
		const words: Array<{word: string; startMs: number; endMs: number}> = [];
		for (const seg of result.segments) {
			for (const w of seg.words) {
				const clean = w.word.replace(CJK_PUNCT, '').trim();
				if (clean.length === 0) continue;
				words.push({word: clean, startMs: Math.round(w.start * 1000), endMs: Math.round(w.end * 1000)});
			}
		}
		if (words.length === 0) throw new Error('No words detected');

		const fullText = words.map((w) => w.word).join('');

		// Build per-character timestamps: expand each word into individual chars
		const charTimestamps: Array<{startMs: number; endMs: number}> = [];
		for (const w of words) {
			const chars = w.word.split('');
			const charDuration = (w.endMs - w.startMs) / Math.max(chars.length, 1);
			for (let c = 0; c < chars.length; c++) {
				charTimestamps.push({
					startMs: Math.round(w.startMs + c * charDuration),
					endMs: Math.round(w.startMs + (c + 1) * charDuration),
				});
			}
		}

		const assignRes = await fetch('/api/assign-subtitle-effects', {
			method: 'POST',
			headers: {'Content-Type': 'application/json'},
			body: JSON.stringify({fullText, charTimestamps}),
		});
		if (!assignRes.ok) {
			const err = await assignRes.json();
			throw new Error(err.error || 'Effect assignment failed');
		}
		const {assignments} = await assignRes.json() as {
			assignments: Array<{effectId: string; props: Record<string, string>; sfx: string; startMs: number; endMs: number}>;
		};

		// Build ResolvedEffectSegment[] directly from AI response
		const segments: ResolvedEffectSegment[] = assignments.map((a) => {
			const startFrame = Math.round((a.startMs / 1000) * FPS);
			const endFrame = Math.round((a.endMs / 1000) * FPS);
			const durationFrames = Math.max(endFrame - startFrame, 1);
			return {
				effectId: a.effectId,
				startFrame,
				durationFrames,
				props: {...a.props, _sfx: a.sfx || '', durationFrames},
			};
		});

		// Build display list from props
		const displayList = assignments.map((a) => {
			const allText = [a.props.text, a.props.lineA, a.props.lineB, a.props.lineC, a.props.lineD, a.props.lineE, a.props.line1Left, a.props.line1Right, a.props.line2]
				.filter(Boolean).join(' / ');
			return {text: allText, presetId: a.effectId, sfx: a.sfx};
		});

		console.log('[effects] segments:', segments.length, segments.slice(0, 3));
		setRawAssignments(displayList);
		setEffectAssignments(segments);
	}, []);

	const handleModeChange = useCallback(async (newMode: 'unified' | 'effects') => {
		setMode(newMode);
		setCaptionPages([]);
		setEffectAssignments([]);
		setRawAssignments([]);
		// If we already have transcription, reprocess for the new mode
		if (whisperResult && newMode === 'effects') {
			setTranscribing(true);
			setTranscribeStatus('Building effects...');
			setTranscribeProgress(1);
			try {
				await processEffects(whisperResult);
			} catch (err) {
				setTranscribeError(err instanceof Error ? err.message : 'Effects processing failed');
			} finally {
				setTranscribing(false);
			}
		}
	}, [whisperResult, processEffects]);

	// Auto-transcribe on video upload
	const handleTranscribe = useCallback(async () => {
		if (!videoUrl) return;
		setWhisperResult(null);
		setCaptionPages([]);
		setTranscribing(true);
		setTranscribeProgress(0);
		setTranscribeError('');
		setTranscribeStatus('Loading model...');
		try {
			const result = await transcribeVideo(
				videoUrl,
				'base',
				(p) => setTranscribeProgress(p),
				(s) => setTranscribeStatus(s),
			);
			setWhisperResult(result);
			// Debug: log first 10 whisper words to verify timestamps
			const dbgWords = result.segments.flatMap((s) => s.words).slice(0, 10);
			console.log('[whisper] First 10 words:', dbgWords.map(w => `"${w.word}" ${w.start.toFixed(3)}s-${w.end.toFixed(3)}s`));

			if (mode === 'effects') {
				setTranscribeStatus('Building effects...');
				await processEffects(result);
			} else {
				// Unified mode — deterministic merge (100% accurate timestamps)
				setTranscribeStatus('Building subtitles...');

				// Extract words with timestamps, strip punctuation
				const CJK_PUNCT = /[，。！？、；：""''（）【】《》…—·,.!?;:'"()\[\]{}]+/g;
				const cleanWords: Array<{word: string; startMs: number; endMs: number}> = [];
				for (const seg of result.segments) {
					for (const w of seg.words) {
						const clean = w.word.replace(CJK_PUNCT, '').trim();
						if (clean.length === 0) continue;
						cleanWords.push({word: clean, startMs: Math.round(w.start * 1000), endMs: Math.round(w.end * 1000)});
					}
				}

				// Smart merge: break by speaking pauses (natural rhythm), not fixed char count
				const LONG_PAUSE = 500;   // ms — force break (sentence end, breath)
				const SHORT_PAUSE = 150;  // ms — break if already ≥4 chars (clause boundary)
				const MIN_CHARS = 2;      // minimum chars per subtitle
				const MAX_CHARS = 12;     // force break above this

				const merged: Array<{text: string; startMs: number; endMs: number}> = [];
				let buf: typeof cleanWords = [];
				let bufText = '';

				for (let i = 0; i < cleanWords.length; i++) {
					const w = cleanWords[i];
					buf.push(w);
					bufText += w.word;

					const nextW = cleanWords[i + 1];
					const gap = nextW ? (nextW.startMs - w.endMs) : 9999;
					const isLast = i === cleanWords.length - 1;

					const shouldBreak =
						isLast ||
						gap >= LONG_PAUSE ||
						(gap >= SHORT_PAUSE && bufText.length >= 4) ||
						bufText.length >= MAX_CHARS;

					if (shouldBreak && bufText.length >= MIN_CHARS) {
						merged.push({
							text: bufText,
							startMs: Math.max(0, buf[0].startMs - 200),
							endMs: buf[buf.length - 1].endMs,
						});
						buf = [];
						bufText = '';
					}
				}
				// Flush remaining buffer
				if (bufText.length > 0 && buf.length > 0) {
					merged.push({
						text: bufText,
						startMs: Math.max(0, buf[0].startMs - 200),
						endMs: buf[buf.length - 1].endMs,
					});
				}

				console.log('[subtitles] Merged', cleanWords.length, 'words into', merged.length, 'subtitles');
				console.log('[subtitles] First 5:', merged.slice(0, 5).map(s => `"${s.text}" ${(s.startMs/1000).toFixed(2)}s-${(s.endMs/1000).toFixed(2)}s`));
				console.log('[subtitles] First 5 raw words:', cleanWords.slice(0, 5).map(w => `"${w.word}" ${w.startMs}ms-${w.endMs}ms`));

				// Build caption pages directly (no AI needed for timing)
				setCaptionPages(merged.map(p => ({
					style: 'subEffect' as const,
					text: p.text,
					startMs: p.startMs,
					durationMs: p.endMs - p.startMs,
					effectType: 'fadeIn' as const,
				})));
			}
		} catch (err) {
			setTranscribeError(err instanceof Error ? err.message : 'Transcription failed');
		} finally {
			setTranscribing(false);
		}
	}, [videoUrl, mode, processEffects]);

	const handleExport = useCallback(async () => {
		if (!videoUrl) return;
		setExporting(true);
		setExportProgress('Preparing...');
		try {
			const payload = mode === 'effects'
				? {
					templateId: 'SubtitleEffects' as const,
					mediaFields: ['videoSrc'],
					durationInFrames: duration,
					compositionWidth: COMP_WIDTH,
					compositionHeight: COMP_HEIGHT,
					videoSrc: videoUrl,
					renderMode: 'render' as const,
					assignments: effectAssignments,
					customPresets,
				}
				: {
					templateId: 'UnifiedSubtitle' as const,
					mediaFields: ['videoSrc'],
					durationInFrames: duration,
					compositionWidth: COMP_WIDTH,
					compositionHeight: COMP_HEIGHT,
					videoSrc: videoUrl,
					audioSrc: '',
					renderMode: 'render' as const,
					playbackRate: 100,
					captionPages,
					captionPositionY,
				};
			const {blob, filename} = await exportVideo(
				payload,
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
	}, [videoUrl, duration, captionPages, effectAssignments, mode]);


	const inputProps = useMemo(() => ({
		videoSrc: videoUrl,
		audioSrc: '',
		renderMode: 'preview' as const,
		playbackRate: 100,
		captionPages: captionPages.map((p) => ({
			...p,
			styleOverrides: {...(p.styleOverrides || {}), fontSize: captionFontSize},
		})),
		captionPositionY,
	}), [videoUrl, captionPages, captionFontSize, captionPositionY]);

	const effectsInputProps = useMemo(() => ({
		videoSrc: videoUrl,
		renderMode: 'preview' as const,
		assignments: effectAssignments,
		customPresets,
	}), [videoUrl, effectAssignments, customPresets]);

	const styleBadgeColor: Record<CaptionStyle, string> = {
		focusReveal: 'bg-amber-500/20 text-amber-300',
		subEffect: 'bg-blue-500/20 text-blue-300',
		tiktok: 'bg-green-500/20 text-green-300',
		hormozi: 'bg-purple-500/20 text-purple-300',
		template: 'bg-pink-500/20 text-pink-300',
	};

	return (
		<section className="h-screen pt-16 flex flex-col overflow-hidden">
			{/* Top bar */}
			<div className="flex items-center justify-between px-5 py-2 border-b border-[var(--border-subtle)] shrink-0">
				<div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
					<Link href="/subtitle" className="hover:text-[var(--text-secondary)] transition-colors">
						Subtitle
					</Link>
					<span>/</span>
					<span className="text-[var(--text-primary)] font-medium">AI 自动字幕</span>
				</div>
				<button
					onClick={handleExport}
					disabled={!videoUrl || (mode === 'unified' ? !captionPages.length : !effectAssignments.length) || exporting}
					className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white font-semibold text-xs hover:scale-105 transition-transform disabled:opacity-40 disabled:hover:scale-100"
				>
					{exporting ? (
						<>
							<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="animate-spin">
								<circle cx="12" cy="12" r="10" strokeDasharray="32" strokeDashoffset="12" />
							</svg>
							{exportProgress || 'Exporting...'}
						</>
					) : (
						<>
							<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
								<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
								<polyline points="7 10 12 15 17 10" />
								<line x1="12" y1="15" x2="12" y2="3" />
							</svg>
							导出视频
						</>
					)}
				</button>
			</div>

			<div className="flex-1 flex min-h-0">
				{/* LEFT sidebar */}
				<div className="w-72 shrink-0 bg-[var(--bg-card)] border-r border-[var(--border-subtle)] flex flex-col overflow-hidden">
					{editingTranscript ? (
						/* ── Transcript editor (continuous text, Word-style) ── */
						<>
							<div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)] shrink-0">
								<h3 className="text-xs font-semibold text-[var(--text-primary)]">Edit Transcript</h3>
								<button
									onClick={() => setEditingTranscript(false)}
									className="text-[10px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
								>
									Back
								</button>
							</div>
							<div className="flex-1 p-3">
								<textarea
									value={editText}
									onChange={(e) => setEditText(e.target.value)}
									className="w-full h-full resize-none text-[12px] leading-relaxed bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-xl p-3 text-[var(--text-primary)] focus:border-[var(--accent-violet)] focus:outline-none"
									placeholder="Edit your transcript here..."
								/>
							</div>
							<div className="flex items-center gap-2 px-4 py-3 border-t border-[var(--border-subtle)] shrink-0">
								<button
									onClick={() => setEditingTranscript(false)}
									className="flex-1 px-3 py-2 rounded-xl text-xs border border-[var(--border-subtle)] bg-[var(--bg-secondary)] hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)]"
								>
									Cancel
								</button>
								<button
									onClick={async () => {
										if (!whisperResult || !editText.trim()) return;
										// Rebuild subtitles from edited text using original timestamps
										setEditingTranscript(false);
										setTranscribing(true);
										setTranscribeStatus('Rebuilding from edited text...');
										try {
											const CJK_PUNCT = /[，。！？、；：""''（）【】《》…—·]+/g;
											const wordsData: Array<{word: string; startMs: number; endMs: number}> = [];
											for (const seg of whisperResult.segments) {
												for (const w of seg.words) {
													const clean = w.word.replace(CJK_PUNCT, '').trim();
													if (clean.length === 0) continue;
													wordsData.push({word: clean, startMs: Math.round(w.start * 1000), endMs: Math.round(w.end * 1000)});
												}
											}
											const res = await fetch('/api/rebuild-subtitles', {
												method: 'POST',
												headers: {'Content-Type': 'application/json'},
												body: JSON.stringify({words: wordsData}),
											});
											if (res.ok) {
												const data = await res.json();
												if (data.subtitles) {
													setCaptionPages(data.subtitles.map((s: {text: string; startMs: number; endMs: number}) => ({
														style: 'subEffect' as const,
														text: s.text,
														startMs: s.startMs,
														durationMs: s.endMs - s.startMs,
														effectType: 'fadeIn' as const,
													})));
												}
											}
										} catch { /* ignore */ }
										setTranscribing(false);
									}}
									className="flex-1 px-3 py-2 rounded-xl text-xs font-medium bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white hover:opacity-90 transition-opacity"
								>
									Save & Rebuild
								</button>
							</div>
						</>
					) : (
						/* ── Default sidebar: upload + transcribe ── */
						<div className="flex-1 overflow-y-auto p-4 space-y-4">
							{/* Mode toggle */}
							<div className="flex rounded-xl overflow-hidden border border-[var(--border-subtle)]">
								<button
									onClick={() => handleModeChange('unified')}
									className={`flex-1 px-3 py-2 text-xs font-medium transition-colors ${mode === 'unified' ? 'bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-muted)] hover:text-[var(--text-secondary)]'}`}
								>
									统一字幕
								</button>
								<button
									onClick={() => handleModeChange('effects')}
									className={`flex-1 px-3 py-2 text-xs font-medium transition-colors ${mode === 'effects' ? 'bg-gradient-to-r from-[var(--accent-cyan)] to-[var(--accent-blue)] text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-muted)] hover:text-[var(--text-secondary)]'}`}
								>
									高级特效
								</button>
							</div>

							<div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/50 p-4">
								<h3 className="text-xs font-semibold text-[var(--text-primary)] mb-3">上传视频</h3>
								<UploadBox
									label="选择视频文件"
									value={videoUrl}
									onUpload={(url) => {
										setVideoUrl(url);
										setWhisperResult(null);
										setCaptionPages([]);
										setEffectAssignments([]);
										setRawAssignments([]);
									}}
									onClear={() => {
										setVideoUrl('');
										setWhisperResult(null);
										setCaptionPages([]);
										setEffectAssignments([]);
										setRawAssignments([]);
									}}
								/>
							</div>

							{/* Transcribe button */}
							{videoUrl && (
								<div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/50 p-4">
									<h3 className="text-xs font-semibold text-[var(--text-primary)] mb-3">语音识别</h3>
									<button
										onClick={handleTranscribe}
										disabled={transcribing}
										className="w-full px-4 py-2.5 rounded-xl text-sm font-medium bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white hover:opacity-90 transition-opacity disabled:opacity-40"
									>
										{transcribing ? '识别中...' : (mode === 'unified' ? captionPages.length > 0 : effectAssignments.length > 0) ? '重新识别' : '开始识别'}
									</button>
									{transcribing && (
										<div className="mt-3">
											<div className="w-full h-1.5 bg-[var(--bg-secondary)] rounded-full overflow-hidden">
												<div
													className="h-full bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] transition-all duration-300"
													style={{width: `${transcribeProgress * 100}%`}}
												/>
											</div>
											<p className="text-[10px] text-[var(--text-muted)] mt-1">
												{transcribeStatus || `${(transcribeProgress * 100).toFixed(0)}%`}
											</p>
										</div>
									)}
									{transcribeError && <p className="text-[11px] text-red-400 mt-2">{transcribeError}</p>}
									{/* Unified mode: caption pages complete */}
									{mode === 'unified' && captionPages.length > 0 && !transcribing && (
										<>
											<p className="text-[11px] text-green-400 mt-2">
												识别完成 — {captionPages.length} 段字幕
											</p>
											<button
												onClick={() => {
													// Build continuous text from whisper words
													const CJK = /[\u4e00-\u9fff\u3400-\u4dbf\u3000-\u303f\uff00-\uffef\u3040-\u309f\u30a0-\u30ff]/;
													const allWords = whisperResult!.segments.flatMap((s) => s.words.map((w) => w.word));
													let fullText = '';
													for (let i = 0; i < allWords.length; i++) {
														const w = allWords[i].trim();
														if (i === 0) { fullText = w; continue; }
														const prevLast = fullText.slice(-1);
														const curFirst = w.charAt(0);
														fullText += (!CJK.test(prevLast) && !CJK.test(curFirst)) ? ' ' + w : w;
													}
													setEditText(fullText);
													setEditingTranscript(true);
												}}
												className="w-full mt-2 px-4 py-2 rounded-xl text-sm border border-[var(--border-subtle)] bg-[var(--bg-secondary)] hover:bg-[var(--bg-tertiary)]"
											>
												编辑文稿
											</button>
											<button
												onClick={() => {
													if (!whisperResult) return;
													const CJK = /[\u4e00-\u9fff\u3400-\u4dbf\u3000-\u303f\uff00-\uffef\u3040-\u309f\u30a0-\u30ff]/;
													const allWords = whisperResult.segments.flatMap((s) => s.words.map((w) => w.word));
													let text = '';
													for (let i = 0; i < allWords.length; i++) {
														const w = allWords[i].trim();
														if (i === 0) { text = w; continue; }
														const prevLast = text.slice(-1);
														const curFirst = w.charAt(0);
														const needsSpace = !CJK.test(prevLast) && !CJK.test(curFirst);
														text += (needsSpace ? ' ' : '') + w;
													}
													const blob = new Blob([text], {type: 'text/plain;charset=utf-8'});
													const url = URL.createObjectURL(blob);
													const a = document.createElement('a');
													a.href = url;
													a.download = 'transcript.txt';
													a.click();
													URL.revokeObjectURL(url);
												}}
												className="w-full mt-2 px-4 py-2 rounded-xl text-sm border border-[var(--border-subtle)] bg-[var(--bg-secondary)] hover:bg-[var(--bg-tertiary)] flex items-center justify-center gap-1.5"
											>
												<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
													<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
													<polyline points="7 10 12 15 17 10" />
													<line x1="12" y1="15" x2="12" y2="3" />
												</svg>
												Export Transcript
											</button>
											<button
												onClick={async () => {
													if (!whisperResult || formatting) return;
													setFormatting(true);
													try {
														const CJK = /[\u4e00-\u9fff\u3400-\u4dbf\u3000-\u303f\uff00-\uffef\u3040-\u309f\u30a0-\u30ff]/;
														const allWords = whisperResult.segments.flatMap((s) => s.words.map((w) => w.word));
														let rawText = '';
														for (let i = 0; i < allWords.length; i++) {
															const w = allWords[i].trim();
															if (i === 0) { rawText = w; continue; }
															const prevLast = rawText.slice(-1);
															const curFirst = w.charAt(0);
															const needsSpace = !CJK.test(prevLast) && !CJK.test(curFirst);
															rawText += (needsSpace ? ' ' : '') + w;
														}
														const res = await fetch('/api/format-subtitles', {
															method: 'POST',
															headers: {'Content-Type': 'application/json'},
															body: JSON.stringify({text: rawText}),
														});
														const data = await res.json();
														if (data.subtitles) {
															setFormattedSubtitles(data.subtitles);
															setShowFormatted(true);
														}
													} catch { /* ignore */ }
													setFormatting(false);
												}}
												disabled={formatting}
												className="w-full mt-2 px-4 py-2 rounded-xl text-sm font-medium bg-gradient-to-r from-[var(--accent-cyan)] to-[var(--accent-blue)] text-white hover:opacity-90 transition-opacity disabled:opacity-40 flex items-center justify-center gap-1.5"
											>
												{formatting ? (
													<>
														<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="animate-spin"><circle cx="12" cy="12" r="10" strokeDasharray="32" strokeDashoffset="12" /></svg>
														Formatting...
													</>
												) : (
													<>
														<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
															<path d="M4 7V4h16v3" /><path d="M9 20h6" /><path d="M12 4v16" />
														</svg>
														Format Subtitles
													</>
												)}
											</button>
											</>
									)}
									{/* Effects mode: effect assignments complete */}
									{mode === 'effects' && effectAssignments.length > 0 && !transcribing && (
										<p className="text-[11px] text-green-400 mt-2">
											识别完成 — {effectAssignments.length} 段特效
										</p>
									)}
								</div>
							)}

							{/* Caption controls + list: unified mode */}
							{mode === 'unified' && captionPages.length > 0 && !transcribing && (
								<>
								{/* Font size + Y position sliders */}
								<div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/50 p-4 space-y-3">
									<div>
										<label className="block text-[10px] font-medium text-[var(--text-muted)] mb-1.5">Font Size: {captionFontSize}px</label>
										<input type="range" min={40} max={120} step={2} value={captionFontSize} onChange={(e) => setCaptionFontSize(Number(e.target.value))} className="w-full h-1.5 accent-[var(--accent-violet)]" />
									</div>
									<div>
										<label className="block text-[10px] font-medium text-[var(--text-muted)] mb-1.5">Y Position: {captionPositionY}%</label>
										<input type="range" min={20} max={90} step={1} value={captionPositionY} onChange={(e) => setCaptionPositionY(Number(e.target.value))} className="w-full h-1.5 accent-[var(--accent-cyan)]" />
									</div>
								</div>

								{/* Effect batch selector */}
								<div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/50 p-3">
									<div className="flex items-center gap-2 mb-2">
										<button onClick={() => setSelectedCaptions(new Set(captionPages.map((_, i) => i)))} className="text-[10px] px-2 py-1 rounded bg-[var(--accent-cyan)]/20 text-[var(--accent-cyan)] hover:bg-[var(--accent-cyan)]/30">Select All</button>
										<button onClick={() => setSelectedCaptions(new Set())} className="text-[10px] px-2 py-1 rounded bg-[var(--bg-secondary)] text-[var(--text-muted)] hover:text-[var(--text-primary)]">Deselect</button>
										<span className="text-[9px] text-[var(--text-muted)] ml-auto">{selectedCaptions.size}/{captionPages.length}</span>
									</div>
									<div className="flex gap-1.5">
										<select value={selectedEffect} onChange={(e) => setSelectedEffect(e.target.value)} className="flex-1 px-2 py-1.5 rounded-lg text-[10px] bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none">
											<optgroup label="Basic">
												<option value="none">No Effect</option>
												<option value="fadeIn">Fade In</option>
												<option value="typewriter">Typewriter</option>
												<option value="rollIn">Roll In</option>
												<option value="bounceIn">Bounce In</option>
												<option value="blurReveal">Blur Reveal</option>
												<option value="stagger">Stagger</option>
												<option value="curtain">Curtain</option>
												<option value="scaleUp">Scale Up</option>
												<option value="drop">Drop</option>
												<option value="shine">Shine</option>
												<option value="rotateIn">Rotate In</option>
												<option value="glitch">Glitch</option>
											</optgroup>
											<optgroup label="Advanced (Multi-line)">
												<option value="slide-merge">Slide Merge</option>
												<option value="cascade-slide">Cascade Slide</option>
												<option value="reveal-zoom">Reveal Zoom</option>
												<option value="kick-replace">Kick Replace</option>
												<option value="split-reveal">Split Reveal</option>
												<option value="scatter-swap">Scatter Swap</option>
												<option value="slide-shrink">Slide Shrink</option>
												<option value="keyword-burst">Keyword Burst</option>
												<option value="chain-roll">Chain Roll</option>
												<option value="center-burst">Center Burst</option>
												<option value="grid-bounce-dissolve">Grid Bounce</option>
											</optgroup>
										</select>
										<button
											onClick={() => {
												if (selectedCaptions.size === 0) return;
												const newEffect = selectedEffect;
												const ADVANCED_2LINE = ['slide-merge','kick-replace','reveal-zoom','scatter-swap','slide-shrink'];
												const ADVANCED_3LINE = ['cascade-slide'];
												const ADVANCED_4LINE = ['keyword-burst','chain-roll','center-burst','grid-bounce-dissolve'];
												const isAdvanced = [...ADVANCED_2LINE, ...ADVANCED_3LINE, ...ADVANCED_4LINE, 'split-reveal'].includes(newEffect);

												setCaptionPages((prev) => {
													const updated = prev.map((page, idx) => {
														if (!selectedCaptions.has(idx)) return page;
														const text = 'text' in page ? (page as {text: string}).text : '';

														if (isAdvanced) {
															// Advanced effect: auto-split text into lines, store as subEffect with _advanced marker
															const chars = text.replace(/\s/g, '');
															let props: Record<string, string> = {};
															if (newEffect === 'split-reveal') {
																const mid = Math.ceil(chars.length / 2);
																props = {line1Left: chars.slice(0, mid), line1Right: chars.slice(mid), line2: ''};
															} else if (ADVANCED_3LINE.includes(newEffect)) {
																const t = Math.ceil(chars.length / 3);
																props = {lineA: chars.slice(0, t), lineB: chars.slice(t, t * 2), lineC: chars.slice(t * 2)};
															} else if (ADVANCED_4LINE.includes(newEffect)) {
																const q = Math.ceil(chars.length / 4);
																props = {lineA: chars.slice(0, q), lineB: chars.slice(q, q * 2), lineC: chars.slice(q * 2, q * 3), lineD: chars.slice(q * 3)};
																if (newEffect === 'keyword-burst') props.lineE = chars;
															} else {
																const mid = Math.ceil(chars.length / 2);
																props = {lineA: chars.slice(0, mid), lineB: chars.slice(mid)};
															}
															return {
																style: 'subEffect' as const,
																text,
																startMs: page.startMs,
																durationMs: page.durationMs,
																effectType: newEffect,
																_advancedProps: props,
																styleOverrides: page.styleOverrides,
															} as UnifiedCaptionPage;
														}

														return {
															style: 'subEffect' as const,
															text,
															startMs: page.startMs,
															durationMs: page.durationMs,
															effectType: newEffect,
															styleOverrides: page.styleOverrides,
														} as UnifiedCaptionPage;
													});
													console.log('[apply] Changed', selectedCaptions.size, 'captions to', newEffect);
													return updated;
												});
												setSelectedCaptions(new Set());
											}}
											disabled={selectedCaptions.size === 0}
											className="px-3 py-1.5 rounded-lg text-[10px] font-medium bg-[var(--accent-violet)] text-white hover:opacity-90 disabled:opacity-40"
										>
											Apply
										</button>
									</div>
								</div>

								{/* Caption list */}
								<div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/50 p-4">
									<h3 className="text-xs font-semibold text-[var(--text-primary)] mb-3">
										字幕列表 ({captionPages.length})
										{stylingCaptions && <span className="text-[var(--text-muted)] font-normal ml-1">AI 分配中...</span>}
									</h3>
									<div className="space-y-1.5 max-h-60 overflow-y-auto">
										{captionPages.map((page, idx) => {
											const displayText = page.style === 'focusReveal'
												? `${page.line1Left} ${page.line1Right}${page.line2 ? ` / ${page.line2}` : ''}`
												: page.text;
											const isSelected = selectedCaptions.has(idx);
											return (
												<div
													key={idx}
													className={`flex items-center gap-2 text-[11px] rounded px-1.5 py-1 transition-colors ${isSelected ? 'bg-[var(--accent-violet)]/10' : 'hover:bg-[var(--bg-tertiary)]'}`}
												>
													<input
														type="checkbox"
														checked={isSelected}
														onChange={(e) => {
															const next = new Set(selectedCaptions);
															if (e.target.checked) next.add(idx); else next.delete(idx);
															setSelectedCaptions(next);
														}}
														className="w-3 h-3 accent-[var(--accent-violet)] shrink-0"
													/>
													{editingCaptionIdx === idx ? (
														<input
															autoFocus
															value={editingCaptionText}
															onChange={(e) => setEditingCaptionText(e.target.value)}
															onBlur={() => {
																setCaptionPages((prev) => prev.map((p, i) => {
																	if (i !== idx || !('text' in p)) return p;
																	return {...p, text: editingCaptionText} as typeof p;
																}));
																setEditingCaptionIdx(null);
															}}
															onKeyDown={(e) => {
																if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
																if (e.key === 'Escape') setEditingCaptionIdx(null);
															}}
															className="flex-1 px-1.5 py-0.5 text-[11px] rounded border border-[var(--accent-violet)] bg-[var(--bg-secondary)] text-[var(--text-primary)] outline-none"
														/>
													) : (
														<span
															className="flex-1 flex items-center gap-2 cursor-pointer truncate"
															onClick={() => {
																const frame = Math.round(page.startMs / 1000 * FPS);
																playerRef.current?.seekTo(frame);
																setCurrentFrame(frame);
															}}
															onDoubleClick={() => {
																setEditingCaptionIdx(idx);
																setEditingCaptionText(displayText || '');
															}}
														>
															<span className="text-[10px] text-[var(--text-muted)] shrink-0 font-mono">{idx + 1}</span>
															<span className={`text-[9px] px-1.5 py-0.5 rounded-full shrink-0 ${styleBadgeColor[page.style]}`}>
																{page.style === 'subEffect' && 'effectType' in page ? (page as {effectType: string}).effectType : STYLE_LABELS[page.style]}
															</span>
															<span className="truncate text-[var(--text-secondary)]">{displayText}</span>
														</span>
													)}
												</div>
											);
										})}
									</div>
								</div>
								</>
							)}

							{/* Caption list: effects mode with effect ID badges */}
							{mode === 'effects' && rawAssignments.length > 0 && !transcribing && (
								<div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/50 p-4">
									<h3 className="text-xs font-semibold text-[var(--text-primary)] mb-3">
										特效列表 ({rawAssignments.length})
									</h3>
									<div className="space-y-1.5 max-h-60 overflow-y-auto">
										{rawAssignments.map((assign, idx) => {
											const segment = effectAssignments[idx];
											return (
												<div
													key={idx}
													onClick={() => {
														if (segment) {
															playerRef.current?.seekTo(segment.startFrame);
															setCurrentFrame(segment.startFrame);
														}
													}}
													className="flex items-center gap-2 text-[11px] cursor-pointer hover:bg-[var(--bg-tertiary)] rounded px-1.5 py-1 transition-colors"
												>
													<span className="text-[10px] text-[var(--text-muted)] shrink-0 font-mono">{idx + 1}</span>
													<span className="text-[9px] px-1.5 py-0.5 rounded-full shrink-0 bg-cyan-500/20 text-cyan-300">
														{assign.presetId}
													</span>
													<span className="truncate flex-1 text-[var(--text-secondary)]">{assign.text}{assign.sfx ? ` 🔊` : ''}</span>
												</div>
											);
										})}
									</div>
								</div>
							)}
						</div>
					)}
				</div>

				{/* CENTER: Video player */}
				<div className="flex-1 flex flex-col bg-[#0a0a0f] min-w-0">
					<div className="flex-1 flex items-center justify-center p-3 min-h-0">
						<div className="w-full" style={{maxWidth: `calc((100vh - 220px) * ${COMP_WIDTH} / ${COMP_HEIGHT})`}}>
							<div className="overflow-hidden border border-[var(--border-subtle)] shadow-2xl rounded-2xl relative">
								<Player
									key={mode}
									ref={playerRef}
									component={(mode === 'effects' ? SubtitleEffectsComposition : UnifiedSubtitleComposition) as never}
									inputProps={(mode === 'effects' ? effectsInputProps : inputProps) as never}
									durationInFrames={duration}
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
					{/* Transport */}
					<div className="shrink-0 px-4 pb-3 pt-1 relative z-10">
						<input
							type="range"
							min={0}
							max={duration - 1}
							value={currentFrame}
							onChange={(e) => {
								const f = Number(e.target.value);
								playerRef.current?.seekTo(f);
								setCurrentFrame(f);
							}}
							className="w-full h-1 accent-[var(--accent-violet)] cursor-pointer"
						/>
						<div className="flex items-center gap-2 mt-1.5">
							<button
								onClick={() => {
									if (playing) playerRef.current?.pause();
									else playerRef.current?.play();
								}}
								className="w-7 h-7 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)] hover:text-white transition-colors"
							>
								{playing ? (
									<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
										<rect x="6" y="4" width="4" height="16" />
										<rect x="14" y="4" width="4" height="16" />
									</svg>
								) : (
									<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
										<polygon points="5 3 19 12 5 21" />
									</svg>
								)}
							</button>
							<span className="text-[11px] text-[var(--text-muted)] font-mono">
								{fmt(currentFrame)} / {fmt(duration)}
							</span>
						</div>
					</div>
				</div>
			</div>
			{/* Formatted subtitles modal */}
			{showFormatted && formattedSubtitles.length > 0 && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowFormatted(false)}>
					<div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl w-[500px] max-w-[90vw] max-h-[80vh] flex flex-col shadow-2xl" onClick={(e) => e.stopPropagation()}>
						<div className="flex items-center justify-between px-5 py-3 border-b border-[var(--border-subtle)]">
							<h3 className="text-sm font-semibold text-[var(--text-primary)]">Formatted Subtitles ({formattedSubtitles.length})</h3>
							<div className="flex items-center gap-2">
								<button
									onClick={() => {
										const text = formattedSubtitles.join('\n');
										navigator.clipboard.writeText(text);
									}}
									className="px-3 py-1 rounded-lg text-xs bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
								>
									Copy All
								</button>
								<button
									onClick={() => {
										const text = formattedSubtitles.join('\n');
										const blob = new Blob([text], {type: 'text/plain;charset=utf-8'});
										const url = URL.createObjectURL(blob);
										const a = document.createElement('a');
										a.href = url;
										a.download = 'subtitles.txt';
										a.click();
										URL.revokeObjectURL(url);
									}}
									className="px-3 py-1 rounded-lg text-xs bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
								>
									Download
								</button>
								<button
									onClick={() => {
										if (!whisperResult || formattedSubtitles.length === 0) return;
										// Distribute timestamps evenly across formatted subtitles
										const allWords = whisperResult.segments.flatMap((s) => s.words);
										const totalDurationMs = allWords.length > 0
											? Math.round(allWords[allWords.length - 1].end * 1000)
											: formattedSubtitles.length * 2000;
										const avgMs = totalDurationMs / formattedSubtitles.length;
										const pages = formattedSubtitles.map((text, i) => ({
											style: 'subEffect' as const,
											text,
											startMs: Math.round(i * avgMs),
											durationMs: Math.round(avgMs),
											effectType: 'fadeIn' as const,
										}));
										setCaptionPages(pages);
										setShowFormatted(false);
									}}
									className="px-3 py-1 rounded-lg text-xs font-medium bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white hover:opacity-90"
								>
									Apply
								</button>
								<button onClick={() => setShowFormatted(false)} className="text-[var(--text-muted)] hover:text-[var(--text-primary)]">
									<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
								</button>
							</div>
						</div>
						<div className="flex-1 overflow-y-auto p-4">
							<div className="space-y-1">
								{formattedSubtitles.map((sub, i) => (
									<div key={i} className="flex gap-2 text-[12px] py-1 border-b border-[var(--border-subtle)]/50">
										<span className="text-[var(--text-muted)] font-mono w-6 shrink-0 text-right">{i + 1}</span>
										<span className="text-[var(--text-primary)]">{sub}</span>
									</div>
								))}
							</div>
						</div>
					</div>
				</div>
			)}
			{/* Transcription loading modal */}
			{transcribing && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
					<div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl p-8 w-80 text-center shadow-2xl">
						<svg
							className="animate-spin mx-auto mb-4"
							width="40"
							height="40"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
						>
							<circle cx="12" cy="12" r="10" strokeOpacity="0.2" />
							<path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
						</svg>
						<h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">正在识别语音...</h3>
						<div className="w-full h-2 bg-[var(--bg-secondary)] rounded-full overflow-hidden mb-2">
							<div
								className="h-full bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] transition-all duration-300"
								style={{width: `${transcribeProgress * 100}%`}}
							/>
						</div>
						<p className="text-xs text-[var(--text-muted)]">
							{transcribeStatus || `${(transcribeProgress * 100).toFixed(0)}%`}
						</p>
					</div>
				</div>
			)}
		</section>
	);
}
