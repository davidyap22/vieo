'use client';

import Link from 'next/link';

const cards = [
	{
		id: 'presets',
		name: 'Custom Presets',
		href: '/subtitle/design/presets',
		gradient: 'from-violet-600/30 via-indigo-500/20 to-purple-600/30',
		description:
			'12 built-in + 自定义单文本入场动画',
		count: '12 effects',
	},
	{
		id: 'split-reveal',
		name: 'Split Reveal',
		href: '/subtitle/design/split-reveal',
		gradient: 'from-amber-600/30 via-yellow-500/20 to-lime-600/30',
		description:
			'A+B 展开 + C 滑出 — 强调型分句字幕',
		count: '1 effect',
	},
	{
		id: 'scatter-swap',
		name: 'Scatter Swap',
		href: '/subtitle/design/scatter-swap',
		gradient: 'from-rose-600/30 via-pink-500/20 to-fuchsia-600/30',
		description:
			'文字打散替换 — A 爆散退出，B 聚合进入',
		count: '1 effect',
	},
	{
		id: 'grid-bounce-dissolve',
		name: 'Grid Bounce Dissolve',
		href: '/subtitle/design/grid-bounce-dissolve',
		gradient: 'from-cyan-600/30 via-blue-500/20 to-indigo-600/30',
		description:
			'四方格渐显 + 左移弹入 + 碎片溶解',
		count: '1 effect',
	},
	{
		id: 'keyword-burst',
		name: 'Keyword Burst',
		href: '/subtitle/design/keyword-burst',
		gradient: 'from-amber-600/30 via-orange-500/20 to-yellow-600/30',
		description:
			'关键词散布弹入 + 主句影子闪现',
		count: '1 effect',
	},
	{
		id: 'chain-roll',
		name: 'Chain Roll',
		href: '/subtitle/design/chain-roll',
		gradient: 'from-emerald-600/30 via-teal-500/20 to-cyan-500/30',
		description:
			'A+B+C 连锁出现 + D 滚动揭示',
		count: '1 effect',
	},
	{
		id: 'slide-merge',
		name: 'Slide Merge',
		href: '/subtitle/design/slide-merge',
		gradient: 'from-rose-600/30 via-pink-500/20 to-fuchsia-600/30',
		description:
			'A 左滑入 + B 出现 + 倾斜合并成一行',
		count: '1 effect',
	},
	{
		id: 'cascade-slide',
		name: 'Cascade Slide',
		href: '/subtitle/design/cascade-slide',
		gradient: 'from-violet-600/30 via-indigo-500/20 to-purple-600/30',
		description:
			'层叠下滑 — A/B/C 依次从背后滑下',
		count: '1 effect',
	},
	{
		id: 'reveal-zoom',
		name: 'Reveal Zoom',
		href: '/subtitle/design/reveal-zoom',
		gradient: 'from-amber-600/30 via-yellow-500/20 to-lime-600/30',
		description:
			'A 左露出 + B 右滑入 → A 放大 + B 淡化',
		count: '1 effect',
	},
	{
		id: 'center-burst',
		name: 'Center Burst',
		href: '/subtitle/design/center-burst',
		gradient: 'from-rose-600/30 via-red-500/20 to-orange-600/30',
		description:
			'中心射出 → 沿线返回消失 → D 弹出',
		count: '1 effect',
	},
	{
		id: 'kick-replace',
		name: 'Kick Replace',
		href: '/subtitle/design/kick-replace',
		gradient: 'from-cyan-600/30 via-blue-500/20 to-indigo-600/30',
		description:
			'A 放大展示 → B 从上踢走 A → B 留下',
		count: '1 effect',
	},
	{
		id: 'slide-shrink',
		name: 'Slide Shrink',
		href: '/subtitle/design/slide-shrink',
		gradient: 'from-emerald-600/30 via-teal-500/20 to-cyan-500/30',
		description:
			'A 左滑入 + B 巨大缩小 → 合成一句',
		count: '1 effect',
	},
	{
		id: 'simple-text',
		name: 'Simple Text',
		href: '/subtitle/design/simple-text',
		gradient: 'from-slate-600/30 via-gray-500/20 to-zinc-600/30',
		description:
			'单行文字展现 — 无特效',
		count: '1 effect',
	},
] as const;

