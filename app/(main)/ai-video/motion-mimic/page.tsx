'use client';

import Link from 'next/link';
import {useState, useRef, useCallback, useEffect} from 'react';
import {TaskPanel, type TaskItem} from '@/components/editor/TaskPanel';

export default function MotionMimicPage() {
	const [video, setVideo] = useState<{file: File; preview: string} | null>(null);
	const [image, setImage] = useState<{file: File; preview: string} | null>(null);
	const [error, setError] = useState('');
	const [tasks, setTasks] = useState<TaskItem[]>([]);
	const videoRef = useRef<HTMLInputElement>(null);
	const imageRef = useRef<HTMLInputElement>(null);
	const pollTimers = useRef<Map<string, ReturnType<typeof setInterval>>>(new Map());
	const MAX_CONCURRENT = 5;

	// Load task history
	useEffect(() => {
		fetch('/api/image-tasks')
			.then((r) => r.json())
			.then((data: TaskItem[]) => {
				setTasks(data);
				data.filter((t) => t.status === 'running' && t.tool === 'motion-mimic').forEach((t) => pollResult(t.taskId, t.id));
			})
			.catch(() => {});
		return () => {
			pollTimers.current.forEach((t) => clearInterval(t));
		};
	// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const handleFileSelect = useCallback((file: File | null, type: 'video' | 'image') => {
		if (!file) return;
		const preview = URL.createObjectURL(file);
		if (type === 'video') setVideo({file, preview});
		else setImage({file, preview});
	}, []);

	const handleDrop = useCallback((e: React.DragEvent, type: 'video' | 'image') => {
		e.preventDefault();
		handleFileSelect(e.dataTransfer.files[0] || null, type);
	}, [handleFileSelect]);

	const handleReset = () => {
		if (video) URL.revokeObjectURL(video.preview);
		if (image) URL.revokeObjectURL(image.preview);
		setVideo(null);
		setImage(null);
		setError('');
	};

	const updateTaskState = (taskId: string, updates: Partial<TaskItem>) => {
		setTasks((prev) => prev.map((t) => t.taskId === taskId ? {...t, ...updates} : t));
	};

	const persistTaskUpdate = (localId: string, status: string, resultUrl?: string, error?: string) => {
		fetch('/api/image-tasks', {
			method: 'PUT',
			headers: {'Content-Type': 'application/json'},
			body: JSON.stringify({id: localId, status, resultUrl, error}),
		}).catch(() => {});
	};

	const pollResult = (taskId: string, localId: string) => {
		if (pollTimers.current.has(taskId)) return;
		const timer = setInterval(async () => {
			try {
				const res = await fetch(`/api/motion-mimic?taskId=${taskId}`);
				const data = await res.json();

				if (data.status === 'SUCCESS' && data.resultUrl) {
					clearInterval(timer);
					pollTimers.current.delete(taskId);
					updateTaskState(taskId, {status: 'completed', endTime: Date.now(), resultUrl: data.resultUrl});
					persistTaskUpdate(localId, 'completed', data.resultUrl);
				} else if (data.status === 'FAILED') {
					clearInterval(timer);
					pollTimers.current.delete(taskId);
					const errMsg = data.error || 'Generation failed';
					updateTaskState(taskId, {status: 'failed', endTime: Date.now(), error: errMsg});
					persistTaskUpdate(localId, 'failed', undefined, errMsg);
				}
			} catch {
				// keep polling
			}
		}, 5000);
		pollTimers.current.set(taskId, timer);
	};

	const runningCount = tasks.filter((t) => t.status === 'running').length;

	const handleRun = async () => {
		if (!video) {setError('Original video is required'); return;}
		if (!image) {setError('Character image is required'); return;}
		if (runningCount >= MAX_CONCURRENT) {setError(`Maximum ${MAX_CONCURRENT} concurrent tasks`); return;}

		setError('');

		try {
			const form = new FormData();
			form.append('video', video.file);
			form.append('image', image.file);

			const res = await fetch('/api/motion-mimic', {method: 'POST', body: form});
			const data = await res.json();

			if (!res.ok || data.error) throw new Error(data.error || 'Failed to submit task');

			const dbRes = await fetch('/api/image-tasks', {
				method: 'POST',
				headers: {'Content-Type': 'application/json'},
				body: JSON.stringify({name: 'motion-mimic', externalTaskId: data.taskId}),
			});
			const dbData = await dbRes.json();

			const newTask: TaskItem = {
				id: dbData.id,
				tool: 'motion-mimic',
				name: 'Motion Mimic Pro',
				taskId: data.taskId,
				status: 'running',
				startTime: Date.now(),
			};
			setTasks((prev) => [newTask, ...prev]);
			pollResult(data.taskId, dbData.id);
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Submit failed');
		}
	};

	const UploadZone = ({label, description, accept, content, inputRef, onSelect}: {
		label: string;
		description: string;
		accept: string;
		content: React.ReactNode | null;
		inputRef: React.RefObject<HTMLInputElement | null>;
		onSelect: (file: File | null) => void;
	}) => (
		<div>
			<label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">{label}</label>
			{content ? (
				<div className="relative group rounded-lg overflow-hidden border border-[var(--border-subtle)]">
					{content}
					<div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
						<button
							onClick={() => inputRef.current?.click()}
							className="px-3 py-1.5 rounded-lg bg-white/20 text-white text-sm backdrop-blur-sm hover:bg-white/30"
						>
							Replace
						</button>
						<button
							onClick={() => onSelect(null)}
							className="px-3 py-1.5 rounded-lg bg-red-500/60 text-white text-sm backdrop-blur-sm hover:bg-red-500/80"
						>
							Remove
						</button>
					</div>
				</div>
			) : (
				<div
					onDrop={(e) => {e.preventDefault(); handleFileSelect(e.dataTransfer.files[0], label.includes('Video') ? 'video' : 'image');}}
					onDragOver={(e) => e.preventDefault()}
					onClick={() => inputRef.current?.click()}
					className="border-2 border-dashed border-[var(--border-subtle)] rounded-lg p-8 text-center cursor-pointer hover:border-[var(--accent-cyan)] transition-colors"
				>
					<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="mx-auto mb-2 text-[var(--text-muted)]">
						<path d="M12 16V4m0 0l-4 4m4-4l4 4" />
						<path d="M2 17l.621 2.485A2 2 0 004.561 21h14.878a2 2 0 001.94-1.515L22 17" />
					</svg>
					<p className="text-sm text-[var(--text-muted)]">{description}</p>
				</div>
			)}
			<input
				ref={inputRef}
				type="file"
				accept={accept}
				className="hidden"
				onChange={(e) => {
					const f = e.target.files?.[0];
					if (f) onSelect(f);
					e.target.value = '';
				}}
			/>
		</div>
	);

	return (
		<>
		<TaskPanel
			tasks={tasks}
			onStop={(task) => {
				const timer = pollTimers.current.get(task.taskId);
				if (timer) { clearInterval(timer); pollTimers.current.delete(task.taskId); }
				setTasks((prev) => prev.filter((t) => t.id !== task.id));
				fetch(`/api/image-tasks?id=${task.id}`, {method: 'DELETE'}).catch(() => {});
			}}
			onDelete={(task) => {
				setTasks((prev) => prev.filter((t) => t.id !== task.id));
				fetch(`/api/image-tasks?id=${task.id}`, {method: 'DELETE'}).catch(() => {});
			}}
		/>
		<section className="min-h-screen pt-28 pb-20 px-6">
			<div className="max-w-7xl mx-auto">
				<Link
					href="/ai-video"
					className="inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors mb-8"
				>
					<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
						<path d="M15 18l-6-6 6-6" />
					</svg>
					Back to AI Video
				</Link>

				<h1 className="text-2xl font-bold mb-8" style={{fontFamily: 'Syne, sans-serif'}}>
					Motion Mimic Pro
				</h1>

				<div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
					{/* ---- LEFT: Controls ---- */}
					<div className="space-y-6">
						<div className="grid grid-cols-2 gap-4">
							<UploadZone
								label="Original Video"
								description="Upload motion source video"
								accept="video/mp4,video/webm,video/quicktime"
								inputRef={videoRef}
								onSelect={(f) => {
									if (f) handleFileSelect(f, 'video');
									else { if (video) URL.revokeObjectURL(video.preview); setVideo(null); }
								}}
								content={video ? (
									<video src={video.preview} className="w-full h-48 object-cover" muted autoPlay loop playsInline />
								) : null}
							/>
							<UploadZone
								label="Character Image"
								description="Upload your character"
								accept="image/jpeg,image/png,image/webp"
								inputRef={imageRef}
								onSelect={(f) => {
									if (f) handleFileSelect(f, 'image');
									else { if (image) URL.revokeObjectURL(image.preview); setImage(null); }
								}}
								content={image ? (
									<img src={image.preview} alt="Character" className="w-full h-48 object-cover" />
								) : null}
							/>
						</div>

						{error && (
							<p className="text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-4 py-2">{error}</p>
						)}

						<div className="flex gap-3 pt-2">
							<button
								onClick={handleReset}
								className="flex-1 px-5 py-3 rounded-lg border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-secondary)] hover:border-[var(--text-muted)] transition-colors"
							>
								Reset
							</button>
							<button
								onClick={handleRun}
								disabled={runningCount >= MAX_CONCURRENT}
								className="flex-1 px-5 py-3 rounded-lg bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
							>
								Run {runningCount > 0 && `(${runningCount}/${MAX_CONCURRENT})`}
							</button>
						</div>
					</div>

					{/* ---- RIGHT: Output ---- */}
					<div>
						<label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Output</label>
						<div className="feature-card min-h-[400px] flex flex-col items-center justify-center overflow-hidden">
							{(() => {
								const latest = [...tasks].find((t) => t.resultUrl && t.tool === 'motion-mimic');
								if (latest?.resultUrl) {
									return (
										<video src={latest.resultUrl} className="w-full h-auto" controls autoPlay loop playsInline />
									);
								}
								if (runningCount > 0) {
									return (
										<div className="text-center">
											<div className="w-8 h-8 border-2 border-[var(--accent-cyan)] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
											<p className="text-sm text-[var(--text-muted)]">{runningCount} task(s) running...</p>
										</div>
									);
								}
								return (
									<div className="w-full p-4">
										<p className="text-xs text-[var(--text-muted)] text-center mb-3">Preview — example output</p>
										<video
											src="/library/motion-mimic-preview.mp4"
											className="w-full h-auto rounded-lg"
											controls
											muted
											autoPlay
											loop
											playsInline
										/>
									</div>
								);
							})()}
						</div>
					</div>
				</div>
			</div>
		</section>
		</>
	);
}
