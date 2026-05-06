import {z} from 'zod';
import {EFFECT_TYPES} from '@/remotion/components/effects/types';

const CAPTION_STYLES = ['focusReveal', 'subEffect', 'tiktok', 'hormozi', 'template'] as const;

export const styleVisualSchema = z.object({
	fontSize: z.number().min(10).max(300),
	color: z.string(),
	strokeWidth: z.number().min(0).max(30),
	strokeColor: z.string(),
	fontFamily: z.string(),
	fontWeight: z.number().min(100).max(900),
	fontStyle: z.enum(['normal', 'italic']),
	letterSpacing: z.number().min(-10).max(30),
	textAlign: z.enum(['left', 'center', 'right']),
	shadowBlur: z.number().min(0).max(50),
	shadowColor: z.string(),
	highlight: z.boolean(),
});

export const styleMotionSchema = z.object({
	captionStyle: z.enum(CAPTION_STYLES),
	effectType: z.enum(EFFECT_TYPES as [string, ...string[]]).optional(),
});

export const styleAIRulesSchema = z.object({
	useFor: z.array(z.string()),
	avoidFor: z.array(z.string()),
	emotionTags: z.array(z.string()),
	sentenceRoles: z.array(z.string()),
});

export const styleTimingSchema = z.object({
	maxChars: z.number().min(1).max(200),
	lineLimit: z.number().min(1).max(10),
	entranceDurationMs: z.number().min(0).max(5000),
	holdMs: z.number().min(0).max(10000),
	exitDurationMs: z.number().min(0).max(5000),
});

export const subtitleStyleSchema = z.object({
	styleId: z.string().min(1),
	styleName: z.string().min(1),
	visual: styleVisualSchema,
	motion: styleMotionSchema,
	aiRules: styleAIRulesSchema,
	timing: styleTimingSchema,
});

export const styleLibrarySchema = z.object({
	version: z.literal(1),
	baseDefaults: styleVisualSchema,
	styles: z.array(subtitleStyleSchema),
});
