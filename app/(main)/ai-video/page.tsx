'use client';

import Link from 'next/link';

export default function AIVideoPage() {
	return (
		<section className="min-h-screen pt-28 pb-20 px-6">
			<div className="max-w-7xl mx-auto">
				<div className="text-center mb-12">
					<span className="inline-block text-xs font-medium tracking-widest uppercase text-[var(--accent-cyan)] mb-4">
						AI Video Generator
					</span>
					<h1
						className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-4"
						style={{fontFamily: 'Syne, sans-serif'}}
					>
						Generate Videos with AI
					</h1>
					<p className="text-[var(--text-secondary)] text-lg max-w-xl mx-auto">
						Create stunning videos powered by AI. From text to video, image to video, and more.
					</p>
				</div>

				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
					<Link href="/ai-video/motion-mimic" className="group feature-card overflow-hidden relative z-10 text-left transition-all duration-300 hover:ring-2 hover:ring-[var(--accent-cyan)] cursor-pointer">
						<div className="h-52 relative overflow-hidden">
							<img
								src="/library/motion-mimic.png"
								alt="Motion Mimic Pro"
								className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
							/>
						</div>
						<div className="p-5">
							<h3 className="text-base font-semibold text-[var(--text-primary)] group-hover:text-white transition-colors">
								Motion Mimic Pro
							</h3>
							<p className="text-xs text-[var(--text-muted)] leading-relaxed mt-1">
								AI motion transfer — copy movements from any video onto your character
							</p>
						</div>
					</Link>
					<Link href="/ai-video/video-face-swap" className="group feature-card overflow-hidden relative z-10 text-left transition-all duration-300 hover:ring-2 hover:ring-[var(--accent-cyan)] cursor-pointer">
						<div className="h-52 relative overflow-hidden">
							<img
								src="/library/video-face-swap.png"
								alt="Video Face Swap"
								className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
							/>
						</div>
						<div className="p-5">
							<h3 className="text-base font-semibold text-[var(--text-primary)] group-hover:text-white transition-colors">
								Video Face Swap
							</h3>
							<p className="text-xs text-[var(--text-muted)] leading-relaxed mt-1">
								Ultra-powerful local replacement — character swap with identity consistency
							</p>
						</div>
					</Link>
				</div>
			</div>
		</section>
	);
}
