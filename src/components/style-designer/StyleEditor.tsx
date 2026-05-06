'use client';

import {useState} from 'react';
import type {SubtitleStyle, StyleVisual} from '@/lib/style-library/types';
import type {EffectType} from '@/remotion/components/effects/types';
import {EFFECT_TYPES, EFFECT_LABELS} from '@/remotion/components/effects/types';
import type {CaptionStyle} from '@/remotion/components/unified-caption/types';
import {STYLE_LABELS} from '@/remotion/components/unified-caption/types';

const TABS = ['Visual', 'Motion', 'AI Rules', 'Timing'] as const;
type Tab = (typeof TABS)[number];

const FONT_OPTIONS = [
	{value: 'inter', label: 'Inter'},
	{value: 'notoSerif', label: 'Noto Serif'},
	{value: 'notoSans', label: 'Noto Sans'},
	{value: 'mono', label: 'Mono'},
];

const CAPTION_STYLES: CaptionStyle[] = ['focusReveal', 'subEffect', 'tiktok', 'hormozi', 'template'];

const SENTENCE_ROLE_OPTIONS = ['punchline', 'contrast', 'setup', 'closing', 'transition', 'emphasis', 'question', 'statement'];
const EMOTION_TAG_OPTIONS = ['calm', 'excited', 'dramatic', 'philosophical', 'humorous', 'urgent', 'warm', 'cool', 'intense'];

interface Props {
	style: SubtitleStyle;
	baseDefaults: StyleVisual;
	onChange: (updated: SubtitleStyle) => void;
}

export function StyleEditor({style, baseDefaults, onChange}: Props) {
	const [tab, setTab] = useState<Tab>('Visual');

	const updateVisual = (patch: Partial<StyleVisual>) => {
		onChange({...style, visual: {...style.visual, ...patch}});
	};

	return (
		<div className="flex flex-col h-full">
			{/* Style name */}
			<div className="px-4 pt-3 pb-2 border-b border-[var(--border-subtle)]">
				<input
					type="text"
					value={style.styleName}
					onChange={(e) => onChange({...style, styleName: e.target.value})}
					className="w-full text-sm font-semibold bg-transparent text-[var(--text-primary)] border-none outline-none"
					placeholder="Style name..."
				/>
				<span className="text-[9px] text-[var(--text-muted)]">ID: {style.styleId}</span>
			</div>

			{/* Tabs */}
			<div className="flex border-b border-[var(--border-subtle)]">
				{TABS.map((t) => (
					<button
						key={t}
						onClick={() => setTab(t)}
						className={`flex-1 px-2 py-2 text-[10px] font-medium transition-colors ${
							tab === t
								? 'text-[var(--accent-violet)] border-b-2 border-[var(--accent-violet)]'
								: 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
						}`}
					>
						{t}
					</button>
				))}
			</div>

			{/* Tab content */}
			<div className="flex-1 overflow-y-auto p-4 space-y-3">
				{tab === 'Visual' && (
					<VisualTab
						visual={style.visual}
						baseDefaults={baseDefaults}
						onChange={updateVisual}
					/>
				)}
				{tab === 'Motion' && (
					<MotionTab
						motion={style.motion}
						onChange={(motion) => onChange({...style, motion})}
					/>
				)}
				{tab === 'AI Rules' && (
					<AIRulesTab
						aiRules={style.aiRules}
						onChange={(aiRules) => onChange({...style, aiRules})}
					/>
				)}
				{tab === 'Timing' && (
					<TimingTab
						timing={style.timing}
						onChange={(timing) => onChange({...style, timing})}
					/>
				)}
			</div>
		</div>
	);
}

/* ── Visual Tab ── */

