import Anthropic from '@anthropic-ai/sdk';
import {NextResponse} from 'next/server';

interface InputWord {
	word: string;
	startMs: number;
	endMs: number;
}

const ZH_PROMPT = `你是一个专业的中文字幕编辑器。你会收到一段逐字分割的语音转录数据（每个中文字都有独立的时间戳）。

你的任务是：
1. 把这些逐字碎片合并成正常的中文句子
2. 按语义和说话节奏重新分段
3. 修正明显的语音识别错误（同音字错误等）
4. 删除口语赘词（嗯、就是、然后、其实、那个）但保留原意
5. 每条字幕严格不超过 10 个中文字（超过就拆成两条）
6. 不要写成两行，超过 10 字就拆到下一条字幕
7. 合并过短的片段，不要出现一两个字的字幕
8. 适合 9:16 竖屏口播视频
9. 输出文字绝对不包含任何标点符号（不要逗号、句号、问号、感叹号、顿号等）

例如：
原句：AI可以把全世界的知识都摆在他们面前
拆分为两条：
- AI可以把全世界的知识
- 都摆在他们面前

你会收到格式为：每行一个字/词，格式 "序号 startMs endMs 文字"

请返回 JSON 数组，每个元素代表一条合并后的字幕：
[{"text": "合并后的字幕文字", "startIdx": 0, "endIdx": 10}]

startIdx 和 endIdx 是输入 word 列表的索引（0-based，endIdx 不包含）。
确保所有 word 都被覆盖，不要遗漏，不要重叠。
只返回 JSON 数组，不要其他内容。`;

const EN_PROMPT = `You are a professional subtitle editor. You'll receive word-level speech transcription data (each word has its own timestamp).

Your task:
1. Merge word fragments into natural English sentences
2. Break by meaning and speaking rhythm
3. Fix obvious speech recognition errors
4. Remove filler words (um, like, you know, basically) but keep meaning
5. Each subtitle: strictly max 6 words. If longer, split into two subtitles
6. Do NOT use two lines — if it's too long, make it the next subtitle
7. Merge overly short fragments
8. Suitable for 9:16 vertical talking-head video
9. Output text must NOT contain any punctuation marks (no commas, periods, question marks, etc.)

Input format: one word per line, "index startMs endMs word"

Return a JSON array, each element is one merged subtitle:
[{"text": "merged subtitle text", "startIdx": 0, "endIdx": 5}]

startIdx/endIdx are 0-based indices into the input word list (endIdx exclusive).
Cover all words, no gaps, no overlaps.
Return ONLY the JSON array.`;

function detectLanguage(words: InputWord[]): 'zh' | 'en' {
	const allText = words.map((w) => w.word).join('');
	const cjk = allText.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g);
	return (cjk?.length ?? 0) / Math.max(allText.replace(/\s/g, '').length, 1) > 0.3 ? 'zh' : 'en';
}

export async function POST(req: Request) {
	const apiKey = process.env.ANTHROPIC_API_KEY;
	if (!apiKey) {
		return NextResponse.json({error: 'ANTHROPIC_API_KEY not configured'}, {status: 500});
	}

	const body = await req.json();
	const {words} = body as {words: InputWord[]};

	if (!Array.isArray(words) || words.length === 0) {
		return NextResponse.json({error: 'Missing words'}, {status: 400});
	}

	const lang = detectLanguage(words);
	const systemPrompt = lang === 'zh' ? ZH_PROMPT : EN_PROMPT;

	// Build word list for AI
	const wordList = words
		.map((w, i) => `${i} ${w.startMs} ${w.endMs} ${w.word}`)
		.join('\n');

	try {
		const client = new Anthropic({apiKey});
		const message = await client.messages.create({
			model: 'claude-sonnet-4-6',
			max_tokens: 8192,
			system: systemPrompt,
			messages: [{role: 'user', content: wordList}],
		});

		const content = message.content[0];
		const responseText = content.type === 'text' ? content.text : '';

		const match = responseText.match(/\[[\s\S]*\]/);
		if (!match) {
			return NextResponse.json({error: 'Failed to parse AI response'}, {status: 500});
		}

		const rawSegments: Array<{text: string}> = JSON.parse(match[0]);

		// Post-process: strip punctuation, split long subtitles
		const PUNCT = /[，。！？、；：""''（）【】《》…—·,.!?;:'"()\[\]{}]/g;
		const maxChars = lang === 'zh' ? 10 : 30;
		const cleanLines: string[] = [];

		for (const seg of rawSegments) {
			const clean = seg.text.replace(PUNCT, '').trim();
			if (!clean) continue;
			if (clean.length <= maxChars) {
				cleanLines.push(clean);
			} else {
				// Split into chunks of maxChars
				for (let i = 0; i < clean.length; i += maxChars) {
					cleanLines.push(clean.slice(i, i + maxChars));
				}
			}
		}

		// Map timestamps by matching subtitle chars against original words
		// This handles deleted filler words correctly
		const result: Array<{text: string; startMs: number; endMs: number}> = [];
		let wordCursor = 0;

		for (const line of cleanLines) {
			let firstMatchedWord = -1;
			let lastMatchedWord = -1;

			// For each char in the subtitle, find the matching word
			for (const ch of line) {
				// Skip whitespace in subtitle
				if (/\s/.test(ch)) continue;

				// Search forward in words to find a word containing this char
				let found = false;
				for (let wi = wordCursor; wi < words.length; wi++) {
					if (words[wi].word.includes(ch)) {
						if (firstMatchedWord < 0) firstMatchedWord = wi;
						lastMatchedWord = wi;
						wordCursor = wi + 1;
						found = true;
						break;
					}
				}

				// If not found ahead, the AI may have rewritten the char — skip
				if (!found) continue;
			}

			// Fallback: if no match found, use cursor position
			if (firstMatchedWord < 0) {
				firstMatchedWord = Math.min(wordCursor, words.length - 1);
				lastMatchedWord = firstMatchedWord;
			}

			result.push({
				text: line,
				startMs: words[firstMatchedWord].startMs,
				endMs: words[lastMatchedWord].endMs,
			});
		}

		return NextResponse.json({subtitles: result});
	} catch (err) {
		const msg = err instanceof Error ? err.message : 'Rebuild failed';
		return NextResponse.json({error: msg}, {status: 500});
	}
}
