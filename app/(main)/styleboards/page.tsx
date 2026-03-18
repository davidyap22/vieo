import Link from 'next/link';

type ThemeVars = {
	'--sb-bg': string;
	'--sb-surface-1': string;
	'--sb-surface-2': string;
	'--sb-text-1': string;
	'--sb-text-2': string;
	'--sb-text-3': string;
	'--sb-border': string;
	'--sb-accent': string;
	'--sb-accent-contrast': string;
	'--sb-shadow': string;
};

function Swatch({label, value}: {label: string; value: string}) {
	return (
		<div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--sb-border)] bg-[var(--sb-surface-1)] px-3 py-2">
			<div className="min-w-0">
				<div className="text-xs text-[var(--sb-text-3)]">{label}</div>
				<div className="font-mono text-[11px] text-[var(--sb-text-2)] truncate">{value}</div>
			</div>
			<div
				className="h-8 w-8 shrink-0 rounded-lg border border-[var(--sb-border)]"
				style={{background: value}}
			/>
		</div>
	);
}

function SampleTheme({
	title,
	subtitle,
	notes,
	vars,
	fontHeading,
	fontBody,
	isGlass,
}: {
	title: string;
	subtitle: string;
	notes: string[];
	vars: ThemeVars;
	fontHeading: string;
	fontBody: string;
	isGlass?: boolean;
}) {
	return (
		<div
			className="rounded-3xl border border-[var(--sb-border)] overflow-hidden"
			style={vars as React.CSSProperties}
		>
			<div
				className={[
					'relative',
					'p-6 sm:p-8',
					'bg-[var(--sb-bg)]',
					isGlass ? 'backdrop-blur-xl' : '',
				].join(' ')}
			>
				{isGlass ? (
					<div className="absolute inset-0 pointer-events-none">
						<div className="absolute -top-24 -left-20 h-56 w-56 rounded-full bg-[var(--sb-accent)]/12 blur-3xl" />
						<div className="absolute -bottom-24 -right-20 h-56 w-56 rounded-full bg-white/6 blur-3xl" />
					</div>
				) : null}

				<div className="relative">
					<div className="flex items-start justify-between gap-4">
						<div>
							<div className="text-xs tracking-[0.22em] uppercase text-[var(--sb-text-3)]">
								Styleboard
							</div>
							<h2
								className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--sb-text-1)]"
								style={{fontFamily: fontHeading}}
							>
								{title}
							</h2>
							<p
								className="mt-2 text-sm sm:text-base text-[var(--sb-text-2)] leading-relaxed max-w-xl"
								style={{fontFamily: fontBody}}
							>
								{subtitle}
							</p>
						</div>
						<div className="hidden sm:flex items-center gap-2">
							<span className="text-xs text-[var(--sb-text-3)]">Accent</span>
							<div className="h-3 w-10 rounded-full border border-[var(--sb-border)] bg-[var(--sb-accent)]" />
						</div>
					</div>

					<div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
						{/* Palette */}
						<div className="lg:col-span-5">
							<div className="flex items-center justify-between">
								<h3
									className="text-sm font-medium text-[var(--sb-text-1)]"
									style={{fontFamily: fontHeading}}
								>
									Palette / Tokens
								</h3>
								<span className="text-[11px] text-[var(--sb-text-3)] font-mono">
									CSS vars (scoped)
								</span>
							</div>
							<div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
								<Swatch label="bg" value={vars['--sb-bg']} />
								<Swatch label="surface-1" value={vars['--sb-surface-1']} />
								<Swatch label="surface-2" value={vars['--sb-surface-2']} />
								<Swatch label="text-1" value={vars['--sb-text-1']} />
								<Swatch label="text-2" value={vars['--sb-text-2']} />
								<Swatch label="border" value={vars['--sb-border']} />
								<Swatch label="accent" value={vars['--sb-accent']} />
								<Swatch label="accent-contrast" value={vars['--sb-accent-contrast']} />
							</div>
						</div>

						{/* Typography */}
						<div className="lg:col-span-7">
							<div className="flex items-center justify-between">
								<h3
									className="text-sm font-medium text-[var(--sb-text-1)]"
									style={{fontFamily: fontHeading}}
								>
									Typography
								</h3>
								<span className="text-[11px] text-[var(--sb-text-3)]">
									Heading: <span className="font-mono">{fontHeading}</span>
								</span>
							</div>

							<div className="mt-3 rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-surface-1)] p-5">
								<div
									className="text-[11px] tracking-[0.22em] uppercase text-[var(--sb-text-3)]"
									style={{fontFamily: fontBody}}
								>
									Example product copy
								</div>
								<h4
									className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--sb-text-1)]"
									style={{fontFamily: fontHeading}}
								>
									Ship edits faster.
								</h4>
								<p
									className="mt-3 text-sm sm:text-base text-[var(--sb-text-2)] leading-relaxed max-w-2xl"
									style={{fontFamily: fontBody}}
								>
									High signal UI, calmer motion, and a single rational accent. Keep
									the focus on content, not chrome.
								</p>
								<div className="mt-5 flex flex-wrap items-center gap-3">
									<button
										className="px-4 py-2.5 rounded-xl text-sm font-medium transition-colors border"
										style={{
											fontFamily: fontBody,
											background: 'var(--sb-accent)',
											color: 'var(--sb-accent-contrast)',
											borderColor: 'color-mix(in oklab, var(--sb-accent), black 25%)',
											boxShadow: 'var(--sb-shadow)',
										}}
									>
										Primary action
									</button>
									<button
										className="px-4 py-2.5 rounded-xl text-sm font-medium transition-colors border bg-transparent"
										style={{
											fontFamily: fontBody,
											color: 'var(--sb-text-1)',
											borderColor: 'var(--sb-border)',
										}}
									>
										Secondary
									</button>
									<div className="flex-1 min-w-[220px]">
										<label
											className="block text-[11px] text-[var(--sb-text-3)] mb-1"
											style={{fontFamily: fontBody}}
										>
											Input
										</label>
										<input
											placeholder="Paste a video link…"
											className="w-full rounded-xl border bg-[var(--sb-surface-2)] px-3 py-2.5 text-sm outline-none"
											style={{
												fontFamily: fontBody,
												borderColor: 'var(--sb-border)',
												color: 'var(--sb-text-1)',
											}}
										/>
									</div>
								</div>

								<div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
									{[
										{label: 'Neutral', tone: 'var(--sb-surface-2)'},
										{label: 'Accent tint', tone: 'color-mix(in oklab, var(--sb-accent), transparent 88%)'},
										{label: 'Elevated', tone: 'var(--sb-surface-1)'},
									].map((t) => (
										<div
											key={t.label}
											className="rounded-2xl border p-4"
											style={{
												background: t.tone,
												borderColor: 'var(--sb-border)',
											}}
										>
											<div
												className="text-sm font-medium text-[var(--sb-text-1)]"
												style={{fontFamily: fontHeading}}
											>
												{t.label}
											</div>
											<p
												className="mt-1 text-[13px] text-[var(--sb-text-2)] leading-relaxed"
												style={{fontFamily: fontBody}}
											>
												Card surfaces with restrained depth and crisp borders.
											</p>
										</div>
									))}
								</div>
							</div>
						</div>
					</div>

					{/* Notes */}
					<div className="mt-6 rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-surface-1)] p-5">
						<div
							className="text-sm font-medium text-[var(--sb-text-1)]"
							style={{fontFamily: fontHeading}}
						>
							Design intent (for approval)
						</div>
						<ul
							className="mt-2 space-y-1.5 text-[13px] text-[var(--sb-text-2)] leading-relaxed list-disc pl-5"
							style={{fontFamily: fontBody}}
						>
							{notes.map((n) => (
								<li key={n}>{n}</li>
							))}
						</ul>
					</div>
				</div>
			</div>
		</div>
	);
}

