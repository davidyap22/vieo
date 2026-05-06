'use client';

import type {SubtitleStyle, StyleLibrary} from '@/lib/style-library/types';
import {STYLE_LABELS} from '@/remotion/components/unified-caption/types';

interface Props {
	library: StyleLibrary;
	selectedId: string | null;
	onSelect: (id: string) => void;
	onCreate: () => void;
	onDuplicate: (id: string) => void;
	onDelete: (id: string) => void;
	onEditBase: () => void;
}

export function StyleList({library, selectedId, onSelect, onCreate, onDuplicate, onDelete, onEditBase}: Props) {
	return (
		<div className="flex flex-col h-full">
			{/* Base Defaults */}
			<div className="p-3 border-b border-[var(--border-subtle)]">
				<button
					onClick={onEditBase}
					className="w-full px-3 py-2 rounded-lg text-xs font-medium border border-dashed border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-violet)]/50 hover:text-[var(--text-primary)] transition-colors"
				>
					Base Defaults
					<span className="block text-[9px] text-[var(--text-muted)] mt-0.5">
						字体 {library.baseDefaults.fontSize}px / {library.baseDefaults.fontFamily}
					</span>
				</button>
			</div>

			{/* Style cards */}
			<div className="flex-1 overflow-y-auto p-3 space-y-2">
				{library.styles.length === 0 && (
					<p className="text-[11px] text-[var(--text-muted)] text-center py-6">
						No styles yet. Click + to create one.
					</p>
				)}
				{library.styles.map((style) => (
					<StyleCard
						key={style.styleId}
						style={style}
						isSelected={style.styleId === selectedId}
						onSelect={() => onSelect(style.styleId)}
						onDuplicate={() => onDuplicate(style.styleId)}
						onDelete={() => onDelete(style.styleId)}
					/>
				))}
			</div>

			{/* Actions */}
			<div className="p-3 border-t border-[var(--border-subtle)] flex gap-2">
				<button
					onClick={onCreate}
					className="flex-1 px-3 py-2 rounded-lg text-xs font-medium bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white hover:opacity-90 transition-opacity"
				>
					+ New Style
				</button>
			</div>
		</div>
	);
}

function StyleCard({
	style,
	isSelected,
	onSelect,
	onDuplicate,
	onDelete,
}: {
	style: SubtitleStyle;
	isSelected: boolean;
	onSelect: () => void;
	onDuplicate: () => void;
	onDelete: () => void;
}) {
	return (
		<div
			onClick={onSelect}
			className={`rounded-lg border p-3 cursor-pointer transition-all ${
				isSelected
					? 'border-[var(--accent-violet)] bg-[var(--accent-violet)]/10'
					: 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] hover:border-[var(--text-muted)]'
			}`}
		>
			<div className="flex items-center justify-between mb-1">
				<span className="text-xs font-semibold text-[var(--text-primary)] truncate">
					{style.styleName}
				</span>
				<span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[var(--bg-primary)] text-[var(--text-muted)]">
					{STYLE_LABELS[style.motion.captionStyle]}
				</span>
			</div>
			<div className="flex items-center gap-1 text-[10px] text-[var(--text-muted)]">
				<span
					className="w-3 h-3 rounded-sm border border-[var(--border-subtle)]"
					style={{backgroundColor: style.visual.color}}
				/>
				<span>{style.visual.fontSize}px</span>
				<span>{style.visual.fontFamily}</span>
			</div>
			{/* Action buttons */}
			<div className="flex gap-1 mt-2" onClick={(e) => e.stopPropagation()}>
				<button
					onClick={onDuplicate}
					className="px-2 py-0.5 rounded text-[9px] bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
				>
					Copy
				</button>
				<button
					onClick={onDelete}
					className="px-2 py-0.5 rounded text-[9px] bg-[var(--bg-primary)] border border-red-500/20 text-red-400/60 hover:text-red-400 transition-colors"
				>
					Delete
				</button>
			</div>
		</div>
	);
}
