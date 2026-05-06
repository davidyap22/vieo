'use client';

import type {CustomEffectPreset} from '@/lib/custom-effects/types';
import {NON_PARAMETRIC_EFFECTS} from '@/lib/custom-effects/built-in-presets';

interface Props {
	builtInPresets: CustomEffectPreset[];
	customPresets: CustomEffectPreset[];
	selectedId: string | null;
	onSelect: (id: string) => void;
	onCreate: () => void;
	onDuplicate: (id: string) => void;
	onDelete: (id: string) => void;
	onRename: (id: string, name: string) => void;
}

export function EffectPresetList({
	builtInPresets, customPresets, selectedId,
	onSelect, onCreate, onDuplicate, onDelete,
}: Props) {
	return (
		<div className="flex flex-col h-full">
			{/* Built-in effects */}
			<div className="px-3 pt-3 pb-1">
				<h3 className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
					Built-in Effects
				</h3>
			</div>
			<div className="overflow-y-auto px-3 space-y-1.5 pb-2" style={{maxHeight: '50%'}}>
				{builtInPresets.map((preset) => {
					const isNonParametric = (NON_PARAMETRIC_EFFECTS as readonly string[]).includes(preset.id);
					return (
						<PresetCard
							key={preset.id}
							preset={preset}
							isSelected={preset.id === selectedId}
							onSelect={() => onSelect(preset.id)}
							onDuplicate={isNonParametric ? undefined : () => onDuplicate(preset.id)}
							badge={isNonParametric ? 'special' : undefined}
						/>
					);
				})}

				{/* Non-parametric effects shown as preview-only */}
				{NON_PARAMETRIC_EFFECTS.map((id) => (
					<div
						key={id}
						className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-2.5 opacity-60"
					>
						<div className="flex items-center justify-between">
							<span className="text-xs font-semibold text-[var(--text-primary)] capitalize">{id}</span>
							<span className="text-[8px] px-1.5 py-0.5 rounded-full bg-[var(--bg-primary)] text-[var(--text-muted)]">
								special
							</span>
						</div>
						<div className="text-[9px] text-[var(--text-muted)] mt-0.5">Non-parametric (preview-only)</div>
					</div>
				))}
			</div>

			{/* Divider */}
			<div className="border-t border-[var(--border-subtle)]" />

			{/* Custom effects */}
			<div className="px-3 pt-3 pb-1">
				<h3 className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
					Custom Effects
				</h3>
			</div>
			<div className="flex-1 overflow-y-auto px-3 space-y-1.5 pb-3">
				{customPresets.length === 0 && (
					<p className="text-[11px] text-[var(--text-muted)] text-center py-4">
						No custom effects yet.
					</p>
				)}
				{customPresets.map((preset) => (
					<PresetCard
						key={preset.id}
						preset={preset}
						isSelected={preset.id === selectedId}
						onSelect={() => onSelect(preset.id)}
						onDuplicate={() => onDuplicate(preset.id)}
						onDelete={() => onDelete(preset.id)}
					/>
				))}
			</div>

			{/* Actions */}
			<div className="p-3 border-t border-[var(--border-subtle)] flex gap-2">
				<button
					onClick={onCreate}
					className="flex-1 px-3 py-2 rounded-lg text-xs font-medium bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white hover:opacity-90 transition-opacity"
				>
					+ New Effect
				</button>
			</div>
		</div>
	);
}

function PresetCard({
	preset, isSelected, onSelect, onDuplicate, onDelete, badge,
}: {
	preset: CustomEffectPreset;
	isSelected: boolean;
	onSelect: () => void;
	onDuplicate?: () => void;
	onDelete?: () => void;
	badge?: string;
}) {
	const enabledProps = (['translateX', 'translateY', 'scale', 'rotate', 'opacity', 'blur'] as const)
		.filter((k) => preset[k].enabled)
		.join(', ');

	return (
		<div
			onClick={onSelect}
			className={`rounded-lg border p-2.5 cursor-pointer transition-all ${
				isSelected
					? 'border-[var(--accent-violet)] bg-[var(--accent-violet)]/10'
					: 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] hover:border-[var(--text-muted)]'
			}`}
		>
			<div className="flex items-center justify-between mb-0.5">
				<span className="text-xs font-semibold text-[var(--text-primary)] truncate">
					{preset.name}
				</span>
				{badge && (
					<span className="text-[8px] px-1.5 py-0.5 rounded-full bg-[var(--bg-primary)] text-[var(--text-muted)]">
						{badge}
					</span>
				)}
				{preset.builtIn && !badge && (
					<span className="text-[8px] px-1.5 py-0.5 rounded-full bg-[var(--bg-primary)] text-[var(--text-muted)]">
						built-in
					</span>
				)}
			</div>
			<div className="text-[9px] text-[var(--text-muted)] truncate">
				{preset.mode === 'perCharacter' ? 'per-char' : 'whole'}{enabledProps ? ` · ${enabledProps}` : ''}
			</div>
			{(onDuplicate || onDelete) && (
				<div className="flex gap-1 mt-1.5" onClick={(e) => e.stopPropagation()}>
					{onDuplicate && (
						<button
							onClick={onDuplicate}
							className="px-2 py-0.5 rounded text-[9px] bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
						>
							Duplicate
						</button>
					)}
					{onDelete && (
						<button
							onClick={onDelete}
							className="px-2 py-0.5 rounded text-[9px] bg-[var(--bg-primary)] border border-red-500/20 text-red-400/60 hover:text-red-400 transition-colors"
						>
							Delete
						</button>
					)}
				</div>
			)}
		</div>
	);
}
