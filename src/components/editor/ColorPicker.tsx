'use client';

interface ColorPickerProps {
	label: string;
	value: string;
	onChange: (v: string) => void;
}

export function ColorPicker({label, value, onChange}: ColorPickerProps) {
	return (
		<div className="flex items-center gap-2">
			<label className="text-[11px] text-[var(--text-muted)]">{label}</label>
			<input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="w-8 h-8 rounded-lg cursor-pointer border-2 border-[var(--border-subtle)] bg-transparent" />
			<span className="text-[11px] text-[var(--text-muted)] font-mono">{value}</span>
		</div>
	);
}
