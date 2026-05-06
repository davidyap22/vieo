'use client';

import {useCallback, useEffect, useRef, useState} from 'react';
import Link from 'next/link';

interface ResultImage {
	url: string;
	outputType: string;
}

type Status = 'idle' | 'uploading' | 'processing' | 'done' | 'error';

export default function Image360Page() {
	const [imageFile, setImageFile] = useState<File | null>(null);
	const [imagePreview, setImagePreview] = useState('');
	const [status, setStatus] = useState<Status>('idle');
	const [taskId, setTaskId] = useState('');
	const [results, setResults] = useState<ResultImage[]>([]);
	const [error, setError] = useState('');
	const fileRef = useRef<HTMLInputElement>(null);
	const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

	// Cleanup polling on unmount
	useEffect(() => {
		return () => { if (pollRef.current) clearInterval(pollRef.current); };
	}, []);

	const handleFile = useCallback((file: File) => {
		if (file.size > 5 * 1024 * 1024) {
			setError('Image must be under 5MB');
			return;
		}
		setImageFile(file);
		setImagePreview(URL.createObjectURL(file));
		setResults([]);
		setError('');
		setStatus('idle');
	}, []);

	const handleDrop = useCallback((e: React.DragEvent) => {
		e.preventDefault();
		const file = e.dataTransfer.files[0];
		if (file?.type.startsWith('image/')) handleFile(file);
	}, [handleFile]);

	const handleGenerate = useCallback(async () => {
		if (!imageFile) return;
		setStatus('uploading');
		setError('');
		setResults([]);

		try {
			const form = new FormData();
			form.append('image', imageFile);

			const res = await fetch('/api/360-image', {method: 'POST', body: form});
			const data = await res.json();

			if (!res.ok) throw new Error(data.error || 'Submit failed');

			setTaskId(data.taskId);
			const localId = data.localTaskId || '';
			setStatus('processing');

			// Start polling
			pollRef.current = setInterval(async () => {
				try {
					const qRes = await fetch(`/api/360-image?taskId=${data.taskId}&localTaskId=${localId}`);
					const qData = await qRes.json();

					if (qData.status === 'SUCCESS') {
						if (pollRef.current) clearInterval(pollRef.current);
						setResults(qData.results || []);
						setStatus('done');
					} else if (qData.status === 'FAILED') {
						if (pollRef.current) clearInterval(pollRef.current);
						setError(qData.error || 'Generation failed');
						setStatus('error');
					}
				} catch {
					// Keep polling on network errors
				}
			}, 3000);
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Failed');
			setStatus('error');
		}
	}, [imageFile, prompt]);

	const downloadImage = useCallback(async (url: string, idx: number) => {
		const res = await fetch(url);
		const blob = await res.blob();
		const a = document.createElement('a');
		a.href = URL.createObjectURL(blob);
		a.download = `360_angle_${idx + 1}.png`;
		a.click();
		URL.revokeObjectURL(a.href);
	}, []);

	const [downloading, setDownloading] = useState(false);
	const downloadAll = useCallback(async () => {
		if (results.length === 0) return;
		setDownloading(true);
		for (let i = 0; i < results.length; i++) {
			await downloadImage(results[i].url, i);
			// Small delay to avoid browser blocking multiple downloads
			await new Promise((r) => setTimeout(r, 300));
		}
		setDownloading(false);
	}, [results, downloadImage]);

	return (
		<section className="min-h-screen pt-20 pb-20 px-6">
			<div className="max-w-4xl mx-auto">
				{/* Header */}
				<div className="flex items-center gap-3 mb-8">
					<Link
						href="/infinite-talk"
						className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-violet)] transition-all"
					>
						<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
							<path d="M19 12H5M12 19l-7-7 7-7" />
						</svg>
						Back
					</Link>
					<span className="text-xs text-[var(--text-muted)]">/</span>
					<span className="text-xs text-[var(--text-primary)] font-medium">360° Image Generation</span>
				</div>

				<h1 className="text-3xl font-bold tracking-tight mb-2" style={{fontFamily: 'Syne, sans-serif'}}>
					360° Image Generation
				</h1>
				<p className="text-sm text-[var(--text-secondary)] mb-8">
					Upload one image and AI generates views from every angle.
				</p>

				<div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
					{/* Left: Upload + Controls */}
					<div className="space-y-5">
						{/* Upload area */}
						<div
							onClick={() => fileRef.current?.click()}
							onDragOver={(e) => e.preventDefault()}
							onDrop={handleDrop}
							className="relative aspect-square rounded-2xl border-2 border-dashed border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 flex flex-col items-center justify-center cursor-pointer hover:border-[var(--accent-violet)] transition-colors overflow-hidden"
						>
							{imagePreview ? (
								<img src={imagePreview} alt="Preview" className="absolute inset-0 w-full h-full object-cover" />
							) : (
								<>
									<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--text-muted)] mb-3">
										<rect x="3" y="3" width="18" height="18" rx="2" />
										<circle cx="8.5" cy="8.5" r="1.5" />
										<path d="M21 15l-5-5L5 21" />
									</svg>
									<p className="text-sm text-[var(--text-muted)]">Drop image or click to upload</p>
									<p className="text-xs text-[var(--text-muted)] mt-1">Max 5MB • PNG, JPG, WebP</p>
								</>
							)}
							<input
								ref={fileRef}
								type="file"
								accept="image/*"
								className="hidden"
								onChange={(e) => {
									const f = e.target.files?.[0];
									if (f) handleFile(f);
								}}
							/>
						</div>

						{/* Generate button */}
						<button
							onClick={handleGenerate}
							disabled={!imageFile || status === 'uploading' || status === 'processing'}
							className="w-full px-6 py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white hover:opacity-90 transition-opacity disabled:opacity-40"
						>
							{status === 'uploading' ? 'Uploading...' : status === 'processing' ? 'Generating...' : 'Generate 360° Images'}
						</button>

						{/* Status */}
						{status === 'processing' && (
							<div className="flex items-center gap-3 p-4 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)]">
								<svg className="animate-spin" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
									<circle cx="12" cy="12" r="10" strokeOpacity="0.2" />
									<path d="M12 2a10 10 0 0110 10" strokeLinecap="round" />
								</svg>
								<div>
									<p className="text-sm font-medium text-[var(--text-primary)]">Processing...</p>
									<p className="text-xs text-[var(--text-muted)]">This may take a few minutes. Task: {taskId}</p>
								</div>
							</div>
						)}

						{error && (
							<p className="text-sm text-red-400 p-3 rounded-xl bg-red-500/10 border border-red-500/20">{error}</p>
						)}
					</div>

					{/* Right: Results */}
					<div>
						{status === 'done' && results.length > 0 ? (
							<>
								<div className="flex items-center justify-between mb-4">
									<h2 className="text-sm font-semibold text-[var(--text-primary)]">
										Results ({results.length} images)
									</h2>
									<button
										onClick={downloadAll}
										disabled={downloading}
										className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white hover:opacity-90 transition-opacity disabled:opacity-50"
									>
										<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
											<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
											<polyline points="7 10 12 15 17 10" />
											<line x1="12" y1="15" x2="12" y2="3" />
										</svg>
										{downloading ? 'Downloading...' : 'Download All'}
									</button>
								</div>
								<div className="grid grid-cols-3 gap-2 max-h-[600px] overflow-y-auto pr-1">
									{results.map((r, i) => (
										<div key={i} className="group relative rounded-lg overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
											<img src={r.url} alt={`Angle ${i + 1}`} className="w-full aspect-square object-cover" />
											<button
												onClick={() => downloadImage(r.url, i)}
												className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
											>
												<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
													<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
													<polyline points="7 10 12 15 17 10" />
													<line x1="12" y1="15" x2="12" y2="3" />
												</svg>
											</button>
										</div>
									))}
								</div>
							</>
						) : (
							<div className="relative rounded-2xl overflow-hidden border border-dashed border-[var(--border-subtle)] bg-[var(--bg-secondary)]/30 min-h-[300px]">
								<img
									src="/infinite Talk/360 preview image.jpeg"
									alt="360° Preview"
									className="w-full h-full object-cover opacity-60"
								/>
								<div className="absolute inset-0 flex items-center justify-center">
									<p className="text-sm text-white font-medium bg-black/40 px-4 py-2 rounded-lg backdrop-blur-sm">
										Generated images will appear here
									</p>
								</div>
							</div>
						)}
					</div>
				</div>
			</div>
		</section>
	);
}
