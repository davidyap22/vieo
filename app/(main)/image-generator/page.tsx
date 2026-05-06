'use client';

import Link from 'next/link';

export default function ImageGeneratorPage() {
	return (
		<section className="min-h-screen pt-28 pb-20 px-6">
			<div className="max-w-7xl mx-auto">
				<div className="text-center mb-12">
					<span className="inline-block text-xs font-medium tracking-widest uppercase text-[var(--accent-cyan)] mb-4">
						Image Generator
					</span>
					<h1
						className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-4"
						style={{fontFamily: 'Syne, sans-serif'}}
					>
						Generate Images
					</h1>
					<p className="text-[var(--text-secondary)] text-lg max-w-xl mx-auto">
						Create stunning images with AI-powered generation.
					</p>
				</div>

				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
					<Link href="/image-generator/nano-banana" className="group feature-card overflow-hidden relative z-10 text-left transition-all duration-300 hover:ring-2 hover:ring-[var(--accent-cyan)] cursor-pointer">
						<div className="h-52 relative overflow-hidden">
							<img
								src="/library/nano-banana.webp"
								alt="Nano Banana"
								className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
							/>
						</div>
						<div className="p-5">
							<h3 className="text-base font-semibold text-[var(--text-primary)] group-hover:text-white transition-colors">
								Nano Banana
							</h3>
							<p className="text-xs text-[var(--text-muted)] leading-relaxed mt-1">
								AI-powered nano banana image generation
							</p>
						</div>
					</Link>
					<Link href="/image-generator/character-swap" className="group feature-card overflow-hidden relative z-10 text-left transition-all duration-300 hover:ring-2 hover:ring-[var(--accent-cyan)] cursor-pointer">
						<div className="h-52 relative overflow-hidden">
							<img
								src="/library/character-swap.png"
								alt="Character Swap"
								className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
							/>
						</div>
						<div className="p-5">
							<h3 className="text-base font-semibold text-[var(--text-primary)] group-hover:text-white transition-colors">
								Character Swap
							</h3>
							<p className="text-xs text-[var(--text-muted)] leading-relaxed mt-1">
								Replace characters in images with AI face swap
							</p>
						</div>
					</Link>
					<Link href="/image-generator/face-swap" className="group feature-card overflow-hidden relative z-10 text-left transition-all duration-300 hover:ring-2 hover:ring-[var(--accent-cyan)] cursor-pointer">
						<div className="h-52 relative overflow-hidden">
							<img
								src="/library/face-swap.png"
								alt="Ultimate Face Swap"
								className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
							/>
						</div>
						<div className="p-5">
							<h3 className="text-base font-semibold text-[var(--text-primary)] group-hover:text-white transition-colors">
								Ultimate Face Swap
							</h3>
							<p className="text-xs text-[var(--text-muted)] leading-relaxed mt-1">
								The most powerful AI face swap — swap faces in any image
							</p>
						</div>
					</Link>
					<Link href="/image-generator/clothing-extract" className="group feature-card overflow-hidden relative z-10 text-left transition-all duration-300 hover:ring-2 hover:ring-[var(--accent-cyan)] cursor-pointer">
						<div className="h-52 relative overflow-hidden">
							<img
								src="/library/clothing-extract.jfif"
								alt="Clothing Extract"
								className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
							/>
						</div>
						<div className="p-5">
							<h3 className="text-base font-semibold text-[var(--text-primary)] group-hover:text-white transition-colors">
								Clothing Extract
							</h3>
							<p className="text-xs text-[var(--text-muted)] leading-relaxed mt-1">
								Extract and flat-lay display clothing from any photo
							</p>
						</div>
					</Link>
					<Link href="/image-generator/full-outfit-extract" className="group feature-card overflow-hidden relative z-10 text-left transition-all duration-300 hover:ring-2 hover:ring-[var(--accent-cyan)] cursor-pointer">
						<div className="h-52 relative overflow-hidden">
							<img
								src="/library/full-outfit-extract.png"
								alt="Full Outfit Extract"
								className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
							/>
						</div>
						<div className="p-5">
							<h3 className="text-base font-semibold text-[var(--text-primary)] group-hover:text-white transition-colors">
								Full Outfit Extract
							</h3>
							<p className="text-xs text-[var(--text-muted)] leading-relaxed mt-1">
								Extract full outfit from any photo — top, bottom, jacket & more
							</p>
						</div>
					</Link>
					<Link href="/image-generator/multi-pose" className="group feature-card overflow-hidden relative z-10 text-left transition-all duration-300 hover:ring-2 hover:ring-[var(--accent-cyan)] cursor-pointer">
						<div className="h-52 relative overflow-hidden">
							<img
								src="/library/multi-pose.jpeg"
								alt="AI Multi-Pose Generator"
								className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
							/>
						</div>
						<div className="p-5">
							<h3 className="text-base font-semibold text-[var(--text-primary)] group-hover:text-white transition-colors">
								AI Multi-Pose Generator
							</h3>
							<p className="text-xs text-[var(--text-muted)] leading-relaxed mt-1">
								One-click multi-pose generation with consistent character identity
							</p>
						</div>
					</Link>
					<Link href="/image-generator/clothing-swap" className="group feature-card overflow-hidden relative z-10 text-left transition-all duration-300 hover:ring-2 hover:ring-[var(--accent-cyan)] cursor-pointer">
						<div className="h-52 relative overflow-hidden">
							<img
								src="/library/clothing-swap-preview.png"
								alt="Clothing Swap"
								className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
							/>
						</div>
						<div className="p-5">
							<h3 className="text-base font-semibold text-[var(--text-primary)] group-hover:text-white transition-colors">
								Clothing Swap
							</h3>
							<p className="text-xs text-[var(--text-muted)] leading-relaxed mt-1">
								One-click outfit change — custom clothing swap on any person
							</p>
						</div>
					</Link>
				</div>
			</div>
		</section>
	);
}
