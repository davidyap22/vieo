import Anthropic from '@anthropic-ai/sdk';
import {NextResponse} from 'next/server';

const POLISH_PROMPT = `You are a professional TTS script writer for AI talking-head videos.

The user gives you a rough script, description, or bullet points. Your job is to produce a polished, natural-sounding spoken script that will be read aloud by a TTS engine and lip-synced to a face video.

Rules:
- Output ONLY the final spoken script — no notes, no labels, no markdown.
- The script should sound like a real person talking: conversational, clear, well-paced.
- Keep the same language as the input (if Chinese, output Chinese; if English, output English).
- Keep it concise — TTS works best with 1-3 paragraphs.
- Add natural pauses with commas and periods.`;

const ENHANCE_PROMPT = `You are an expert TTS script director for MiniMax speech-2.8-hd. You will analyze a script and add emotion, pacing, and natural interjections to make it sound like a real human speaking.

## Available interjection tags (insert naturally into text):
(laughs), (chuckle), (sighs), (gasps), (breath), (exhale), (inhale), (coughs), (clear-throat), (groans), (sniffs), (humming), (emm), (lip-smacking)

## Available emotions (one per segment):
happy, sad, angry, fearful, disgusted, surprised, calm, fluent, whisper

## Pause markers:
<#x#> where x is seconds (0.01-5.0). Use for dramatic pauses.

## Your task:
1. Read the ENTIRE script first to understand the theme, mood, and arc
2. Split into natural sentence-level segments (each segment = one TTS call)
3. For each segment:
   - Add interjection tags where a real speaker would naturally react (don't overuse — max 30% of segments)
   - Add pause markers <#0.3#> or <#0.5#> for dramatic effect where appropriate
   - Choose the best emotion for that sentence's content
   - Set speed: 0.85 for reflective/sad, 1.0 for normal, 1.1-1.2 for excited/urgent, 0.9 for emphasis

## Output format:
Return ONLY a JSON array:
[
  {"text": "(sighs) The real danger is not that computers will think like humans", "emotion": "calm", "speed": 1.0},
  {"text": "It's that humans will start thinking like computers! (laughs)", "emotion": "surprised", "speed": 1.15},
  {"text": "<#0.5#> And that... is terrifying.", "emotion": "fearful", "speed": 0.85}
]

Rules:
- Keep the same language as input
- Don't change the meaning of any sentence
- Every word from the original must appear in the output (you can add interjections/pauses, not remove content)
- speed range: 0.8 to 1.3
- Return ONLY the JSON array`;

export async function POST(req: Request) {
	const apiKey = process.env.ANTHROPIC_API_KEY;
	if (!apiKey) {
		return NextResponse.json({error: 'ANTHROPIC_API_KEY not configured'}, {status: 500});
	}

	const body = await req.json();
	const {script, mode} = body as {script: string; mode?: 'polish' | 'enhance'};
	if (!script || typeof script !== 'string') {
		return NextResponse.json({error: 'Missing script text'}, {status: 400});
	}

	try {
		const client = new Anthropic({apiKey, timeout: 600000, maxRetries: 2});

		if (mode === 'enhance') {
			// AI Enhance — return structured TTSSegments
			const message = await client.messages.create({
				model: 'claude-sonnet-4-6',
				max_tokens: 8192,
				system: ENHANCE_PROMPT,
				messages: [{role: 'user', content: script.slice(0, 10000)}],
			});

			const content = message.content[0];
			const responseText = content.type === 'text' ? content.text : '';
			const match = responseText.match(/\[[\s\S]*\]/);
			if (!match) {
				return NextResponse.json({error: 'Failed to parse AI response'}, {status: 500});
			}

			const segments = JSON.parse(match[0]);
			return NextResponse.json({segments});
		}

		// Default: Polish — return plain text
		const message = await client.messages.create({
			model: 'claude-sonnet-4-6',
			max_tokens: 4096,
			system: POLISH_PROMPT,
			messages: [{role: 'user', content: script.slice(0, 10000)}],
		});

		const content = message.content[0];
		const optimized = content.type === 'text' ? content.text : '';
		return NextResponse.json({script: optimized.trim()});
	} catch (err) {
		console.error('[optimize-script] Error:', err);
		let msg = 'Script optimization failed';
		if (err instanceof Error) {
			msg = `${err.name}: ${err.message}`;
			const apiErr = err as Error & {status?: number; error?: {error?: {message?: string}}};
			if (apiErr.status) msg = `[${apiErr.status}] ${msg}`;
			if (apiErr.error?.error?.message) msg += ` — ${apiErr.error.error.message}`;
		}
		return NextResponse.json({error: msg}, {status: 500});
	}
}

export const maxDuration = 600;