// Mini preview renderers per effect
function CardPreview({id}: {id: string}) {
	const t = 'text-white/70 font-bold';
	const s = 'text-[11px]';
	const sm = 'text-[9px]';

	switch (id) {
		case 'presets':
			return (
				<div className="flex gap-3 items-end">
					<span className={`${t} text-xl opacity-80`}>Aa</span>
					<span className={`${t} text-sm opacity-50`}>Bb</span>
					<span className={`${t} text-lg opacity-60`}>Cc</span>
				</div>
			);
		case 'split-reveal':
			return (
				<div className="flex items-center gap-1">
					<span className={`${t} ${s} opacity-70`}>A</span>
					<div className="w-px h-5 bg-white/30" />
					<span className={`${t} ${s} opacity-70`}>B</span>
					<span className={`${t} ${sm} opacity-40 ml-2`}>+C</span>
				</div>
			);
		case 'scatter-swap':
			return (
				<div className="relative w-20 h-10">
					<span className={`${t} ${sm} absolute top-0 left-1 opacity-30 rotate-12`}>A</span>
					<span className={`${t} ${sm} absolute top-3 left-4 opacity-20 -rotate-6`}>A</span>
					<span className={`${t} ${s} absolute bottom-0 right-1 opacity-70`}>B</span>
				</div>
			);
		case 'grid-bounce-dissolve':
			return (
				<div className="flex flex-col items-center gap-0.5">
					<div className="flex gap-0.5">
						{[...Array(4)].map((_, i) => <div key={i} className="w-4 h-3 rounded-sm border border-white/20 bg-white/10" />)}
					</div>
					<span className={`${t} ${s} opacity-60`}>B</span>
					<span className={`${t} ${sm} opacity-40`}>C</span>
				</div>
			);
		case 'keyword-burst':
			return (
				<div className="relative w-28 h-12">
					<span className={`${t} ${sm} absolute top-0 right-2 opacity-50 -rotate-3`}>A</span>
					<span className={`${t} ${sm} absolute bottom-1 left-0 opacity-50 rotate-2`}>B</span>
					<span className={`${t} ${sm} absolute top-1 left-3 opacity-40`}>C</span>
					<span className={`${t} ${sm} absolute bottom-0 right-0 opacity-40 rotate-6`}>D</span>
					<span className={`${t} ${s} absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-80`}>E</span>
				</div>
			);
		case 'chain-roll':
			return (
				<div className="flex flex-col items-center gap-0.5">
					<span className={`${t} ${s} opacity-70`}>A +B +C</span>
					<span className={`${t} ${s} opacity-50`}>=D</span>
				</div>
			);
		case 'slide-merge':
			return (
				<div className="flex flex-col items-center gap-0.5">
					<div className="flex items-center">
						<span className={`${t} ${s} opacity-50 -translate-x-2 -rotate-3`}>A</span>
						<span className={`${t} ${s} opacity-50 translate-x-2 rotate-3`}>B</span>
					</div>
					<span className={`${t} ${sm} opacity-30`}>AB</span>
				</div>
			);
		case 'cascade-slide':
			return (
				<div className="flex flex-col items-start gap-0.5 -rotate-3">
					<span className={`${t} ${s} opacity-70 ml-2`}>A</span>
					<span className={`${t} ${s} opacity-55 ml-6`}>B</span>
					<span className={`${t} ${s} opacity-40 ml-1`}>C</span>
				</div>
			);
		case 'reveal-zoom':
			return (
				<div className="flex items-baseline gap-0.5">
					<span className={`${t} text-lg opacity-80`}>A</span>
					<span className={`${t} ${sm} opacity-35`}>B</span>
				</div>
			);
		case 'center-burst':
			return (
				<div className="relative w-20 h-14">
					<div className="absolute top-1/2 left-1/2 w-2 h-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-400/60" />
					<span className={`${t} ${sm} absolute top-0 left-1 opacity-50`}>A</span>
					<span className={`${t} ${sm} absolute top-1 right-0 opacity-50`}>B</span>
					<span className={`${t} ${sm} absolute bottom-0 left-1/2 -translate-x-1/2 opacity-50`}>C</span>
				</div>
			);
		case 'kick-replace':
			return (
				<div className="flex flex-col items-center gap-0.5">
					<span className={`${t} ${s} opacity-70`}>B</span>
					<span className={`${t} ${sm} opacity-25 translate-y-1`}>A</span>
				</div>
			);
		case 'slide-shrink':
			return (
				<div className="flex items-baseline gap-0.5">
					<span className={`${t} ${s} opacity-60`}>A</span>
					<span className={`${t} text-xl opacity-40`}>B</span>
				</div>
			);
		case 'simple-text':
			return (
				<span className={`${t} ${s} opacity-70`}>A</span>
			);
		default:
			return (
				<div className="flex gap-2 opacity-60">
					<div className="w-10 h-7 rounded border border-white/20 bg-white/5 backdrop-blur-sm" />
					<div className="w-10 h-7 rounded border border-white/20 bg-white/5 backdrop-blur-sm" />
					<div className="w-10 h-7 rounded border border-white/20 bg-white/5 backdrop-blur-sm" />
				</div>
			);
	}
}

export default function EffectDesignerHubPage() {
	return (
		<section className="min-h-screen pt-28 pb-20 px-6">
			<div className="max-w-5xl mx-auto">
				{/* Header */}
				<div className="mb-10">
					<div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mb-4">
						<Link href="/subtitle" className="hover:text-[var(--text-secondary)] transition-colors">
							Subtitle
						</Link>
						<span>/</span>
						<span className="text-[var(--text-primary)] font-medium">Effect Designer</span>
					</div>
					<h1
						className="text-3xl sm:text-4xl font-bold tracking-tight mb-2"
						style={{fontFamily: 'Syne, sans-serif'}}
					>
						Effect Designer
					</h1>
					<p className="text-[var(--text-secondary)] text-base max-w-xl">
						Design and customize subtitle animation effects — choose a category below.
					</p>
				</div>

				{/* Cards — library-style grid */}
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
					{cards.map((card) => (
						<Link
							key={card.id}
							href={card.href}
							className="group feature-card overflow-hidden relative z-10"
						>
							{/* Preview banner */}
							<div className={`h-32 bg-gradient-to-br ${card.gradient} flex items-center justify-center relative overflow-hidden`}>
								<CardPreview id={card.id} />
								<span className="absolute bottom-2 right-3 text-[10px] font-mono text-white/50">
									{card.count}
								</span>
							</div>
							{/* Info */}
							<div className="p-5">
								<h3 className="text-base font-semibold text-[var(--text-primary)] group-hover:text-white transition-colors mb-2">
									{card.name}
								</h3>
								<p className="text-xs text-[var(--text-muted)] leading-relaxed">
									{card.description}
								</p>
							</div>
						</Link>
					))}
				</div>
			</div>
		</section>
	);
}
