import {z} from 'zod';
import type {EffectType} from '../effects/types';

/* ── Style overrides schema ── */

export const styleOverridesSchema = z.object({
	fontSize: z.number().optional(),
	color: z.string().optional(),
	strokeWidth: z.number().optional(),
	strokeColor: z.string().optional(),
	fontFamily: z.string().optional(),
	fontWeight: z.number().optional(),
	fontStyle: z.enum(['normal', 'italic']).optional(),
	letterSpacing: z.number().optional(),
	textAlign: z.enum(['left', 'center', 'right']).optional(),
	shadowBlur: z.number().optional(),
	shadowColor: z.string().optional(),
	highlight: z.boolean().optional(),
}).optional();

export type StyleOverrides = z.infer<typeof styleOverridesSchema>;

/* ── Zod schemas ── */

const captionPageBase = z.object({
	startMs: z.number(),
	durationMs: z.number(),
	styleOverrides: styleOverridesSchema,
});

const focusRevealPageSchema = captionPageBase.extend({
	style: z.literal('focusReveal'),
	line1Left: z.string(),
	line1Right: z.string(),
	line2: z.string().optional(),
});

const subEffectPageSchema = captionPageBase.extend({
	style: z.literal('subEffect'),
	text: z.string(),
	effectType: z.string(),
});

const tikTokTokenSchema = z.object({
	text: z.string(),
	fromMs: z.number(),
	toMs: z.number(),
});

const tikTokPageSchema = captionPageBase.extend({
	style: z.literal('tiktok'),
	text: z.string(),
	tokens: z.array(tikTokTokenSchema),
});

const hormoziPageSchema = captionPageBase.extend({
	style: z.literal('hormozi'),
	text: z.string(),
	tokens: z.array(tikTokTokenSchema),
	keywords: z.array(z.string()),
});

const templatePageSchema = captionPageBase.extend({
	style: z.literal('template'),
	text: z.string(),
});

export const unifiedCaptionPageSchema = z.discriminatedUnion('style', [
	focusRevealPageSchema,
	subEffectPageSchema,
	tikTokPageSchema,
	hormoziPageSchema,
	templatePageSchema,
]);

export const unifiedCaptionSchema = z.object({
	captionPages: z.array(unifiedCaptionPageSchema).default([]),
	captionPositionY: z.number().default(70),
});

/* ── TypeScript types ── */

interface CaptionPageBase {
	startMs: number;
	durationMs: number;
	styleOverrides?: StyleOverrides;
}

export interface FocusRevealCaptionPage extends CaptionPageBase {
	style: 'focusReveal';
	line1Left: string;
	line1Right: string;
	line2?: string;
}

export interface SubEffectCaptionPage extends CaptionPageBase {
	style: 'subEffect';
	text: string;
	effectType: EffectType;
}

export interface TikTokToken {
	text: string;
	fromMs: number;
	toMs: number;
}

export interface TikTokCaptionPage extends CaptionPageBase {
	style: 'tiktok';
	text: string;
	tokens: TikTokToken[];
}

export interface HormoziCaptionPage extends CaptionPageBase {
	style: 'hormozi';
	text: string;
	tokens: TikTokToken[];
	keywords: string[];
}

export interface TemplateCaptionPage extends CaptionPageBase {
	style: 'template';
	text: string;
}

export type UnifiedCaptionPage =
	| FocusRevealCaptionPage
	| SubEffectCaptionPage
	| TikTokCaptionPage
	| HormoziCaptionPage
	| TemplateCaptionPage;

export type CaptionStyle = UnifiedCaptionPage['style'];

export const STYLE_LABELS: Record<CaptionStyle, string> = {
	focusReveal: '聚焦',
	subEffect: '入场',
	tiktok: 'TikTok',
	hormozi: 'Hormozi',
	template: '模板',
};
