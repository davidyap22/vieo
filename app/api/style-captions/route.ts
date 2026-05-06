import Anthropic from '@anthropic-ai/sdk';
import {NextResponse} from 'next/server';
import {readFile} from 'fs/promises';
import {join} from 'path';
import type {StyleLibrary, SubtitleStyle} from '@/lib/style-library/types';
import {INITIAL_LIBRARY} from '@/lib/style-library/defaults';

const HARDCODED_PROMPT = `You are a subtitle style director for short-form video (TikTok/Douyin). Given a transcript with word-level timing, assign the best caption style to each page and fill in the required fields for that style.

Available styles and their fields:

1. **focusReveal** — philosophical, powerful two-part phrases, key moments
   Required fields: line1Left (first part), line1Right (second part), line2 (optional subtitle/elaboration)
   Split the page text into a meaningful two-part structure. line2 is for a secondary thought.

2. **subEffect** — general narration, varied rhythm, transitions
   Required fields: text (the caption text), effectType (one of: typewriter, fadeIn, rollIn, bounceIn, blurReveal, stagger, curtain, glitch, scaleUp, drop, shine, rotateIn)
   Match effectType to emotion: calm → fadeIn/blurReveal, excited → bounceIn/scaleUp, tech → glitch, dramatic → curtain/drop

3. **tiktok** — fast dialogue, word-by-word highlight
   Required fields: text, tokens (pass through from input)

4. **hormozi** — emphasize keywords with pop-out effect
   Required fields: text, tokens (pass through from input), keywords (array of important words from this page)

5. **template** — title + subtitle transitions, section headers
   Required fields: text

Guidelines:
- Use variety — don't use the same style 3+ times in a row
- Match the emotional arc: philosophical → focusReveal, fast/energetic → tiktok, keyword-heavy → hormozi
- focusReveal works best for short, impactful lines (2-6 words)
- subEffect is the versatile default for regular narration
- Use template sparingly for section transitions
- For focusReveal: split text at a natural semantic boundary, not just the middle`;

function buildDynamicPrompt(styles: SubtitleStyle[]): string {
	const styleDescriptions = styles.map((s, i) => {
		const rules = s.aiRules;
		let desc = `${i + 1}. **${s.styleName}** (styleId: "${s.styleId}", renderer: ${s.motion.captionStyle})`;
		if (rules.useFor.length > 0) desc += `\n   Best for: ${rules.useFor.join(', ')}`;
		if (rules.avoidFor.length > 0) desc += `\n   Avoid for: ${rules.avoidFor.join(', ')}`;
		if (rules.emotionTags.length > 0) desc += `\n   Emotions: ${rules.emotionTags.join(', ')}`;
		if (rules.sentenceRoles.length > 0) desc += `\n   Sentence roles: ${rules.sentenceRoles.join(', ')}`;
		return desc;
	}).join('\n\n');

	return `You are a subtitle style director for short-form video. Given a transcript with word-level timing, choose the best style from the library for each page.

Available styles in library:

${styleDescriptions}

For each page, output a JSON object with:
- "styleId": the styleId from the library
- "style": the renderer type (focusReveal/subEffect/tiktok/hormozi/template)
- Standard fields for that renderer:
  - focusReveal: line1Left, line1Right, line2 (optional)
  - subEffect: text, effectType
  - tiktok: text, tokens (pass through from input)
  - hormozi: text, tokens (pass through from input), keywords
  - template: text
- startMs, durationMs from input

Guidelines:
- Use variety — don't use the same style 3+ times in a row
- Match the content and emotion to each style's rules
- For focusReveal: split text at a natural semantic boundary`;
}

interface InputPage {
	text: string;
	startMs: number;
	durationMs: number;
	tokens?: {text: string; fromMs: number; toMs: number}[];
}

async function loadLibrary(): Promise<StyleLibrary> {
	try {
		const raw = await readFile(join(process.cwd(), 'src/data/style-library.json'), 'utf-8');
		return JSON.parse(raw);
	} catch {
		return INITIAL_LIBRARY;
	}
}

