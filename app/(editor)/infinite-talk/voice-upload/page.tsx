'use client';

import {useCallback, useEffect, useRef, useState} from 'react';
import {useSearchParams} from 'next/navigation';
import {startVoiceUploadGeneration, pollStatus, getVideoUrl, cancelGeneration, type GenerationStatus} from '@/lib/infinite-talk-client';

export default function VoiceUploadPage() {
	const searchParams = useSearchParams();
	const aspectRatio = searchParams.get('ratio') === '9:16' ? '9:16' : '16:9';
	const isPortrait = aspectRatio === '9:16';

	const [imageFile, setImageFile] = useState<File | null>(null);
	const [imagePreview, setImagePreview] = useState('');
	const [extraImages, setExtraImages] = useState<Array<{file: File; preview: string}>>([]);
	const [audioFile, setAudioFile] = useState<File | null>(null);
	const [audioName, setAudioName] = useState('');

	const [jobId, setJobId] = useState('');
	const [status, setStatus] = useState<GenerationStatus | null>(null);
	const [generating, setGenerating] = useState(false);
	const [videoUrl, setVideoUrl] = useState('');

	const imgInputRef = useRef<HTMLInputElement>(null);
	const audioInputRef = useRef<HTMLInputElement>(null);
	const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

	useEffect(() => {
		return () => { if (pollRef.current) clearInterval(pollRef.current); };
	}, []);

	const handleImageSelect = useCallback((file: File) => {
		setImageFile(file);
		setImagePreview(URL.createObjectURL(file));
	}, []);

	const handleAudioSelect = useCallback((file: File) => {
		setAudioFile(file);
		setAudioName(file.name);
	}, []);

	const handleCancel = useCallback(async () => {
		if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
		if (jobId) { try { await cancelGeneration(jobId); } catch { /* ignore */ } }
		setGenerating(false);
		setStatus({status: 'failed', progress: 0, statusText: 'Cancelled', error: 'Generation cancelled by user'});
	}, [jobId]);

	const handleGenerate = useCallback(async () => {
		if (!imageFile || !audioFile) return;
		setGenerating(true);
		setStatus(null);
		setVideoUrl('');

		try {
			const id = await startVoiceUploadGeneration(imageFile, audioFile, aspectRatio, extraImages.map(e => e.file));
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
				} catch { /* ignore transient poll errors */ }
			}, 2000);
		} catch (err) {
			setStatus({status: 'failed', progress: 0, statusText: '', error: err instanceof Error ? err.message : 'Generation failed'});
			setGenerating(false);
		}
	}, [imageFile, audioFile, aspectRatio, extraImages]);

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
					<span className="text-[var(--text-primary)] font-medium">Voice Upload {isPortrait ? '9:16' : '16:9'}</span>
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
						disabled={!imageFile || !audioFile || generating}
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
								onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f?.type.startsWith('image/')) handleImageSelect(f); }}
								onDragOver={(e) => e.preventDefault()}
								onClick={() => imgInputRef.current?.click()}
								className="border-2 border-dashed border-[var(--border-subtle)] rounded-xl p-4 text-center cursor-pointer hover:border-[var(--accent-violet)]/50 transition-colors"
							>
								{imagePreview ? (
									<img src={imagePreview} alt="Face" className="max-h-40 mx-auto rounded-lg object-contain" />
								) : (
									<div className="space-y-2">
										<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mx-auto text-[var(--text-muted)]">
											<rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="M21 15l-5-5L5 21" />
										</svg>
										<p className="text-[11px] text-[var(--text-muted)]">Drop face image here or click to browse</p>
									</div>
								)}
								<input ref={imgInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageSelect(f); }} />
							</div>
							{imageFile && (
								<button onClick={() => { setImageFile(null); setImagePreview(''); }} className="text-[10px] text-red-400 hover:text-red-300 mt-1">Remove image</button>
							)}
						</Section>

						{/* Additional Angle Images */}
						<Section title="Additional Angles (optional)">
							<div className="grid grid-cols-3 gap-2">
								{extraImages.map((img, i) => (
									<div key={i} className="relative rounded-lg overflow-hidden border border-[var(--border-subtle)] aspect-square">
										<img src={img.preview} alt={`Angle ${i + 1}`} className="w-full h-full object-cover" />
										<button
											onClick={() => { URL.revokeObjectURL(img.preview); setExtraImages(prev => prev.filter((_, j) => j !== i)); }}
											className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center text-xs hover:bg-red-500"
										>x</button>
									</div>
								))}
								{extraImages.length < 3 && (
									<label className="border-2 border-dashed border-[var(--border-subtle)] rounded-lg aspect-square flex items-center justify-center cursor-pointer hover:border-[var(--accent-violet)]/50 transition-colors">
										<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--text-muted)]">
											<line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
										</svg>
										<input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) setExtraImages(prev => [...prev, {file: f, preview: URL.createObjectURL(f)}]); e.target.value = ''; }} />
									</label>
								)}
							</div>
							<p className="text-[9px] text-[var(--text-muted)] mt-1.5">Up to 3 extra angles. ~75% of segments use main image, rest use these.</p>
						</Section>

						{/* Audio File Upload */}
						<Section title="Audio File">
							<div
								onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f && (f.type.startsWith('audio/') || /\.(mp3|wav|m4a|ogg|flac|aac)$/i.test(f.name))) handleAudioSelect(f); }}
								onDragOver={(e) => e.preventDefault()}
								onClick={() => audioInputRef.current?.click()}
								className="border-2 border-dashed border-[var(--border-subtle)] rounded-xl p-4 text-center cursor-pointer hover:border-[var(--accent-violet)]/50 transition-colors"
							>
								{audioFile ? (
									<div className="space-y-2">
										<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mx-auto text-[var(--accent-cyan)]">
											<path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
										</svg>
										<p className="text-[11px] text-[var(--text-primary)] font-medium truncate px-2">{audioName}</p>
										<p className="text-[9px] text-[var(--text-muted)]">{(audioFile.size / 1024 / 1024).toFixed(1)} MB</p>
									</div>
								) : (
									<div className="space-y-2">
										<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mx-auto text-[var(--text-muted)]">
											<path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
										</svg>
										<p className="text-[11px] text-[var(--text-muted)]">Drop audio file here or click to browse</p>
										<p className="text-[9px] text-[var(--text-muted)]">MP3, WAV, M4A, OGG, FLAC</p>
									</div>
								)}
								<input ref={audioInputRef} type="file" accept="audio/*,.mp3,.wav,.m4a,.ogg,.flac,.aac" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleAudioSelect(f); }} />
							</div>
							{audioFile && (
								<button onClick={() => { setAudioFile(null); setAudioName(''); }} className="text-[10px] text-red-400 hover:text-red-300 mt-1">Remove audio</button>
							)}
						</Section>

						{/* Aspect Ratio display */}
						<div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/50 px-4 py-3 flex items-center gap-2">
							<span className="text-[10px] text-[var(--text-muted)]">Aspect Ratio:</span>
							<span className="text-xs font-medium text-[var(--accent-violet)]">{aspectRatio}</span>
						</div>
					</div>
				</div>

				{/* CENTER: Preview & Status */}
				<div className="flex-1 flex flex-col items-center justify-center bg-[#0a0a0f] min-w-0 p-6">
					{videoUrl ? (
						<div className="w-full max-w-lg">
							<video src={videoUrl} controls autoPlay className="w-full rounded-2xl border border-[var(--border-subtle)] shadow-2xl" />
							<div className="flex items-center justify-center gap-3 mt-4">
								<a
									href={videoUrl}
									download={`voice-upload-${jobId}.mp4`}
									className="px-4 py-2 rounded-lg bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white text-xs font-medium hover:opacity-90 transition-opacity"
								>
									Download Video
								</a>
								<button
									onClick={() => { setVideoUrl(''); setStatus(null); setJobId(''); }}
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
								<div className="h-full bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] transition-all duration-500" style={{width: `${status.progress}%`}} />
							</div>
							<p className="text-xs text-[var(--text-muted)] text-center">{status.progress}%</p>
							<p className="text-[11px] text-[var(--text-secondary)] text-center break-words">{status.statusText}</p>
							{status.error && <p className="text-[11px] text-red-400 text-center">{status.error}</p>}
						</div>
					) : status?.status === 'failed' ? (
						<div className="text-center space-y-3">
							<div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20">
								<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-red-400">
									<circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
								</svg>
								<span className="text-xs text-red-400 font-medium">Generation Failed</span>
							</div>
							<p className="text-[11px] text-red-400 max-w-md break-words">{status.error}</p>
						</div>
					) : imagePreview ? (
						<div className="text-center space-y-4">
							<img src={imagePreview} alt="Face preview" className="max-h-[70vh] mx-auto rounded-2xl border border-[var(--border-subtle)] shadow-2xl object-contain" />
							<p className="text-[11px] text-[var(--text-muted)]">
								{audioFile ? 'Ready to generate — hit Generate' : 'Upload an audio file to continue'}
							</p>
						</div>
					) : (
						<div className="text-center space-y-4">
							<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="mx-auto text-[var(--text-muted)]/30">
								<path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
							</svg>
							<div>
								<p className="text-sm text-[var(--text-secondary)]">Upload a face image and an audio file</p>
								<p className="text-[11px] text-[var(--text-muted)] mt-1">AI will generate a {isPortrait ? 'portrait 9:16' : 'landscape 16:9'} lip-synced video using your audio</p>
							</div>
						</div>
					)}
				</div>
			</div>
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
