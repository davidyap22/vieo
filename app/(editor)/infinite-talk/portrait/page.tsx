'use client';

import {useCallback, useEffect, useRef, useState} from 'react';
import {startGeneration, pollStatus, getVideoUrl, enhanceScript, cancelGeneration, type GenerationStatus, type TTSSegment} from '@/lib/infinite-talk-client';
import AspectCropper from '@/components/editor/AspectCropper';

const VOICES = [
	{id: 'English_Upbeat_Woman', label: 'English Upbeat Woman'},
	{id: 'English_Gentle-voiced_man', label: 'Gentle Voiced Man'},
	{id: 'Chinese_sweet_girl_vv1', label: 'Chinese Sweet Girl'},
] as const;

export default function InfiniteTalkPortraitPage() {
	// Raw upload (before crop)
	const [rawFile, setRawFile] = useState<File | null>(null);
	const [rawPreview, setRawPreview] = useState('');
	const [showCropper, setShowCropper] = useState(false);

	// Cropped image (sent to API)
	const [imageFile, setImageFile] = useState<File | null>(null);
	const [imagePreview, setImagePreview] = useState('');
	const [extraImages, setExtraImages] = useState<Array<{file: File; preview: string}>>([]);

	const [voiceId, setVoiceId] = useState('English_Upbeat_Woman');
	const [customVoice, setCustomVoice] = useState('');
	const [script, setScript] = useState('');

	const [scriptExpanded, setScriptExpanded] = useState(false);
	const [polishing, setPolishing] = useState(false);
	const [segments, setSegments] = useState<TTSSegment[]>([]);

	const [jobId, setJobId] = useState('');
	const [status, setStatus] = useState<GenerationStatus | null>(null);
	const [generating, setGenerating] = useState(false);
	const [videoUrl, setVideoUrl] = useState('');

	const dropRef = useRef<HTMLDivElement>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);
	const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

	useEffect(() => {
		return () => {
			if (pollRef.current) clearInterval(pollRef.current);
		};
	}, []);

	const handleImageSelect = useCallback((file: File) => {
		setRawFile(file);
		const url = URL.createObjectURL(file);
		setRawPreview(url);
		setShowCropper(true);
		// Clear previous crop
		setImageFile(null);
		setImagePreview('');
	}, []);

	const handleCropDone = useCallback((croppedFile: File) => {
		setImageFile(croppedFile);
		const url = URL.createObjectURL(croppedFile);
		setImagePreview(url);
		setShowCropper(false);
	}, []);

	const handleCropCancel = useCallback(() => {
		setShowCropper(false);
		setRawFile(null);
		setRawPreview('');
	}, []);

	const handleDrop = useCallback((e: React.DragEvent) => {
		e.preventDefault();
		const file = e.dataTransfer.files[0];
		if (file && file.type.startsWith('image/')) {
			handleImageSelect(file);
		}
	}, [handleImageSelect]);

	const handleCancel = useCallback(async () => {
		if (pollRef.current) {
			clearInterval(pollRef.current);
			pollRef.current = null;
		}
		if (jobId) {
			try { await cancelGeneration(jobId); } catch { /* ignore */ }
		}
		setGenerating(false);
		setStatus({status: 'failed', progress: 0, statusText: 'Cancelled', error: 'Generation cancelled by user'});
	}, [jobId]);

	const handleGenerate = useCallback(async () => {
		if (!imageFile || !script.trim()) return;
		setGenerating(true);
		setStatus(null);
		setVideoUrl('');

		try {
			const voice = voiceId === 'custom' ? customVoice : voiceId;
			const id = await startGeneration(imageFile, voice, script, '9:16', extraImages.map((e) => e.file), segments.length > 0 ? segments : undefined);
			setJobId(id);

			pollRef.current = setInterval(async () => {
				try {
					const s = await pollStatus(id);
					setStatus(s);

					if (s.status === 'completed') {
						if (pollRef.current) clearInterval(pollRef.current);
						pollRef.current = null;
						setVideoUrl(await getVideoUrl(id));
						setGenerating(false);
					} else if (s.status === 'failed') {
						if (pollRef.current) clearInterval(pollRef.current);
						pollRef.current = null;
						setGenerating(false);
					}
				} catch {
					// Ignore transient poll errors
				}
			}, 2000);
		} catch (err) {
			setStatus({
				status: 'failed',
				progress: 0,
				statusText: '',
				error: err instanceof Error ? err.message : 'Generation failed',
			});
			setGenerating(false);
		}
	}, [imageFile, voiceId, customVoice, script]);

	const handlePolish = useCallback(async () => {
		if (!script.trim() || polishing) return;
		setPolishing(true);
		try {
			// Polish = generate TTS segments with emotion/speed/interjections
			// Keep original script untouched, only produce metadata segments
			const result = await enhanceScript(script);
			setSegments(result);
		} catch {
			// Silently fail — user keeps original
		} finally {
			setPolishing(false);
		}
	}, [script, polishing]);

	return (
		<section className="h-screen pt-16 flex flex-col overflow-hidden">
			{/* Top bar */}
			<div className="flex items-center justify-between px-5 py-2 border-b border-[var(--border-subtle)] shrink-0">
				<div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
					<a href="/infinite-talk" className="inline-flex items-center gap-1 hover:text-[var(--text-secondary)] transition-colors">
						<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
						Back
					</a>
					<span>/</span>
					<span className="text-[var(--text-primary)] font-medium">Avatar Talk 9:16</span>
				</div>
				<div className="flex items-center gap-2">
					{generating && (
						<button
							onClick={handleCancel}
							className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg border border-red-500/50 text-red-400 text-xs font-medium hover:bg-red-500/10 transition-colors"
						>
							<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
							Cancel
						</button>
					)}
					<button
						onClick={handleGenerate}
						disabled={!imageFile || !script.trim() || generating}
						className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white font-semibold text-xs hover:scale-105 transition-transform disabled:opacity-40 disabled:hover:scale-100"
					>
						{generating ? (
							<>
								<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="animate-spin"><circle cx="12" cy="12" r="10" strokeDasharray="32" strokeDashoffset="12" /></svg>
								Generating...
							</>
						) : (
							<>
								<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polygon points="5 3 19 12 5 21" /></svg>
								Generate
							</>
						)}
				</button>
			</div>
			</div>

			<div className="flex-1 flex min-h-0">
				{/* LEFT: Controls panel */}
				<div className="w-72 shrink-0 bg-[var(--bg-card)] border-r border-[var(--border-subtle)] overflow-y-auto">
					<div className="p-3 space-y-3">
						{/* Face Image Upload */}
						<Section title="Face Image">
							<div
								ref={dropRef}
								onDrop={handleDrop}
								onDragOver={(e) => e.preventDefault()}
								onClick={() => fileInputRef.current?.click()}
								className="border-2 border-dashed border-[var(--border-subtle)] rounded-xl p-4 text-center cursor-pointer hover:border-[var(--accent-violet)]/50 transition-colors"
							>
								{imagePreview ? (
									<img src={imagePreview} alt="Face (cropped)" className="max-h-40 mx-auto rounded-lg object-contain" />
								) : (
									<div className="space-y-2">
										<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mx-auto text-[var(--text-muted)]">
											<rect x="3" y="3" width="18" height="18" rx="2" />
											<circle cx="8.5" cy="8.5" r="1.5" />
											<path d="M21 15l-5-5L5 21" />
										</svg>
										<p className="text-[11px] text-[var(--text-muted)]">Drop face image here or click to browse</p>
									</div>
								)}
								<input
									ref={fileInputRef}
									type="file"
									accept="image/*"
									className="hidden"
									onChange={(e) => {
										const file = e.target.files?.[0];
										if (file) handleImageSelect(file);
									}}
								/>
							</div>
							{imageFile && (
								<div className="flex items-center gap-2 mt-1">
									<button
										onClick={(e) => {
											e.stopPropagation();
											if (rawFile && rawPreview) {
												setShowCropper(true);
											}
										}}
										className="text-[10px] text-[var(--accent-violet)] hover:text-[var(--accent-violet)]/80"
									>
										Re-crop
									</button>
									<button
										onClick={(e) => {
											e.stopPropagation();
											setImageFile(null);
											setImagePreview('');
											setRawFile(null);
											setRawPreview('');
											setShowCropper(false);
										}}
										className="text-[10px] text-red-400 hover:text-red-300"
									>
										Remove
									</button>
								</div>
							)}
						</Section>

						{/* Enhanced segments preview */}
						{segments.length > 0 && (
							<div className="p-3">
								<div className="rounded-xl border border-[var(--accent-violet)]/30 bg-[var(--accent-violet)]/5 p-3">
									<h4 className="text-[10px] font-semibold text-[var(--accent-violet)] mb-2">AI Enhanced ({segments.length} segments)</h4>
									<div className="space-y-1 max-h-32 overflow-y-auto">
										{segments.map((seg, i) => (
											<div key={i} className="flex items-start gap-2 text-[10px]">
												<span className="shrink-0 px-1 py-0.5 rounded bg-[var(--bg-secondary)] text-[var(--text-muted)] font-mono">{i + 1}</span>
												<span className="shrink-0 px-1.5 py-0.5 rounded-full bg-[var(--accent-violet)]/20 text-[var(--accent-violet)]">{seg.emotion || 'default'}</span>
												<span className="shrink-0 text-[var(--text-muted)]">{seg.speed}x</span>
												<span className="text-[var(--text-secondary)] truncate">{seg.text.slice(0, 40)}{seg.text.length > 40 ? '...' : ''}</span>
											</div>
										))}
									</div>
								</div>
							</div>
						)}

						{/* Additional Angle Images (optional) */}
						<Section title="Additional Angles (optional)">
							<div className="grid grid-cols-3 gap-2">
								{extraImages.map((img, i) => (
									<div key={i} className="relative rounded-lg overflow-hidden border border-[var(--border-subtle)] aspect-square">
										<img src={img.preview} alt={`Angle ${i + 1}`} className="w-full h-full object-cover" />
										<button
											onClick={() => {
												URL.revokeObjectURL(img.preview);
												setExtraImages((prev) => prev.filter((_, j) => j !== i));
											}}
											className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center text-xs hover:bg-red-500"
										>×</button>
									</div>
								))}
								{extraImages.length < 3 && (
									<label className="border-2 border-dashed border-[var(--border-subtle)] rounded-lg aspect-square flex items-center justify-center cursor-pointer hover:border-[var(--accent-violet)]/50 transition-colors">
										<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--text-muted)]">
											<line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
										</svg>
										<input type="file" accept="image/*" className="hidden" onChange={(e) => {
											const f = e.target.files?.[0];
											if (f) setExtraImages((prev) => [...prev, {file: f, preview: URL.createObjectURL(f)}]);
											e.target.value = '';
										}} />
									</label>
								)}
							</div>
							<p className="text-[9px] text-[var(--text-muted)] mt-1.5">Up to 3 extra angles. ~75% of segments use main image, rest use these.</p>
						</Section>

						{/* Voice Selection */}
						<Section title="Voice">
							<select
								value={voiceId}
								onChange={(e) => setVoiceId(e.target.value)}
								className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs focus:outline-none focus:border-[var(--accent-violet)]/50"
							>
								{VOICES.map((v) => (
									<option key={v.id} value={v.id}>{v.label}</option>
								))}
								<option value="custom">Custom Voice ID</option>
							</select>
							{voiceId === 'custom' && (
								<input
									type="text"
									value={customVoice}
									onChange={(e) => setCustomVoice(e.target.value)}
									placeholder="Enter MiniMax voice ID..."
									className="w-full mt-2 px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs focus:outline-none focus:border-[var(--accent-violet)]/50"
								/>
							)}
						</Section>

						{/* Script */}
						<Section title="Script">
							<textarea
								value={script}
								onChange={(e) => { if (e.target.value.length <= 10000) setScript(e.target.value); }}
								placeholder="Enter the script for the talking head video..."
								maxLength={10000}
								rows={8}
								className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs resize-none focus:outline-none focus:border-[var(--accent-violet)]/50"
							/>
							<div className="flex items-center justify-between mt-1">
								<p className={`text-[10px] ${script.length >= 10000 ? 'text-red-400' : 'text-[var(--text-muted)]'}`}>{script.length} / 10,000</p>
								<div className="flex items-center gap-2">
									<button
										onClick={handlePolish}
										disabled={!script.trim() || polishing}
										className="text-[10px] text-[var(--accent-cyan)] hover:text-[var(--accent-cyan)]/80 flex items-center gap-1 disabled:opacity-40"
									>
										{polishing ? (
											<>
												<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="animate-spin"><circle cx="12" cy="12" r="10" strokeDasharray="32" strokeDashoffset="12" /></svg>
												Polishing...
											</>
										) : (
											<>
												<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 2l2.4 7.4H22l-6 4.6 2.3 7L12 16.4 5.7 21l2.3-7L2 9.4h7.6L12 2z" /></svg>
												Polish with AI
											</>
										)}
									</button>
									<button
										onClick={() => setScriptExpanded(true)}
										className="text-[10px] text-[var(--accent-violet)] hover:text-[var(--accent-violet)]/80 flex items-center gap-1"
									>
										<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="15 3 21 3 21 9" /><polyline points="9 21 3 21 3 15" /><line x1="21" y1="3" x2="14" y2="10" /><line x1="3" y1="21" x2="10" y2="14" /></svg>
										Expand
									</button>
								</div>
							</div>
						</Section>
					</div>
				</div>

				{/* CENTER: Preview / Cropper / Status */}
				<div className="flex-1 flex flex-col items-center justify-center bg-[#0a0a0f] min-w-0 p-6">
					{showCropper && rawFile && rawPreview ? (
						<AspectCropper
							imageUrl={rawPreview}
							originalFile={rawFile}
							onCrop={handleCropDone}
							onCancel={handleCropCancel}
						/>
					) : videoUrl ? (
						<div className="w-full max-w-lg">
							<video
								src={videoUrl}
								controls
								autoPlay
								className="w-full rounded-2xl border border-[var(--border-subtle)] shadow-2xl"
							/>
							<div className="flex items-center justify-center gap-3 mt-4">
								<a
									href={videoUrl}
									download={`infinite-talk-${jobId}.mp4`}
									className="px-4 py-2 rounded-lg bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white text-xs font-medium hover:opacity-90 transition-opacity"
								>
									Download Video
								</a>
								<button
									onClick={() => {
										setVideoUrl('');
										setStatus(null);
										setJobId('');
									}}
									className="px-4 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)] text-xs font-medium hover:text-[var(--text-primary)] transition-colors"
								>
									New Generation
								</button>
							</div>
						</div>
					) : generating && status ? (
						<div className="w-full max-w-md space-y-4">
							<div className="text-center">
								<div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)]">
									<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="animate-spin text-[var(--accent-violet)]">
										<circle cx="12" cy="12" r="10" strokeDasharray="32" strokeDashoffset="12" />
									</svg>
									<span className="text-xs text-[var(--text-primary)] font-medium">Generating Video</span>
								</div>
							</div>
							<div className="w-full h-2 bg-[var(--bg-secondary)] rounded-full overflow-hidden">
								<div
									className="h-full bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] transition-all duration-500"
									style={{width: `${status.progress}%`}}
								/>
							</div>
							<p className="text-xs text-[var(--text-muted)] text-center">{status.progress}%</p>
							<p className="text-[11px] text-[var(--text-secondary)] text-center break-words">{status.statusText}</p>
							{status.error && (
								<p className="text-[11px] text-red-400 text-center">{status.error}</p>
							)}
						</div>
					) : status?.status === 'failed' ? (
						<div className="text-center space-y-3">
							<div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20">
								<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-red-400">
									<circle cx="12" cy="12" r="10" />
									<line x1="15" y1="9" x2="9" y2="15" />
									<line x1="9" y1="9" x2="15" y2="15" />
								</svg>
								<span className="text-xs text-red-400 font-medium">Generation Failed</span>
							</div>
							<p className="text-[11px] text-red-400 max-w-md break-words">{status.error}</p>
						</div>
					) : imagePreview ? (
						<div className="text-center space-y-4">
							<img src={imagePreview} alt="Face preview (cropped)" className="max-h-[70vh] mx-auto rounded-2xl border border-[var(--border-subtle)] shadow-2xl object-contain" />
							<p className="text-[11px] text-[var(--text-muted)]">Ready to generate &mdash; enter a script and hit Generate</p>
						</div>
					) : (
						<div className="text-center space-y-4">
							<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="mx-auto text-[var(--text-muted)]/30">
								<rect x="2" y="2" width="20" height="20" rx="2.18" />
								<line x1="7" y1="2" x2="7" y2="22" />
								<line x1="17" y1="2" x2="17" y2="22" />
								<line x1="2" y1="12" x2="22" y2="12" />
								<line x1="2" y1="7" x2="7" y2="7" />
								<line x1="2" y1="17" x2="7" y2="17" />
								<line x1="17" y1="7" x2="22" y2="7" />
								<line x1="17" y1="17" x2="22" y2="17" />
							</svg>
							<div>
								<p className="text-sm text-[var(--text-secondary)]">Upload a face image, select a voice, and enter your script</p>
								<p className="text-[11px] text-[var(--text-muted)] mt-1">Image will be auto-cropped to 9:16 portrait ratio</p>
							</div>
						</div>
					)}
				</div>
			</div>
			{/* Script expand modal */}
			{scriptExpanded && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setScriptExpanded(false)}>
					<div className="w-full max-w-4xl mx-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl shadow-2xl flex flex-col h-[90vh]" onClick={(e) => e.stopPropagation()}>
						<div className="flex items-center justify-between px-5 py-3 border-b border-[var(--border-subtle)]">
							<h3 className="text-sm font-semibold text-[var(--text-primary)]">Script</h3>
							<button
								onClick={() => setScriptExpanded(false)}
								className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
							>
								<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
							</button>
						</div>
						<textarea
							value={script}
							onChange={(e) => { if (e.target.value.length <= 10000) setScript(e.target.value); }}
							placeholder="Enter the script for the talking head video..."
							maxLength={10000}
							autoFocus
							className="flex-1 w-full px-5 py-4 bg-transparent text-[var(--text-primary)] text-sm leading-relaxed resize-none focus:outline-none"
						/>
						<div className="flex items-center justify-between px-5 py-3 border-t border-[var(--border-subtle)]">
							<p className={`text-[11px] ${script.length >= 10000 ? 'text-red-400' : 'text-[var(--text-muted)]'}`}>{script.length} / 10,000</p>
							<button
								onClick={() => setScriptExpanded(false)}
								className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white text-xs font-medium hover:opacity-90 transition-opacity"
							>
								Done
							</button>
						</div>
					</div>
				</div>
			)}
		</section>
	);
}

function Section({title, children}: {title: string; children: React.ReactNode}) {
	return (
		<div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/50 p-4">
			<h3 className="text-xs font-semibold text-[var(--text-primary)] mb-3">{title}</h3>
			{children}
		</div>
	);
}
