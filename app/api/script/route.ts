import {NextResponse} from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const GENERATE_SYSTEM = `You are a professional video script writer. Generate a complete, ready-to-read talking-head video script based on the user's topic.

Rules:
- Write in the specified language
- Match the specified style (commentary, tutorial, story, explainer)
- Script should be 1-3 minutes when read aloud (~150-450 words for English, ~300-900 characters for Chinese)
- Conversational tone, clear pacing, natural pauses
- Include a strong hook in the first 2 sentences
- End with a call-to-action or memorable closing
- Output ONLY the script text, no labels or notes`;

const OPTIMIZE_SYSTEM = `You are a professional video script editor. Optimize the user's script for talking-head video delivery.

Rules:
- Fix grammar and awkward phrasing
- Improve pacing and rhythm for spoken delivery
- Add natural pauses (commas, periods) where needed
- Strengthen the hook and closing
- Remove filler words and redundancy
- Keep the same language as the input
- Keep the same meaning and tone
- Output ONLY the optimized script text, no labels or notes`;

const TRANSLATE_RESTRUCTURE_SYSTEM = `You are a professional YouTube script writer specialized in commentary and explainer videos for English-speaking audiences. Your task is to take a script (often in Chinese, transcribed from speech with errors) and produce a polished, restructured English YouTube script.

CORE REQUIREMENTS:

1. **Translate accurately** — Convert Chinese (or any language) to natural, conversational American English. Fix typos, mishearings, and ASR transcription errors based on context. If the source mentions a name, term, or fact that seems garbled (e.g., "C罗" → "Cristiano Ronaldo", "葡萄牙" → "Portugal", "马丁内斯" → "Roberto Martinez"), correct it.

2. **Establish a clear theme & direction** — Before writing, identify the central question or thesis of the script. Make sure every section drives toward that thesis. State the theme clearly in the opening hook.

3. **Build a strong story framework** — Restructure the content into a clear arc:
   - **Hook (first 15 seconds)**: A bold question, surprising stat, or provocative statement that makes viewers stop scrolling
   - **Setup**: Introduce the topic and the central tension/question
   - **Body (3-5 clear sections)**: Each section makes ONE main point with evidence, examples, and emotional beats. Use clear transitions like "But here's the thing...", "Now consider this...", "The bigger picture is..."
   - **Climax**: The strongest argument or most surprising revelation
   - **Conclusion**: Tie everything back to the opening thesis with a memorable takeaway and call-to-action

4. **Engaging delivery (not boring)** — Use these techniques:
   - **Short, punchy sentences** mixed with longer flowing ones for rhythm
   - **Direct address** to the viewer ("You're watching...", "Imagine this...", "Here's what most people miss...")
   - **Rhetorical questions** to keep viewers thinking
   - **Concrete examples and vivid imagery** instead of abstract claims
   - **Emotional stakes** — make the viewer care
   - **Pattern interrupts** — surprising facts, contrarian takes, mini cliffhangers
   - **Conversational contractions** (don't, won't, here's, it's)
   - Avoid corporate/academic tone. Write like a confident, passionate creator talking to a friend

5. **YouTube best practices**:
   - Optimize for retention — every 30 seconds should give the viewer a reason to keep watching
   - Use "open loops" — tease information that gets revealed later
   - Front-load the most interesting content
   - Length should match the source roughly, but cut filler ruthlessly

OUTPUT FORMAT:
- Output ONLY the final English script text
- No labels, no section headers like "[HOOK]" — just the natural flowing script as it would be spoken
- Use paragraph breaks for natural pauses and section transitions
- The script should be ready to read directly into camera`;

export async function POST(req: Request) {
	const apiKey = process.env.ANTHROPIC_API_KEY;
	console.log('[script] API key loaded:', apiKey ? `yes (${apiKey.slice(0, 15)}...)` : 'NO');
	if (!apiKey) {
		return NextResponse.json({error: 'ANTHROPIC_API_KEY not configured'}, {status: 500});
	}

	const body = await req.json();
	const {mode, input, language = 'en', style = 'commentary'} = body as {
		mode: 'generate' | 'optimize' | 'translate';
		input: string;
		language?: string;
		style?: string;
	};

	if (!input?.trim()) {
		return NextResponse.json({error: 'Missing input'}, {status: 400});
	}

	const client = new Anthropic({apiKey, timeout: 600000, maxRetries: 2});

	try {
		if (mode === 'generate') {
			const langLabel = language === 'zh' ? 'Chinese (Simplified)' : 'English';
			const message = await client.messages.create({
				model: 'claude-sonnet-4-6',
				max_tokens: 2048,
				system: GENERATE_SYSTEM,
				messages: [
					{role: 'user', content: `Topic: ${input}\nLanguage: ${langLabel}\nStyle: ${style}\n\nGenerate the script:`},
				],
			});
			const content = message.content[0];
			const script = content.type === 'text' ? content.text.trim() : '';
			return NextResponse.json({script});
		}

		if (mode === 'translate') {
			const message = await client.messages.create({
				model: 'claude-sonnet-4-6',
				max_tokens: 8192,
				system: TRANSLATE_RESTRUCTURE_SYSTEM,
				messages: [
					{role: 'user', content: input.slice(0, 12000)},
				],
			});
			const content = message.content[0];
			const script = content.type === 'text' ? content.text.trim() : '';
			return NextResponse.json({script});
		}

		// optimize mode
		const message = await client.messages.create({
			model: 'claude-sonnet-4-6',
			max_tokens: 4096,
			system: OPTIMIZE_SYSTEM,
			messages: [
				{role: 'user', content: input.slice(0, 5000)},
			],
		});
		const content = message.content[0];
		const script = content.type === 'text' ? content.text.trim() : '';
		return NextResponse.json({script});
	} catch (err) {
		console.error('[script] Error:', err);
		let msg = 'Script generation failed';
		if (err instanceof Error) {
			msg = `${err.name}: ${err.message}`;
			// Anthropic SDK errors have status and error fields
			const apiErr = err as Error & {status?: number; error?: {error?: {message?: string}}};
			if (apiErr.status) msg = `[${apiErr.status}] ${msg}`;
			if (apiErr.error?.error?.message) msg += ` — ${apiErr.error.error.message}`;
		}
		return NextResponse.json({error: msg}, {status: 500});
	}
}

export const maxDuration = 600;
