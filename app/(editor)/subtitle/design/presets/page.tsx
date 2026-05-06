'use client';

import {useCallback, useEffect, useState} from 'react';
import Link from 'next/link';
import type {CustomEffectPreset, CustomEffectsFile} from '@/lib/custom-effects/types';
import {defaultPreset} from '@/lib/custom-effects/types';
import {BUILT_IN_PRESETS} from '@/lib/custom-effects/built-in-presets';
import {EffectPresetList} from '@/components/effect-designer/EffectPresetList';
import {EffectPreview} from '@/components/effect-designer/EffectPreview';
import {EffectPropertyEditor} from '@/components/effect-designer/EffectPropertyEditor';

function generateId(): string {
	return `custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export default function EffectDesignerPage() {
	const [customPresets, setCustomPresets] = useState<CustomEffectPreset[]>([]);
	const [selectedId, setSelectedId] = useState<string | null>(BUILT_IN_PRESETS[0]?.id ?? null);
	const [saving, setSaving] = useState(false);
	const [saveStatus, setSaveStatus] = useState('');
	const [loaded, setLoaded] = useState(false);

	// Load on mount
	useEffect(() => {
		fetch('/api/custom-effects')
			.then((r) => r.json())
			.then((data: CustomEffectsFile) => {
				setCustomPresets(data.presets ?? []);
				setLoaded(true);
			})
			.catch(() => setLoaded(true));
	}, []);

	// Find selected preset (from built-in or custom)
	const selectedPreset =
		BUILT_IN_PRESETS.find((p) => p.id === selectedId) ??
		customPresets.find((p) => p.id === selectedId) ??
		null;

	// Create new
	const handleCreate = useCallback(() => {
		const preset: CustomEffectPreset = {
			...defaultPreset(),
			id: generateId(),
			name: `Effect ${customPresets.length + 1}`,
		};
		setCustomPresets((prev) => [...prev, preset]);
		setSelectedId(preset.id);
	}, [customPresets.length]);

	// Duplicate
	const handleDuplicate = useCallback((id: string) => {
		const source =
			BUILT_IN_PRESETS.find((p) => p.id === id) ??
			customPresets.find((p) => p.id === id);
		if (!source) return;
		const dup: CustomEffectPreset = {
			...structuredClone(source),
			id: generateId(),
			name: `${source.name} (copy)`,
			builtIn: false,
		};
		setCustomPresets((prev) => [...prev, dup]);
		setSelectedId(dup.id);
	}, [customPresets]);

	// Delete
	const handleDelete = useCallback((id: string) => {
		setCustomPresets((prev) => prev.filter((p) => p.id !== id));
		if (selectedId === id) {
			setSelectedId(BUILT_IN_PRESETS[0]?.id ?? null);
		}
	}, [selectedId]);

	// Rename
	const handleRename = useCallback((id: string, name: string) => {
		setCustomPresets((prev) =>
			prev.map((p) => (p.id === id ? {...p, name} : p)),
		);
	}, []);

	// Update preset
	const handleUpdatePreset = useCallback((updated: CustomEffectPreset) => {
		setCustomPresets((prev) =>
			prev.map((p) => (p.id === updated.id ? updated : p)),
		);
	}, []);

	// Save
	const handleSave = useCallback(async () => {
		setSaving(true);
		setSaveStatus('');
		try {
			const body: CustomEffectsFile = {version: 1, presets: customPresets};
			const resp = await fetch('/api/custom-effects', {
				method: 'PUT',
				headers: {'Content-Type': 'application/json'},
				body: JSON.stringify(body),
			});
			if (resp.ok) {
				setSaveStatus('Saved');
				setTimeout(() => setSaveStatus(''), 2000);
			} else {
				const err = await resp.json();
				setSaveStatus(`Error: ${err.error}`);
			}
		} catch (err) {
			setSaveStatus(err instanceof Error ? err.message : 'Save failed');
		} finally {
			setSaving(false);
		}
	}, [customPresets]);

	if (!loaded) {
		return (
			<section className="h-screen pt-16 flex items-center justify-center">
				<p className="text-sm text-[var(--text-muted)]">Loading...</p>
			</section>
		);
	}

	return (
		<section className="h-screen pt-16 flex flex-col overflow-hidden">
			{/* Top bar */}
			<div className="flex items-center justify-between px-5 py-2 border-b border-[var(--border-subtle)] shrink-0">
				<div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
					<Link href="/subtitle" className="hover:text-[var(--text-secondary)] transition-colors">
						Subtitle
					</Link>
					<span>/</span>
					<Link href="/subtitle/design" className="hover:text-[var(--text-secondary)] transition-colors">
						Effect Designer
					</Link>
					<span>/</span>
					<span className="text-[var(--text-primary)] font-medium">Presets</span>
				</div>
				<div className="flex items-center gap-2">
					{saveStatus && (
						<span className={`text-[10px] ${saveStatus.startsWith('Error') ? 'text-red-400' : 'text-green-400'}`}>
							{saveStatus}
						</span>
					)}
					<button
						onClick={handleSave}
						disabled={saving}
						className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white font-semibold text-xs hover:scale-105 transition-transform disabled:opacity-40 disabled:hover:scale-100"
					>
						{saving ? (
							<>
								<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="animate-spin">
									<circle cx="12" cy="12" r="10" strokeDasharray="32" strokeDashoffset="12" />
								</svg>
								Saving...
							</>
						) : (
							'Save'
						)}
					</button>
				</div>
			</div>

			{/* Main layout */}
			<div className="flex-1 flex min-h-0">
				{/* LEFT: Preset list */}
				<div className="w-[260px] shrink-0 bg-[var(--bg-card)] border-r border-[var(--border-subtle)] overflow-hidden">
					<EffectPresetList
						builtInPresets={BUILT_IN_PRESETS}
						customPresets={customPresets}
						selectedId={selectedId}
						onSelect={setSelectedId}
						onCreate={handleCreate}
						onDuplicate={handleDuplicate}
						onDelete={handleDelete}
						onRename={handleRename}
					/>
				</div>

				{/* CENTER: Preview */}
				<div className="flex-1 flex flex-col bg-[#0a0a0f] min-w-0">
					<EffectPreview preset={selectedPreset} />
				</div>

				{/* RIGHT: Property editor */}
				<div className="w-[400px] shrink-0 bg-[var(--bg-card)] border-l border-[var(--border-subtle)] overflow-hidden">
					{selectedPreset ? (
						<EffectPropertyEditor
							preset={selectedPreset}
							onChange={handleUpdatePreset}
						/>
					) : (
						<div className="flex items-center justify-center h-full text-sm text-[var(--text-muted)]">
							<p>Select an effect to edit</p>
						</div>
					)}
				</div>
			</div>
		</section>
	);
}
