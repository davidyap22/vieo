'use client';

import {useCallback, useEffect, useRef, useState} from 'react';

interface UploadBoxProps {
	label: string;
	value: string;
	onUpload: (url: string) => void;
	onClear: () => void;
	accept?: string;
}

export function UploadBox({label, value, onUpload, onClear, accept = 'video/*'}: UploadBoxProps) {
	const inputRef = useRef<HTMLInputElement>(null);
	const [thumbnail, setThumbnail] = useState<string | null>(null);
	const [uploading, setUploading] = useState(false);
	const handleFile = useCallback(async (file: File) => {
		setUploading(true);
		try {
			const form = new FormData();
			form.append('file', file, file.name);
			const res = await fetch('/api/upload', {method: 'POST', body: form});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || 'Upload failed');
			onUpload(data.url);
		} catch {
			// Fallback to blob URL if server upload fails
			const blobUrl = URL.createObjectURL(file) + '#' + encodeURIComponent(file.name);
			onUpload(blobUrl);
		} finally {
			setUploading(false);
		}
	}, [onUpload]);

	useEffect(() => {
		if (!value) { setThumbnail(null); return; }
		// Detect if the value is an image by checking the hash/filename or URL extension
		const isImgUrl = /\.(jpg|jpeg|png|gif|webp|bmp|svg|avif)(\?|#|$)/i.test(value);
		if (isImgUrl) { setThumbnail(value); return; }
		const isAudio = /\.(mp3|wav|m4a|aac|ogg|flac|wma)(\?|#|$)/i.test(value);
		if (isAudio) { setThumbnail('audio'); return; }
		const video = document.createElement('video');
		video.src = value;
		video.muted = true;
		video.playsInline = true;
		video.onloadeddata = () => { video.currentTime = 0.1; };
		video.onseeked = () => {
			const canvas = document.createElement('canvas');
			canvas.width = video.videoWidth;
			canvas.height = video.videoHeight;
			const ctx = canvas.getContext('2d');
			if (ctx) {
				ctx.drawImage(video, 0, 0);
				setThumbnail(canvas.toDataURL('image/jpeg', 0.7));
			}
		};
	}, [value]);

	return (
		<div>
			<label className="text-[11px] text-[var(--text-muted)] mb-1 block">{label}</label>
			{value ? (
				<div className="relative group rounded-lg overflow-hidden border border-[var(--accent-violet)]/30">
					{thumbnail === 'audio' ? (
						<div className="w-full aspect-video bg-[var(--bg-secondary)] flex items-center justify-center">
							<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--accent-violet)]"><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></svg>
						</div>
					) : thumbnail ? (
						<img src={thumbnail} alt="Preview" className="w-full aspect-video object-cover" />
					) : (
						<div className="w-full aspect-video bg-[var(--bg-secondary)] flex items-center justify-center">
							<span className="text-[10px] text-[var(--text-muted)]">加载中...</span>
						</div>
					)}
					<button onClick={onClear} className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center text-white/70 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all">
						<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6L6 18M6 6l12 12" /></svg>
					</button>
				</div>
			) : (
				<button onClick={() => !uploading && inputRef.current?.click()} className={`w-full upload-zone rounded-lg px-3 py-2.5 text-center ${uploading ? 'opacity-60' : 'cursor-pointer'}`} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); if (!uploading) { const f = e.dataTransfer.files[0]; if (f) handleFile(f); } }}>
					{uploading ? (
						<>
							<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mx-auto mb-1 text-[var(--text-muted)] animate-spin"><circle cx="12" cy="12" r="10" strokeDasharray="32" strokeDashoffset="12" /></svg>
							<span className="text-[11px] text-[var(--text-muted)]">上传中...</span>
						</>
					) : (
						<>
							<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mx-auto mb-1 text-[var(--text-muted)]"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>
							<span className="text-[11px] text-[var(--text-muted)]">拖拽或点击上传</span>
						</>
					)}
				</button>
			)}
			<input ref={inputRef} type="file" accept={accept} className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
		</div>
	);
}
