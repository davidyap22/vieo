'use client';

interface TextAreaProps {
	label: string;
	value: string;
	onChange: (v: string) => void;
	placeholder?: string;
	rows?: number;
}

export function TextArea({label, value, onChange, placeholder, rows = 4}: TextAreaProps) {
	return (
		<div>
			<label className="text-[11px] text-[var(--text-muted)] mb-1 block">{label}</label>
			<textarea
				value={value}
				onChange={(e) => onChange(e.target.value)}
				placeholder={placeholder}
				rows={rows}
				className="w-full bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded px-2 py-1.5 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent-violet)] resize-y leading-relaxed"
			/>
		</div>
	);
}