export async function POST(req: Request) {
	const apiKey = process.env.ANTHROPIC_API_KEY;
	if (!apiKey) {
		return NextResponse.json({error: 'ANTHROPIC_API_KEY not configured'}, {status: 500});
	}

	const body = await req.json();
	const {pages, fullTranscript, keywords} = body as {
		pages: InputPage[];
		fullTranscript: string;
		keywords: string[];
	};

	if (!Array.isArray(pages) || pages.length === 0) {
		return NextResponse.json({error: 'Missing pages array'}, {status: 400});
	}

	// Load style library
	const library = await loadLibrary();
	const hasStyles = library.styles.length > 0;

	const pagesStr = pages
		.map((p, i) => {
			const tokensStr = p.tokens
				? ` tokens:[${p.tokens.map(t => `"${t.text}"`).join(',')}]`
				: '';
			return `[${i}] "${p.text}" startMs=${p.startMs} durationMs=${p.durationMs}${tokensStr}`;
		})
		.join('\n');

	// Use dynamic prompt if library has styles, otherwise fall back to hardcoded
	const basePrompt = hasStyles
		? buildDynamicPrompt(library.styles)
		: HARDCODED_PROMPT;

	const prompt = `${basePrompt}

Transcript pages:
${pagesStr}

Full transcript: ${fullTranscript || ''}

Keywords identified: ${(keywords || []).join(', ')}

Return ONLY a JSON array of styled pages:
[{"style":"focusReveal","startMs":1200,"durationMs":2800,"line1Left":"敢于","line1Right":"筛选","line2":"属于自己的圈子"}, ...]

Each object must include startMs and durationMs from the input, plus the style-specific fields listed above.
For tiktok and hormozi styles, include the tokens array from the input page.`;

	try {
		const client = new Anthropic({apiKey});
		const message = await client.messages.create({
			model: 'claude-haiku-4-5-20251001',
			max_tokens: 4096,
			messages: [{role: 'user', content: prompt}],
		});

		const content = message.content[0];
		const responseText = content.type === 'text' ? content.text : '';

		const match = responseText.match(/\[[\s\S]*\]/);
		if (!match) {
			return NextResponse.json({error: 'Failed to parse AI response'}, {status: 500});
		}

		const styledPages = JSON.parse(match[0]);

		// Ensure tokens are passed through for tiktok/hormozi styles
		for (let i = 0; i < styledPages.length; i++) {
			const sp = styledPages[i];
			if ((sp.style === 'tiktok' || sp.style === 'hormozi') && !sp.tokens) {
				const inputPage = pages.find(p => p.startMs === sp.startMs);
				if (inputPage?.tokens) {
					sp.tokens = inputPage.tokens;
				}
			}

			// If library styles are used, attach styleOverrides from the matched style
			if (hasStyles && sp.styleId) {
				const libStyle = library.styles.find(s => s.styleId === sp.styleId);
				if (libStyle) {
					const FONT_MAP: Record<string, string> = {
						inter: 'Inter',
						notoSerif: 'Noto Serif SC',
						notoSans: 'Noto Sans SC',
						mono: 'JetBrains Mono',
					};
					sp.styleOverrides = {
						fontSize: libStyle.visual.fontSize,
						color: libStyle.visual.color,
						strokeWidth: libStyle.visual.strokeWidth,
						strokeColor: libStyle.visual.strokeColor,
						fontFamily: FONT_MAP[libStyle.visual.fontFamily] ?? libStyle.visual.fontFamily,
						fontWeight: libStyle.visual.fontWeight,
						fontStyle: libStyle.visual.fontStyle,
						letterSpacing: libStyle.visual.letterSpacing,
						textAlign: libStyle.visual.textAlign,
						shadowBlur: libStyle.visual.shadowBlur,
						shadowColor: libStyle.visual.shadowColor,
						highlight: libStyle.visual.highlight,
					};
				}
			}
		}

		return NextResponse.json({styledPages});
	} catch (err) {
		const msg = err instanceof Error ? err.message : 'Style assignment failed';
		return NextResponse.json({error: msg}, {status: 500});
	}
}
