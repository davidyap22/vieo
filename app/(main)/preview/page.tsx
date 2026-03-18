'use client';

import Link from 'next/link';
import {VideoPlayer} from '@/components/video/VideoPlayer';

export default function PreviewPage() {
	return (
		<section className="min-h-screen px-6 pt-28 pb-16">
			<div className="max-w-4xl mx-auto">
				<div className="text-center mb-12">
					<h1
						className="text-4xl sm:text-5xl font-bold tracking-tight mb-4"
						style={{fontFamily: 'Syne, sans-serif'}}
					>
						Preview
					</h1>
					<p className="text-[var(--text-secondary)] text-lg">
						Your AI-enhanced video is ready. Play, review, and export.
					</p>
				</div>

				<VideoPlayer />

				<div className="flex justify-center gap-4 mt-10">
					<Link
						href="/demo"
						className="px-6 py-3 rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] font-medium text-sm hover:border-[var(--text-muted)] hover:text-[var(--text-primary)] transition-all"
					>
						Upload Another
					</Link>
					<button className="btn-glow px-6 py-3 rounded-full bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white font-semibold text-sm hover:scale-105 transition-transform">
						Export Video
					</button>
				</div>
			</div>
		</section>
	);
}
