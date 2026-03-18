'use client';

interface SliderProps {
	label: string;
	value: number;
	min: number;
	max: number;
	step?: number;
	onChange: (v: number) => void;
	suffix?: string;
}

export function Slider({label, value, min, max, step = 1, onChange, suffix = ''}: SliderProps) {
	return (
		<div>
			<div className="flex items-center justify-between mb-0.5">
				<span className="text-[11px] text-[var(--text-muted)]">{label}</span>
				<span className="text-[11px] text-[var(--text-muted)] font-mono">{value}{suffix}</span>
			</div>
			<input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[var(--accent-violet)] h-1" />
		</div>
	);
}
