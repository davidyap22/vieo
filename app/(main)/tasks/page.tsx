'use client';

import {useCallback, useEffect, useState} from 'react';

interface TaskRecord {
	id: string;
	type: string;
	status: string;
	progress: number;
	statusText: string;
	createdAt: number;
	updatedAt: number;
	error?: string;
	meta?: {
		label?: string;
		thumbnailUrl?: string;
		externalTaskId?: string;
		outputPath?: string;
		resultUrls?: string[];
		publicUrl?: string;
	};
}

type Filter = 'all' | 'running' | 'completed' | 'failed';

const TYPE_ICONS: Record<string, string> = {
	'infinite-talk': '🎙️',
	'360-image': '🔄',
	export: '📹',
};

const STATUS_COLORS: Record<string, string> = {
	pending: 'bg-yellow-500/20 text-yellow-300',
	running: 'bg-blue-500/20 text-blue-300',
	completed: 'bg-green-500/20 text-green-300',
	failed: 'bg-red-500/20 text-red-300',
};

function timeAgo(ts: number): string {
	const diff = Date.now() - ts;
	const mins = Math.floor(diff / 60000);
	if (mins < 1) return 'just now';
	if (mins < 60) return `${mins}m ago`;
	const hrs = Math.floor(mins / 60);
	if (hrs < 24) return `${hrs}h ago`;
	return `${Math.floor(hrs / 24)}d ago`;
}

export default function TasksPage() {
	const [tasks, setTasks] = useState<TaskRecord[]>([]);
	const [filter, setFilter] = useState<Filter>('all');
	const [loading, setLoading] = useState(true);

	const fetchTasks = useCallback(async () => {
		try {
			const res = await fetch('/api/tasks');
			const data = await res.json();
			setTasks(data.tasks || []);
		} catch { /* ignore */ }
		setLoading(false);
	}, []);

	useEffect(() => {
		fetchTasks();
		const interval = setInterval(fetchTasks, 5000);
		return () => clearInterval(interval);
	}, [fetchTasks]);

	const handleDelete = useCallback(async (id: string) => {
		await fetch(`/api/tasks?id=${id}`, {method: 'DELETE'});
		setTasks((prev) => prev.filter((t) => t.id !== id));
	}, []);

	const filtered = filter === 'all' ? tasks : tasks.filter((t) => t.status === filter);
	const counts = {
		all: tasks.length,
		running: tasks.filter((t) => t.status === 'running' || t.status === 'pending').length,
		completed: tasks.filter((t) => t.status === 'completed').length,
		failed: tasks.filter((t) => t.status === 'failed').length,
	};

	return (
		<section className="min-h-screen pt-28 pb-20 px-6">
			<div className="max-w-4xl mx-auto">
				<div className="mb-8">
					<h1 className="text-3xl font-bold tracking-tight mb-2" style={{fontFamily: 'Syne, sans-serif'}}>
						Tasks
					</h1>
					<p className="text-sm text-[var(--text-secondary)]">
						Track all your generation and export tasks.
					</p>
				</div>

				{/* Filters */}
				<div className="flex gap-2 mb-6">
					{(['all', 'running', 'completed', 'failed'] as Filter[]).map((f) => (
						<button
							key={f}
							onClick={() => setFilter(f)}
							className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
								filter === f
									? 'bg-[var(--accent-violet)]/20 text-[var(--accent-violet)] border border-[var(--accent-violet)]/40'
									: 'bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
							}`}
						>
							{f === 'all' ? 'All' : f === 'running' ? 'Running' : f === 'completed' ? 'Completed' : 'Failed'}
							<span className="ml-1.5 opacity-60">{counts[f]}</span>
						</button>
					))}
				</div>

				{/* Task list */}
				{loading ? (
					<div className="text-center py-20 text-[var(--text-muted)]">Loading tasks...</div>
				) : filtered.length === 0 ? (
					<div className="text-center py-20">
						<p className="text-[var(--text-muted)] text-sm">No tasks found</p>
					</div>
				) : (
					<div className="space-y-3">
						{filtered.map((task) => (
							<div
								key={task.id}
								className="flex items-center gap-4 p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/50 hover:bg-[var(--bg-card)] transition-colors"
							>
								{/* Type icon */}
								<span className="text-2xl shrink-0">{TYPE_ICONS[task.type] || '📋'}</span>

								{/* Info */}
								<div className="flex-1 min-w-0">
									<div className="flex items-center gap-2 mb-1">
										<span className="text-sm font-semibold text-[var(--text-primary)] truncate">
											{task.meta?.label || task.type}
										</span>
										<span className={`px-1.5 py-0.5 rounded text-[9px] font-medium ${STATUS_COLORS[task.status] || ''}`}>
											{task.status}
										</span>
									</div>

									{/* Progress bar for running tasks */}
									{(task.status === 'running' || task.status === 'pending') && (
										<div className="w-full h-1 bg-[var(--bg-secondary)] rounded-full overflow-hidden mb-1">
											<div
												className="h-full bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] transition-all duration-300"
												style={{width: `${task.progress}%`}}
											/>
										</div>
									)}

									<div className="flex items-center gap-3 text-[10px] text-[var(--text-muted)]">
										<span>{task.statusText}</span>
										{task.error && <span className="text-red-400">{task.error}</span>}
										<span>{timeAgo(task.createdAt)}</span>
									</div>

									{/* Result links */}
									{task.status === 'completed' && task.meta?.resultUrls && task.meta.resultUrls.length > 0 && (
										<div className="mt-2 flex items-center gap-3">
											<span className="text-xs text-green-400">{task.meta.resultUrls.length} images</span>
											<a
												href={task.meta.resultUrls[0]}
												target="_blank"
												rel="noopener noreferrer"
												className="text-xs text-[var(--accent-cyan)] hover:underline"
											>
												View Images ↗
											</a>
										</div>
									)}
									{task.status === 'completed' && task.meta?.publicUrl && (
										<div className="mt-2 flex items-center gap-3">
											<span className="text-xs text-green-400">Video ready</span>
											<a
												href={task.meta.publicUrl}
												target="_blank"
												rel="noopener noreferrer"
												className="text-xs text-[var(--accent-cyan)] hover:underline"
											>
												Download ↗
											</a>
										</div>
									)}
									{task.status === 'completed' && task.meta?.outputPath && !task.meta?.publicUrl && (
										<span className="text-xs text-yellow-400 mt-1 block">Video ready (uploading to cloud...)</span>
									)}
								</div>

								{/* Delete button */}
								<button
									onClick={() => handleDelete(task.id)}
									className="shrink-0 p-2 rounded-lg text-[var(--text-muted)] hover:text-red-400 hover:bg-red-500/10 transition-colors"
									title="Delete task"
								>
									<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
										<polyline points="3 6 5 6 21 6" />
										<path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
									</svg>
								</button>
							</div>
						))}
					</div>
				)}
			</div>
		</section>
	);
}
