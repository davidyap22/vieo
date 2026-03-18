'use client';

interface SectionHeaderProps {
	title: string;
	onReset?: () => void;
}

export function SectionHeader({title, onReset}: SectionHeaderProps) {
	return (
		<div className="flex items-center justify-between mb-2">
			<h3 className="text-xs font-semibold text-[var(--text-primary)] uppercase tracking-wider">{title}</h3>
			{onReset && (
				<button onClick={onReset} className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors" title="重置">
					<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 4v6h6" /><path d="M3.51 15a9 9 0 105.42-8.77L1 10" /></svg>
				</button>
			)}
		</div>
	);
}