function VisualTab({visual, baseDefaults, onChange}: {
	visual: StyleVisual;
	baseDefaults: StyleVisual;
	onChange: (patch: Partial<StyleVisual>) => void;
}) {
	const resetBtn = (key: keyof StyleVisual) => {
		const isDiff = visual[key] !== baseDefaults[key];
		if (!isDiff) return null;
		return (
			<button
				onClick={() => onChange({[key]: baseDefaults[key]})}
				className="text-[8px] text-[var(--accent-cyan)] hover:underline ml-1"
				title="Reset to base default"
			>
				reset
			</button>
		);
	};

	return (
		<>
			<SliderControl label="Font Size" value={visual.fontSize} min={20} max={200} onChange={(v) => onChange({fontSize: v})} suffix={resetBtn('fontSize')} />
			<SelectControl label="Font Family" value={visual.fontFamily} options={FONT_OPTIONS} onChange={(v) => onChange({fontFamily: v})} suffix={resetBtn('fontFamily')} />
			<SliderControl label="Font Weight" value={visual.fontWeight} min={100} max={900} step={100} onChange={(v) => onChange({fontWeight: v})} suffix={resetBtn('fontWeight')} />
			<SelectControl label="Font Style" value={visual.fontStyle} options={[{value: 'normal', label: 'Normal'}, {value: 'italic', label: 'Italic'}]} onChange={(v) => onChange({fontStyle: v as 'normal' | 'italic'})} />
			<ColorControl label="Text Color" value={visual.color} onChange={(v) => onChange({color: v})} suffix={resetBtn('color')} />
			<SliderControl label="Stroke Width" value={visual.strokeWidth} min={0} max={20} onChange={(v) => onChange({strokeWidth: v})} suffix={resetBtn('strokeWidth')} />
			<ColorControl label="Stroke Color" value={visual.strokeColor} onChange={(v) => onChange({strokeColor: v})} suffix={resetBtn('strokeColor')} />
			<SliderControl label="Letter Spacing" value={visual.letterSpacing} min={-5} max={20} onChange={(v) => onChange({letterSpacing: v})} suffix={resetBtn('letterSpacing')} />
			<SelectControl label="Text Align" value={visual.textAlign} options={[{value: 'left', label: 'Left'}, {value: 'center', label: 'Center'}, {value: 'right', label: 'Right'}]} onChange={(v) => onChange({textAlign: v as 'left' | 'center' | 'right'})} />
			<SliderControl label="Shadow Blur" value={visual.shadowBlur} min={0} max={40} onChange={(v) => onChange({shadowBlur: v})} suffix={resetBtn('shadowBlur')} />
			<ColorControl label="Shadow Color" value={visual.shadowColor} onChange={(v) => onChange({shadowColor: v})} suffix={resetBtn('shadowColor')} />
			<CheckboxControl label="Highlight active word" checked={visual.highlight} onChange={(v) => onChange({highlight: v})} />
		</>
	);
}

/* ── Motion Tab ── */

function MotionTab({motion, onChange}: {
	motion: SubtitleStyle['motion'];
	onChange: (m: SubtitleStyle['motion']) => void;
}) {
	return (
		<>
			<SelectControl
				label="Caption Style (Renderer)"
				value={motion.captionStyle}
				options={CAPTION_STYLES.map((s) => ({value: s, label: STYLE_LABELS[s]}))}
				onChange={(v) => onChange({...motion, captionStyle: v as CaptionStyle})}
			/>
			{motion.captionStyle === 'subEffect' && (
				<SelectControl
					label="Effect Type"
					value={motion.effectType ?? 'fadeIn'}
					options={EFFECT_TYPES.map((e) => ({value: e, label: EFFECT_LABELS[e]}))}
					onChange={(v) => onChange({...motion, effectType: v as EffectType})}
				/>
			)}
		</>
	);
}

/* ── AI Rules Tab ── */

function AIRulesTab({aiRules, onChange}: {
	aiRules: SubtitleStyle['aiRules'];
	onChange: (r: SubtitleStyle['aiRules']) => void;
}) {
	return (
		<>
			<TagInput label="Use For (keywords)" tags={aiRules.useFor} onChange={(v) => onChange({...aiRules, useFor: v})} placeholder="e.g. philosophy, wisdom..." />
			<TagInput label="Avoid For" tags={aiRules.avoidFor} onChange={(v) => onChange({...aiRules, avoidFor: v})} placeholder="e.g. comedy, fast..." />
			<TagSelector label="Emotion Tags" options={EMOTION_TAG_OPTIONS} selected={aiRules.emotionTags} onChange={(v) => onChange({...aiRules, emotionTags: v})} />
			<TagSelector label="Sentence Roles" options={SENTENCE_ROLE_OPTIONS} selected={aiRules.sentenceRoles} onChange={(v) => onChange({...aiRules, sentenceRoles: v})} />
		</>
	);
}

/* ── Timing Tab ── */

function TimingTab({timing, onChange}: {
	timing: SubtitleStyle['timing'];
	onChange: (t: SubtitleStyle['timing']) => void;
}) {
	return (
		<>
			<SliderControl label="Max Characters" value={timing.maxChars} min={5} max={100} onChange={(v) => onChange({...timing, maxChars: v})} />
			<SliderControl label="Line Limit" value={timing.lineLimit} min={1} max={5} onChange={(v) => onChange({...timing, lineLimit: v})} />
			<SliderControl label="Entrance Duration (ms)" value={timing.entranceDurationMs} min={50} max={2000} step={50} onChange={(v) => onChange({...timing, entranceDurationMs: v})} />
			<SliderControl label="Hold (ms)" value={timing.holdMs} min={100} max={5000} step={50} onChange={(v) => onChange({...timing, holdMs: v})} />
			<SliderControl label="Exit Duration (ms)" value={timing.exitDurationMs} min={50} max={2000} step={50} onChange={(v) => onChange({...timing, exitDurationMs: v})} />
		</>
	);
}

