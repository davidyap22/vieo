'use client';

import Link from 'next/link';
import {useState, useEffect} from 'react';

const styles = [
	{
		id: 'classic',
		name: 'Classic',
		tagline: 'Clean, single-word captions with smooth animations',
		accent: '#10b981',
		gradient: 'from-emerald-600/30 via-teal-500/20 to-cyan-600/30',
		tags: ['bounce', 'scale', 'minimal'],
		mockLines: [
			{text: 'This', highlight: false},
			{text: 'is', highlight: false},
			{text: 'amazing', highlight: true},
		],
	},
	{
		id: 'hormozi',
		name: 'Hormozi',
		tagline: 'Bold keyword boxes with high-energy emphasis',
		accent: '#8b5cf6',
		gradient: 'from-violet-600/30 via-purple-500/20 to-fuchsia-600/30',
		tags: ['keyword boxes', 'rotation', 'uppercase'],
		mockLines: [
			{text: 'MAKE', highlight: false},
			{text: 'MONEY', highlight: true},
			{text: 'FAST', highlight: false},
		],
	},
	{
		id: 'template',
		name: 'Template',
		tagline: 'Sentence stacking with fold & reveal transitions',
		accent: '#06b6d4',
		gradient: 'from-cyan-600/30 via-blue-500/20 to-indigo-600/30',
		tags: ['fold', 'reveal', 'stacking'],
		mockLines: [
			{text: '敢于筛选', highlight: false},
			{text: '属于自己的圈子', highlight: true},
		],
	},
] as const;

function CaptionPreview({style}: {style: (typeof styles)[number]}) {
	const [activeIndex, setActiveIndex] = useState(
		style.mockLines.findIndex((l) => l.highlight)
	);

	useEffect(() => {
		const interval = setInterval(() => {
			setActiveIndex((prev) => (prev + 1) % style.mockLines.length);
		}, 800);
		return () => clearInterval(interval);
	}, [style.mockLines.length]);

	const isHormozi = style.id === 'hormozi';
	const isTemplate = style.id === 'template';

	if (isTemplate) {
		return (
			<div className="flex flex-col items-center gap-1">
				{style.mockLines.map((line, i) => {
					const isActive = i === activeIndex;
					const isPast = i < activeIndex;
					return (
						<span
							key={i}
							className="font-bold"
							style={{
								color: '#fff',
								opacity: isActive ? 1 : isPast ? 0.5 : 0.3,
								fontSize: isActive ? '1.25rem' : '0.7rem',
								transition: 'all 0.4s ease-out',
								textShadow: isActive ? '0 2px 8px rgba(0,0,0,0.6)' : 'none',
								...(isActive
									? {animation: 'caption-reveal 0.4s ease-out'}
									: isPast
										? {animation: 'caption-fold 0.4s ease-out'}
										: {}),
							}}
						>
							{line.text}
						</span>
					);
				})}
				<style jsx>{`
					@keyframes caption-reveal {
						0% {
							clip-path: inset(0 0 100% 0);
							opacity: 0.3;
							transform: translateY(-10px);
						}
						100% {
							clip-path: inset(0 0 0% 0);
							opacity: 1;
							transform: translateY(0);
						}
					}
					@keyframes caption-fold {
						0% {
							font-size: 1.25rem;
							opacity: 1;
						}
						100% {
							font-size: 0.7rem;
							opacity: 0.5;
						}
					}
				`}</style>
			</div>
		);
	}

	return (
		<div className="flex gap-2 items-center">
			{style.mockLines.map((line, i) => {
				const isActive = i === activeIndex;

				if (isHormozi) {
					return (
						<span
							key={i}
							className="text-lg sm:text-xl font-bold italic uppercase"
							style={{
								color: '#fff',
								opacity: isActive ? 1 : 0.6,
								transition: 'opacity 0.2s, transform 0.3s',
								...(isActive
									? {
											background: '#7C3AED',
											padding: '2px 8px',
											borderRadius: '4px',
											transform: 'rotate(-2deg)',
											animation: line.highlight
												? 'caption-pop 0.4s ease-out'
												: 'caption-bounce 0.4s ease-out',
										}
									: {}),
							}}
						>
							{line.text}
						</span>
					);
				}

				return (
					<span
						key={i}
						className="text-lg sm:text-xl font-bold"
						style={{
							color: isActive ? style.accent : '#fff',
							opacity: isActive ? 1 : 0.6,
							transition: 'color 0.2s, opacity 0.2s',
							WebkitTextStroke: '0.5px rgba(0,0,0,0.3)',
							textShadow: '0 2px 8px rgba(0,0,0,0.4)',
							...(isActive
								? {animation: 'caption-bounce 0.4s ease-out'}
								: {}),
						}}
					>
						{line.text}
					</span>
				);
			})}
			<style jsx>{`
				@keyframes caption-bounce {
					0% {
						transform: scale(0.85);
					}
					50% {
						transform: scale(1.15);
					}
					100% {
						transform: scale(1);
					}
				}
				@keyframes caption-pop {
					0% {
						transform: scale(0.5) rotate(-2deg);
					}
					60% {
						transform: scale(1.1) rotate(-2deg);
					}
					100% {
						transform: scale(1) rotate(-2deg);
					}
				}
			`}</style>
		</div>
	);
}

