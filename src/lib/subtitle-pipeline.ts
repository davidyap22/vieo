/**
 * Subtitle embedding pipeline utilities.
 * Groups Whisper words into sentences and builds effect-ready props.
 */

import type {WhisperResult, WhisperWord} from './caption-utils';

export interface Sentence {
	text: string;
	startMs: number;
	endMs: number;
	words: WhisperWord[];
}

export interface EffectAssignment {
	effectId: string;
	sentences: number[];
	props: Record<string, unknown>;
	reason: string;
}

/** New format from the refactored AI assignment (page-based). */
export interface PageEffectAssignment {
	effectType: string;
	pages: number[];
	text: string;
	props?: Record<string, unknown>;
}

export interface PageInfo {
	text: string;
	startMs: number;
	endMs: number;
}

export interface ResolvedEffectSegment {
	effectId: string;
	startFrame: number;
	durationFrames: number;
	props: Record<string, unknown>;
}

const SENTENCE_ENDINGS = /[.!?。！？]/;
const PAUSE_THRESHOLD_MS = 500;

/** Tier 2 advanced effects that keep their own effectId (no sub: prefix). */
const TIER2_EFFECTS = new Set(['slide-merge', 'kick-replace', 'cascade-slide', 'reveal-zoom']);

/**
 * Group Whisper words into sentences using punctuation and pause gaps.
 */
export function groupWordsIntoSentences(whisperResult: WhisperResult): Sentence[] {
	const allWords: WhisperWord[] = [];
	for (const segment of whisperResult.segments) {
		for (const w of segment.words) {
			allWords.push(w);
		}
	}

	if (allWords.length === 0) return [];

	const sentences: Sentence[] = [];
	let currentWords: WhisperWord[] = [];

	for (let i = 0; i < allWords.length; i++) {
		const word = allWords[i];
		currentWords.push(word);

		const endsWithPunctuation = SENTENCE_ENDINGS.test(word.word.trim());
		const nextWord = allWords[i + 1];
		const hasLongPause = nextWord
			? (nextWord.start - word.end) * 1000 >= PAUSE_THRESHOLD_MS
			: false;
		const isLast = i === allWords.length - 1;

		if (endsWithPunctuation || hasLongPause || isLast) {
			if (currentWords.length > 0) {
				const text = currentWords.map((w) => w.word).join(' ').trim();
				sentences.push({
					text,
					startMs: Math.round(currentWords[0].start * 1000),
					endMs: Math.round(currentWords[currentWords.length - 1].end * 1000),
					words: currentWords,
				});
				currentWords = [];
			}
		}
	}

	return sentences;
}

/**
 * Convert AI effect assignments into Remotion-ready segments with frame numbers.
 * (Legacy: sentence-based assignments)
 */
export function buildEffectSegments(
	assignments: EffectAssignment[],
	sentences: Sentence[],
	fps: number,
): ResolvedEffectSegment[] {
	const segments: ResolvedEffectSegment[] = [];

	for (const assignment of assignments) {
		const assignedSentences = assignment.sentences.map((i) => sentences[i]).filter(Boolean);
		if (assignedSentences.length === 0) continue;

		const startMs = Math.min(...assignedSentences.map((s) => s.startMs));
		const endMs = Math.max(...assignedSentences.map((s) => s.endMs));

		const startFrame = Math.round((startMs / 1000) * fps);
		const endFrame = Math.round((endMs / 1000) * fps);
		const durationFrames = Math.max(endFrame - startFrame, 1);

		segments.push({
			effectId: assignment.effectId,
			startFrame,
			durationFrames,
			props: {
				...assignment.props,
				_sentenceTimings: assignedSentences.map((s) => ({
					text: s.text,
					startFrame: Math.round((s.startMs / 1000) * fps) - startFrame,
					endFrame: Math.round((s.endMs / 1000) * fps) - startFrame,
				})),
			},
		});
	}

	return segments;
}

/**
 * Convert page-based AI effect assignments into Remotion-ready segments.
 * New pipeline: short pages + sub-effect animations.
 */
export function buildPageEffectSegments(
	assignments: PageEffectAssignment[],
	pages: PageInfo[],
	fps: number,
): ResolvedEffectSegment[] {
	const segments: ResolvedEffectSegment[] = [];

	for (const assignment of assignments) {
		const assignedPages = assignment.pages.map((i) => pages[i]).filter(Boolean);
		if (assignedPages.length === 0) continue;

		const startMs = Math.min(...assignedPages.map((p) => p.startMs));
		const endMs = Math.max(...assignedPages.map((p) => p.endMs));

		const startFrame = Math.round((startMs / 1000) * fps);
		const endFrame = Math.round((endMs / 1000) * fps);
		const durationFrames = Math.max(endFrame - startFrame, 1);

		if (TIER2_EFFECTS.has(assignment.effectType)) {
			// Tier 2: use the effectId directly, pass lineA/lineB/lineC from props
			segments.push({
				effectId: assignment.effectType,
				startFrame,
				durationFrames,
				props: {
					...assignment.props,
					durationFrames,
				},
			});
		} else {
			// Tier 1: sub-effect animation, prefix with "sub:"
			segments.push({
				effectId: `sub:${assignment.effectType}`,
				startFrame,
				durationFrames,
				props: {
					text: assignment.text,
					_effectType: assignment.effectType,
					durationFrames,
				},
			});
		}
	}

	return segments;
}
