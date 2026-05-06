'use client';

import {useState, useCallback} from 'react';

interface TimecodeInputProps {
	label: string;
	value: number; // frames
	fps: number;
	onChange: (frames: number) => void;
}

function framesToTimecode(frames: number, fps: number): string {
	const totalFrames = Math.max(0, Math.round(frames));
	const ff = totalFrames % fps;
	const totalSeconds = Math.floor(totalFrames / fps);
	const ss = totalSeconds % 60;
	const totalMinutes = Math.floor(totalSeconds / 60);
	const mm = totalMinutes % 60;
	const hh = Math.floor(totalMinutes / 60);
	return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}:${String(ff).padStart(2, '0')}`;
}

function timecodeToFrames(tc: string, fps: number): number | null {
	const parts = tc.split(':');
	if (parts.length !== 4) return null;
	const [hh, mm, ss, ff] = parts.map(Number);
	if ([hh, mm, ss, ff].some((v) => isNaN(v) || v < 0)) return null;
	if (ff >= fps || ss >= 60 || mm >= 60) return null;
	return hh * 3600 * fps + mm * 60 * fps + ss * fps + ff;
}

export function TimecodeInput({label, value, fps, onChange}: TimecodeInputProps) {
	const [text, setText] = useState(() => framesToTimecode(value, fps));
	const [focused, setFocused] = useState(false);

	// Sync display when value changes externally (and input is not focused)
	const displayText = focused ? text : framesToTimecode(value, fps);

	const commit = useCallback(() => {
		const frames = timecodeToFrames(text, fps);
		if (frames !== null) {
			onChange(frames);
		}
		// Always reset text to current valid value
		setText(framesToTimecode(frames !== null ? frames : value, fps));
	}, [text, fps, onChange, value]);

	return (
		<div>
			<label className="block text-[10px] font-medium text-[var(--text-muted)] mb-1">{label}</label>
			<input
				type="text"
				value={displayText}
				onChange={(e) => setText(e.target.value)}
				onFocus={() => {
					setFocused(true);
					setText(framesToTimecode(value, fps));
				}}
				onBlur={() => {
					setFocused(false);
					commit();
				}}
				onKeyDown={(e) => {
					if (e.key === 'Enter') {
						e.currentTarget.blur();
					}
				}}
				className="w-full px-3 py-2 rounded-lg text-xs font-mono tabular-nums bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-violet)] focus:outline-none transition-colors"
				placeholder="HH:MM:SS:FF"
			/>
		</div>
	);
}
