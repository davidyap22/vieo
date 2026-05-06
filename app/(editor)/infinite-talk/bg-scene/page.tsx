'use client';

import {useCallback, useEffect, useRef, useState} from 'react';

type Status = 'idle' | 'uploading' | 'processing' | 'done' | 'error';

const SCENES = [
	{id: 1, name: 'Area 1', ratio: '16:9', sample: '/infinite Talk/background scene generator/area1.png'},
	{id: 2, name: 'Area 2', ratio: '16:9', sample: '/infinite Talk/background scene generator/area2.png'},
	{id: 3, name: 'Area 3', ratio: '16:9', sample: '/infinite Talk/background scene generator/area3.png'},
	{id: 4, name: 'Area 4', ratio: '16:9', sample: '/infinite Talk/background scene generator/area4.png'},
	{id: 5, name: 'Area 5', ratio: '9:16', sample: '/infinite Talk/background scene generator/area5.png'},
	{id: 6, name: 'Area 6', ratio: '9:16', sample: '/infinite Talk/background scene generator/area6.png'},
	{id: 7, name: 'Area 7', ratio: '9:16', sample: '/infinite Talk/background scene generator/area7.png'},
] as const;

export default function BgScenePage() {
	const [imageFile, setImageFile] = useState<File | null>(null);
	const [imagePreview, setImagePreview] = useState('');
	const [selectedScene, setSelectedScene] = useState<number | null>(null);
	const [status, setStatus] = useState<Status>('idle');
	const [statusText, setStatusText] = useState('');
	const [resultUrl, setResultUrl] = useState('');
	const [error, setError] = useState('');
	const fileInputRef = useRef<HTMLInputElement>(null);
	const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

	useEffect(() => {
		return () => { if (pollRef.current) clearInterval(pollRef.current); };
	}, []);

	const handleImageSelect = useCallback((file: File) => {
		setImageFile(file);
		setImagePreview(URL.createObjectURL(file));
	}, []);

	const handleGenerate = useCallback(async () => {
		if (!imageFile || selectedScene === null) return;
		setStatus('uploading');
		setError('');
		setResultUrl('');
		setStatusText('Uploading files...');

		try {
			const form = new FormData();
			form.append('image', imageFile);
			form.append('sceneId', String(selectedScene));

			const res = await fetch('/api/bg-scene', {method: 'POST', body: form});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || 'Submit failed');

			setStatus('processing');
			setStatusText('AI is generating your scene...');

			// Poll for results
			pollRef.current = setInterval(async () => {
				try {
					const qRes = await fetch(`/api/bg-scene?taskId=${data.taskId}&localTaskId=${data.localTaskId}`);
					const qData = await qRes.json();

					if (qData.status === 'SUCCESS' && qData.resultUrl) {
						if (pollRef.current) clearInterval(pollRef.current);
						setResultUrl(qData.resultUrl);
						setStatus('done');
						setStatusText('');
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
	}, [imageFile, selectedScene]);

	const landscapes = SCENES.filter(s => s.ratio === '16:9');
	const portraits = SCENES.filter(s => s.ratio === '9:16');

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
					<span className="text-[var(--text-primary)] font-medium">Background Scene Generator</span>
				</div>
				<button
					onClick={handleGenerate}
					disabled={!imageFile || selectedScene === null || status === 'uploading' || status === 'processing'}
					className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white font-semibold text-xs hover:scale-105 transition-transform disabled:opacity-40 disabled:hover:scale-100"
				>
					{status === 'uploading' || status === 'processing' ? (
						<>
							<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="animate-spin"><circle cx="12" cy="12" r="10" strokeDasharray="32" strokeDashoffset="12" /></svg>
							{status === 'uploading' ? 'Uploading...' : 'Generating...'}
						</>
					) : (
						<>
							<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polygon points="5 3 19 12 5 21" /></svg>
							Generate
						</>
					)}
				</button>
			</div>

			<div className="flex-1 flex min-h-0">
				{/* LEFT: Controls */}
				<div className="w-72 shrink-0 bg-[var(--bg-card)] border-r border-[var(--border-subtle)] overflow-y-auto">
					<div className="p-3 space-y-3">
						{/* Person Photo */}
						<Section title="Person Photo">
							<div
								onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f?.type.startsWith('image/')) handleImageSelect(f); }}
								onDragOver={(e) => e.preventDefault()}
								onClick={() => fileInputRef.current?.click()}
								className="border-2 border-dashed border-[var(--border-subtle)] rounded-xl p-4 text-center cursor-pointer hover:border-[var(--accent-violet)]/50 transition-colors"
							>
								{imagePreview ? (
									<img src={imagePreview} alt="Person" className="max-h-40 mx-auto rounded-lg object-contain" />
								) : (
									<div className="space-y-2">
										<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mx-auto text-[var(--text-muted)]">
											<circle cx="12" cy="8" r="5" /><path d="M20 21a8 8 0 1 0-16 0" />
										</svg>
										<p className="text-[11px] text-[var(--text-muted)]">Drop person photo here or click to browse</p>
									</div>
								)}
								<input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageSelect(f); }} />
							</div>
							{imageFile && (
								<button onClick={() => { setImageFile(null); setImagePreview(''); }} className="text-[10px] text-red-400 hover:text-red-300 mt-1">Remove</button>
							)}
						</Section>

						{/* 16:9 Scenes */}
						<Section title="16:9 Scenes">
							<div className="grid grid-cols-2 gap-2">
								{landscapes.map((s) => (
									<button
										key={s.id}
										onClick={() => setSelectedScene(s.id)}
										className={`relative rounded-lg overflow-hidden border-2 transition-colors aspect-video ${
											selectedScene === s.id
												? 'border-[var(--accent-violet)] ring-1 ring-[var(--accent-violet)]'
												: 'border-[var(--border-subtle)] hover:border-[var(--accent-violet)]/50'
										}`}
									>
										<img src={s.sample} alt={s.name} className="w-full h-full object-cover" />
										<span className="absolute bottom-0 inset-x-0 bg-black/60 text-[8px] text-white py-0.5 text-center">{s.name}</span>
									</button>
								))}
							</div>
						</Section>

						{/* 9:16 Scenes */}
						<Section title="9:16 Scenes">
							<div className="grid grid-cols-3 gap-2">
								{portraits.map((s) => (
									<button
										key={s.id}
										onClick={() => setSelectedScene(s.id)}
										className={`relative rounded-lg overflow-hidden border-2 transition-colors aspect-[9/16] ${
											selectedScene === s.id
												? 'border-[var(--accent-violet)] ring-1 ring-[var(--accent-violet)]'
												: 'border-[var(--border-subtle)] hover:border-[var(--accent-violet)]/50'
										}`}
									>
										<img src={s.sample} alt={s.name} className="w-full h-full object-cover" />
										<span className="absolute bottom-0 inset-x-0 bg-black/60 text-[8px] text-white py-0.5 text-center">{s.name}</span>
									</button>
								))}
							</div>
						</Section>
					</div>
				</div>

				{/* CENTER: Preview */}
				<div className="flex-1 flex items-center justify-center bg-[#0a0a0f] p-6">
					{status === 'done' && resultUrl ? (
						<div className="w-full max-w-2xl text-center">
							<img src={resultUrl} alt="Generated scene" className="max-h-[70vh] mx-auto rounded-2xl border border-[var(--border-subtle)] shadow-2xl object-contain" />
							<div className="flex items-center justify-center gap-3 mt-4">
								<button
									onClick={async () => {
										try {
											const res = await fetch(resultUrl);
											const blob = await res.blob();
											const url = URL.createObjectURL(blob);
											const a = document.createElement('a');
											a.href = url;
											a.download = `bg-scene-area${selectedScene}.png`;
											a.click();
											URL.revokeObjectURL(url);
										} catch { /* fallback */ window.open(resultUrl); }
									}}
									className="px-4 py-2 rounded-lg bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white text-xs font-medium hover:opacity-90 transition-opacity"
								>
									Download Image
								</button>
								<button
									onClick={() => { setResultUrl(''); setStatus('idle'); setStatusText(''); }}
									className="px-4 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)] text-xs font-medium hover:text-[var(--text-primary)] transition-colors"
								>
									New Generation
								</button>
							</div>
						</div>
					) : (status === 'uploading' || status === 'processing') ? (
						<div className="text-center space-y-4">
							<div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)]">
								<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="animate-spin text-[var(--accent-violet)]">
									<circle cx="12" cy="12" r="10" strokeDasharray="32" strokeDashoffset="12" />
								</svg>
								<span className="text-xs text-[var(--text-primary)] font-medium">{statusText}</span>
							</div>
						</div>
					) : status === 'error' ? (
						<div className="text-center space-y-3">
							<div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20">
								<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-red-400">
									<circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
								</svg>
								<span className="text-xs text-red-400 font-medium">Generation Failed</span>
							</div>
							<p className="text-[11px] text-red-400 max-w-md">{error}</p>
						</div>
					) : selectedScene ? (
						<div className="text-center space-y-4">
							<img
								src={SCENES.find(s => s.id === selectedScene)!.sample}
								alt="Selected scene"
								className="max-h-[60vh] mx-auto rounded-2xl border border-[var(--border-subtle)] shadow-2xl object-contain"
							/>
							<p className="text-[11px] text-[var(--text-muted)]">
								{imageFile ? 'Ready to generate — hit Generate' : 'Upload a person photo to continue'}
							</p>
						</div>
					) : (
						<div className="text-center space-y-4">
							<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="mx-auto text-[var(--text-muted)]/30">
								<rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="M21 15l-5-5L5 21" />
							</svg>
							<div>
								<p className="text-sm text-[var(--text-secondary)]">Upload a person photo and select a scene</p>
								<p className="text-[11px] text-[var(--text-muted)] mt-1">AI will place your person into the selected recording studio scene</p>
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
