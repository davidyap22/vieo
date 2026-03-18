'use client';

import {useState, useCallback} from 'react';

export function UploadZone({onComplete}: {onComplete: () => void}) {
	const [dragOver, setDragOver] = useState(false);
	const [uploading, setUploading] = useState(false);
	const [fileName, setFileName] = useState('');

	const handleFile = useCallback(
		(name: string) => {
			setFileName(name);
			setUploading(true);
			// Simulate processing
			setTimeout(() => onComplete(), 3200);
		},
		[onComplete],
	);

	const handleDrop = useCallback(
		(e: React.DragEvent) => {
			e.preventDefault();
			setDragOver(false);
			const file = e.dataTransfer.files[0];
			if (file) handleFile(file.name);
		},
		[handleFile],
	);

	const handleInput = useCallback(
		(e: React.ChangeEvent<HTMLInputElement>) => {
			const file = e.target.files?.[0];
			if (file) handleFile(file.name);
		},
		[handleFile],
	);

	if (uploading) {
		return (
			<div className="w-full max-w-lg mx-auto text-center">
				<div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-[var(--accent-blue)]/10 to-[var(--accent-violet)]/10 flex items-center justify-center">
					<svg
						className="animate-spin text-[var(--accent-violet)]"
						width="28"
						height="28"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
					>
						<path d="M21 12a9 9 0 11-6.219-8.56" />
					</svg>
				</div>
				<p className="text-sm text-[var(--text-secondary)] mb-2">
					Processing <span className="text-[var(--text-primary)] font-medium">{fileName}</span>
				</p>
				<p className="text-xs text-[var(--text-muted)] mb-6">
					AI is analyzing scenes, color, and audio...
				</p>
				<div className="w-full h-2 rounded-full bg-[var(--bg-primary)] overflow-hidden">
					<div className="h-full rounded-full bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] animate-progress" />
				</div>
			</div>
		);
	}

	return (
		<div
			className={`upload-zone w-full max-w-lg mx-auto rounded-2xl p-12 text-center cursor-pointer transition-all ${dragOver ? 'dragover' : ''}`}
			onDragOver={(e) => {
				e.preventDefault();
				setDragOver(true);
			}}
			onDragLeave={() => setDragOver(false)}
			onDrop={handleDrop}
			onClick={() => document.getElementById('file-input')?.click()}
		>
			<input
				id="file-input"
				type="file"
				accept="video/*"
				className="hidden"
				onChange={handleInput}
			/>

			<div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-muted)]">
				<svg
					width="28"
					height="28"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.5"
				>
					<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
					<polyline points="17 8 12 3 7 8" />
					<line x1="12" y1="3" x2="12" y2="15" />
				</svg>
			</div>

			<p className="text-[var(--text-primary)] font-medium mb-2">
				Drop your video here
			</p>
			<p className="text-sm text-[var(--text-muted)]">
				or click to browse &middot; MP4, MOV, WebM
			</p>
		</div>
	);
}