/* ── Shared Controls ── */

function SliderControl({label, value, min, max, step, onChange, suffix}: {
	label: string; value: number; min: number; max: number; step?: number;
	onChange: (v: number) => void; suffix?: React.ReactNode;
}) {
	return (
		<div>
			<div className="flex justify-between items-center mb-1">
				<label className="text-[11px] text-[var(--text-muted)]">{label}{suffix}</label>
				<span className="text-[10px] text-[var(--text-muted)] font-mono">{value}</span>
			</div>
			<input type="range" min={min} max={max} step={step ?? 1} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full h-1 bg-[var(--bg-secondary)] rounded-full appearance-none cursor-pointer accent-[var(--accent-violet)]" />
		</div>
	);
}

function ColorControl({label, value, onChange, suffix}: {
	label: string; value: string; onChange: (v: string) => void; suffix?: React.ReactNode;
}) {
	return (
		<div className="flex items-center justify-between">
			<label className="text-[11px] text-[var(--text-muted)]">{label}{suffix}</label>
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

function SelectControl({label, value, options, onChange, suffix}: {
	label: string; value: string; options: {value: string; label: string}[];
	onChange: (v: string) => void; suffix?: React.ReactNode;
}) {
	return (
		<div className="flex items-center justify-between">
			<label className="text-[11px] text-[var(--text-muted)]">{label}{suffix}</label>
			<select
				value={value}
				onChange={(e) => onChange(e.target.value)}
				className="text-[10px] bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded px-2 py-1 text-[var(--text-secondary)] cursor-pointer"
			>
				{options.map((o) => (
					<option key={o.value} value={o.value}>{o.label}</option>
				))}
			</select>
		</div>
	);
}

function CheckboxControl({label, checked, onChange}: {label: string; checked: boolean; onChange: (v: boolean) => void}) {
	return (
		<div className="flex items-center justify-between">
			<label className="text-[11px] text-[var(--text-muted)]">{label}</label>
			<input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="accent-[var(--accent-violet)]" />
		</div>
	);
}

function TagInput({label, tags, onChange, placeholder}: {
	label: string; tags: string[]; onChange: (tags: string[]) => void; placeholder?: string;
}) {
	const [input, setInput] = useState('');

	const add = () => {
		const val = input.trim();
		if (val && !tags.includes(val)) {
			onChange([...tags, val]);
		}
		setInput('');
	};

	return (
		<div>
			<label className="text-[11px] text-[var(--text-muted)] mb-1 block">{label}</label>
			<div className="flex flex-wrap gap-1 mb-1.5">
				{tags.map((t) => (
					<span key={t} className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] bg-[var(--accent-violet)]/15 text-[var(--accent-violet)]">
						{t}
						<button onClick={() => onChange(tags.filter((x) => x !== t))} className="hover:text-red-400">x</button>
					</span>
				))}
			</div>
			<div className="flex gap-1">
				<input
					type="text"
					value={input}
					onChange={(e) => setInput(e.target.value)}
					onKeyDown={(e) => e.key === 'Enter' && add()}
					placeholder={placeholder}
					className="flex-1 text-[10px] bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded px-2 py-1 text-[var(--text-secondary)] placeholder:text-[var(--text-muted)]/50"
				/>
				<button onClick={add} className="px-2 py-1 rounded text-[9px] bg-[var(--accent-violet)]/20 text-[var(--accent-violet)] hover:bg-[var(--accent-violet)]/30">
					Add
				</button>
			</div>
		</div>
	);
}

function TagSelector({label, options, selected, onChange}: {
	label: string; options: string[]; selected: string[]; onChange: (tags: string[]) => void;
}) {
	const toggle = (tag: string) => {
		if (selected.includes(tag)) {
			onChange(selected.filter((t) => t !== tag));
		} else {
			onChange([...selected, tag]);
		}
	};

	return (
		<div>
			<label className="text-[11px] text-[var(--text-muted)] mb-1.5 block">{label}</label>
			<div className="flex flex-wrap gap-1">
				{options.map((opt) => (
					<button
						key={opt}
						onClick={() => toggle(opt)}
						className={`px-2 py-0.5 rounded text-[9px] transition-colors ${
							selected.includes(opt)
								? 'bg-[var(--accent-violet)]/20 text-[var(--accent-violet)] border border-[var(--accent-violet)]/40'
								: 'bg-[var(--bg-secondary)] text-[var(--text-muted)] border border-[var(--border-subtle)] hover:text-[var(--text-secondary)]'
						}`}
					>
						{opt}
					</button>
				))}
			</div>
		</div>
	);
}
