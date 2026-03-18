import Link from 'next/link';

const showcase = [
	{label: 'Color Grade', gradient: 'from-amber-500/20 to-orange-600/20'},
	{label: 'Auto Cut', gradient: 'from-violet-500/20 to-fuchsia-600/20'},
	{label: 'Audio Clean', gradient: 'from-cyan-500/20 to-blue-600/20'},
	{label: 'Stabilize', gradient: 'from-emerald-500/20 to-green-600/20'},
	{label: 'AI Subtitle', gradient: 'from-rose-500/20 to-pink-600/20'},
	{label: 'Smart Crop', gradient: 'from-indigo-500/20 to-purple-600/20'},
];

const features = [
	{
		tag: 'AI Engine',
		title: 'Scene-aware editing that understands your footage',
		desc: 'Our AI analyzes every frame — detecting scenes, faces, speech, and motion to make intelligent editing decisions automatically.',
		visual: 'from-violet-600/30 via-fuchsia-500/20 to-transparent',
	},
	{
		tag: 'Real-Time',
		title: 'Preview every change instantly in the browser',
		desc: 'Powered by Remotion, see your edits render live. No waiting, no export-and-check cycles. What you see is what you get.',
		visual: 'from-blue-600/30 via-cyan-500/20 to-transparent',
	},
	{
		tag: 'Export',
		title: 'One click to any format, any platform',
		desc: 'Render to MP4, WebM, or GIF. Auto-resize for TikTok, YouTube, Instagram, or custom dimensions. Batch export included.',
		visual: 'from-emerald-600/30 via-teal-500/20 to-transparent',
	},
];

const stats = [
	{value: '10x', label: 'Faster than manual editing'},
	{value: '4K', label: 'Maximum output resolution'},
	{value: '30+', label: 'AI-powered effects'},
	{value: '< 2min', label: 'Average processing time'},
];

