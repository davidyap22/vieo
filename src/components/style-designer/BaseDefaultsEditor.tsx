'use client';

import {useState} from 'react';
import type {StyleVisual} from '@/lib/style-library/types';

const FONT_OPTIONS = [
	{value: 'inter', label: 'Inter'},
	{value: 'notoSerif', label: 'Noto Serif'},
	{value: 'notoSans', label: 'Noto Sans'},
	{value: 'mono', label: 'Mono'},
];

interface Props {
	baseDefaults: StyleVisual;
	onSave: (updated: StyleVisual, applyToAll: boolean) => void;
	onClose: () => void;
}

export function BaseDefaultsEditor({baseDefaults, onSave, onClose}: Props) {
	const [visual, setVisual] = useState<StyleVisual>({...baseDefaults});
	const [applyToAll, setApplyToAll] = useState(false);

	const update = (patch: Partial<StyleVisual>) => setVisual((v) => ({...v, ...patch}));

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
			<div
				className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl w-[420px] max-h-[80vh] shadow-2xl flex flex-col"
				onClick={(e) => e.stopPropagation()}
			>
				<div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)]">
					<h3 className="text-sm font-semibold text-[var(--text-primary)]">Base Defaults</h3>
					<button onClick={onClose} className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">
						<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
							<path d="M18 6L6 18M6 6l12 12" />
						</svg>
					</button>
				</div>

				<div className="flex-1 overflow-y-auto p-5 space-y-3">
					<SliderControl label="Font Size" value={visual.fontSize} min={20} max={200} onChange={(v) => update({fontSize: v})} />
					<SelectControl label="Font Family" value={visual.fontFamily} options={FONT_OPTIONS} onChange={(v) => update({fontFamily: v})} />
					<SliderControl label="Font Weight" value={visual.fontWeight} min={100} max={900} step={100} onChange={(v) => update({fontWeight: v})} />
					<ColorControl label="Text Color" value={visual.color} onChange={(v) => update({color: v})} />
					<SliderControl label="Stroke Width" value={visual.strokeWidth} min={0} max={20} onChange={(v) => update({strokeWidth: v})} />
					<ColorControl label="Stroke Color" value={visual.strokeColor} onChange={(v) => update({strokeColor: v})} />
					<SliderControl label="Letter Spacing" value={visual.letterSpacing} min={-5} max={20} onChange={(v) => update({letterSpacing: v})} />
					<SliderControl label="Shadow Blur" value={visual.shadowBlur} min={0} max={40} onChange={(v) => update({shadowBlur: v})} />
					<ColorControl label="Shadow Color" value={visual.shadowColor} onChange={(v) => update({shadowColor: v})} />
				</div>

				<div className="px-5 py-4 border-t border-[var(--border-subtle)] space-y-3">
					<label className="flex items-center gap-2 text-[11px] text-[var(--text-secondary)] cursor-pointer">
						<input
							type="checkbox"
							checked={applyToAll}
							onChange={(e) => setApplyToAll(e.target.checked)}
							className="accent-[var(--accent-violet)]"
						/>
						Apply to all styles (update values matching old defaults)
					</label>
					<div className="flex gap-2">
						<button
							onClick={onClose}
							className="flex-1 px-3 py-2 rounded-xl text-xs border border-[var(--border-subtle)] bg-[var(--bg-secondary)] hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)]"
						>
							Cancel
						</button>
						<button
							onClick={() => onSave(visual, applyToAll)}
							className="flex-1 px-3 py-2 rounded-xl text-xs font-medium bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white hover:opacity-90 transition-opacity"
						>
							Save
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}

/* ── Inline helpers (same pattern as StyleEditor) ── */

function SliderControl({label, value, min, max, step, onChange}: {
	label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void;
}) {
	return (
		<div>
			<div className="flex justify-between items-center mb-1">
				<label className="text-[11px] text-[var(--text-muted)]">{label}</label>
				<span className="text-[10px] text-[var(--text-muted)] font-mono">{value}</span>
			</div>
			<input type="range" min={min} max={max} step={step ?? 1} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full h-1 bg-[var(--bg-secondary)] rounded-full appearance-none cursor-pointer accent-[var(--accent-violet)]" />
		</div>
	);
}

function ColorControl({label, value, onChange}: {label: string; value: string; onChange: (v: string) => void}) {
	return (
		<div className="flex items-center justify-between">
			<label className="text-[11px] text-[var(--text-muted)]">{label}</label>
			<div className="flex items-center gap-2">
				<input
					type="text"
					value={value}
					onChange={(e) => onChange(e.target.value)}
					className="w-24 text-[10px] bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded px-1.5 py-0.5 text-[var(--text-secondary)] font-mono"
				/>
				<input type="color" value={value.startsWith('#') ? value : '#ffffff'} onChange={(e) => onChange(e.target.value)} className="w-6 h-5 rounded border border-[var(--border-subtle)] cursor-pointer bg-transparent" />
			</div>
		</div>
	);
}

function SelectControl({label, value, options, onChange}: {
	label: string; value: string; options: {value: string; label: string}[]; onChange: (v: string) => void;
}) {
	return (
		<div className="flex items-center justify-between">
			<label className="text-[11px] text-[var(--text-muted)]">{label}</label>
			<select value={value} onChange={(e) => onChange(e.target.value)} className="text-[10px] bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded px-2 py-1 text-[var(--text-secondary)] cursor-pointer">
				{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
			</select>
		</div>
	);
}
