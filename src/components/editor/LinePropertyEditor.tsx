'use client';

import {useState} from 'react';
import {TimecodeInput} from './TimecodeInput';

const FONT_OPTIONS = [
	{value: 'inter', label: 'Inter'},
	{value: 'notoSerif', label: 'Noto Serif SC'},
	{value: 'notoSans', label: 'Noto Sans SC'},
	{value: 'mono', label: 'JetBrains Mono'},
];

const ALIGN_OPTIONS = [
	{value: 'left', icon: 'L'},
	{value: 'center', icon: 'C'},
	{value: 'right', icon: 'R'},
] as const;

export interface LineProps {
	text: string;
	startFrame: number;
	endFrame: number;
	fontFamily: string;
	fontSize: number;
	fontWeight: number;
	fontStyle: 'normal' | 'italic';
	color: string;
	letterSpacing: number;
	lineHeight: number;
	textAlign: 'left' | 'center' | 'right';
}

export function defaultLineProps(overrides?: Partial<LineProps>): LineProps {
	return {
		text: '',
		startFrame: 0,
		endFrame: 120,
		fontFamily: 'notoSerif',
		fontSize: 90,
		fontWeight: 700,
		fontStyle: 'normal',
		color: '#F0DFC0',
		letterSpacing: 6,
		lineHeight: 1.3,
		textAlign: 'center',
		...overrides,
	};
}

interface LinePropertyEditorProps {
	label: string;
	badge: string;
	badgeClass: string;
	line: LineProps;
	/** The initial/default values to reset to */
	defaults: LineProps;
	fps: number;
	onChange: (line: LineProps) => void;
}

export function SliderRow({label, value, min, max, step, unit, onChange}: {
	label: string;
	value: number;
	min: number;
	max: number;
	step: number;
	unit?: string;
	onChange: (v: number) => void;
}) {
	return (
		<div>
			<div className="flex items-center justify-between mb-1">
				<span className="text-[10px] text-[var(--text-muted)]">{label}</span>
				<span className="text-[10px] text-[var(--text-secondary)] font-mono tabular-nums">
					{value}{unit ?? ''}
				</span>
			</div>
			<input
				type="range" min={min} max={max} step={step}
				value={value}
				onChange={(e) => onChange(Number(e.target.value))}
				className="w-full accent-[var(--accent-violet)]"
			/>
		</div>
	);
}

