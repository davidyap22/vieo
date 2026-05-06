'use client';

import {useCallback, useEffect, useState} from 'react';
import Link from 'next/link';
import type {StyleLibrary, SubtitleStyle, StyleVisual} from '@/lib/style-library/types';
import {DEFAULT_TIMING, DEFAULT_AI_RULES, INITIAL_LIBRARY} from '@/lib/style-library/defaults';
import {StyleList} from '@/components/style-designer/StyleList';
import {StyleEditor} from '@/components/style-designer/StyleEditor';
import {StylePreview} from '@/components/style-designer/StylePreview';
import {BaseDefaultsEditor} from '@/components/style-designer/BaseDefaultsEditor';

function generateId(): string {
	return `style_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export default function StyleDesignerPage() {
	const [library, setLibrary] = useState<StyleLibrary>(INITIAL_LIBRARY);
	const [selectedId, setSelectedId] = useState<string | null>(null);
	const [showBaseEditor, setShowBaseEditor] = useState(false);
	const [saving, setSaving] = useState(false);
	const [saveStatus, setSaveStatus] = useState('');
	const [loaded, setLoaded] = useState(false);

	// Load library on mount
	useEffect(() => {
		fetch('/api/style-library')
			.then((r) => r.json())
			.then((data) => {
				setLibrary(data);
				if (data.styles?.length > 0) {
					setSelectedId(data.styles[0].styleId);
				}
				setLoaded(true);
			})
			.catch(() => setLoaded(true));
	}, []);

	const selectedStyle = library.styles.find((s) => s.styleId === selectedId) ?? null;

	// Create new style
	const handleCreate = useCallback(() => {
		const newStyle: SubtitleStyle = {
			styleId: generateId(),
			styleName: `Style ${library.styles.length + 1}`,
			visual: {...library.baseDefaults},
			motion: {captionStyle: 'subEffect', effectType: 'fadeIn'},
			aiRules: {...DEFAULT_AI_RULES, useFor: [], avoidFor: [], emotionTags: [], sentenceRoles: []},
			timing: {...DEFAULT_TIMING},
		};
		setLibrary((prev) => ({...prev, styles: [...prev.styles, newStyle]}));
		setSelectedId(newStyle.styleId);
	}, [library.baseDefaults, library.styles.length]);

	// Duplicate
	const handleDuplicate = useCallback((id: string) => {
		const source = library.styles.find((s) => s.styleId === id);
		if (!source) return;
		const dup: SubtitleStyle = {
			...structuredClone(source),
			styleId: generateId(),
			styleName: `${source.styleName} (copy)`,
		};
		setLibrary((prev) => ({...prev, styles: [...prev.styles, dup]}));
		setSelectedId(dup.styleId);
	}, [library.styles]);

	// Delete
	const handleDelete = useCallback((id: string) => {
		setLibrary((prev) => ({
			...prev,
			styles: prev.styles.filter((s) => s.styleId !== id),
		}));
		if (selectedId === id) {
			setSelectedId(library.styles.find((s) => s.styleId !== id)?.styleId ?? null);
		}
	}, [selectedId, library.styles]);

	// Update style
	const handleUpdateStyle = useCallback((updated: SubtitleStyle) => {
		setLibrary((prev) => ({
			...prev,
			styles: prev.styles.map((s) => (s.styleId === updated.styleId ? updated : s)),
		}));
	}, []);

	// Save base defaults
	const handleSaveBase = useCallback((newBase: StyleVisual, applyToAll: boolean) => {
		setLibrary((prev) => {
			const oldBase = prev.baseDefaults;
			let updatedStyles = prev.styles;

			if (applyToAll) {
				updatedStyles = prev.styles.map((s) => {
					const updatedVisual = {...s.visual};
					for (const key of Object.keys(oldBase) as (keyof StyleVisual)[]) {
						if (s.visual[key] === oldBase[key]) {
							(updatedVisual as Record<string, unknown>)[key] = newBase[key];
						}
					}
					return {...s, visual: updatedVisual};
				});
			}

			return {...prev, baseDefaults: newBase, styles: updatedStyles};
		});
		setShowBaseEditor(false);
	}, []);

	// Save to server
	const handleSave = useCallback(async () => {
		setSaving(true);
		setSaveStatus('');
		try {
			const resp = await fetch('/api/style-library', {
				method: 'PUT',
				headers: {'Content-Type': 'application/json'},
				body: JSON.stringify(library),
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
	}, [library]);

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
					<span className="text-[var(--text-primary)] font-medium">Style Library Designer</span>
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
							'Save Library'
						)}
					</button>
				</div>
			</div>

			{/* Main layout */}
			<div className="flex-1 flex min-h-0">
				{/* LEFT: Style list */}
				<div className="w-[280px] shrink-0 bg-[var(--bg-card)] border-r border-[var(--border-subtle)] overflow-hidden">
					<StyleList
						library={library}
						selectedId={selectedId}
						onSelect={setSelectedId}
						onCreate={handleCreate}
						onDuplicate={handleDuplicate}
						onDelete={handleDelete}
						onEditBase={() => setShowBaseEditor(true)}
					/>
				</div>

				{/* CENTER: Preview */}
				<div className="flex-1 flex flex-col bg-[#0a0a0f] min-w-0">
					<StylePreview style={selectedStyle} />
				</div>

				{/* RIGHT: Editor */}
				<div className="w-[320px] shrink-0 bg-[var(--bg-card)] border-l border-[var(--border-subtle)] overflow-hidden">
					{selectedStyle ? (
						<StyleEditor
							style={selectedStyle}
							baseDefaults={library.baseDefaults}
							onChange={handleUpdateStyle}
						/>
					) : (
						<div className="flex items-center justify-center h-full text-sm text-[var(--text-muted)]">
							<p>Select a style to edit</p>
						</div>
					)}
				</div>
			</div>

			{/* Base defaults modal */}
			{showBaseEditor && (
				<BaseDefaultsEditor
					baseDefaults={library.baseDefaults}
					onSave={handleSaveBase}
					onClose={() => setShowBaseEditor(false)}
				/>
			)}
		</section>
	);
}
