'use client';

import Link from 'next/link';
import {useState} from 'react';

const showcase = [
	{label: 'AI Subtitle', gradient: 'from-rose-500/20 to-pink-600/20'},
	{label: 'Smart Crop', gradient: 'from-indigo-500/20 to-purple-600/20'},
	{label: 'Auto Cut', gradient: 'from-violet-500/20 to-fuchsia-600/20'},
	{label: 'Audio Cleanup', gradient: 'from-cyan-500/20 to-blue-600/20'},
	{label: 'Color Grade', gradient: 'from-amber-500/20 to-orange-600/20'},
	{label: 'Fast Export', gradient: 'from-emerald-500/20 to-green-600/20'},
];

const features = [
	{
		tag: 'AI Subtitle Engine',
		title: 'Cinematic subtitles generated in seconds',
		desc: 'Auto-transcribe speech, split into short phrases, and apply 12+ cinematic subtitle effects — slide-merge, cascade-slide, reveal-zoom, and more. Each line gets its own animation and sound effect.',
		visual: 'from-violet-600/30 via-fuchsia-500/20 to-transparent',
	},
	{
		tag: 'Smart Crop & Reframe',
		title: 'One video, every platform',
		desc: 'AI detects faces and key subjects, then auto-crops to 9:16, 1:1, or 4:5 for TikTok, Reels, YouTube Shorts, and more. No manual keyframing needed.',
		visual: 'from-blue-600/30 via-cyan-500/20 to-transparent',
	},
	{
		tag: 'Export & Preview',
		title: 'Preview live, export anywhere',
		desc: 'Powered by Remotion, see every edit render in real-time in the browser. Export to MP4, WebM, or GIF at up to 4K. Batch export for multi-clip workflows.',
		visual: 'from-emerald-600/30 via-teal-500/20 to-transparent',
	},
];

const stats = [
	{value: '10×', label: 'Faster than manual editing', detail: 'Compared to traditional editing workflow'},
	{value: '4K', label: 'Maximum output resolution', detail: 'MP4, WebM, GIF supported'},
	{value: '30+', label: 'Cinematic subtitle effects', detail: 'Each with built-in sound design'},
	{value: '< 2 min', label: 'Average processing time', detail: 'For a 10-minute talking-head video'},
];

const audiences = [
	{icon: '🎥', label: 'YouTubers', desc: 'Speed up talking-head video editing'},
	{icon: '🎙️', label: 'Podcasters', desc: 'Turn episodes into viral clips'},
	{icon: '📱', label: 'Short-form creators', desc: 'TikTok, Reels, Shorts ready'},
	{icon: '🎓', label: 'Course creators', desc: 'Subtitle and repurpose lectures'},
	{icon: '📣', label: 'Social media teams', desc: 'Batch-produce platform content'},
	{icon: '🚀', label: 'Solo founders', desc: 'Professional video without a team'},
];

const useCases = [
	'Turn podcast episodes into shareable short clips',
	'Edit talking-head YouTube videos 10× faster',
	'Add cinematic animated captions for TikTok & Reels',
	'Repurpose course recordings for social media',
	'Clean up webcam and meeting recordings',
	'Convert long-form content into platform-ready assets',
];

const faqs: Array<{q: string; a: string}> = [
	{
		q: 'What is Seavi?',
		a: 'Seavi is an AI-powered video editing platform designed for creators who make talking-head videos, podcast clips, tutorials, and short-form social content. It automates subtitle generation, smart cropping, audio cleanup, and export.',
	},
	{
		q: 'How does Seavi work?',
		a: 'Upload your video, and Seavi\'s AI transcribes speech, splits text into short phrases, assigns cinematic subtitle effects with sound design, and renders everything in the browser. You preview in real-time and export when ready.',
	},
	{
		q: 'What video formats does Seavi support?',
		a: 'Seavi accepts MP4, MOV, WebM, and most common video formats as input. Output can be MP4, WebM, or GIF at resolutions up to 4K, in any aspect ratio including 16:9, 9:16, 1:1, and 4:5.',
	},
	{
		q: 'Can Seavi auto-generate subtitles?',
		a: 'Yes. Seavi uses AI speech recognition to transcribe your video, then applies cinematic subtitle effects like slide-merge, cascade-slide, reveal-zoom, kick-replace, and more — each with built-in sound effects.',
	},
	{
		q: 'Is Seavi free to use?',
		a: 'Yes, you can start using Seavi for free. No credit card required, no watermarks on exports.',
	},
	{
		q: 'What makes Seavi different from CapCut or Descript?',
		a: 'Seavi focuses specifically on cinematic subtitle effects with built-in sound design — 30+ multi-line animated effects that other tools don\'t offer. It\'s built for creators who want professional-looking subtitles without manual animation work.',
	},
];

