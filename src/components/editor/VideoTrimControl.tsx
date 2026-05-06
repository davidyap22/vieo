'use client';

import {useEffect, useState, useRef, useCallback} from 'react';

interface VideoTrimControlProps {
	label: string;
	startValue: number; // seconds
	endValue: number; // seconds (0 = end of video)
	videoUrl: string;
	onStartChange: (seconds: number) => void;
	onEndChange: (seconds: number) => void;
}

function fmtTime(s: number): string {
	const m = Math.floor(s / 60);
	const sec = Math.floor(s % 60);
	return `${m}:${sec.toString().padStart(2, '0')}`;
}

export function VideoTrimControl({label, startValue, endValue, videoUrl, onStartChange, onEndChange}: VideoTrimControlProps) {
	const [duration, setDuration] = useState(0);
	const [open, setOpen] = useState(false);
	const [tempStart, setTempStart] = useState(startValue);
	const [tempEnd, setTempEnd] = useState(endValue);
	const videoRef = useRef<HTMLVideoElement>(null);

	useEffect(() => {
		if (!videoUrl) { setDuration(0); return; }
		const video = document.createElement('video');
		video.src = videoUrl;
		video.preload = 'metadata';
		video.onloadedmetadata = () => setDuration(video.duration || 0);
		return () => { video.onloadedmetadata = null; };
	}, [videoUrl]);

	const handleOpen = useCallback(() => {
		setTempStart(startValue);
		setTempEnd(endValue || duration);
		setOpen(true);
	}, [startValue, endValue, duration]);

	const handleConfirm = useCallback(() => {
		onStartChange(tempStart);
		onEndChange(tempEnd >= duration ? 0 : tempEnd);
		setOpen(false);
	}, [tempStart, tempEnd, duration, onStartChange, onEndChange]);

	// Seek video when tempStart changes
	useEffect(() => {
		if (open && videoRef.current) {
			videoRef.current.currentTime = tempStart;
		}
	}, [tempStart, open]);

	if (!videoUrl || duration <= 0) return null;

	const effectiveEnd = endValue > 0 ? endValue : duration;

	return (
		<>
			<div>
				<label className="block text-[10px] font-medium text-[var(--text-muted)] mb-1">{label}</label>
				<button
					onClick={handleOpen}
					className="w-full px-3 py-2 rounded-lg text-xs bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-violet)] transition-all flex items-center justify-between"
				>
					<span className="flex items-center gap-1.5">
						<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
							<circle cx="12" cy="12" r="10" />
							<polyline points="12 6 12 12 16 14" />
						</svg>
						Select Range
					</span>
					<span className="text-[10px] font-mono text-[var(--text-muted)]">
						{fmtTime(startValue)} – {fmtTime(effectiveEnd)}
					</span>
				</button>
			</div>

			{/* Modal */}
			{open && (
				<div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm" onClick={() => setOpen(false)}>
					<div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl w-[560px] max-w-[90vw] shadow-2xl" onClick={(e) => e.stopPropagation()}>
						{/* Header */}
						<div className="flex items-center justify-between px-5 py-3 border-b border-[var(--border-subtle)]">
							<h3 className="text-sm font-semibold text-[var(--text-primary)]">{label}</h3>
							<button onClick={() => setOpen(false)} className="text-[var(--text-muted)] hover:text-[var(--text-primary)]">
								<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
							</button>
						</div>

						{/* Video preview */}
						<div className="px-5 pt-4">
							<div className="rounded-xl overflow-hidden bg-black aspect-video">
								<video
									ref={videoRef}
									src={videoUrl}
									className="w-full h-full object-contain"
									controls={false}
									muted
								/>
							</div>
						</div>

						{/* Range controls */}
						<div className="px-5 py-4 space-y-3">
							{/* Visual range bar */}
							<div className="relative h-8 bg-[var(--bg-secondary)] rounded-lg overflow-hidden">
								{/* Selected range highlight */}
								<div
									className="absolute top-0 bottom-0 bg-[var(--accent-violet)]/30 border-x-2 border-[var(--accent-violet)]"
									style={{
										left: `${(tempStart / duration) * 100}%`,
										width: `${((tempEnd - tempStart) / duration) * 100}%`,
									}}
								/>
								{/* Start handle */}
								<input
									type="range"
									min={0}
									max={duration}
									step={0.1}
									value={tempStart}
									onChange={(e) => {
										const v = Number(e.target.value);
										if (v < tempEnd) setTempStart(v);
									}}
									className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
								/>
							</div>

							{/* Start / End inputs */}
							<div className="flex items-center gap-4">
								<div className="flex-1">
									<label className="block text-[10px] text-[var(--text-muted)] mb-1">Start</label>
									<div className="flex items-center gap-2">
										<input
											type="range"
											min={0}
											max={duration}
											step={0.1}
											value={tempStart}
											onChange={(e) => {
												const v = Number(e.target.value);
												if (v < tempEnd) setTempStart(v);
											}}
											className="flex-1 h-1 accent-[var(--accent-violet)]"
										/>
										<span className="text-xs font-mono text-[var(--text-secondary)] w-10 text-right">{fmtTime(tempStart)}</span>
									</div>
								</div>
								<div className="flex-1">
									<label className="block text-[10px] text-[var(--text-muted)] mb-1">End</label>
									<div className="flex items-center gap-2">
										<input
											type="range"
											min={0}
											max={duration}
											step={0.1}
											value={tempEnd}
											onChange={(e) => {
												const v = Number(e.target.value);
												if (v > tempStart) setTempEnd(v);
											}}
											className="flex-1 h-1 accent-[var(--accent-cyan)]"
										/>
										<span className="text-xs font-mono text-[var(--text-secondary)] w-10 text-right">{fmtTime(tempEnd)}</span>
									</div>
								</div>
							</div>

							<div className="text-center text-xs text-[var(--text-muted)]">
								Duration: {fmtTime(tempEnd - tempStart)} / {fmtTime(duration)}
							</div>
						</div>

						{/* Footer */}
						<div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-[var(--border-subtle)]">
							<button onClick={() => setOpen(false)} className="px-4 py-2 rounded-lg text-xs border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
								Cancel
							</button>
							<button onClick={handleConfirm} className="px-4 py-2 rounded-lg text-xs font-medium bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white hover:opacity-90">
								Confirm
							</button>
						</div>
					</div>
				</div>
			)}
		</>
	);
}