export default function SubtitleLandingPage() {
	return (
		<section className="min-h-screen pt-28 pb-20 px-6">
			<div className="max-w-3xl mx-auto">
				{/* Header */}
				<div className="text-center mb-12">
					<span className="inline-block text-xs font-medium tracking-widest uppercase text-[var(--accent-cyan)] mb-4">
						Subtitle Generator
					</span>
					<h1
						className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-4"
						style={{fontFamily: 'Syne, sans-serif'}}
					>
						Choose your caption style
					</h1>
					<p className="text-[var(--text-secondary)] text-lg max-w-xl mx-auto">
						Pick a style, upload your video, and get perfectly synced captions in seconds.
					</p>
				</div>

				{/* Hero Card — AI Auto */}
				<Link
					href="/subtitle/auto"
					className="group feature-card overflow-hidden relative z-10 mb-8 block"
				>
					<div className="flex flex-col sm:flex-row">
						{/* Left: visual */}
						<div className="sm:w-2/5 aspect-video sm:aspect-auto bg-gradient-to-br from-violet-600/40 via-indigo-500/30 to-cyan-600/40 flex items-center justify-center relative overflow-hidden p-8">
							{/* Animated waveform icon */}
							<div className="flex items-end gap-1">
								{[0.4, 0.7, 1, 0.6, 0.85, 0.5, 0.9, 0.35, 0.75].map((h, i) => (
									<div
										key={i}
										className="w-1.5 rounded-full bg-white/80"
										style={{
											height: `${h * 48}px`,
											animation: `wave-bar 1.2s ease-in-out ${i * 0.1}s infinite alternate`,
										}}
									/>
								))}
							</div>
							<style jsx>{`
								@keyframes wave-bar {
									0% { transform: scaleY(0.5); opacity: 0.5; }
									100% { transform: scaleY(1); opacity: 1; }
								}
							`}</style>
							{/* Decorative */}
							<div className="absolute top-4 left-4 w-16 h-16 rounded-2xl border border-white/10 rotate-12 group-hover:rotate-45 transition-transform duration-500" />
							<div className="absolute bottom-4 right-4 w-10 h-10 rounded-full border border-white/10 group-hover:scale-150 transition-transform duration-500" />
						</div>
						{/* Right: info */}
						<div className="flex-1 p-6 sm:p-8 flex flex-col justify-center">
							<div className="flex items-center gap-2 mb-2">
								<span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[var(--accent-violet)]/20 text-[var(--accent-violet)] border border-[var(--accent-violet)]/30">
									AI
								</span>
								<span className="text-[10px] text-[var(--text-muted)] tracking-wide uppercase">One-click workflow</span>
							</div>
							<h3 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] group-hover:text-white transition-colors mb-2">
								AI 自动字幕
							</h3>
							<p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
								上传视频，AI 自动识别语音、生成字幕、匹配动画 — 完整口播字幕一键搞定。
							</p>
							<div className="flex flex-wrap gap-1.5">
								{['语音识别', '自动分词', '关键词高亮', '多种风格'].map((tag) => (
									<span key={tag} className="px-2 py-0.5 rounded text-[10px] bg-[var(--bg-secondary)] text-[var(--text-muted)] border border-[var(--border-subtle)]">
										{tag}
									</span>
								))}
							</div>
						</div>
					</div>
				</Link>

				{/* Style Library Designer Card */}
				<Link
					href="/subtitle/designer"
					className="group feature-card overflow-hidden relative z-10 mb-8 block"
				>
					<div className="flex flex-col sm:flex-row">
						<div className="sm:w-2/5 aspect-video sm:aspect-auto bg-gradient-to-br from-pink-600/30 via-rose-500/20 to-orange-600/30 flex items-center justify-center relative overflow-hidden p-8">
							<div className="grid grid-cols-3 gap-2">
								{['Aa', 'Bb', 'Cc', 'Dd', 'Ee', 'Ff'].map((t, i) => (
									<div
										key={i}
										className="w-10 h-10 rounded-lg border border-white/20 flex items-center justify-center text-white/70 text-xs font-bold"
										style={{
											animation: `pulse 2s ease-in-out ${i * 0.2}s infinite alternate`,
										}}
									>
										{t}
									</div>
								))}
							</div>
							<style jsx>{`
								@keyframes pulse {
									0% { opacity: 0.4; transform: scale(0.9); }
									100% { opacity: 1; transform: scale(1.05); }
								}
							`}</style>
							<div className="absolute top-4 left-4 w-16 h-16 rounded-2xl border border-white/10 rotate-12 group-hover:rotate-45 transition-transform duration-500" />
						</div>
						<div className="flex-1 p-6 sm:p-8 flex flex-col justify-center">
							<div className="flex items-center gap-2 mb-2">
								<span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-pink-500/20 text-pink-400 border border-pink-500/30">
									Designer
								</span>
								<span className="text-[10px] text-[var(--text-muted)] tracking-wide uppercase">Style Library</span>
							</div>
							<h3 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] group-hover:text-white transition-colors mb-2">
								Style Library Designer
							</h3>
							<p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
								Create and manage subtitle styles with visual editor. Design your style library, then let AI pick the best style for each sentence.
							</p>
							<div className="flex flex-wrap gap-1.5">
								{['Visual Editor', 'AI Rules', 'Live Preview', 'Style Library'].map((tag) => (
									<span key={tag} className="px-2 py-0.5 rounded text-[10px] bg-[var(--bg-secondary)] text-[var(--text-muted)] border border-[var(--border-subtle)]">
										{tag}
									</span>
								))}
							</div>
						</div>
					</div>
				</Link>

				{/* Effect Designer Card */}
				<Link
					href="/subtitle/design"
					className="group feature-card overflow-hidden relative z-10 mb-8 block"
				>
					<div className="flex flex-col sm:flex-row">
						<div className="sm:w-2/5 aspect-video sm:aspect-auto bg-gradient-to-br from-amber-600/30 via-yellow-500/20 to-lime-600/30 flex items-center justify-center relative overflow-hidden p-8">
							<div className="flex items-end gap-1.5">
								{['T', 'e', 'x', 't'].map((ch, i) => (
									<span
										key={i}
										className="text-2xl font-bold text-white/80"
										style={{
											animation: `effect-bounce 1.6s ease-in-out ${i * 0.15}s infinite`,
										}}
									>
										{ch}
									</span>
								))}
							</div>
							<style jsx>{`
								@keyframes effect-bounce {
									0%, 100% { transform: translateY(0) scale(1); opacity: 0.6; }
									30% { transform: translateY(-12px) scale(1.1); opacity: 1; }
									60% { transform: translateY(0) scale(1); opacity: 0.8; }
								}
							`}</style>
							<div className="absolute top-4 left-4 w-16 h-16 rounded-2xl border border-white/10 rotate-12 group-hover:rotate-45 transition-transform duration-500" />
							<div className="absolute bottom-4 right-4 w-10 h-10 rounded-full border border-white/10 group-hover:scale-150 transition-transform duration-500" />
						</div>
						<div className="flex-1 p-6 sm:p-8 flex flex-col justify-center">
							<div className="flex items-center gap-2 mb-2">
								<span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/20 text-amber-400 border border-amber-500/30">
									Effects
								</span>
								<span className="text-[10px] text-[var(--text-muted)] tracking-wide uppercase">Effect Designer</span>
							</div>
							<h3 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] group-hover:text-white transition-colors mb-2">
								Effect Designer
							</h3>
							<p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
								自定义文字入场动画 — 控制位移、缩放、旋转、透明度、模糊等属性，调节弹簧物理参数，创建你自己的特效预设。
							</p>
							<div className="flex flex-wrap gap-1.5">
								{['Spring Physics', 'Per-character', 'Live Preview', 'Custom Presets'].map((tag) => (
									<span key={tag} className="px-2 py-0.5 rounded text-[10px] bg-[var(--bg-secondary)] text-[var(--text-muted)] border border-[var(--border-subtle)]">
										{tag}
									</span>
								))}
							</div>
						</div>
					</div>
				</Link>

				{/* Style Cards */}
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
					{styles.map((s) => (
						<Link
							key={s.id}
							href={`/subtitle/${s.id}`}
							className="group feature-card overflow-hidden relative z-10"
						>
							{/* Preview area */}
							<div className={`aspect-video bg-gradient-to-br ${s.gradient} flex items-center justify-center relative overflow-hidden`}>
								<CaptionPreview style={s} />
								{/* Decorative elements */}
								<div className="absolute top-4 left-4 w-12 h-12 rounded-xl border border-white/10 rotate-12 group-hover:rotate-45 transition-transform duration-500" />
								<div className="absolute bottom-4 right-4 w-8 h-8 rounded-full border border-white/10 group-hover:scale-150 transition-transform duration-500" />
							</div>
							{/* Info */}
							<div className="p-5">
								<div className="flex items-center justify-between mb-2">
									<h3 className="text-base font-semibold text-[var(--text-primary)] group-hover:text-white transition-colors">
										{s.name}
									</h3>
									<svg
										width="16" height="16" viewBox="0 0 24 24" fill="none"
										stroke="currentColor" strokeWidth="2" strokeLinecap="round"
										className="text-[var(--text-muted)] group-hover:translate-x-1 transition-transform"
									>
										<path d="M5 12h14M12 5l7 7-7 7" />
									</svg>
								</div>
								<p className="text-xs text-[var(--text-muted)] leading-relaxed mb-3">
									{s.tagline}
								</p>
								<div className="flex flex-wrap gap-1.5">
									{s.tags.map((tag) => (
										<span key={tag} className="px-2 py-0.5 rounded text-[10px] bg-[var(--bg-secondary)] text-[var(--text-muted)] border border-[var(--border-subtle)]">
											{tag}
										</span>
									))}
								</div>
							</div>
						</Link>
					))}
				</div>
			</div>
		</section>
	);
}
