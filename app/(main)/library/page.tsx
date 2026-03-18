'use client';

import Link from 'next/link';
import {useRef, useState} from 'react';
import {templateList, templateGroups} from '@/remotion/registry';

/* Templates from registry (ready) + placeholder templates (not yet implemented) */
function gcd(a: number, b: number): number { return b === 0 ? a : gcd(b, a % b); }
const readyTemplates = templateList.map((t) => {
	const d = gcd(t.ratio.width, t.ratio.height);
	return {
		id: t.id,
		name: t.name,
		category: t.category,
		group: t.group,
		ratio: `${t.ratio.width / d}:${t.ratio.height / d}`,
		duration: `${Math.round(t.defaultDuration / t.fps)}s`,
		gradient: t.gradient || 'from-blue-600/30 via-violet-500/20 to-purple-600/30',
		accent: t.accent || '#8b5cf6',
		tags: t.tags,
		previewVideo: t.previewVideo,
		ready: true,
	};
});


export default function LibraryPage() {
	const [expandedGroup, setExpandedGroup] = useState<string | null>('xiaolin');

	const groupedReady = templateGroups.map((g) => ({
		...g,
		templates: readyTemplates.filter((t) => t.group === g.id),
	}));

	return (
		<section className="min-h-screen pt-28 pb-20 px-6">
			<div className="max-w-7xl mx-auto">
				{/* Header */}
				<div className="text-center mb-12">
					<span className="inline-block text-xs font-medium tracking-widest uppercase text-[var(--accent-cyan)] mb-4">
						Template Library
					</span>
					<h1
						className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-4"
						style={{fontFamily: 'Syne, sans-serif'}}
					>
						Start with a template
					</h1>
					<p className="text-[var(--text-secondary)] text-lg max-w-xl mx-auto">
						Pick a template pack, customize it in Studio, and export. Professional results in minutes.
					</p>
				</div>

				{/* Group Cards */}
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
					{groupedReady.map((g) => (
						<button
							key={g.id}
							onClick={() => setExpandedGroup(expandedGroup === g.id ? null : g.id)}
							className={`group feature-card overflow-hidden relative z-10 text-left transition-all duration-300 ${
								expandedGroup === g.id ? 'ring-2 ring-[var(--accent-cyan)]' : ''
							}`}
						>
							{/* Preview banner */}
							<div className={`h-32 bg-gradient-to-br ${g.gradient} flex items-center justify-center relative overflow-hidden`}>
								{/* Decorative mini-cards */}
								<div className="flex gap-2 opacity-60">
									{g.templates.slice(0, 4).map((_, i) => (
										<div key={i} className="w-10 h-7 rounded border border-white/20 bg-white/5 backdrop-blur-sm" />
									))}
								</div>
								<span
									className="absolute bottom-2 right-3 text-[10px] font-mono text-white/50"
								>
									{g.templates.length} templates
								</span>
							</div>
							{/* Info */}
							<div className="p-5">
								<div className="flex items-center justify-between mb-2">
									<h3 className="text-base font-semibold text-[var(--text-primary)] group-hover:text-white transition-colors">
										{g.name}
									</h3>
									<svg
										width="16" height="16" viewBox="0 0 24 24" fill="none"
										stroke="currentColor" strokeWidth="2" strokeLinecap="round"
										className={`text-[var(--text-muted)] transition-transform duration-300 ${
											expandedGroup === g.id ? 'rotate-180' : ''
										}`}
									>
										<path d="M6 9l6 6 6-6" />
									</svg>
								</div>
								<p className="text-xs text-[var(--text-muted)] leading-relaxed">
									{g.description}
								</p>
							</div>
						</button>
					))}
				</div>

				{/* Expanded group templates */}
				{groupedReady.map((g) => expandedGroup === g.id && (
					<div key={g.id} className="mb-12">
						<div className="flex items-center gap-3 mb-6">
							<div className="w-1 h-6 rounded-full" style={{background: g.accent}} />
							<h2 className="text-lg font-semibold text-[var(--text-primary)]">{g.name}</h2>
							<span className="text-xs text-[var(--text-muted)]">{g.templates.length} templates</span>
						</div>
						<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
							{g.templates.map((t) => (
								<TemplateCard key={t.id} t={t} />
							))}
						</div>
					</div>
				))}

	
				{/* Bottom CTA */}
				<div className="text-center mt-16">
					<p className="text-[var(--text-muted)] text-sm mb-4">
						Don&apos;t see what you need?
					</p>
					<Link
						href="/studio"
						className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] font-medium text-sm hover:border-[var(--accent-violet)] hover:text-[var(--text-primary)] transition-all"
					>
						Start from scratch in Studio
						<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
							<path d="M5 12h14M12 5l7 7-7 7" />
						</svg>
					</Link>
				</div>
			</div>
		</section>
	);
}

/* ── Template Card (reused for grouped templates) ── */
function TemplateCard({t}: {t: typeof readyTemplates[number]}) {
	const videoRef = useRef<HTMLVideoElement>(null);

	const handleLoadedMetadata = () => {
		if (videoRef.current) {
			videoRef.current.currentTime = 1;
		}
	};

	const handleMouseEnter = () => {
		if (videoRef.current) {
			videoRef.current.currentTime = 1;
			videoRef.current.play().catch(() => {});
		}
	};
	const handleMouseLeave = () => {
		if (videoRef.current) {
			videoRef.current.pause();
			videoRef.current.currentTime = 1;
		}
	};

	return (
		<Link
			href={`/library/${t.id}`}
			className="group feature-card overflow-hidden relative z-10"
			onMouseEnter={handleMouseEnter}
			onMouseLeave={handleMouseLeave}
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
						onLoadedMetadata={handleLoadedMetadata}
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
					{t.tags.map((tag) => (
						<span key={tag} className="px-2 py-0.5 rounded text-[10px] bg-[var(--bg-secondary)] text-[var(--text-muted)] border border-[var(--border-subtle)]">
							{tag}
						</span>
					))}
				</div>
			</div>
		</Link>
	);
}