export function LinePropertyEditor({label, badge, badgeClass, line, defaults, fps, onChange}: LinePropertyEditorProps) {
	const [expanded, setExpanded] = useState(false);

	const set = <K extends keyof LineProps>(key: K, value: LineProps[K]) =>
		onChange({...line, [key]: value});

	const handleReset = () => {
		onChange({...defaults, text: line.text});
	};

	return (
		<div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3 space-y-3">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-2">
					<span className={`w-5 h-5 rounded text-[10px] font-bold flex items-center justify-center ${badgeClass}`}>
						{badge}
					</span>
					<span className="text-[10px] text-[var(--text-muted)]">{label}</span>
				</div>
				<div className="flex items-center gap-1">
					{/* Reset button */}
					<button
						onClick={handleReset}
						title="Reset to defaults"
						className="w-6 h-6 rounded flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-primary)] transition-colors"
					>
						<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
							<path d="M3 12a9 9 0 1 1 3 6.36" />
							<path d="M3 21V12H12" />
						</svg>
					</button>
					{/* Expand/collapse toggle */}
					<button
						onClick={() => setExpanded(!expanded)}
						title={expanded ? 'Collapse' : 'Expand style options'}
						className="w-6 h-6 rounded flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-primary)] transition-colors"
					>
						<svg
							width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
							className={`transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
						>
							<path d="M6 9l6 6 6-6" />
						</svg>
					</button>
				</div>
			</div>

			{/* Text */}
			<input
				type="text"
				value={line.text}
				onChange={(e) => set('text', e.target.value)}
				className="w-full text-sm bg-[var(--bg-primary)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-[var(--text-primary)]"
			/>

			{/* Time — always visible */}
			<div className="flex gap-2">
				<div className="flex-1 min-w-0">
					<TimecodeInput label="Start" value={line.startFrame} fps={fps} onChange={(v) => set('startFrame', v)} />
				</div>
				<div className="flex-1 min-w-0">
					<TimecodeInput label="End" value={line.endFrame} fps={fps} onChange={(v) => set('endFrame', v)} />
				</div>
			</div>

			{/* Expandable style section */}
			{expanded && (
				<div className="space-y-3 pt-1 border-t border-[var(--border-subtle)]">
					{/* Font family */}
					<div>
						<span className="text-[10px] text-[var(--text-muted)] block mb-1">Font</span>
						<select
							value={line.fontFamily}
							onChange={(e) => set('fontFamily', e.target.value)}
							className="w-full text-xs bg-[var(--bg-primary)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-[var(--text-primary)]"
						>
							{FONT_OPTIONS.map((f) => (
								<option key={f.value} value={f.value}>{f.label}</option>
							))}
						</select>
					</div>

					{/* Font size */}
					<SliderRow label="Font Size" value={line.fontSize} min={20} max={200} step={2} unit="px" onChange={(v) => set('fontSize', v)} />

					{/* Style: bold / italic */}
					<div className="flex gap-2">
						<button
							onClick={() => set('fontWeight', line.fontWeight >= 700 ? 400 : 700)}
							className={`flex-1 text-xs font-bold py-1.5 rounded-lg border transition-colors ${
								line.fontWeight >= 700
									? 'bg-[var(--accent-violet)]/20 border-[var(--accent-violet)]/40 text-[var(--accent-violet)]'
									: 'bg-[var(--bg-primary)] border-[var(--border-subtle)] text-[var(--text-muted)]'
							}`}
						>
							B
						</button>
						<button
							onClick={() => set('fontStyle', line.fontStyle === 'italic' ? 'normal' : 'italic')}
							className={`flex-1 text-xs italic py-1.5 rounded-lg border transition-colors ${
								line.fontStyle === 'italic'
									? 'bg-[var(--accent-violet)]/20 border-[var(--accent-violet)]/40 text-[var(--accent-violet)]'
									: 'bg-[var(--bg-primary)] border-[var(--border-subtle)] text-[var(--text-muted)]'
							}`}
						>
							I
						</button>
					</div>

					{/* Color */}
					<div>
						<span className="text-[10px] text-[var(--text-muted)] block mb-1">Color</span>
						<div className="flex items-center gap-2">
							<input
								type="color"
								value={line.color}
								onChange={(e) => set('color', e.target.value)}
								className="w-8 h-8 shrink-0 rounded border border-[var(--border-subtle)] cursor-pointer"
							/>
							<input
								type="text"
								value={line.color}
								onChange={(e) => set('color', e.target.value)}
								className="min-w-0 flex-1 text-xs bg-[var(--bg-primary)] border border-[var(--border-subtle)] rounded px-2 py-1.5 text-[var(--text-primary)]"
							/>
						</div>
					</div>

					{/* Letter spacing & line height */}
					<div className="flex gap-2">
						<div className="flex-1 min-w-0">
							<SliderRow label="Letter Spacing" value={line.letterSpacing} min={-5} max={30} step={1} unit="px" onChange={(v) => set('letterSpacing', v)} />
						</div>
						<div className="flex-1 min-w-0">
							<SliderRow label="Line Height" value={line.lineHeight} min={0.8} max={3} step={0.1} onChange={(v) => set('lineHeight', v)} />
						</div>
					</div>

					{/* Text align */}
					<div>
						<span className="text-[10px] text-[var(--text-muted)] block mb-1">Align</span>
						<div className="flex gap-1">
							{ALIGN_OPTIONS.map((opt) => (
								<button
									key={opt.value}
									onClick={() => set('textAlign', opt.value)}
									className={`flex-1 text-xs py-1.5 rounded-lg border transition-colors ${
										line.textAlign === opt.value
											? 'bg-[var(--accent-violet)]/20 border-[var(--accent-violet)]/40 text-[var(--accent-violet)]'
											: 'bg-[var(--bg-primary)] border-[var(--border-subtle)] text-[var(--text-muted)]'
									}`}
								>
									{opt.icon}
								</button>
							))}
						</div>
					</div>

				</div>
			)}
		</div>
	);
}
