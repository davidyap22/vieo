'use client';

import {useState, useEffect, useRef} from 'react';

export interface TaskItem {
	id: string;
	tool?: string;
	name: string;
	taskId: string;
	status: 'running' | 'completed' | 'failed';
	startTime: number;
	endTime?: number;
	resultUrl?: string;
	error?: string;
}

function formatDuration(ms: number) {
	const totalSec = Math.floor(ms / 1000);
	const m = Math.floor(totalSec / 60);
	const s = totalSec % 60;
	return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

function formatTime(ts: number) {
	const d = new Date(ts);
	return d.toLocaleString('en-US', {month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false});
}

interface TaskPanelProps {
	tasks: TaskItem[];
	onStop?: (task: TaskItem) => void;
	onDelete?: (task: TaskItem) => void;
}

declare global {
	interface Window {
		electronAPI?: {
			saveToDownloads?: (url: string, fileName: string) => Promise<{path: string}>;
			[key: string]: unknown;
		};
	}
}

function generateFileName(task: TaskItem) {
	const rand = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
	const ext = task.resultUrl?.match(/\.(png|jpg|jpeg|webp|mp4|webm|mov)/i)?.[1] || 'png';
	return `${task.taskId.slice(0, 12)}_${rand}.${ext}`;
}

export function TaskPanel({tasks, onStop, onDelete}: TaskPanelProps) {
	const [open, setOpen] = useState(false);
	const [now, setNow] = useState(Date.now());
	const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
	const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
	const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

	const hasRunning = tasks.some((t) => t.status === 'running');

	useEffect(() => {
		if (hasRunning) {
			timerRef.current = setInterval(() => setNow(Date.now()), 1000);
		} else {
			if (timerRef.current) clearInterval(timerRef.current);
		}
		return () => {
			if (timerRef.current) clearInterval(timerRef.current);
		};
	}, [hasRunning]);

	useEffect(() => {
		if (tasks.length > 0) setOpen(true);
	}, [tasks.length]);

	const runningCount = tasks.filter((t) => t.status === 'running').length;

	return (
		<>
			{/* Toggle button */}
			<button
				onClick={() => setOpen(!open)}
				className="fixed top-1/2 -translate-y-1/2 z-40 bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-l-lg px-1.5 py-4 transition-all hover:bg-white/5"
				style={{right: open ? '360px' : '0'}}
			>
				<div className="flex flex-col items-center gap-2">
					<svg
						width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
						className={`transition-transform ${open ? 'rotate-180' : ''}`}
					>
						<path d="M15 18l-6-6 6-6" />
					</svg>
					{runningCount > 0 && (
						<span className="w-5 h-5 rounded-full bg-[var(--accent-cyan)] text-[10px] font-bold text-white flex items-center justify-center animate-pulse">
							{runningCount}
						</span>
					)}
					<span className="text-[10px] text-[var(--text-muted)] [writing-mode:vertical-lr]">Tasks</span>
				</div>
			</button>

			{/* Panel */}
			<div
				className={`fixed top-0 right-0 bottom-0 w-[360px] bg-[var(--bg-secondary)] border-l border-[var(--border-subtle)] z-30 transition-transform duration-300 ${
					open ? 'translate-x-0' : 'translate-x-full'
				}`}
			>
				<div className="h-full flex flex-col">
					<div className="h-16 flex items-center justify-between px-5 border-b border-[var(--border-subtle)] flex-shrink-0">
						<div className="flex items-center gap-2">
							<h3 className="text-sm font-semibold text-[var(--text-primary)]">Task History</h3>
							{tasks.length > 0 && (
								<span className="text-[10px] font-mono text-[var(--text-muted)] bg-white/5 px-1.5 py-0.5 rounded">
									{tasks.length}
								</span>
							)}
						</div>
					</div>

					<div className="flex-1 overflow-y-auto">
						{tasks.length === 0 ? (
							<div className="flex items-center justify-center h-full">
								<p className="text-sm text-[var(--text-muted)]">No tasks yet</p>
							</div>
						) : (
							<div className="p-3 space-y-2">
								{tasks.map((task) => {
									const elapsed = task.status === 'running'
										? now - task.startTime
										: (task.endTime || now) - task.startTime;

									return (
										<div key={task.id} className="rounded-lg border border-[var(--border-subtle)] overflow-hidden bg-[var(--bg-primary)]">
											{/* Result image preview */}
											{task.resultUrl && (
												<div>
													{/\.(mp4|webm|mov)/i.test(task.resultUrl) ? (
														<video src={task.resultUrl} className="w-full h-40 object-cover" muted autoPlay loop playsInline />
													) : (
														<img src={task.resultUrl} alt="Result" className="w-full h-40 object-cover" />
													)}
												</div>
											)}

											<div className="p-3 space-y-2">
												{/* Name & status */}
												<div className="flex items-center justify-between">
													<span className="text-sm font-medium text-[var(--text-primary)] truncate">{task.name}</span>
													<span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
														task.status === 'running'
															? 'bg-[var(--accent-cyan)]/10 text-[var(--accent-cyan)]'
															: task.status === 'completed'
															? 'bg-green-500/10 text-green-400'
															: 'bg-red-500/10 text-red-400'
													}`}>
														{task.status === 'running' ? 'Running' : task.status === 'completed' ? 'Completed' : 'Failed'}
													</span>
												</div>

												{/* Details */}
												<div className="space-y-1">
													<div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
														<span>Task ID</span>
														<span className="font-mono">{task.taskId.slice(0, 16)}...</span>
													</div>
													<div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
														<span>Started</span>
														<span>{formatTime(task.startTime)}</span>
													</div>
													<div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
														<span>Duration</span>
														<span className={`font-mono ${task.status === 'running' ? 'text-[var(--accent-cyan)]' : ''}`}>
															{formatDuration(elapsed)}
														</span>
													</div>
												</div>

												{/* Running indicator */}
												{task.status === 'running' && (
													<div className="w-full h-1 rounded-full bg-white/5 overflow-hidden">
														<div className="h-full bg-[var(--accent-cyan)] rounded-full animate-[progress_2s_ease-in-out_infinite]" style={{width: '60%'}} />
													</div>
												)}

												{/* Error */}
												{task.error && (
													<p className="text-xs text-red-400 truncate">{task.error}</p>
												)}

												{/* Download button */}
												{task.resultUrl && (
													<button
														onClick={async () => {
															const fileName = generateFileName(task);
															try {
																if (window.electronAPI?.saveToDownloads) {
																	await window.electronAPI.saveToDownloads(task.resultUrl!, fileName);
																} else {
																	const res = await fetch(task.resultUrl!);
																	const blob = await res.blob();
																	const url = URL.createObjectURL(blob);
																	const a = document.createElement('a');
																	a.href = url;
																	a.download = fileName;
																	a.click();
																	URL.revokeObjectURL(url);
																}
																setSavedIds((prev) => new Set(prev).add(task.id));
																setTimeout(() => setSavedIds((prev) => {
																	const next = new Set(prev);
																	next.delete(task.id);
																	return next;
																}), 3000);
															} catch {
																window.open(task.resultUrl!, '_blank');
															}
														}}
														className={`w-full mt-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1.5 ${
															savedIds.has(task.id)
																? 'border border-green-500/30 bg-green-500/10 text-green-400'
																: 'border border-[var(--accent-cyan)]/30 text-[var(--accent-cyan)] hover:bg-[var(--accent-cyan)]/10'
														}`}
													>
														{savedIds.has(task.id) ? (
															<>
																<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
																	<path d="M20 6L9 17l-5-5" />
																</svg>
																Saved to Downloads
															</>
														) : (
															<>
																<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
																	<path d="M12 4v12m0 0l-4-4m4 4l4-4" />
																	<path d="M2 17l.621 2.485A2 2 0 004.561 21h14.878a2 2 0 001.94-1.515L22 17" />
																</svg>
																Download
															</>
														)}
													</button>
												)}

												{/* Action buttons */}
												{task.status === 'running' && onStop && (
													<button
														onClick={() => onStop(task)}
														className="w-full mt-1 px-3 py-1.5 rounded-lg border border-red-400/30 text-xs font-medium text-red-400 hover:bg-red-400/10 transition-colors flex items-center justify-center gap-1.5"
													>
														<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
															<rect x="4" y="4" width="16" height="16" rx="2" />
														</svg>
														Stop
													</button>
												)}

												{(task.status === 'completed' || task.status === 'failed') && onDelete && (
													<button
														onClick={() => setConfirmDeleteId(task.id)}
														className="w-full mt-1 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-muted)] hover:border-red-400/30 hover:text-red-400 transition-colors flex items-center justify-center gap-1.5"
													>
														<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
															<path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
														</svg>
														Delete
													</button>
												)}
											</div>
										</div>
									);
								})}
							</div>
						)}
					</div>
				</div>
			</div>

			{/* Delete confirmation modal */}
			{confirmDeleteId && (
				<div className="fixed inset-0 z-50 flex items-center justify-center">
					<div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setConfirmDeleteId(null)} />
					<div className="relative bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-xl p-6 w-[360px] shadow-2xl">
						<h3 className="text-base font-semibold text-[var(--text-primary)] mb-2">Delete Task</h3>
						<p className="text-sm text-[var(--text-muted)] mb-6">Are you sure you want to delete this task? This action cannot be undone.</p>
						<div className="flex gap-3 justify-end">
							<button
								onClick={() => setConfirmDeleteId(null)}
								className="px-4 py-2 rounded-lg border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-secondary)] hover:border-[var(--text-muted)] transition-colors"
							>
								Cancel
							</button>
							<button
								onClick={() => {
									const task = tasks.find((t) => t.id === confirmDeleteId);
									if (task && onDelete) onDelete(task);
									setConfirmDeleteId(null);
								}}
								className="px-4 py-2 rounded-lg bg-red-500 text-white text-sm font-medium hover:bg-red-600 transition-colors"
							>
								Delete
							</button>
						</div>
					</div>
				</div>
			)}

			<style jsx>{`
				@keyframes progress {
					0% { transform: translateX(-100%); }
					50% { transform: translateX(60%); }
					100% { transform: translateX(-100%); }
				}
			`}</style>
		</>
	);
}
