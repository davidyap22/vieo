'use client';

import {useCallback, useEffect, useRef, useState} from 'react';
import Link from 'next/link';

type Status = 'idle' | 'uploading' | 'processing' | 'done' | 'error';

export default function CharacterSwapPage() {
	const [imageFile, setImageFile] = useState<File | null>(null);
	const [imagePreview, setImagePreview] = useState('');
	const [videoFile, setVideoFile] = useState<File | null>(null);
	const [videoPreview, setVideoPreview] = useState('');
	const [status, setStatus] = useState<Status>('idle');
	const [localTaskId, setLocalTaskId] = useState('');
	const [totalChunks, setTotalChunks] = useState(0);
	const [progress, setProgress] = useState(0);
	const [statusText, setStatusText] = useState('');
	const [resultUrls, setResultUrls] = useState<string[]>([]);
	const [error, setError] = useState('');
	const imgRef = useRef<HTMLInputElement>(null);
	const vidRef = useRef<HTMLInputElement>(null);
	const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

	useEffect(() => {
		return () => { if (pollRef.current) clearInterval(pollRef.current); };
	}, []);

	const handleGenerate = useCallback(async () => {
		if (!imageFile || !videoFile) return;
		setStatus('uploading');
		setError('');
		setResultUrls([]);
		setProgress(0);
		setStatusText('Uploading files...');

		try {
			const form = new FormData();
			form.append('image', imageFile);
			form.append('video', videoFile);

			const res = await fetch('/api/character-swap', {method: 'POST', body: form});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || 'Submit failed');

			setLocalTaskId(data.localTaskId);
			setTotalChunks(data.totalChunks || 1);
			setStatus('processing');
			setStatusText(`Processing ${data.totalChunks || 1} chunk(s)...`);

			// Poll for results
			pollRef.current = setInterval(async () => {
				try {
					const qRes = await fetch(`/api/character-swap?localTaskId=${data.localTaskId}`);
					const qData = await qRes.json();

					setProgress(qData.progress || 0);
					setStatusText(qData.statusText || 'Processing...');

					if (qData.status === 'SUCCESS') {
						if (pollRef.current) clearInterval(pollRef.current);
						setResultUrls(qData.results?.map((r: {url: string}) => r.url) || []);
						setStatus('done');
					} else if (qData.status === 'FAILED') {
						if (pollRef.current) clearInterval(pollRef.current);
						setError(qData.error || 'Generation failed');
						setStatus('error');
					}
				} catch { /* keep polling */ }
			}, 5000);
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Failed');
			setStatus('error');
		}
	}, [imageFile, videoFile]);

	const handleCancel = useCallback(async () => {
		if (pollRef.current) {
			clearInterval(pollRef.current);
			pollRef.current = null;
		}
		if (localTaskId) {
			try {
				await fetch(`/api/character-swap?localTaskId=${localTaskId}`, {method: 'DELETE'});
			} catch { /* ignore */ }
		}
		setStatus('error');
		setError('Cancelled by user');
		setStatusText('Cancelled');
	}, [localTaskId]);

	return (
		<section className="h-screen pt-16 flex flex-col overflow-hidden">
			{/* Top bar */}
			<div className="flex items-center justify-between px-5 py-2 border-b border-[var(--border-subtle)] shrink-0">
				<div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
					<Link href="/infinite-talk" className="inline-flex items-center gap-1 hover:text-[var(--text-secondary)] transition-colors">
						<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
						Back
					</Link>
					<span>/</span>
					<span className="text-[var(--text-primary)] font-medium">Character Swap & Motion Transfer</span>
				</div>
				<div className="flex items-center gap-2">
					{(status === 'uploading' || status === 'processing') && (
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
						disabled={!imageFile || !videoFile || status === 'uploading' || status === 'processing'}
						className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white font-semibold text-xs hover:scale-105 transition-transform disabled:opacity-40 disabled:hover:scale-100"
					>
						{status === 'uploading' || status === 'processing' ? (
							<>
								<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="animate-spin"><circle cx="12" cy="12" r="10" strokeDasharray="32" strokeDashoffset="12" /></svg>
								{status === 'uploading' ? 'Uploading...' : 'Processing...'}
							</>
						) : 'Generate'}
					</button>
				</div>
			</div>

			<div className="flex-1 flex min-h-0">
				{/* LEFT: Upload controls */}
				<div className="w-64 shrink-0 bg-[var(--bg-card)] border-r border-[var(--border-subtle)] overflow-y-auto p-3 space-y-3">
					{/* Character Image */}
					<div>
						<label className="block text-[10px] font-medium text-[var(--text-muted)] mb-1.5">Character Image</label>
						<div
							onClick={() => imgRef.current?.click()}
							onDragOver={(e) => e.preventDefault()}
							onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f?.type.startsWith('image/')) { setImageFile(f); setImagePreview(URL.createObjectURL(f)); } }}
							className="relative aspect-square rounded-xl border-2 border-dashed border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 flex flex-col items-center justify-center cursor-pointer hover:border-[var(--accent-violet)] transition-colors overflow-hidden"
						>
							{imagePreview ? (
								<img src={imagePreview} alt="Character" className="absolute inset-0 w-full h-full object-cover" />
							) : (
								<>
									<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--text-muted)] mb-1"><circle cx="12" cy="8" r="5" /><path d="M20 21a8 8 0 1 0-16 0" /></svg>
									<p className="text-[9px] text-[var(--text-muted)]">Drop image here</p>
								</>
							)}
							<input ref={imgRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setImageFile(f); setImagePreview(URL.createObjectURL(f)); } }} />
						</div>
						{imageFile && <button onClick={() => { setImageFile(null); setImagePreview(''); }} className="text-[9px] text-red-400 hover:text-red-300 mt-1">Remove</button>}
					</div>

					{/* Motion Video */}
					<div>
						<label className="block text-[10px] font-medium text-[var(--text-muted)] mb-1.5">Motion Video</label>
						<div
							onClick={() => vidRef.current?.click()}
							onDragOver={(e) => e.preventDefault()}
							onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f?.type.startsWith('video/')) { setVideoFile(f); setVideoPreview(URL.createObjectURL(f)); } }}
							className="relative aspect-video rounded-xl border-2 border-dashed border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 flex flex-col items-center justify-center cursor-pointer hover:border-[var(--accent-violet)] transition-colors overflow-hidden"
						>
							{videoPreview ? (
								<video src={videoPreview} className="absolute inset-0 w-full h-full object-cover" muted loop autoPlay playsInline />
							) : (
								<>
									<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--text-muted)] mb-1"><rect x="2" y="3" width="20" height="18" rx="2" /><path d="M10 9l5 3-5 3V9z" /></svg>
									<p className="text-[9px] text-[var(--text-muted)]">Drop video here</p>
								</>
							)}
							<input ref={vidRef} type="file" accept="video/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setVideoFile(f); setVideoPreview(URL.createObjectURL(f)); } }} />
						</div>
						{videoFile && <button onClick={() => { setVideoFile(null); setVideoPreview(''); }} className="text-[9px] text-red-400 hover:text-red-300 mt-1">Remove</button>}
					</div>

					{/* Status */}
					{(status === 'uploading' || status === 'processing') && (
						<div className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] p-3">
							<div className="flex items-center gap-2 mb-2">
								<svg className="animate-spin shrink-0" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
									<circle cx="12" cy="12" r="10" strokeOpacity="0.2" /><path d="M12 2a10 10 0 0110 10" strokeLinecap="round" />
								</svg>
								<span className="text-[10px] font-medium text-[var(--text-primary)]">{statusText}</span>
							</div>
							{totalChunks > 1 && (
								<div className="w-full h-1.5 bg-[var(--bg-primary)] rounded-full overflow-hidden">
									<div className="h-full bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] transition-all" style={{width: `${progress}%`}} />
								</div>
							)}
							{totalChunks > 1 && <p className="text-[9px] text-[var(--text-muted)] mt-1">{totalChunks} chunks · max 5 concurrent</p>}
						</div>
					)}
					{error && <p className="text-[10px] text-red-400 p-2 rounded-lg bg-red-500/10">{error}</p>}
				</div>

				{/* RIGHT: Result */}
				<div className="flex-1 flex items-center justify-center bg-[#0a0a0f] p-6">
					{status === 'done' && resultUrls.length > 0 ? (
						<div className="w-full max-w-2xl">
							{resultUrls.length === 1 ? (
								<div className="rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-black">
									<video src={resultUrls[0]} className="w-full" controls autoPlay loop />
								</div>
							) : (
								<div className="space-y-3">
									<p className="text-xs text-[var(--text-muted)] text-center mb-2">{resultUrls.length} video chunks generated</p>
									{resultUrls.map((url, i) => (
										<div key={i} className="rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-black">
											<video src={url} className="w-full" controls />
											<div className="p-2 flex justify-between items-center">
												<span className="text-[10px] text-[var(--text-muted)]">Chunk {i + 1}</span>
												<a href={url} target="_blank" rel="noopener noreferrer" download className="text-[10px] text-[var(--accent-cyan)] hover:underline">Download</a>
											</div>
										</div>
									))}
								</div>
							)}
							<div className="flex justify-end mt-3 gap-2">
								{resultUrls.map((url, i) => (
									<a key={i} href={url} target="_blank" rel="noopener noreferrer" download className="px-3 py-1.5 rounded-lg text-xs font-medium bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white hover:opacity-90">
										{resultUrls.length > 1 ? `Download ${i + 1}` : 'Download Video'}
									</a>
								))}
							</div>
						</div>
					) : (
						<div className="text-center">
							<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="mx-auto mb-3 text-[var(--text-muted)]">
								<rect x="2" y="3" width="20" height="18" rx="2" /><path d="M10 9l5 3-5 3V9z" />
							</svg>
							<p className="text-sm text-[var(--text-muted)]">Result video will appear here</p>
							<p className="text-xs text-[var(--text-muted)] mt-1">Videos longer than 10s will be split into chunks</p>
						</div>
					)}
				</div>
			</div>
		</section>
	);
}
