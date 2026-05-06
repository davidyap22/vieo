'use client';

import {useCallback, useState} from 'react';

const STYLES = [
	{value: 'commentary', label: 'Commentary'},
	{value: 'tutorial', label: 'Tutorial'},
	{value: 'story', label: 'Story'},
	{value: 'explainer', label: 'Explainer'},
];

export default function ScriptPage() {
	const [mode, setMode] = useState<'generate' | 'optimize' | 'translate'>('generate');
	const [input, setInput] = useState('');
	const [language, setLanguage] = useState('en');
	const [style, setStyle] = useState('commentary');
	const [output, setOutput] = useState('');
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState('');

	const handleSubmit = useCallback(async () => {
		if (!input.trim() || loading) return;
		setLoading(true);
		setError('');
		setOutput('');

		try {
			const res = await fetch('/api/script', {
				method: 'POST',
				headers: {'Content-Type': 'application/json'},
				body: JSON.stringify({mode, input, language, style}),
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || 'Failed');
			setOutput(data.script);
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Failed');
		} finally {
			setLoading(false);
		}
	}, [mode, input, language, style, loading]);

	return (
		<section className="min-h-screen pt-24 pb-20 px-6">
			<div className="max-w-6xl mx-auto">
				{/* Header */}
				<div className="text-center mb-10">
					<span className="inline-block text-xs font-medium tracking-widest uppercase text-[var(--accent-cyan)] mb-3">AI Script Writer</span>
					<h1 className="text-3xl sm:text-4xl font-bold tracking-tight" style={{fontFamily: 'Syne, sans-serif'}}>
						Script Studio
					</h1>
					<p className="text-sm text-[var(--text-secondary)] mt-2">Generate or optimize video scripts with AI</p>
				</div>

				{/* Mode Toggle */}
				<div className="flex justify-center mb-8">
					<div className="flex rounded-xl overflow-hidden border border-[var(--border-subtle)]">
						<button
							onClick={() => { setMode('generate'); setOutput(''); setError(''); }}
							className={`px-5 py-2.5 text-sm font-medium transition-colors ${mode === 'generate' ? 'bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-muted)] hover:text-[var(--text-secondary)]'}`}
						>
							Generate Script
						</button>
						<button
							onClick={() => { setMode('optimize'); setOutput(''); setError(''); }}
							className={`px-5 py-2.5 text-sm font-medium transition-colors ${mode === 'optimize' ? 'bg-gradient-to-r from-[var(--accent-cyan)] to-[var(--accent-blue)] text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-muted)] hover:text-[var(--text-secondary)]'}`}
						>
							Optimize Script
						</button>
						<button
							onClick={() => { setMode('translate'); setOutput(''); setError(''); }}
							className={`px-5 py-2.5 text-sm font-medium transition-colors ${mode === 'translate' ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-muted)] hover:text-[var(--text-secondary)]'}`}
						>
							Translate & Restructure
						</button>
					</div>
				</div>

				<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
					{/* Left: Input */}
					<div className="space-y-4">
						<div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/50 p-5">
							{mode === 'generate' ? (
								<>
									<label className="block text-xs font-medium text-[var(--text-muted)] mb-2">Topic / Idea</label>
									<textarea
										value={input}
										onChange={(e) => setInput(e.target.value)}
										rows={4}
										placeholder="e.g., Why most people fail at investing in their 20s..."
										className="w-full px-4 py-3 rounded-xl text-sm bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-violet)] focus:outline-none resize-none"
									/>
									<div className="flex gap-3 mt-4">
										<div className="flex-1">
											<label className="block text-[10px] font-medium text-[var(--text-muted)] mb-1">Language</label>
											<select value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full px-3 py-2 rounded-lg text-xs bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none">
												<option value="en">English</option>
												<option value="zh">Chinese</option>
											</select>
										</div>
										<div className="flex-1">
											<label className="block text-[10px] font-medium text-[var(--text-muted)] mb-1">Style</label>
											<select value={style} onChange={(e) => setStyle(e.target.value)} className="w-full px-3 py-2 rounded-lg text-xs bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none">
												{STYLES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
											</select>
										</div>
									</div>
								</>
							) : mode === 'translate' ? (
								<>
									<label className="block text-xs font-medium text-[var(--text-muted)] mb-2">Paste source script (any language)</label>
									<textarea
										value={input}
										onChange={(e) => setInput(e.target.value)}
										rows={16}
										placeholder="Paste your Chinese (or any language) script here. AI will translate to English and restructure it into an engaging YouTube commentary script with a clear theme, story framework, and punchy delivery..."
										className="w-full px-4 py-3 rounded-xl text-sm bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-emerald-500 focus:outline-none resize-none leading-relaxed"
									/>
									<p className="text-[10px] text-[var(--text-muted)] mt-2">Translates to English + restructures for YouTube commentary videos. Fixes ASR errors automatically.</p>
								</>
							) : (
								<>
									<label className="block text-xs font-medium text-[var(--text-muted)] mb-2">Paste your script</label>
									<textarea
										value={input}
										onChange={(e) => setInput(e.target.value)}
										rows={12}
										placeholder="Paste your existing script here and AI will optimize it for video delivery..."
										className="w-full px-4 py-3 rounded-xl text-sm bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-violet)] focus:outline-none resize-none leading-relaxed"
									/>
								</>
							)}

							<button
								onClick={handleSubmit}
								disabled={!input.trim() || loading}
								className={`w-full mt-4 px-6 py-3 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity disabled:opacity-40 flex items-center justify-center gap-2 ${
									mode === 'translate'
										? 'bg-gradient-to-r from-emerald-500 to-cyan-500'
										: 'bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)]'
								}`}
							>
								{loading ? (
									<>
										<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="animate-spin"><circle cx="12" cy="12" r="10" strokeDasharray="32" strokeDashoffset="12" /></svg>
										{mode === 'generate' ? 'Generating...' : mode === 'translate' ? 'Translating & Restructuring...' : 'Optimizing...'}
									</>
								) : (
									<>
										<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg>
										{mode === 'generate' ? 'Generate Script' : mode === 'translate' ? 'Translate & Restructure' : 'Optimize Script'}
									</>
								)}
							</button>

							{error && <p className="text-xs text-red-400 mt-3 p-2 rounded-lg bg-red-500/10">{error}</p>}
						</div>
					</div>

					{/* Right: Output */}
					<div>
						<div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/50 p-5 min-h-[400px] flex flex-col">
							<div className="flex items-center justify-between mb-3">
								<label className="text-xs font-medium text-[var(--text-muted)]">
									{output ? 'Result' : 'Output'}
								</label>
								{output && (
									<div className="flex gap-2">
										<button
											onClick={() => navigator.clipboard.writeText(output)}
											className="px-3 py-1 rounded-lg text-[10px] bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
										>
											Copy
										</button>
										<button
											onClick={() => {
												const blob = new Blob([output], {type: 'text/plain;charset=utf-8'});
												const url = URL.createObjectURL(blob);
												const a = document.createElement('a');
												a.href = url; a.download = 'script.txt'; a.click();
												URL.revokeObjectURL(url);
											}}
											className="px-3 py-1 rounded-lg text-[10px] bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
										>
											Download
										</button>
									</div>
								)}
							</div>
							{output ? (
								<textarea
									value={output}
									onChange={(e) => setOutput(e.target.value)}
									className="flex-1 w-full px-4 py-3 rounded-xl text-sm bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-violet)] focus:outline-none resize-none leading-relaxed"
								/>
							) : (
								<div className="flex-1 flex items-center justify-center">
									<p className="text-sm text-[var(--text-muted)]">
										{mode === 'generate' ? 'Enter a topic and click Generate' : mode === 'translate' ? 'Paste your source script and click Translate & Restructure' : 'Paste a script and click Optimize'}
									</p>
								</div>
							)}
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
