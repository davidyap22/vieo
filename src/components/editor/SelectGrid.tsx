'use client';

interface SelectGridProps {
	value: string;
	onChange: (v: string) => void;
	options: {value: string; label?: string; icon?: React.ReactNode}[];
	columns?: number;
}

export function SelectGrid({value, onChange, options, columns = 2}: SelectGridProps) {
	return (
		<div className={`grid gap-1.5`} style={{gridTemplateColumns: `repeat(${columns}, 1fr)`}}>
			{options.map((opt) => (
				<button
					key={opt.value}
					onClick={() => onChange(opt.value)}
					className={`flex flex-col items-center gap-1 px-2 py-2 rounded-xl text-[10px] font-medium transition-all ${
						value === opt.value
							? 'bg-[var(--accent-violet)]/20 text-[var(--accent-violet)] border border-[var(--accent-violet)]/40'
							: 'bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
					}`}
				>
					{opt.icon}
					{opt.label ?? opt.value}
				</button>
			))}
		</div>
	);
}
