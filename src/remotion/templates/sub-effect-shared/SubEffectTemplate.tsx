import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {z} from 'zod';
import {getEffectComponent} from '@/remotion/components/effects';
import type {EffectType} from '@/remotion/components/effects';
import {BackgroundLayer, backgroundSchema} from '@/remotion/components';

/* ── Schema ── */

export const subEffectTemplateSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	text: z.string().default('示例文字 Sample'),
	effectType: z.string().default('fadeIn'),
	fontSize: z.number().default(80),
	fontFamily: z.string().default('inter'),
	fontWeight: z.string().default('900'),
	fontStyle: z.enum(['normal', 'italic']).default('normal'),
	textDecoration: z.enum(['none', 'underline']).default('none'),
	letterSpacing: z.number().default(0),
	textAlign: z.enum(['left', 'center', 'right']).default('center'),
	color: z.string().default('#FFFFFF'),
	strokeWidth: z.number().default(0),
	strokeColor: z.string().default('#000000'),
	shadowBlur: z.number().default(12),
	shadowColor: z.string().default('rgba(0,0,0,0.8)'),
	positionY: z.number().default(50),
	...backgroundSchema.shape,
});

export type SubEffectTemplateProps = z.infer<typeof subEffectTemplateSchema>;

/* ── Component ── */

export const SubEffectTemplate: React.FC<SubEffectTemplateProps> = (props) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();

	const EffectComponent = getEffectComponent(props.effectType as EffectType);

	return (
		<AbsoluteFill>
			<BackgroundLayer
				bgType={props.bgType}
				bgColor={props.bgColor}
				bgGradient={props.bgGradient}
				bgVideoSrc={props.bgVideoSrc}
				bgNoiseSpeed={props.bgNoiseSpeed}
				bgNoiseColor1={props.bgNoiseColor1}
				bgNoiseColor2={props.bgNoiseColor2}
				width={width}
				height={height}
				frame={frame}
				renderMode={props.renderMode}
			/>
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: `${props.positionY}%`,
					transform: 'translateY(-50%)',
					display: 'flex',
					justifyContent: props.textAlign === 'left' ? 'flex-start' : props.textAlign === 'right' ? 'flex-end' : 'center',
					padding: '0 60px',
				}}
			>
				<EffectComponent
					text={props.text}
					fontSize={props.fontSize}
					color={props.color}
					frame={frame}
					startFrame={0}
					fps={fps}
					strokeWidth={props.strokeWidth}
					strokeColor={props.strokeColor}
					fontFamily={props.fontFamily}
					fontWeight={Number(props.fontWeight)}
					fontStyle={props.fontStyle}
					textDecoration={props.textDecoration}
					letterSpacing={props.letterSpacing}
					textAlign={props.textAlign}
					shadowBlur={props.shadowBlur}
					shadowColor={props.shadowColor}
				/>
			</div>
		</AbsoluteFill>
	);
};
