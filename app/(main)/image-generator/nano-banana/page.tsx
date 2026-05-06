'use client';

import Link from 'next/link';
import {useState, useRef, useCallback, useEffect} from 'react';
import {TaskPanel, type TaskItem} from '@/components/editor/TaskPanel';

const IMAGE_SIZES = ['1:1', '9:16', '16:9', '3:4', '4:3', '3:2', '2:3', '4:5', '5:4', '21:9', 'auto'] as const;
const OUTPUT_FORMATS = ['PNG', 'JPEG'] as const;
const MAX_IMAGES = 10;

export default function NanoBananaPage() {
	const [prompt, setPrompt] = useState('');
	const [images, setImages] = useState<{file: File; preview: string}[]>([]);
	const [outputFormat, setOutputFormat] = useState<typeof OUTPUT_FORMATS[number]>('PNG');
	const [imageSize, setImageSize] = useState<typeof IMAGE_SIZES[number]>('1:1');
	const [nsfwChecker, setNsfwChecker] = useState(true);
	const [error, setError] = useState('');
	const [tasks, setTasks] = useState<TaskItem[]>([]);
	const fileInputRef = useRef<HTMLInputElement>(null);
	const pollTimers = useRef<Map<string, ReturnType<typeof setInterval>>>(new Map());
	const MAX_CONCURRENT = 20;

	// Load task history from DB on mount
	useEffect(() => {
		fetch('/api/image-tasks')
			.then((r) => r.json())
			.then((data: TaskItem[]) => {
				setTasks(data);
				data.filter((t) => t.status === 'running' && t.tool === 'nano-banana').forEach((t) => pollResult(t.taskId, t.id));
			})
			.catch(() => {});
		return () => {
			pollTimers.current.forEach((t) => clearInterval(t));
		};
	// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const handleUpload = useCallback((files: FileList | null) => {
		if (!files) return;
		const newImages: {file: File; preview: string}[] = [];
		const remaining = MAX_IMAGES - images.length;
		for (let i = 0; i < Math.min(files.length, remaining); i++) {
			const file = files[i];
			if (file.type.startsWith('image/')) {
				newImages.push({file, preview: URL.createObjectURL(file)});
			}
		}
		setImages((prev) => [...prev, ...newImages]);
	}, [images.length]);

	const removeImage = (index: number) => {
		setImages((prev) => {
			URL.revokeObjectURL(prev[index].preview);
			return prev.filter((_, i) => i !== index);
		});
	};

	const handleDrop = useCallback((e: React.DragEvent) => {
		e.preventDefault();
		handleUpload(e.dataTransfer.files);
	}, [handleUpload]);

	const handleReset = () => {
		setPrompt('');
		images.forEach((img) => URL.revokeObjectURL(img.preview));
		setImages([]);
		setOutputFormat('PNG');
		setImageSize('1:1');
		setNsfwChecker(true);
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
		if (pollTimers.current.has(taskId)) return; // already polling
		const timer = setInterval(async () => {
			try {
				const res = await fetch(`/api/nano-banana?taskId=${taskId}`);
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
		}, 3000);
		pollTimers.current.set(taskId, timer);
	};

	const runningCount = tasks.filter((t) => t.status === 'running').length;

	const handleRun = async () => {
		if (!prompt.trim()) {setError('Prompt is required'); return;}
		if (images.length === 0) {setError('At least one image is required'); return;}
		if (runningCount >= MAX_CONCURRENT) {setError(`Maximum ${MAX_CONCURRENT} concurrent tasks`); return;}

		setError('');

		try {
			const form = new FormData();
			form.append('prompt', prompt);
			form.append('output_format', outputFormat.toLowerCase());
			form.append('image_size', imageSize);
			form.append('nsfw_checker', String(nsfwChecker));
			images.forEach((img, i) => form.append(`image_${i}`, img.file));

			const res = await fetch('/api/nano-banana', {method: 'POST', body: form});
			const data = await res.json();

			if (!res.ok || data.error) {
				throw new Error(data.error || 'Failed to submit task');
			}

			// Persist to DB
			const dbRes = await fetch('/api/image-tasks', {
				method: 'POST',
				headers: {'Content-Type': 'application/json'},
				body: JSON.stringify({name: 'nano-banana', externalTaskId: data.taskId}),
			});
			const dbData = await dbRes.json();

			const newTask: TaskItem = {
				id: dbData.id,
				tool: 'nano-banana',
				name: 'Nano Banana',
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

	return (
		<>
		<TaskPanel
			tasks={tasks}
			onStop={(task) => {
				// Stop polling
				const timer = pollTimers.current.get(task.taskId);
				if (timer) { clearInterval(timer); pollTimers.current.delete(task.taskId); }
				// Remove from UI and DB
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
					Nano Banana
				</h1>

				<div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
					{/* ---- LEFT: Controls ---- */}
					<div className="space-y-6">
						{/* Prompt */}
						<div>
							<label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Prompt</label>
							<textarea
								value={prompt}
								onChange={(e) => setPrompt(e.target.value)}
								rows={5}
								maxLength={5000}
								placeholder="Describe the image you want to generate..."
								className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[var(--accent-cyan)] transition-shadow"
							/>
							<p className="text-xs text-[var(--text-muted)] text-right mt-1">{prompt.length}/5000</p>
						</div>

						{/* Image Upload */}
						<div>
							<label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
								Images ({images.length}/{MAX_IMAGES})
							</label>
							<div
								onDrop={handleDrop}
								onDragOver={(e) => e.preventDefault()}
								onClick={() => fileInputRef.current?.click()}
								className="border-2 border-dashed border-[var(--border-subtle)] rounded-lg p-6 text-center cursor-pointer hover:border-[var(--accent-cyan)] transition-colors"
							>
								<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="mx-auto mb-2 text-[var(--text-muted)]">
									<path d="M12 16V4m0 0l-4 4m4-4l4 4" />
									<path d="M2 17l.621 2.485A2 2 0 004.561 21h14.878a2 2 0 001.94-1.515L22 17" />
								</svg>
								<p className="text-sm text-[var(--text-muted)]">Click or drag & drop images here</p>
								<p className="text-xs text-[var(--text-muted)] mt-1">Up to {MAX_IMAGES} images (JPEG, PNG, WebP, max 10MB each)</p>
								<input
									ref={fileInputRef}
									type="file"
									accept="image/jpeg,image/png,image/webp"
									multiple
									className="hidden"
									onChange={(e) => {
										handleUpload(e.target.files);
										e.target.value = '';
									}}
								/>
							</div>
							{images.length > 0 && (
								<div className="grid grid-cols-5 gap-2 mt-3">
									{images.map((img, i) => (
										<div key={i} className="relative group aspect-square rounded-lg overflow-hidden border border-[var(--border-subtle)]">
											<img src={img.preview} alt="" className="w-full h-full object-cover" />
											<button
												onClick={() => removeImage(i)}
												className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs"
											>
												&times;
											</button>
										</div>
									))}
								</div>
							)}
						</div>

						{/* Output Format */}
						<div>
							<label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Output Format</label>
							<div className="flex gap-2">
								{OUTPUT_FORMATS.map((fmt) => (
									<button
										key={fmt}
										onClick={() => setOutputFormat(fmt)}
										className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
											outputFormat === fmt
												? 'bg-[var(--accent-cyan)] text-white'
												: 'border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-cyan)]'
										}`}
									>
										{fmt}
									</button>
								))}
							</div>
						</div>

						{/* Image Size */}
						<div>
							<label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Image Size</label>
							<div className="flex flex-wrap gap-2">
								{IMAGE_SIZES.map((size) => (
									<button
										key={size}
										onClick={() => setImageSize(size)}
										className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
											imageSize === size
												? 'bg-[var(--accent-cyan)] text-white'
												: 'border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-cyan)]'
										}`}
									>
										{size}
									</button>
								))}
							</div>
						</div>

						{/* NSFW Checker */}
						<div className="flex items-center justify-between">
							<label className="text-sm font-medium text-[var(--text-secondary)]">NSFW Checker</label>
							<button
								onClick={() => setNsfwChecker(!nsfwChecker)}
								className={`relative w-11 h-6 rounded-full transition-colors ${
									nsfwChecker ? 'bg-[var(--accent-cyan)]' : 'bg-[var(--border-subtle)]'
								}`}
							>
								<span
									className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
										nsfwChecker ? 'translate-x-5' : 'translate-x-0'
									}`}
								/>
							</button>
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
								const latest = [...tasks].find((t) => t.resultUrl && t.tool === 'nano-banana');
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
