'use client';

import Link from 'next/link';
import {useRef} from 'react';
import {useParams} from 'next/navigation';
import {templateList, templateGroups} from '@/remotion/registry';

function gcd(a: number, b: number): number { return b === 0 ? a : gcd(b, a % b); }

export default function GroupPage() {
	const {groupId} = useParams<{groupId: string}>();

	const group = templateGroups.find((g) => g.id === groupId);
	const templates = templateList
		.filter((t) => Array.isArray(t.group) ? t.group.includes(groupId) : t.group === groupId)
		.map((t) => {
			const d = gcd(t.ratio.width, t.ratio.height);
			return {
				id: t.id,
				name: t.name,
				ratio: `${t.ratio.width / d}:${t.ratio.height / d}`,
				duration: `${Math.round(t.defaultDuration / t.fps)}s`,
				gradient: t.gradient || 'from-blue-600/30 via-violet-500/20 to-purple-600/30',
				tags: t.tags,
				previewVideo: t.previewVideo,
			};
		});

	if (!group) {
		return (
			<section className="min-h-screen pt-28 pb-20 px-6 text-center">
				<h1 className="text-2xl font-bold text-[var(--text-primary)] mb-4">Group not found</h1>
				<Link href="/library" className="text-sm text-[var(--accent-cyan)] hover:underline">← Back to Library</Link>
			</section>
		);
	}

	return (
		<section className="min-h-screen pt-28 pb-20 px-6">
			<div className="max-w-7xl mx-auto">
				{/* Back + Breadcrumb */}
				<div className="flex items-center gap-3 mb-8">
					<Link
						href="/library"
						className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-violet)] transition-all"
					>
						<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
							<path d="M19 12H5M12 19l-7-7 7-7" />
						</svg>
						Library
					</Link>
					<span className="text-xs text-[var(--text-muted)]">/</span>
					<span className="text-xs text-[var(--text-primary)] font-medium">{group.name}</span>
				</div>

				{/* Header */}
				<div className="mb-10">
					<h1
						className="text-3xl sm:text-4xl font-bold tracking-tight mb-3"
						style={{fontFamily: 'Syne, sans-serif'}}
					>
						{group.name}
					</h1>
					<p className="text-[var(--text-secondary)] text-sm max-w-xl">
						{group.description}
					</p>
					<span className="inline-block mt-3 text-xs text-[var(--text-muted)]">
						{templates.length} templates
					</span>
				</div>

				{/* Template Grid */}
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
					{templates.map((t) => (
						<TemplateCard key={t.id} t={t} />
					))}
				</div>

				</div>
		</section>
	);
}

function TemplateCard({t}: {t: {id: string; name: string; ratio: string; duration: string; gradient: string; tags: string[]; previewVideo?: string}}) {
	const videoRef = useRef<HTMLVideoElement>(null);

	return (
		<Link
			href={`/library/${t.id}`}
			className="group feature-card overflow-hidden relative z-10"
			onMouseEnter={() => {
				if (videoRef.current) { videoRef.current.currentTime = 1; videoRef.current.play().catch(() => {}); }
			}}
			onMouseLeave={() => {
				if (videoRef.current) { videoRef.current.pause(); videoRef.current.currentTime = 1; }
			}}
		>
			<div className={`aspect-video bg-gradient-to-br ${t.gradient} flex items-center justify-center relative overflow-hidden`}>
				{t.previewVideo ? (
					<video
						ref={videoRef}
						src={t.previewVideo}
						muted
						loop
						playsInline
						preload="metadata"
						onLoadedMetadata={() => { if (videoRef.current) videoRef.current.currentTime = 1; }}
						className="absolute inset-0 w-full h-full object-cover"
					/>
				) : (
					<>
						<div className="absolute top-4 left-4 w-12 h-12 rounded-xl border border-white/10 rotate-12 group-hover:rotate-45 transition-transform duration-500" />
						<div className="absolute bottom-4 right-4 w-8 h-8 rounded-full border border-white/10 group-hover:scale-150 transition-transform duration-500" />
						<div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-16 rounded-lg border border-white/5 group-hover:scale-110 transition-transform duration-300" />
					</>
				)}
				<span className="absolute top-3 left-3 px-2 py-0.5 rounded text-[9px] font-semibold bg-[var(--accent-cyan)] text-black z-10">
					READY
				</span>
				<span className="absolute top-3 right-3 px-2 py-0.5 rounded text-[9px] font-mono bg-black/30 backdrop-blur-sm text-white/70">
					{t.ratio}
				</span>
			</div>
			<div className="p-4">
				<div className="flex items-start justify-between gap-2 mb-2">
					<h3 className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-white transition-colors">
						{t.name}
					</h3>
					<span className="text-[10px] text-[var(--text-muted)] font-mono shrink-0">
						{t.duration}
					</span>
				</div>
				<div className="flex flex-wrap gap-1.5">
					{t.tags.map((tag, ti) => (
						<span key={ti} className="px-2 py-0.5 rounded text-[10px] bg-[var(--bg-secondary)] text-[var(--text-muted)] border border-[var(--border-subtle)]">
							{tag}
						</span>
					))}
				</div>
			</div>
		</Link>
	);
}