export default function HomePage() {
	return (
		<>
			{/* ══════════ HERO ══════════ */}
			<section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
				<div className="hero-gradient" />
				<div className="grid-bg absolute inset-0" />

				{/* Social proof bar */}
				<div className="relative z-10 animate-fade-up delay-1 mt-24 mb-8 flex items-center gap-3 px-5 py-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)]/50 backdrop-blur-sm">
					<div className="flex -space-x-2">
						{[...Array(4)].map((_, i) => (
							<div
								key={i}
								className="w-7 h-7 rounded-full border-2 border-[var(--bg-primary)] bg-gradient-to-br from-[var(--accent-violet)] to-[var(--accent-blue)]"
								style={{opacity: 1 - i * 0.15}}
							/>
						))}
					</div>
					<span className="text-xs text-[var(--text-secondary)]">
						Joined by <span className="text-[var(--text-primary)] font-semibold">2,400+</span> creators this week
					</span>
				</div>

				<h1
					className="relative z-10 animate-fade-up delay-2 text-5xl sm:text-7xl lg:text-[5.5rem] font-extrabold leading-[1] tracking-tight text-center max-w-5xl px-6"
					style={{fontFamily: 'Syne, sans-serif'}}
				>
					Create stunning videos
					<br />
					<span className="shimmer-text">with AI</span>
				</h1>

				<p className="relative z-10 animate-fade-up delay-3 text-base sm:text-lg text-[var(--text-secondary)] max-w-xl mx-auto text-center mt-6 mb-10 px-6 leading-relaxed">
					Upload your footage and let AI handle the editing. Scene detection, color grading, audio cleanup, and export — all in one place.
				</p>

				<div className="relative z-10 animate-fade-up delay-4 flex flex-col sm:flex-row items-center gap-4 mb-16">
					<Link
						href="/demo"
						className="btn-glow group flex items-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white font-semibold text-sm tracking-wide hover:scale-105 transition-transform"
					>
						Start Creating — Free
						<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-1">
							<path d="M5 12h14M12 5l7 7-7 7" />
						</svg>
					</Link>
					<Link
						href="/preview"
						className="flex items-center gap-2 px-8 py-4 rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] font-medium text-sm hover:border-[var(--text-muted)] hover:text-[var(--text-primary)] transition-all"
					>
						<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
							<polygon points="5 3 19 12 5 21 5 3" />
						</svg>
						Watch Demo
					</Link>
				</div>

				{/* Product screenshot mockup */}
				<div className="relative z-10 animate-fade-up delay-5 w-full max-w-5xl mx-auto px-6">
					<div className="relative rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-2xl shadow-[var(--accent-violet)]/10">
						{/* Window chrome */}
						<div className="flex items-center gap-2 px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50">
							<div className="w-3 h-3 rounded-full bg-[#ff5f57]" />
							<div className="w-3 h-3 rounded-full bg-[#febc2e]" />
							<div className="w-3 h-3 rounded-full bg-[#28c840]" />
							<span className="ml-3 text-xs text-[var(--text-muted)]">seavi — editor</span>
						</div>
						{/* Editor mockup */}
						<div className="aspect-[16/9] bg-[var(--bg-primary)] relative">
							{/* Sidebar */}
							<div className="absolute left-0 top-0 bottom-0 w-56 border-r border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 p-4 hidden sm:block">
								<div className="text-[11px] text-[var(--text-muted)] uppercase tracking-[0.22em] mb-3">Assets</div>
								{['clip_01.mp4', 'clip_02.mp4', 'audio_bg.mp3'].map((f, i) => (
									<div key={i} className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-card)] mb-1">
										<div className="w-8 h-5 rounded bg-gradient-to-br from-[var(--accent-violet)]/20 to-[var(--accent-blue)]/20 shrink-0" />
										<span className="truncate">{f}</span>
									</div>
								))}
								<div className="text-[11px] text-[var(--text-muted)] uppercase tracking-[0.22em] mt-5 mb-3">AI Tools</div>
								{['Auto Cut', 'Color Grade', 'Audio Fix', 'Stabilize'].map((t, i) => (
									<div key={i} className="px-3 py-2 rounded-lg text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-card)] mb-1 flex items-center gap-2">
										<div className="w-1.5 h-1.5 rounded-full bg-[var(--accent-cyan)]" />
										{t}
									</div>
								))}
							</div>
							{/* Video area */}
							<div className="sm:ml-56 h-full flex items-center justify-center">
								<div className="w-20 h-20 rounded-full border-2 border-[var(--accent-violet)]/40 flex items-center justify-center pulse-ring">
									<svg width="32" height="32" viewBox="0 0 24 24" fill="var(--accent-violet)">
										<polygon points="5 3 19 12 5 21 5 3" />
									</svg>
								</div>
							</div>
						</div>
						{/* Timeline */}
						<div className="px-4 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50">
							<div className="flex items-center gap-3 mb-2">
								<span className="text-[10px] text-[var(--text-muted)] font-mono">00:00</span>
								<div className="flex-1 flex gap-1">
									{[40, 25, 20, 15].map((w, i) => (
										<div
											key={i}
											className="h-6 rounded bg-gradient-to-r from-[var(--accent-violet)]/30 to-[var(--accent-blue)]/20"
											style={{width: `${w}%`}}
										/>
									))}
								</div>
								<span className="text-[10px] text-[var(--text-muted)] font-mono">02:34</span>
							</div>
							<div className="flex gap-1">
								{[40, 25, 35].map((w, i) => (
									<div
										key={i}
										className="h-3 rounded bg-[var(--accent-cyan)]/15"
										style={{width: `${w}%`}}
									/>
								))}
							</div>
						</div>
					</div>
					{/* Glow underneath */}
					<div className="absolute -bottom-24 left-1/2 -translate-x-1/2 w-3/4 h-48 bg-[var(--accent-violet)]/10 blur-3xl rounded-full pointer-events-none" />
				</div>

				<div className="h-32" />
			</section>

			{/* ══════════ SHOWCASE STRIP ══════════ */}
			<section className="relative py-16 px-6 border-y border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 overflow-hidden">
				<div className="max-w-6xl mx-auto">
					<p className="text-center text-sm text-[var(--text-muted)] uppercase tracking-widest mb-8">What you can create</p>
					<div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
						{showcase.map((item, i) => (
							<div
								key={i}
								className={`group relative aspect-[4/3] rounded-xl bg-gradient-to-br ${item.gradient} border border-[var(--border-subtle)] flex items-center justify-center overflow-hidden cursor-pointer hover:scale-105 transition-transform`}
							>
								<span className="text-sm font-medium text-[var(--text-primary)] group-hover:scale-110 transition-transform">{item.label}</span>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* ══════════ STATS ══════════ */}
			<section className="py-20 px-6">
				<div className="max-w-5xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-8">
					{stats.map((s, i) => (
						<div key={i} className="text-center">
							<div
								className="text-4xl sm:text-5xl font-extrabold shimmer-text mb-2"
								style={{fontFamily: 'Syne, sans-serif'}}
							>
								{s.value}
							</div>
							<p className="text-sm text-[var(--text-secondary)]">{s.label}</p>
						</div>
					))}
				</div>
			</section>

			{/* ══════════ FEATURES ══════════ */}
			<section id="features" className="relative py-32 px-6">
				<div className="max-w-6xl mx-auto">
					<div className="text-center mb-20">
						<span className="inline-block text-xs font-medium tracking-widest uppercase text-[var(--accent-cyan)] mb-4">Features</span>
						<h2
							className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-4"
							style={{fontFamily: 'Syne, sans-serif'}}
						>
							Everything you need.
							<br />
							Nothing you don&apos;t.
						</h2>
					</div>

					<div className="space-y-8">
						{features.map((f, i) => (
							<div
								key={i}
								className="feature-card p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
							>
								<div className="lg:col-span-5">
									<span className="inline-block text-xs font-semibold tracking-widest uppercase text-[var(--accent-violet)] mb-3">
										{f.tag}
									</span>
									<h3
										className="text-2xl sm:text-3xl font-bold mb-4 leading-tight"
										style={{fontFamily: 'Syne, sans-serif'}}
									>
										{f.title}
									</h3>
									<p className="text-[var(--text-secondary)] leading-relaxed">
										{f.desc}
									</p>
								</div>
								<div className="lg:col-span-7">
									<div className={`aspect-video rounded-xl bg-gradient-to-br ${f.visual} border border-[var(--border-subtle)] flex items-center justify-center`}>
										<div className="w-16 h-16 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center justify-center">
											<svg width="24" height="24" viewBox="0 0 24 24" fill="var(--accent-violet)">
												<polygon points="5 3 19 12 5 21 5 3" />
											</svg>
										</div>
									</div>
								</div>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* ══════════ HOW IT WORKS ══════════ */}
			<section id="how-it-works" className="relative py-32 px-6 bg-[var(--bg-secondary)]">
				<div className="max-w-5xl mx-auto">
					<div className="text-center mb-20">
						<span className="inline-block text-xs font-medium tracking-widest uppercase text-[var(--accent-cyan)] mb-4">How it works</span>
						<h2
							className="text-4xl sm:text-5xl font-bold tracking-tight"
							style={{fontFamily: 'Syne, sans-serif'}}
						>
							Three steps to done
						</h2>
					</div>

					<div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
						{[
							{
								num: '01',
								title: 'Upload',
								desc: 'Drag and drop your raw footage. We accept MP4, MOV, WebM, and more.',
								icon: (
									<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
										<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
										<polyline points="17 8 12 3 7 8" />
										<line x1="12" y1="3" x2="12" y2="15" />
									</svg>
								),
							},
							{
								num: '02',
								title: 'AI Processes',
								desc: 'Our engine analyzes scenes, grades color, cleans audio, and assembles your edit.',
								icon: (
									<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
										<path d="M12 2a4 4 0 014 4v2a4 4 0 01-8 0V6a4 4 0 014-4z" />
										<path d="M16 14H8a4 4 0 00-4 4v2h16v-2a4 4 0 00-4-4z" />
									</svg>
								),
							},
							{
								num: '03',
								title: 'Export',
								desc: 'Preview, fine-tune, and export in any format. Ready for any platform.',
								icon: (
									<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
										<polyline points="16 16 12 12 8 16" />
										<line x1="12" y1="12" x2="12" y2="21" />
										<path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3" />
									</svg>
								),
							},
						].map((step, i) => (
							<div key={i} className="feature-card p-8 text-center relative z-10">
								<div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-gradient-to-br from-[var(--accent-violet)]/10 to-[var(--accent-blue)]/10 flex items-center justify-center text-[var(--accent-violet)]">
									{step.icon}
								</div>
								<span
									className="block text-xs font-bold text-[var(--text-muted)] mb-2"
									style={{fontFamily: 'Syne, sans-serif'}}
								>
									STEP {step.num}
								</span>
								<h3
									className="text-xl font-bold mb-3"
									style={{fontFamily: 'Syne, sans-serif'}}
								>
									{step.title}
								</h3>
								<p className="text-sm text-[var(--text-secondary)] leading-relaxed">{step.desc}</p>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* ══════════ CTA ══════════ */}
			<section className="relative py-40 px-6 overflow-hidden">
				<div className="hero-gradient" />
				<div className="absolute -top-24 -left-20 w-56 h-56 bg-[var(--accent-violet)]/10 blur-3xl rounded-full pointer-events-none" />
				<div className="absolute -bottom-24 -right-20 w-56 h-56 bg-[var(--accent-blue)]/10 blur-3xl rounded-full pointer-events-none" />

				<div className="relative z-10 max-w-3xl mx-auto text-center">
					<h2
						className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6"
						style={{fontFamily: 'Syne, sans-serif'}}
					>
						Start creating
						<br />
						<span className="shimmer-text">for free</span>
					</h2>
					<p className="text-[var(--text-secondary)] text-lg mb-10 max-w-lg mx-auto">
						No credit card. No watermarks. Just upload and go.
					</p>
					<Link
						href="/demo"
						className="btn-glow group inline-flex items-center gap-2 px-10 py-4 rounded-full bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white font-semibold tracking-wide hover:scale-105 transition-transform"
					>
						Get Started
						<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-1">
							<path d="M5 12h14M12 5l7 7-7 7" />
						</svg>
					</Link>
				</div>
			</section>
		</>
	);
}
