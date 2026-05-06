'use client';

import Link from 'next/link';
import {templateList, templateGroups} from '@/remotion/registry';

function gcd(a: number, b: number): number { return b === 0 ? a : gcd(b, a % b); }
const readyTemplates = templateList.map((t) => {
	const d = gcd(t.ratio.width, t.ratio.height);
	return {
		id: t.id,
		name: t.name,
		group: t.group,
		ratio: `${t.ratio.width / d}:${t.ratio.height / d}`,
		duration: `${Math.round(t.defaultDuration / t.fps)}s`,
		gradient: t.gradient || 'from-blue-600/30 via-violet-500/20 to-purple-600/30',
		tags: t.tags,
	};
});

export default function LibraryPage() {
	const groupedReady = templateGroups.map((g) => ({
		...g,
		templates: readyTemplates.filter((t) => Array.isArray(t.group) ? t.group.includes(g.id) : t.group === g.id),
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

				{/* Group Cards — click navigates to sub-page */}
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
					{groupedReady.map((g) => (
						<Link
							key={g.id}
							href={`/library/group/${g.id}`}
							className="group feature-card overflow-hidden relative z-10 text-left transition-all duration-300 hover:ring-2 hover:ring-[var(--accent-cyan)]"
						>
							{/* Preview banner */}
							<div className={`h-40 bg-gradient-to-br ${g.gradient} flex items-center justify-center relative overflow-hidden`}>
								{g.cover ? (
									<img src={g.cover} alt={g.name} className="absolute inset-0 w-full h-full object-cover" />
								) : (
									<div className="flex gap-2 opacity-60">
										{g.templates.slice(0, 4).map((_, i) => (
											<div key={i} className="w-10 h-7 rounded border border-white/20 bg-white/5 backdrop-blur-sm" />
										))}
									</div>
								)}
								<span className="absolute bottom-2 right-3 text-[10px] font-mono text-white/70 bg-black/30 px-1.5 py-0.5 rounded backdrop-blur-sm">
									{g.templates.length} templates
								</span>
							</div>
							{/* Info */}
							<div className="p-5">
								<div className="flex items-center justify-between mb-2">
									<h3 className="text-base font-semibold text-[var(--text-primary)] group-hover:text-white transition-colors">
										{g.name}
									</h3>
									<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-[var(--text-muted)]">
										<path d="M9 18l6-6-6-6" />
									</svg>
								</div>
								<p className="text-xs text-[var(--text-muted)] leading-relaxed">
									{g.description}
								</p>
							</div>
						</Link>
					))}
				</div>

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
