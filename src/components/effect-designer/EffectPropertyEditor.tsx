'use client';

import type {CustomEffectPreset, AnimatablePropertyName} from '@/lib/custom-effects/types';
import {ANIMATABLE_PROPERTIES, PROPERTY_LABELS, PROPERTY_UNITS} from '@/lib/custom-effects/types';

interface Props {
	preset: CustomEffectPreset;
	onChange: (updated: CustomEffectPreset) => void;
}

export function EffectPropertyEditor({preset, onChange}: Props) {
	const isReadOnly = preset.builtIn;

	const updateProperty = (prop: AnimatablePropertyName, field: 'enabled' | 'from' | 'to', value: boolean | number) => {
		if (isReadOnly) return;
		onChange({
			...preset,
			[prop]: {...preset[prop], [field]: value},
		});
	};

	const updateSpring = (field: 'damping' | 'stiffness' | 'mass', value: number) => {
		if (isReadOnly) return;
		onChange({
			...preset,
			spring: {...preset.spring, [field]: value},
		});
	};

	return (
		<div className="flex flex-col h-full overflow-y-auto">
			{/* Name */}
			<div className="p-4 border-b border-[var(--border-subtle)]">
				<label className="text-[10px] text-[var(--text-muted)] mb-1 block">Effect Name</label>
				<input
					type="text"
					value={preset.name}
					onChange={(e) => !isReadOnly && onChange({...preset, name: e.target.value})}
					readOnly={isReadOnly}
					className="w-full text-sm bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-[var(--text-primary)] disabled:opacity-50"
				/>
				{isReadOnly && (
					<p className="text-[9px] text-[var(--text-muted)] mt-1">Built-in effects are read-only. Duplicate to customize.</p>
				)}
			</div>

			{/* Animated Properties */}
			<div className="p-4 border-b border-[var(--border-subtle)]">
				<h3 className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3">
					Animated Properties
				</h3>
				<div className="space-y-3">
					{ANIMATABLE_PROPERTIES.map((prop) => {
						const ap = preset[prop];
						const unit = PROPERTY_UNITS[prop];
						return (
							<div key={prop} className={`rounded-lg border p-2.5 transition-colors ${
								ap.enabled
									? 'border-[var(--accent-violet)]/40 bg-[var(--accent-violet)]/5'
									: 'border-[var(--border-subtle)] bg-[var(--bg-secondary)]'
							}`}>
								<label className="flex items-center gap-2 cursor-pointer">
									<input
										type="checkbox"
										checked={ap.enabled}
										onChange={(e) => updateProperty(prop, 'enabled', e.target.checked)}
										disabled={isReadOnly}
										className="accent-[var(--accent-violet)]"
									/>
									<span className="text-xs font-medium text-[var(--text-primary)]">
										{PROPERTY_LABELS[prop]}
									</span>
									{unit && <span className="text-[9px] text-[var(--text-muted)]">({unit})</span>}
								</label>
								{ap.enabled && (
									<div className="flex gap-3 mt-2 ml-6">
										<div className="flex-1">
											<label className="text-[9px] text-[var(--text-muted)] block mb-0.5">From</label>
											<input
												type="number"
												value={ap.from}
												onChange={(e) => updateProperty(prop, 'from', parseFloat(e.target.value) || 0)}
												disabled={isReadOnly}
												step={prop === 'scale' || prop === 'opacity' ? 0.1 : 1}
												className="w-full text-xs bg-[var(--bg-primary)] border border-[var(--border-subtle)] rounded px-2 py-1.5 text-[var(--text-primary)]"
											/>
										</div>
										<div className="flex-1">
											<label className="text-[9px] text-[var(--text-muted)] block mb-0.5">To</label>
											<input
												type="number"
												value={ap.to}
												onChange={(e) => updateProperty(prop, 'to', parseFloat(e.target.value) || 0)}
												disabled={isReadOnly}
												step={prop === 'scale' || prop === 'opacity' ? 0.1 : 1}
												className="w-full text-xs bg-[var(--bg-primary)] border border-[var(--border-subtle)] rounded px-2 py-1.5 text-[var(--text-primary)]"
											/>
										</div>
									</div>
								)}
							</div>
						);
					})}
				</div>
			</div>

			{/* Spring Config */}
			<div className="p-4 border-b border-[var(--border-subtle)]">
				<h3 className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3">
					Spring Physics
				</h3>
				<div className="space-y-3">
					<SpringSlider
						label="Damping"
						value={preset.spring.damping}
						min={1} max={100}
						onChange={(v) => updateSpring('damping', v)}
						disabled={isReadOnly}
					/>
					<SpringSlider
						label="Stiffness"
						value={preset.spring.stiffness}
						min={1} max={500}
						onChange={(v) => updateSpring('stiffness', v)}
						disabled={isReadOnly}
					/>
					<SpringSlider
						label="Mass"
						value={preset.spring.mass}
						min={0.1} max={10}
						step={0.1}
						onChange={(v) => updateSpring('mass', v)}
						disabled={isReadOnly}
					/>
				</div>
			</div>

			{/* Mode */}
			<div className="p-4">
				<h3 className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3">
					Animation Mode
				</h3>
				<div className="flex gap-2 mb-3">
					<button
						onClick={() => !isReadOnly && onChange({...preset, mode: 'whole'})}
						className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
							preset.mode === 'whole'
								? 'border-[var(--accent-violet)] bg-[var(--accent-violet)]/10 text-[var(--text-primary)]'
								: 'border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
						}`}
					>
						Whole Text
					</button>
					<button
						onClick={() => !isReadOnly && onChange({...preset, mode: 'perCharacter'})}
						className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
							preset.mode === 'perCharacter'
								? 'border-[var(--accent-violet)] bg-[var(--accent-violet)]/10 text-[var(--text-primary)]'
								: 'border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
						}`}
					>
						Per Character
					</button>
				</div>
				{preset.mode === 'perCharacter' && (
					<div>
						<label className="text-[9px] text-[var(--text-muted)] block mb-1">
							Char Delay (frames): {preset.charDelay}
						</label>
						<input
							type="range"
							min={0} max={15} step={1}
							value={preset.charDelay}
							onChange={(e) => !isReadOnly && onChange({...preset, charDelay: parseInt(e.target.value)})}
							disabled={isReadOnly}
							className="w-full accent-[var(--accent-violet)]"
						/>
					</div>
				)}
			</div>
		</div>
	);
}

function SpringSlider({
	label, value, min, max, step = 1, onChange, disabled,
}: {
	label: string; value: number; min: number; max: number;
	step?: number; onChange: (v: number) => void; disabled?: boolean;
}) {
	return (
		<div>
			<div className="flex items-center justify-between mb-1">
				<label className="text-xs text-[var(--text-secondary)]">{label}</label>
				<input
					type="number"
					value={value}
					onChange={(e) => onChange(parseFloat(e.target.value) || min)}
					disabled={disabled}
					step={step}
					min={min}
					max={max}
					className="w-16 text-[10px] text-right bg-[var(--bg-primary)] border border-[var(--border-subtle)] rounded px-1.5 py-0.5 text-[var(--text-primary)]"
				/>
			</div>
			<input
				type="range"
				min={min} max={max} step={step}
				value={value}
				onChange={(e) => onChange(parseFloat(e.target.value))}
				disabled={disabled}
				className="w-full accent-[var(--accent-violet)]"
			/>
		</div>
	);
}
