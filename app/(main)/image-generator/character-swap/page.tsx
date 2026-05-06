'use client';

import Link from 'next/link';
import {useState, useRef, useCallback, useEffect} from 'react';
import {TaskPanel, type TaskItem} from '@/components/editor/TaskPanel';

const RESOLUTIONS = ['1k', '2k', '4k'] as const;
const ASPECT_RATIOS = ['auto', '1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '21:9'] as const;

export default function CharacterSwapPage() {
	const [originalImage, setOriginalImage] = useState<{file: File; preview: string} | null>(null);
	const [characterImage, setCharacterImage] = useState<{file: File; preview: string} | null>(null);
	const [resolution, setResolution] = useState<typeof RESOLUTIONS[number]>('2k');
	const [aspectRatio, setAspectRatio] = useState<typeof ASPECT_RATIOS[number]>('auto');
	const [error, setError] = useState('');
	const [tasks, setTasks] = useState<TaskItem[]>([]);
	const originalRef = useRef<HTMLInputElement>(null);
	const characterRef = useRef<HTMLInputElement>(null);
	const pollTimers = useRef<Map<string, ReturnType<typeof setInterval>>>(new Map());
	const MAX_CONCURRENT = 20;

	// Load task history from DB on mount
	useEffect(() => {
		fetch('/api/image-tasks')
			.then((r) => r.json())
			.then((data: TaskItem[]) => {
				setTasks(data);
				data.filter((t) => t.status === 'running' && t.tool === 'character-swap').forEach((t) => pollResult(t.taskId, t.id));
			})
			.catch(() => {});
		return () => {
			pollTimers.current.forEach((t) => clearInterval(t));
		};
	// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const handleImageSelect = useCallback((file: File | null, setter: (v: {file: File; preview: string} | null) => void) => {
		if (!file || !file.type.startsWith('image/')) return;
		setter({file, preview: URL.createObjectURL(file)});
	}, []);

	const handleDrop = useCallback((e: React.DragEvent, setter: (v: {file: File; preview: string} | null) => void) => {
		e.preventDefault();
		const file = e.dataTransfer.files[0];
		handleImageSelect(file, setter);
	}, [handleImageSelect]);

	const handleReset = () => {
		if (originalImage) URL.revokeObjectURL(originalImage.preview);
		if (characterImage) URL.revokeObjectURL(characterImage.preview);
		setOriginalImage(null);
		setCharacterImage(null);
		setResolution('2k');
		setAspectRatio('auto');
		setError('');
	};

	const updateTaskItem = (taskId: string, updates: Partial<TaskItem>) => {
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
				const res = await fetch(`/api/image-character-swap?taskId=${taskId}`);
				const data = await res.json();

				if (data.status === 'SUCCESS' && data.resultUrl) {
					clearInterval(timer);
					pollTimers.current.delete(taskId);
					updateTaskItem(taskId, {status: 'completed', endTime: Date.now(), resultUrl: data.resultUrl});
					persistTaskUpdate(localId, 'completed', data.resultUrl);
				} else if (data.status === 'FAILED') {
					clearInterval(timer);
					pollTimers.current.delete(taskId);
					const errMsg = data.error || 'Generation failed';
					updateTaskItem(taskId, {status: 'failed', endTime: Date.now(), error: errMsg});
					persistTaskUpdate(localId, 'failed', undefined, errMsg);
				}
			} catch {
				// keep polling
			}
		}, 3000);
		pollTimers.current.set(taskId, timer);
	};

	const runningCount = tasks.filter((t) => t.status === 'running').length;

	const handleRun = async () => {
		if (!originalImage) {setError('Original image is required'); return;}
		if (!characterImage) {setError('Character image is required'); return;}
		if (runningCount >= MAX_CONCURRENT) {setError(`Maximum ${MAX_CONCURRENT} concurrent tasks`); return;}

		setError('');

		try {
			const form = new FormData();
			form.append('original', originalImage.file);
			form.append('character', characterImage.file);
			form.append('resolution', resolution);
			form.append('aspectRatio', aspectRatio);
			form.append('channel', 'Third-party');

			const res = await fetch('/api/image-character-swap', {method: 'POST', body: form});
			const data = await res.json();

			if (!res.ok || data.error) {
				throw new Error(data.error || 'Failed to submit task');
			}

			// Persist to DB
			const dbRes = await fetch('/api/image-tasks', {
				method: 'POST',
				headers: {'Content-Type': 'application/json'},
				body: JSON.stringify({name: 'character-swap', externalTaskId: data.taskId}),
			});
			const dbData = await dbRes.json();

			const newTask: TaskItem = {
				id: dbData.id,
				tool: 'character-swap',
				name: 'Character Swap',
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

	const UploadZone = ({label, image, inputRef, setter, description}: {
		label: string;
		image: {file: File; preview: string} | null;
		inputRef: React.RefObject<HTMLInputElement | null>;
		setter: (v: {file: File; preview: string} | null) => void;
		description: string;
	}) => (
		<div>
			<label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">{label}</label>
			{image ? (
				<div className="relative group rounded-lg overflow-hidden border border-[var(--border-subtle)]">
					<img src={image.preview} alt={label} className="w-full h-48 object-cover" />
					<div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
						<button
							onClick={() => inputRef.current?.click()}
							className="px-3 py-1.5 rounded-lg bg-white/20 text-white text-sm backdrop-blur-sm hover:bg-white/30"
						>
							Replace
						</button>
						<button
							onClick={() => {URL.revokeObjectURL(image.preview); setter(null);}}
							className="px-3 py-1.5 rounded-lg bg-red-500/60 text-white text-sm backdrop-blur-sm hover:bg-red-500/80"
						>
							Remove
						</button>
					</div>
				</div>
			) : (
				<div
					onDrop={(e) => handleDrop(e, setter)}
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
				accept="image/jpeg,image/png,image/webp"
				className="hidden"
				onChange={(e) => {
					handleImageSelect(e.target.files?.[0] || null, setter);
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
					href="/image-generator"
					className="inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors mb-8"
				>
					<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
						<path d="M15 18l-6-6 6-6" />
					</svg>
					Back to Image Generator
				</Link>

				<h1 className="text-2xl font-bold mb-8" style={{fontFamily: 'Syne, sans-serif'}}>
					Character Swap
				</h1>

				<div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
					{/* ---- LEFT: Controls ---- */}
					<div className="space-y-6">
						{/* Two image uploads side by side */}
						<div className="grid grid-cols-2 gap-4">
							<UploadZone
								label="Original Image"
								image={originalImage}
								inputRef={originalRef}
								setter={setOriginalImage}
								description="Upload original image"
							/>
							<UploadZone
								label="Character Image"
								image={characterImage}
								inputRef={characterRef}
								setter={setCharacterImage}
								description="Upload replacement character"
							/>
						</div>

						{/* Resolution */}
						<div>
							<label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Resolution</label>
							<div className="flex gap-2">
								{RESOLUTIONS.map((r) => (
									<button
										key={r}
										onClick={() => setResolution(r)}
										className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
											resolution === r
												? 'bg-[var(--accent-cyan)] text-white'
												: 'border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-cyan)]'
										}`}
									>
										{r.toUpperCase()}
									</button>
								))}
							</div>
						</div>

						{/* Aspect Ratio */}
						<div>
							<label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Aspect Ratio</label>
							<div className="flex flex-wrap gap-2">
								{ASPECT_RATIOS.map((ar) => (
									<button
										key={ar}
										onClick={() => setAspectRatio(ar)}
										className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
											aspectRatio === ar
												? 'bg-[var(--accent-cyan)] text-white'
												: 'border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-cyan)]'
										}`}
									>
										{ar}
									</button>
								))}
							</div>
						</div>

						{/* Error */}
						{error && (
							<p className="text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-4 py-2">{error}</p>
						)}

						{/* Actions */}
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
						<div className="feature-card min-h-[400px] flex items-center justify-center overflow-hidden">
							{(() => {
								const latest = [...tasks].find((t) => t.resultUrl && t.tool === 'character-swap');
								return latest?.resultUrl ? (
									<img src={latest.resultUrl} alt="Output" className="w-full h-auto object-contain" />
								) : runningCount > 0 ? (
									<div className="text-center">
										<div className="w-8 h-8 border-2 border-[var(--accent-cyan)] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
										<p className="text-sm text-[var(--text-muted)]">{runningCount} task(s) running...</p>
									</div>
								) : (
									<p className="text-sm text-[var(--text-muted)]">Output will appear here</p>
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