function FAQItem({q, a}: {q: string; a: string}) {
	const [open, setOpen] = useState(false);
	return (
		<div className="border-b border-[var(--border-subtle)]">
			<button
				onClick={() => setOpen(!open)}
				className="w-full flex items-center justify-between py-5 text-left"
			>
				<span className="text-sm sm:text-base font-semibold text-[var(--text-primary)] pr-4">{q}</span>
				<svg
					width="20"
					height="20"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					className={`shrink-0 text-[var(--text-muted)] transition-transform ${open ? 'rotate-180' : ''}`}
				>
					<polyline points="6 9 12 15 18 9" />
				</svg>
			</button>
			{open && (
				<p className="pb-5 text-sm text-[var(--text-secondary)] leading-relaxed pr-8">
					{a}
				</p>
			)}
		</div>
	);
}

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
					className="relative z-10 animate-fade-up delay-2 text-4xl sm:text-6xl lg:text-[5rem] font-extrabold leading-[1.05] tracking-tight text-center max-w-5xl px-6"
					style={{fontFamily: 'Syne, sans-serif'}}
				>
					AI video editor for
					<br />
					<span className="shimmer-text">subtitles & short-form</span>
				</h1>

				<p className="relative z-10 animate-fade-up delay-3 text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl mx-auto text-center mt-6 mb-10 px-6 leading-relaxed">
					Generate cinematic subtitles, clean audio, smart-crop for social platforms, and export — all powered by AI. Built for talking-head videos, podcast clips, and short-form content.
				</p>

				<div className="relative z-10 animate-fade-up delay-4 flex flex-col sm:flex-row items-center gap-4 mb-16">
					<Link
						href="/studio"
						className="btn-glow group flex items-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white font-semibold text-sm tracking-wide hover:scale-105 transition-transform"
					>
						Start Editing — Free
						<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-1">
							<path d="M5 12h14M12 5l7 7-7 7" />
						</svg>
					</Link>
					<Link
						href="#how-it-works"
						className="flex items-center gap-2 px-8 py-4 rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] font-medium text-sm hover:border-[var(--text-muted)] hover:text-[var(--text-primary)] transition-all"
					>
						<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
							<polygon points="5 3 19 12 5 21 5 3" />
						</svg>
						See How It Works
					</Link>
				</div>

				{/* Product screenshot mockup */}
				<div className="relative z-10 animate-fade-up delay-5 w-full max-w-5xl mx-auto px-6">
					<div className="relative rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-2xl shadow-[var(--accent-violet)]/10">
						<div className="flex items-center gap-2 px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50">
							<div className="w-3 h-3 rounded-full bg-[#ff5f57]" />
							<div className="w-3 h-3 rounded-full bg-[#febc2e]" />
							<div className="w-3 h-3 rounded-full bg-[#28c840]" />
							<span className="ml-3 text-xs text-[var(--text-muted)]">seavi — editor</span>
						</div>
						<div className="aspect-[16/9] bg-[var(--bg-primary)] relative">
							<div className="absolute left-0 top-0 bottom-0 w-56 border-r border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 p-4 hidden sm:block">
								<div className="text-[11px] text-[var(--text-muted)] uppercase tracking-[0.22em] mb-3">Assets</div>
								{['clip_01.mp4', 'clip_02.mp4', 'audio_bg.mp3'].map((f, i) => (
									<div key={i} className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-card)] mb-1">
										<div className="w-8 h-5 rounded bg-gradient-to-br from-[var(--accent-violet)]/20 to-[var(--accent-blue)]/20 shrink-0" />
										<span className="truncate">{f}</span>
									</div>
								))}
								<div className="text-[11px] text-[var(--text-muted)] uppercase tracking-[0.22em] mt-5 mb-3">AI Tools</div>
								{['Auto Subtitle', 'Smart Crop', 'Audio Fix', 'Export'].map((t, i) => (
									<div key={i} className="px-3 py-2 rounded-lg text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-card)] mb-1 flex items-center gap-2">
										<div className="w-1.5 h-1.5 rounded-full bg-[var(--accent-cyan)]" />
										{t}
									</div>
								))}
							</div>
							<div className="sm:ml-56 h-full flex items-center justify-center">
								<div className="w-20 h-20 rounded-full border-2 border-[var(--accent-violet)]/40 flex items-center justify-center pulse-ring">
									<svg width="32" height="32" viewBox="0 0 24 24" fill="var(--accent-violet)">
										<polygon points="5 3 19 12 5 21 5 3" />
									</svg>
								</div>
							</div>
						</div>
						<div className="px-4 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50">
							<div className="flex items-center gap-3 mb-2">
								<span className="text-[10px] text-[var(--text-muted)] font-mono">00:00</span>
								<div className="flex-1 flex gap-1">
									{[40, 25, 20, 15].map((w, i) => (
										<div key={i} className="h-6 rounded bg-gradient-to-r from-[var(--accent-violet)]/30 to-[var(--accent-blue)]/20" style={{width: `${w}%`}} />
									))}
								</div>
								<span className="text-[10px] text-[var(--text-muted)] font-mono">02:34</span>
							</div>
							<div className="flex gap-1">
								{[40, 25, 35].map((w, i) => (
									<div key={i} className="h-3 rounded bg-[var(--accent-cyan)]/15" style={{width: `${w}%`}} />
								))}
							</div>
						</div>
					</div>
					<div className="absolute -bottom-24 left-1/2 -translate-x-1/2 w-3/4 h-48 bg-[var(--accent-violet)]/10 blur-3xl rounded-full pointer-events-none" />
				</div>

				<div className="h-32" />
			</section>

			{/* ══════════ SHOWCASE STRIP ══════════ */}
			<section className="relative py-16 px-6 border-y border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 overflow-hidden">
				<div className="max-w-6xl mx-auto">
					<p className="text-center text-sm text-[var(--text-muted)] uppercase tracking-widest mb-8">Core AI editing tools</p>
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

			{/* ══════════ WHAT IS SEAVI ══════════ */}
			<section className="py-20 px-6">
				<div className="max-w-3xl mx-auto text-center">
					<h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-6" style={{fontFamily: 'Syne, sans-serif'}}>
						What is Seavi?
					</h2>
					<p className="text-[var(--text-secondary)] text-base sm:text-lg leading-relaxed">
						Seavi is an AI video editing platform designed for creators who make talking-head videos, podcast clips, tutorials, and social content. It automates the most time-consuming editing tasks — subtitle generation with cinematic effects, smart cropping for vertical formats, audio cleanup, pause trimming, and multi-format export — so you can go from raw footage to publish-ready content in minutes, not hours.
					</p>
				</div>
			</section>

			{/* ══════════ STATS ══════════ */}
			<section className="py-20 px-6 bg-[var(--bg-secondary)]/30">
				<div className="max-w-5xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-8">
					{stats.map((s, i) => (
						<div key={i} className="text-center">
							<div className="text-4xl sm:text-5xl font-extrabold shimmer-text mb-2" style={{fontFamily: 'Syne, sans-serif'}}>
								{s.value}
							</div>
							<p className="text-sm font-medium text-[var(--text-primary)] mb-1">{s.label}</p>
							<p className="text-xs text-[var(--text-muted)]">{s.detail}</p>
						</div>
					))}
				</div>
			</section>

			{/* ══════════ WHO IT'S FOR ══════════ */}
			<section className="py-24 px-6">
				<div className="max-w-6xl mx-auto">
					<div className="text-center mb-14">
						<span className="inline-block text-xs font-medium tracking-widest uppercase text-[var(--accent-cyan)] mb-4">Built for creators</span>
						<h2 className="text-3xl sm:text-4xl font-bold tracking-tight" style={{fontFamily: 'Syne, sans-serif'}}>
							Who is Seavi for?
						</h2>
					</div>
					<div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
						{audiences.map((a, i) => (
							<div key={i} className="feature-card p-5 text-center">
								<div className="text-3xl mb-3">{a.icon}</div>
								<h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1">{a.label}</h3>
								<p className="text-xs text-[var(--text-muted)] leading-relaxed">{a.desc}</p>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* ══════════ FEATURES ══════════ */}
			<section id="features" className="relative py-32 px-6">
				<div className="max-w-6xl mx-auto">
					<div className="text-center mb-20">
						<span className="inline-block text-xs font-medium tracking-widest uppercase text-[var(--accent-cyan)] mb-4">Features</span>
						<h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-4" style={{fontFamily: 'Syne, sans-serif'}}>
							One AI editor for subtitles,
							<br />
							cleanup, crop & export
						</h2>
					</div>

					<div className="space-y-8">
						{features.map((f, i) => (
							<div key={i} className="feature-card p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
								<div className="lg:col-span-5">
									<span className="inline-block text-xs font-semibold tracking-widest uppercase text-[var(--accent-violet)] mb-3">{f.tag}</span>
									<h3 className="text-2xl sm:text-3xl font-bold mb-4 leading-tight" style={{fontFamily: 'Syne, sans-serif'}}>{f.title}</h3>
									<p className="text-[var(--text-secondary)] leading-relaxed">{f.desc}</p>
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

			{/* ══════════ USE CASES ══════════ */}
			<section className="py-24 px-6 bg-[var(--bg-secondary)]/50">
				<div className="max-w-4xl mx-auto">
					<div className="text-center mb-14">
						<span className="inline-block text-xs font-medium tracking-widest uppercase text-[var(--accent-cyan)] mb-4">Use cases</span>
						<h2 className="text-3xl sm:text-4xl font-bold tracking-tight" style={{fontFamily: 'Syne, sans-serif'}}>
							What you can do with Seavi
						</h2>
					</div>
					<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
						{useCases.map((uc, i) => (
							<div key={i} className="flex items-start gap-3 p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/50">
								<div className="w-5 h-5 mt-0.5 shrink-0 rounded-full bg-gradient-to-br from-[var(--accent-violet)] to-[var(--accent-blue)] flex items-center justify-center">
									<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
										<polyline points="20 6 9 17 4 12" />
									</svg>
								</div>
								<span className="text-sm text-[var(--text-secondary)] leading-relaxed">{uc}</span>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* ══════════ HOW IT WORKS ══════════ */}
			<section id="how-it-works" className="relative py-32 px-6">
				<div className="max-w-5xl mx-auto">
					<div className="text-center mb-20">
						<span className="inline-block text-xs font-medium tracking-widest uppercase text-[var(--accent-cyan)] mb-4">How it works</span>
						<h2 className="text-4xl sm:text-5xl font-bold tracking-tight" style={{fontFamily: 'Syne, sans-serif'}}>
							From raw footage to
							<br />
							publish-ready in 3 steps
						</h2>
					</div>

					<div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
						{[
							{
								num: '01', title: 'Upload',
								desc: 'Drag and drop your raw footage. We accept MP4, MOV, WebM, and more.',
								icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>,
							},
							{
								num: '02', title: 'AI analyzes & edits',
								desc: 'Our engine transcribes speech, generates cinematic subtitles, cleans audio, and smart-crops your footage.',
								icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a4 4 0 014 4v2a4 4 0 01-8 0V6a4 4 0 014-4z" /><path d="M16 14H8a4 4 0 00-4 4v2h16v-2a4 4 0 00-4-4z" /></svg>,
							},
							{
								num: '03', title: 'Export',
								desc: 'Preview in real-time, fine-tune, and export in any format. Ready for any platform.',
								icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3" /></svg>,
							},
						].map((step, i) => (
							<div key={i} className="feature-card p-8 text-center relative z-10">
								<div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-gradient-to-br from-[var(--accent-violet)]/10 to-[var(--accent-blue)]/10 flex items-center justify-center text-[var(--accent-violet)]">
									{step.icon}
								</div>
								<span className="block text-xs font-bold text-[var(--text-muted)] mb-2" style={{fontFamily: 'Syne, sans-serif'}}>STEP {step.num}</span>
								<h3 className="text-xl font-bold mb-3" style={{fontFamily: 'Syne, sans-serif'}}>{step.title}</h3>
								<p className="text-sm text-[var(--text-secondary)] leading-relaxed">{step.desc}</p>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* ══════════ FAQ ══════════ */}
			<section className="py-24 px-6 bg-[var(--bg-secondary)]/50">
				<div className="max-w-3xl mx-auto">
					<div className="text-center mb-14">
						<span className="inline-block text-xs font-medium tracking-widest uppercase text-[var(--accent-cyan)] mb-4">FAQ</span>
						<h2 className="text-3xl sm:text-4xl font-bold tracking-tight" style={{fontFamily: 'Syne, sans-serif'}}>
							Frequently asked questions
						</h2>
					</div>
					<div className="border-t border-[var(--border-subtle)]">
						{faqs.map((faq, i) => (
							<FAQItem key={i} q={faq.q} a={faq.a} />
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
					<h2 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6" style={{fontFamily: 'Syne, sans-serif'}}>
						Try Seavi free
						<br />
						<span className="shimmer-text">no credit card required</span>
					</h2>
					<p className="text-[var(--text-secondary)] text-lg mb-10 max-w-lg mx-auto">
						Upload your video and see AI-powered editing in action. No watermarks, no limits.
					</p>
					<Link
						href="/studio"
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
