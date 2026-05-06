import Anthropic from '@anthropic-ai/sdk';
import {NextResponse} from 'next/server';

const PROMPT = `You are a subtitle animation director. Analyze each line of dialogue and assign the most fitting entrance animation effect based on emotion, semantics, and energy level.

Available effects:
- typewriter: Text appears character by character. Best for: narration, technical explanation, reading aloud.
- fadeIn: Gentle opacity fade with slight upward movement. Best for: calm narration, reflective statements, transitions.
- rollIn: Slides up from below with clip reveal. Best for: elegant introductions, formal statements.
- bounceIn: Bouncy spring entrance with scale. Best for: emphasis, excitement, key points, surprising facts.
- blurReveal: Blurs into focus. Best for: dreamy, mysterious, philosophical statements.
- stagger: Characters enter one by one with staggered delay. Best for: building tension, listing items, fast-paced speech.
- curtain: Opens from center outward like curtains. Best for: dramatic reveals, announcements, theatrical moments.
- glitch: Digital glitch with RGB split. Best for: tech topics, disruption, errors, shocking statements.
- scaleUp: Scales from zero to full size. Best for: power statements, emphasis, "big" concepts.
- drop: Falls from above with gravity bounce. Best for: heavy topics, impactful facts, "dropping" knowledge.
- shine: Appears with a light sweep across. Best for: elegant, premium, positive achievements.
- rotateIn: Rotates into position. Best for: dynamic/energetic content, action, movement, change.

Guidelines:
- Vary effects — avoid using the same effect 3+ times in a row.
- Match intensity: quiet line → fadeIn/blurReveal; loud/excited → bounceIn/scaleUp/glitch.
- Consider pacing: fast transitions → typewriter/stagger; slow → fadeIn/blurReveal/shine.

Transcript lines:
{LINES}

Return ONLY a JSON array: [{"pageIndex": 0, "effectType": "fadeIn", "reason": "..."}, ...]`;

export async function POST(req: Request) {
	const apiKey = process.env.ANTHROPIC_API_KEY;
	if (!apiKey) {
		return NextResponse.json({error: 'ANTHROPIC_API_KEY not configured'}, {status: 500});
	}

	const {pages} = await req.json();
	if (!Array.isArray(pages) || pages.length === 0) {
		return NextResponse.json({error: 'Missing pages array'}, {status: 400});
	}

	const lines = pages
		.map((p: {text: string}, i: number) => `[${i}] "${p.text}"`)
		.join('\n');

	try {
		const client = new Anthropic({apiKey});
		const message = await client.messages.create({
			model: 'claude-haiku-4-5-20251001',
			max_tokens: 2048,
			messages: [{role: 'user', content: PROMPT.replace('{LINES}', lines)}],
		});

		const content = message.content[0];
		const responseText = content.type === 'text' ? content.text : '';

		const match = responseText.match(/\[[\s\S]*\]/);
		if (!match) {
			return NextResponse.json({error: 'Failed to parse AI response'}, {status: 500});
		}

		const assignments: Array<{pageIndex: number; effectType: string; reason: string}> = JSON.parse(match[0]);
		return NextResponse.json({assignments});
	} catch (err) {
		const msg = err instanceof Error ? err.message : 'Effect assignment failed';
		return NextResponse.json({error: msg}, {status: 500});
	}
}