export default function StyleboardsPage() {
	const themeA: ThemeVars = {
		'--sb-bg': '#0B0C0F',
		'--sb-surface-1': '#0F1116',
		'--sb-surface-2': '#121622',
		'--sb-text-1': '#F3F4F6',
		'--sb-text-2': 'rgba(243,244,246,0.72)',
		'--sb-text-3': 'rgba(243,244,246,0.48)',
		'--sb-border': 'rgba(243,244,246,0.10)',
		'--sb-accent': '#4F7DFF',
		'--sb-accent-contrast': '#081021',
		'--sb-shadow': '0 18px 45px -20px rgba(79,125,255,0.55)',
	};

	const themeB: ThemeVars = {
		'--sb-bg': '#07080B',
		'--sb-surface-1': 'rgba(255,255,255,0.06)',
		'--sb-surface-2': 'rgba(255,255,255,0.04)',
		'--sb-text-1': '#F5F7FF',
		'--sb-text-2': 'rgba(245,247,255,0.74)',
		'--sb-text-3': 'rgba(245,247,255,0.52)',
		'--sb-border': 'rgba(255,255,255,0.14)',
		'--sb-accent': '#2EE9C6',
		'--sb-accent-contrast': '#04110D',
		'--sb-shadow': '0 18px 50px -22px rgba(46,233,198,0.55)',
	};

	return (
		<section className="min-h-screen px-6 pt-24 pb-16">
			<div className="max-w-7xl mx-auto">
				<div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
					<div>
						<div className="text-xs tracking-[0.22em] uppercase text-[var(--text-muted)]">
							UI Redesign — draft
						</div>
						<h1
							className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight"
							style={{fontFamily: 'Syne, sans-serif'}}
						>
							Styleboards (A vs B)
						</h1>
						<p className="mt-2 text-[var(--text-secondary)] max-w-2xl">
							Two contrasting directions, same component samples. Pick the base
							style, then we’ll codify tokens/components and roll it through all
							pages.
						</p>
					</div>
					<div className="flex items-center gap-3">
						<Link
							href="/"
							className="text-sm px-4 py-2 rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--text-muted)] transition-colors"
						>
							Back home
						</Link>
						<Link
							href="/demo"
							className="text-sm px-4 py-2 rounded-full bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white font-medium hover:opacity-90 transition-opacity"
						>
							Open demo
						</Link>
					</div>
				</div>

				<div className="mt-8 grid grid-cols-1 xl:grid-cols-2 gap-6">
					<SampleTheme
						title="A — Monochrome Minimal + Single Accent"
						subtitle="Grey-scale first, tighter typography, crisp borders, and one rational accent. Minimal gradients; depth comes from spacing and hierarchy."
						notes={[
							'Accent is used sparingly (primary buttons, key states, small highlights).',
							'Motion: fewer, smaller transitions; prefer opacity/translate micro-interactions.',
							'Surfaces: matte, low-gloss; shadows are rare but precise.',
						]}
						vars={themeA}
						fontHeading='ui-sans-serif, system-ui, -apple-system, "SF Pro Display", "Segoe UI", sans-serif'
						fontBody='ui-sans-serif, system-ui, -apple-system, "SF Pro Text", "Segoe UI", sans-serif'
					/>

					<SampleTheme
						title="B — Soft Glass + Light Material"
						subtitle="Cleaner background with subtle frosted surfaces. Slightly more “tech” feel through translucency, blur, and gentle color bleed."
						notes={[
							'Glass is limited to nav/cards; avoid stacking too many translucent layers.',
							'Borders are slightly brighter; shadows are softer and more diffuse.',
							'Use noise and blur as texture — but keep legibility dominant.',
						]}
						vars={themeB}
						fontHeading='ui-sans-serif, system-ui, -apple-system, "SF Pro Display", "Segoe UI", sans-serif'
						fontBody='ui-sans-serif, system-ui, -apple-system, "SF Pro Text", "Segoe UI", sans-serif'
						isGlass
					/>
				</div>

				<div className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-6 py-5">
					<div
						className="text-sm font-semibold"
						style={{fontFamily: 'Syne, sans-serif'}}
					>
						What I need from you
					</div>
					<div className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
						Pick <span className="text-[var(--text-primary)] font-medium">A</span>{' '}
						or{' '}
						<span className="text-[var(--text-primary)] font-medium">B</span>{' '}
						as the base direction, and tell me if you want the accent to be more
						blue/green (or a different single accent). Then I’ll implement the
						tokens + UI components and migrate pages.
					</div>
				</div>
			</div>
		</section>
	);
}

