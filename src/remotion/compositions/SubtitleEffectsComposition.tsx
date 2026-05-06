import {AbsoluteFill, Sequence, useVideoConfig} from 'remotion';
import {z} from 'zod';
import {SmartVideo} from '@/remotion/components/SmartVideo';
import {resolveAdvancedEffect} from '@/remotion/components/effects/advanced-resolver';

export const subtitleEffectsSchema = z.object({
	videoSrc: z.string(),
	renderMode: z.enum(['preview', 'render']).default('render'),
	assignments: z.array(z.object({
		effectId: z.string(),
		startFrame: z.number(),
		durationFrames: z.number(),
		props: z.record(z.string(), z.unknown()),
	})).default([]),
	customPresets: z.array(z.any()).default([]),
});

type SubtitleEffectsProps = z.infer<typeof subtitleEffectsSchema>;

/** Renders one effect segment — needs its own component to use useCurrentFrame() */
const EffectSegment: React.FC<{
	effectId: string;
	durationFrames: number;
	props: Record<string, unknown>;
	fps: number;
}> = ({effectId, durationFrames, props, fps}) => {
	const EffectRenderer = resolveAdvancedEffect(effectId);
	if (!EffectRenderer) return null;

	return (
		<AbsoluteFill>
			<EffectRenderer fps={fps} durationFrames={durationFrames} {...props} />
		</AbsoluteFill>
	);
};

export const SubtitleEffectsComposition: React.FC<SubtitleEffectsProps> = ({
	videoSrc,
	renderMode,
	assignments,
}) => {
	const {fps} = useVideoConfig();

	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			{videoSrc && (
				<SmartVideo
					renderMode={renderMode}
					src={videoSrc}
					style={{width: '100%', height: '100%', objectFit: 'cover'}}
				/>
			)}
			<AbsoluteFill>
				{assignments.map((assignment, i) => (
					<Sequence
						key={i}
						from={assignment.startFrame}
						durationInFrames={assignment.durationFrames}
					>
						<EffectSegment
							effectId={assignment.effectId}
							durationFrames={assignment.durationFrames}
							props={assignment.props}
							fps={fps}
						/>
					</Sequence>
				))}
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
