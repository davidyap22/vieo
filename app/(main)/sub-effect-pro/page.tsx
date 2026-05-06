'use client';

import Link from 'next/link';
import {useState, useEffect} from 'react';
import {EFFECT_LABELS, type EffectType, type BuiltInEffectType} from '@/remotion/components/effects';

const DEMO_EFFECTS: {effect: EffectType; text: string; desc: string}[] = [
	{effect: 'bounceIn', text: '爆炸性增长', desc: 'Bouncy spring entrance'},
	{effect: 'fadeIn', text: '慢慢来', desc: 'Gentle fade in'},
	{effect: 'glitch', text: '砰！', desc: 'Digital glitch'},
	{effect: 'typewriter', text: '一字一字', desc: 'Character by character'},
	{effect: 'stagger', text: '逐字入场', desc: 'Staggered entrance'},
	{effect: 'shine', text: '闪亮登场', desc: 'Shine sweep'},
];

function EffectPreview({item, active}: {item: typeof DEMO_EFFECTS[number]; active: boolean}) {
	const animations: Record<string, React.CSSProperties> = {
		bounceIn: active ? {animation: 'sep-bounce 0.5s ease-out', transform: 'scale(1)'} : {transform: 'scale(0.3)', opacity: 0.3},
		fadeIn: active ? {animation: 'sep-fade 0.6s ease-out', opacity: 1} : {opacity: 0},
		glitch: active ? {animation: 'sep-glitch 0.3s steps(3)', textShadow: '2px 0 red, -2px 0 cyan'} : {},
		typewriter: active ? {animation: 'sep-type 0.8s steps(4) forwards', overflow: 'hidden', whiteSpace: 'nowrap', width: '100%'} : {width: 0, overflow: 'hidden'},
		stagger: active ? {animation: 'sep-stagger 0.6s ease-out'} : {opacity: 0, transform: 'translateY(20px)'},
		shine: active ? {animation: 'sep-shine 0.8s ease-out', backgroundImage: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.3) 50%, transparent 60%)', backgroundSize: '200% 100%'} : {opacity: 0.3},
	};

	return (
		<span
			className="text-lg sm:text-xl font-bold transition-all duration-300"
			style={{
				color: '#fff',
				display: 'inline-block',
				...animations[item.effect],
			}}
		>
			{item.text}
		</span>
	);
}

export default function SubEffectProLandingPage() {
	const [activeIdx, setActiveIdx] = useState(0);

	useEffect(() => {
		const interval = setInterval(() => {
			setActiveIdx((prev) => (prev + 1) % DEMO_EFFECTS.length);
		}, 1500);
		return () => clearInterval(interval);
	}, []);

	return (
		<section className="min-h-screen pt-28 pb-20 px-6">
			<div className="max-w-3xl mx-auto">
				{/* Header */}
				<div className="text-center mb-12">
					<span className="inline-block text-xs font-medium tracking-widest uppercase text-[var(--accent-violet)] mb-4">
						Sub Effect Pro
					</span>
					<h1
						className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-4"
						style={{fontFamily: 'Syne, sans-serif'}}
					>
						Smart subtitle animations
					</h1>
					<p className="text-[var(--text-secondary)] text-lg max-w-xl mx-auto">
						AI analyzes your script and assigns unique entrance animations to every sentence.
						No more boring uniform captions.
					</p>
				</div>

				{/* Main CTA Card */}
				<Link
					href="/sub-effect-pro/editor"
					className="group feature-card overflow-hidden relative z-10 block mb-8"
				>
					{/* Preview area */}
					<div className="aspect-video bg-gradient-to-br from-violet-600/30 via-purple-500/20 to-pink-600/30 flex items-center justify-center relative overflow-hidden">
						<div className="flex flex-col items-center gap-3">
							{DEMO_EFFECTS.map((item, i) => (
								<div key={i} className={`transition-all duration-300 ${i === activeIdx ? 'opacity-100' : 'opacity-0 absolute'}`}>
									{i === activeIdx && <EffectPreview item={item} active />}
								</div>
							))}
							<span className="text-xs text-white/50 mt-2">
								{EFFECT_LABELS[DEMO_EFFECTS[activeIdx].effect as BuiltInEffectType]} — {DEMO_EFFECTS[activeIdx].desc}
							</span>
						</div>
						<div className="absolute top-4 left-4 w-12 h-12 rounded-xl border border-white/10 rotate-12 group-hover:rotate-45 transition-transform duration-500" />
						<div className="absolute bottom-4 right-4 w-8 h-8 rounded-full border border-white/10 group-hover:scale-150 transition-transform duration-500" />
					</div>
					{/* Info */}
					<div className="p-5">
						<div className="flex items-center justify-between mb-2">
							<h3 className="text-base font-semibold text-[var(--text-primary)] group-hover:text-white transition-colors">
								Start Creating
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
							Upload video, transcribe, and let AI assign per-sentence animations automatically.
						</p>
						<div className="flex flex-wrap gap-1.5">
							{['12 effects', 'AI-powered', 'per-sentence', 'manual override'].map((tag) => (
								<span key={tag} className="px-2 py-0.5 rounded text-[10px] bg-[var(--bg-secondary)] text-[var(--text-muted)] border border-[var(--border-subtle)]">
									{tag}
								</span>
							))}
						</div>
					</div>
				</Link>

				{/* Effects grid */}
				<h2 className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-4">
					12 Animation Effects
				</h2>
				<div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
					{Object.entries(EFFECT_LABELS).map(([key, label]) => (
						<div
							key={key}
							className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3 text-center"
						>
							<div className="text-sm font-medium text-[var(--text-primary)]">{label}</div>
							<div className="text-[10px] text-[var(--text-muted)] mt-0.5">{key}</div>
						</div>
					))}
				</div>
			</div>

			<style jsx>{`
				@keyframes sep-bounce {
					0% { transform: scale(0.3); }
					50% { transform: scale(1.15); }
					100% { transform: scale(1); }
				}
				@keyframes sep-fade {
					0% { opacity: 0; transform: translateY(15px); }
					100% { opacity: 1; transform: translateY(0); }
				}
				@keyframes sep-glitch {
					0% { transform: translate(4px, -2px); }
					33% { transform: translate(-3px, 3px); }
					66% { transform: translate(2px, -1px); }
					100% { transform: translate(0); }
				}
				@keyframes sep-type {
					0% { width: 0; }
					100% { width: 100%; }
				}
				@keyframes sep-stagger {
					0% { opacity: 0; transform: translateY(20px); }
					100% { opacity: 1; transform: translateY(0); }
				}
				@keyframes sep-shine {
					0% { opacity: 0; background-position: -100% 0; }
					50% { opacity: 1; }
					100% { opacity: 1; background-position: 200% 0; }
				}
			`}</style>
		</section>
	);
}
