import Anthropic from '@anthropic-ai/sdk';
import {NextResponse} from 'next/server';

const ZH_PROMPT = `请把下面这段口播稿，整理成适合 9:16 短视频烧录字幕的格式。

要求：
1. 每条字幕最多 2 行
2. 每行最多 8 个中文字
3. 每条字幕总字数不要超过 16 个字
4. 按语义和停顿拆句，不要整句硬塞进一张字幕
5. 删除不必要的口语赘词，例如"就是""然后""其实""那个""嗯""你看"
6. 保留情绪词、重点词、转折词，让字幕更有短视频节奏
7. 不要改原意，但可以微调措辞，让字幕更短、更好读
8. 如果一句太长，拆成两到三条短字幕
9. 每条字幕都要适合手机竖屏观看，简洁、有节奏、容易一眼读懂

输出格式：每行一条字幕，不要编号，不要标点符号。`;

const EN_PROMPT = `Convert this script into burned-in subtitles for a 9:16 talking-head short video.

Rules:
- Maximum 2 lines per subtitle
- Maximum 4 words per line
- Maximum 8 words total per subtitle
- Break lines by meaning and natural speaking rhythm
- Remove filler words (um, like, you know, basically, actually)
- Keep the original meaning, but shorten wording for mobile readability
- One subtitle card should contain only one key idea
- Make it feel like short-form video subtitles, not movie subtitles

Output: one subtitle per line, no numbering, no punctuation.`;

function detectLanguage(text: string): 'zh' | 'en' {
	const cjk = text.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g);
	return (cjk?.length ?? 0) / Math.max(text.replace(/\s/g, '').length, 1) > 0.3 ? 'zh' : 'en';
}

export async function POST(req: Request) {
	const apiKey = process.env.ANTHROPIC_API_KEY;
	if (!apiKey) {
		return NextResponse.json({error: 'ANTHROPIC_API_KEY not configured'}, {status: 500});
	}

	const body = await req.json();
	const {text, language} = body as {text: string; language?: 'zh' | 'en'};

	if (!text?.trim()) {
		return NextResponse.json({error: 'Missing text'}, {status: 400});
	}

	const lang = language || detectLanguage(text);
	const systemPrompt = lang === 'zh' ? ZH_PROMPT : EN_PROMPT;

	try {
		const client = new Anthropic({apiKey});
		const message = await client.messages.create({
			model: 'claude-sonnet-4-6',
			max_tokens: 4096,
			system: systemPrompt,
			messages: [{role: 'user', content: text}],
		});

		const content = message.content[0];
		const responseText = content.type === 'text' ? content.text : '';

		const subtitles = responseText
			.split('\n')
			.map((line) => line.trim())
			.filter((line) => line.length > 0);

		return NextResponse.json({subtitles});
	} catch (err) {
		const msg = err instanceof Error ? err.message : 'Format failed';
		return NextResponse.json({error: msg}, {status: 500});
	}
}
