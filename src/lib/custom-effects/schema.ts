import {z} from 'zod';

const animatedPropertySchema = z.object({
	enabled: z.boolean(),
	from: z.number(),
	to: z.number(),
});

const springConfigSchema = z.object({
	damping: z.number().min(1).max(100),
	stiffness: z.number().min(1).max(500),
	mass: z.number().min(0.1).max(10),
});

export const customEffectPresetSchema = z.object({
	id: z.string(),
	name: z.string(),
	builtIn: z.boolean(),
	translateX: animatedPropertySchema,
	translateY: animatedPropertySchema,
	scale: animatedPropertySchema,
	rotate: animatedPropertySchema,
	opacity: animatedPropertySchema,
	blur: animatedPropertySchema,
	spring: springConfigSchema,
	mode: z.enum(['whole', 'perCharacter']),
	charDelay: z.number().min(0).max(30),
});

export const customEffectsFileSchema = z.object({
	version: z.literal(1),
	presets: z.array(customEffectPresetSchema),
});
