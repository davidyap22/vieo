/**
 * Convert faster-whisper JSON output to @remotion/captions format
 * and build TikTok-style caption pages.
 */

import {createTikTokStyleCaptions} from '@remotion/captions';
import type {Caption, TikTokPage} from '@remotion/captions';
import type {EffectType} from '@/remotion/components/effects/types';

export interface SubEffectPage {
	text: string;
	startMs: number;
	durationMs: number;
	effectType: EffectType;
}

export interface WhisperWord {
	word: string;
	start: number;
	end: number;
	probability: number;
}

export interface WhisperSegment {
	words: WhisperWord[];
}

export interface WhisperResult {
	language: string;
	segments: WhisperSegment[];
}

/**
 * Convert faster-whisper JSON to @remotion/captions Caption[] format.
 * Whisper times are in seconds; Caption uses milliseconds.
 */
export function whisperToCaptions(whisperResult: WhisperResult): Caption[] {
	const CJK_RE = /[\u4e00-\u9fff\u3400-\u4dbf\u3000-\u303f\uff00-\uffef\u3040-\u309f\u30a0-\u30ff]/;
	const captions: Caption[] = [];
	const seen = new Set<number>(); // deduplicate by startMs
	for (const segment of whisperResult.segments) {
		for (const w of segment.words) {
			const ms = Math.round(w.start * 1000);
			if (seen.has(ms)) continue;
			seen.add(ms);

			let prefix = '';
			if (captions.length > 0) {
				const prevText = captions[captions.length - 1].text;
				const prevLastChar = prevText.trim().slice(-1);
				const curFirstChar = w.word.trim().charAt(0);
				// Skip space if either side is CJK (Chinese chars don't use spaces)
				const prevIsCjk = CJK_RE.test(prevLastChar);
				const curIsCjk = CJK_RE.test(curFirstChar);
				prefix = (prevIsCjk || curIsCjk) ? '' : ' ';
			}

			captions.push({
				text: prefix + w.word,
				startMs: ms,
				endMs: Math.round(w.end * 1000),
				timestampMs: ms,
				confidence: w.probability,
			});
		}
	}
	return captions;
}

/**
 * Build TikTok-style caption pages from Caption array.
 * Returns pages with word-level timing for the overlay component.
 */
export function buildTikTokPages(captions: Caption[], combineMs = 1, keywords: string[] = []): TikTokPage[] {
	if (captions.length === 0) return [];
	const {pages} = createTikTokStyleCaptions({captions, combineTokensWithinMilliseconds: combineMs});
	if (keywords.length === 0) return pages;
	return isolateKeywords(pages, new Set(keywords.map((w) => normalizeWord(w))));
}

/** Strip punctuation for keyword matching (Whisper may output "marketing," but keyword is "marketing") */
function normalizeWord(text: string): string {
	return text.trim().toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]/g, '');
}

/**
 * Split pages so that keyword tokens get their own dedicated page.
 * e.g. page ["not", "guessing", "anymore"] with keyword "guessing"
 * becomes: ["not"] → ["guessing"] → ["anymore"]
 */
function isolateKeywords(pages: TikTokPage[], keywordSet: Set<string>): TikTokPage[] {
	const result: TikTokPage[] = [];
	for (const page of pages) {
		const hasKeyword = page.tokens.some((t) => keywordSet.has(normalizeWord(t.text)));
		if (!hasKeyword || page.tokens.length <= 1) {
			result.push(page);
			continue;
		}
		// Split: group consecutive non-keyword tokens, isolate keyword tokens
		let group: typeof page.tokens = [];
		for (const token of page.tokens) {
			const isKw = keywordSet.has(normalizeWord(token.text));
			if (isKw) {
				// Flush any preceding non-keyword group
				if (group.length > 0) {
					result.push(makePageFromTokens(group));
					group = [];
				}
				// Keyword gets its own page
				result.push(makePageFromTokens([token]));
			} else {
				group.push(token);
			}
		}
		// Flush remaining
		if (group.length > 0) {
			result.push(makePageFromTokens(group));
		}
	}
	return result;
}

function makePageFromTokens(tokens: TikTokPage['tokens']): TikTokPage {
	const text = tokens.map((t) => t.text).join('');
	const startMs = tokens[0].fromMs;
	const endMs = tokens[tokens.length - 1].toMs;
	return {text, startMs, tokens, durationMs: endMs - startMs};
}

/**
 * Split pages that exceed maxTokens into smaller pages.
 * Preserves tokens array for word-level highlighting.
 * Use after buildTikTokPages to enforce max words per subtitle.
 */
export function splitLongPages(pages: TikTokPage[], maxTokens = 10): TikTokPage[] {
	const result: TikTokPage[] = [];
	for (const page of pages) {
		if (page.tokens.length <= maxTokens) {
			result.push(page);
		} else {
			// Split into chunks of maxTokens
			for (let i = 0; i < page.tokens.length; i += maxTokens) {
				const chunk = page.tokens.slice(i, i + maxTokens);
				result.push(makePageFromTokens(chunk));
			}
		}
	}
	return result;
}

/**
 * Merge adjacent short pages into groups of minChars–maxChars characters.
 * Needed for Chinese: Whisper outputs each character as a separate word,
 * so buildTikTokPages produces 1-char pages. This merges them into
 * sentence-like groups. For English (where pages are already multi-word),
 * the function is a no-op.
 */
const SENTENCE_END_RE = /[。！？.!?]$/;
const MERGE_PAUSE_GAP_MS = 500;

export function mergeShortPages(
	pages: TikTokPage[],
	minChars = 5,
	maxChars = 15,
): TikTokPage[] {
	if (pages.length === 0) return [];
	// If average page length is already >= minChars (English), skip merging
	const avgLen = pages.reduce((s, p) => s + p.text.trim().length, 0) / pages.length;
	if (avgLen >= minChars) return pages;

	const result: TikTokPage[] = [];
	let buffer: TikTokPage[] = [];
	let bufferCharCount = 0;

	const flush = () => {
		if (buffer.length === 0) return;
		const allTokens = buffer.flatMap((p) => p.tokens);
		result.push(makePageFromTokens(allTokens));
		buffer = [];
		bufferCharCount = 0;
	};

	for (let i = 0; i < pages.length; i++) {
		const page = pages[i];
		const charLen = page.text.trim().length;
		buffer.push(page);
		bufferCharCount += charLen;

		const atSentenceEnd = SENTENCE_END_RE.test(page.text.trim());
		const nextPage = pages[i + 1];
		const lastToken = page.tokens[page.tokens.length - 1];
		const hasLongPause = nextPage && lastToken
			? (nextPage.startMs - lastToken.toMs) >= MERGE_PAUSE_GAP_MS
			: false;
		const atMaxChars = bufferCharCount >= maxChars;

		if (bufferCharCount >= minChars && (atSentenceEnd || hasLongPause || atMaxChars)) {
			flush();
		}
	}
	flush();
	return result;
}
