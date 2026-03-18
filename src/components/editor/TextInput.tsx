'use client';

interface TextInputProps {
	label: string;
	value: string;
	onChange: (v: string) => void;
	placeholder?: string;
}

export function TextInput({label, value, onChange, placeholder}: TextInputProps) {
	return (
		<div>
			<label className="text-[11px] text-[var(--text-muted)] mb-1 block">{label}</label>
			<input
				type="text"
				value={value}
				onChange={(e) => onChange(e.target.value)}
				placeholder={placeholder}
				className="w-full bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded px-2 py-1.5 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent-violet)]"
			/>
		</div>
	);
}
