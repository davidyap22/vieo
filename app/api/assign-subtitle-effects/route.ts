import Anthropic from '@anthropic-ai/sdk';
import {NextResponse} from 'next/server';

interface CharTimestamp {
	startMs: number;
	endMs: number;
}

const EFFECT_DESCRIPTIONS = `Available subtitle effects (all are multi-line cinematic effects):

1. **simple-text** (1 line) — Clean text with fade-in.
   Props: { text: "一句话" }

2. **slide-merge** (2 lines) — Two parts slide in and merge together.
   Props: { lineA: "第一部分", lineB: "第二部分" }
   Best for: two parts forming one idea, before/after, cause+effect

3. **cascade-slide** (3 lines) — Lines cascade in from the side one by one.
   Props: { lineA: "第一行", lineB: "第二行", lineC: "第三行" }
   Best for: enumeration, list of 3 points, progressive build-up

4. **reveal-zoom** (2 lines) — First line appears, then zooms while second reveals below.
   Props: { lineA: "关键词", lineB: "补充说明" }
   Best for: keyword + context, emphasis + elaboration

5. **kick-replace** (2 lines) — First text kicked away and replaced by second.
   Props: { lineA: "旧的/错的", lineB: "新的/对的" }
   Best for: contrast, correction, transformation (old → new)

6. **split-reveal** (3 parts) — Two halves split-reveal, then subtitle slides in.
   Props: { line1Left: "左半", line1Right: "右半", line2: "补充" }
   Best for: impactful two-part phrase + elaboration

7. **scatter-swap** (2 lines) — A explodes into particles, B assembles from them.
   Props: { lineA: "变化前", lineB: "变化后" }
   Best for: transformation, complete change of perspective

8. **keyword-burst** (4 keywords + 1 main) — Keywords scatter in, then main sentence appears.
   Props: { lineA: "词1", lineB: "词2", lineC: "词3", lineD: "词4", lineE: "主句" }
   Best for: listing related concepts + conclusion

9. **chain-roll** (3 chain + 1 result) — A + B + C = D building argument.
   Props: { lineA: "A", lineB: "B", lineC: "C", lineD: "结论" }
   Best for: progressive logic, cause-and-effect chain

10. **center-burst** (3 items + 1 pop) — Three items radiate outward, conclusion pops center.
    Props: { lineA: "项1", lineB: "项2", lineC: "项3", lineD: "结论" }
    Best for: radiating ideas converging to a point

11. **grid-bounce-dissolve** (3 lines) — Tag + large main + dissolving sub.
    Props: { lineA: "标签", lineB: "主文", lineC: "副文" }
    Best for: categorized statement with tag and detail

12. **slide-shrink** (2 lines) — A slides in big, shrinks; B appears alongside.
    Props: { lineA: "语境", lineB: "重点" }
    Best for: context + emphasis combination

IMPORTANT: Each line (lineA, lineB, etc.) should be MAX 8 Chinese characters. Keep text very short and punchy.`;

const SFX_OPTIONS = [
	'swoosh.mp3', 'whoosh.mp3', 'dong.mp3', 'variety-dong.mp3',
	'popup.mp3', 'short-appear.mp3', 'punch.mp3', 'ppt-switch.mp3',
	'water-drop.mp3', 'happy-drop.mp3', 'tom.mp3', 'page-flip.mp3',
	'cartoon-squeeze.mp3', 'swoosh-double.mp3', 'gear.mp3',
];

export async function POST(req: Request) {
	const apiKey = process.env.ANTHROPIC_API_KEY;
	if (!apiKey) {
		return NextResponse.json({error: 'ANTHROPIC_API_KEY not configured'}, {status: 500});
	}

	const body = await req.json();
	const {fullText, charTimestamps} = body as {
		fullText: string;
		charTimestamps: CharTimestamp[];
	};

	if (!fullText || !Array.isArray(charTimestamps) || charTimestamps.length === 0) {
		return NextResponse.json({error: 'Missing fullText or charTimestamps'}, {status: 400});
	}

	// Build indexed text for AI reference
	const indexedChars = fullText.split('').map((ch, i) => `${i}:${ch}`).join(' ');

	const prompt = `You are a cinematic subtitle director for short-form Chinese video. Split a transcript into subtitle segments using multi-line cinematic effects.

## Input script (${fullText.length} characters, no punctuation)
"${fullText}"

## Character indices for reference
${indexedChars}

${EFFECT_DESCRIPTIONS}

## Available sound effects (EVERY segment MUST have one)
${SFX_OPTIONS.map((s) => `"${s}"`).join(', ')}

Match sfx to effect type:
- slide/merge/swap effects → swoosh.mp3 or whoosh.mp3
- burst/pop effects → popup.mp3 or punch.mp3 or dong.mp3
- cascade/roll effects → ppt-switch.mp3 or page-flip.mp3
- reveal/zoom effects → short-appear.mp3 or water-drop.mp3
- kick/replace effects → swoosh-double.mp3 or tom.mp3
- Use variety, don't repeat the same sfx more than 2 times in a row

## Task

Analyze the script and break it into segments. For each segment:
1. Choose the most fitting multi-line effect
2. Fill in the line props (each line MAX 8 chars)
3. Assign a sound effect
4. Specify startIdx and endIdx (character indices into the input, 0-based, endIdx is exclusive)

Rules:
- Cover ALL characters: segments must span [0, ${fullText.length}) with no gaps and no overlap
- NO punctuation in any line text
- Use VARIETY in effects — don't repeat the same effect more than 2 times in a row
- Match effect to content meaning

## Output format
Return ONLY a JSON array:
[
  {
    "effectId": "slide-merge",
    "props": {"lineA": "但其实真正", "lineB": "让大多数人"},
    "sfx": "swoosh.mp3",
    "startIdx": 0,
    "endIdx": 10
  },
  {
    "effectId": "kick-replace",
    "props": {"lineA": "输掉判断的", "lineB": "不是信息太少"},
    "sfx": "swoosh-double.mp3",
    "startIdx": 10,
    "endIdx": 21
  }
]`;

	try {
		const client = new Anthropic({apiKey});
		const message = await client.messages.create({
			model: 'claude-sonnet-4-6',
			max_tokens: 4096,
			messages: [{role: 'user', content: prompt}],
		});

		const content = message.content[0];
		const responseText = content.type === 'text' ? content.text : '';

		const match = responseText.match(/\[[\s\S]*\]/);
		if (!match) {
			return NextResponse.json({error: 'Failed to parse AI response'}, {status: 500});
		}

		const aiSegments: Array<{
			effectId: string;
			props: Record<string, string>;
			sfx?: string;
			startIdx: number;
			endIdx: number;
		}> = JSON.parse(match[0]);

		// Map to timestamps using charTimestamps
		const assignments = aiSegments.map((seg) => {
			const si = Math.max(0, Math.min(seg.startIdx, charTimestamps.length - 1));
			const ei = Math.max(0, Math.min(seg.endIdx - 1, charTimestamps.length - 1));
			return {
				effectId: seg.effectId,
				props: seg.props,
				sfx: seg.sfx || SFX_OPTIONS[0],
				startMs: charTimestamps[si].startMs,
				endMs: charTimestamps[ei].endMs,
			};
		});

		return NextResponse.json({assignments});
	} catch (err) {
		const msg = err instanceof Error ? err.message : 'Effect assignment failed';
		return NextResponse.json({error: msg}, {status: 500});
	}
}
