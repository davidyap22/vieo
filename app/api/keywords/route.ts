import Anthropic from '@anthropic-ai/sdk';
import {NextResponse} from 'next/server';

const PROMPT = `You are analyzing a video transcript for caption emphasis. Identify 5-15 words that should be visually emphasized (shown larger/bolder) in TikTok-style video captions.

Pick IMPACTFUL words: key nouns, strong verbs, numbers, or adjectives that carry the core message. Skip common/filler words.

Transcript:
"""
{TEXT}
"""

Return ONLY a JSON array of lowercase words. Example: ["marketing", "revenue", "convert", "customers"]`;

export async function POST(req: Request) {
	const apiKey = process.env.ANTHROPIC_API_KEY;
	if (!apiKey) {
		return NextResponse.json({error: 'ANTHROPIC_API_KEY not configured'}, {status: 500});
	}

	const {text} = await req.json();
	if (!text || typeof text !== 'string') {
		return NextResponse.json({error: 'Missing transcript text'}, {status: 400});
	}

	try {
		const client = new Anthropic({apiKey});
		const message = await client.messages.create({
			model: 'claude-haiku-4-5-20251001',
			max_tokens: 256,
			messages: [{role: 'user', content: PROMPT.replace('{TEXT}', text.slice(0, 5000))}],
		});

		const content = message.content[0];
		const responseText = content.type === 'text' ? content.text : '';

		// Extract JSON array from response
		const match = responseText.match(/\[[\s\S]*\]/);
		if (!match) {
			return NextResponse.json({error: 'Failed to parse keywords'}, {status: 500});
		}

		const keywords: string[] = JSON.parse(match[0]);
		return NextResponse.json(keywords);
	} catch (err) {
		const msg = err instanceof Error ? err.message : 'Keyword extraction failed';
		return NextResponse.json({error: msg}, {status: 500});
	}
}
