'use client';

import {useState, useEffect} from 'react';

interface NumInputProps {
	label: string;
	value: number;
	onChange: (v: number) => void;
	step?: number;
	suffix?: string;
}

export function NumInput({label, value, onChange, step = 1, suffix = ''}: NumInputProps) {
	const [text, setText] = useState(String(value));

	// Sync external value changes (e.g. reset)
	useEffect(() => {
		const n = Number(text);
		if (isNaN(n) || n !== value) {
			setText(String(value));
		}
	}, [value]);

	return (
		<div className="flex items-center justify-between gap-2">
			<span className="text-[11px] text-[var(--text-muted)] shrink-0 w-8">{label}</span>
			<div className="flex items-center gap-1 flex-1">
				<input
					type="text"
					inputMode="decimal"
					value={text}
					onChange={(e) => {
						const raw = e.target.value;
						setText(raw);
						// Only propagate when it's a valid complete number
						if (raw !== '' && raw !== '-' && !raw.endsWith('.') && !raw.endsWith('-')) {
							const n = Number(raw);
							if (!isNaN(n)) onChange(n);
						}
					}}
					onBlur={() => {
						const n = Number(text);
						if (isNaN(n) || text === '') {
							onChange(0);
							setText('0');
						} else {
							onChange(n);
							setText(String(n));
						}
					}}
					className="w-full bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded px-2 py-1 text-xs text-[var(--text-primary)] font-mono text-center outline-none focus:border-[var(--accent-violet)]"
				/>
				{suffix && <span className="text-[10px] text-[var(--text-muted)] shrink-0">{suffix}</span>}
			</div>
		</div>
	);
}
