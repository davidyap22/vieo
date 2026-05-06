import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {DataDrivenEffect} from '@/remotion/components/effects/data-driven';
import type {CustomEffectPreset} from '@/lib/custom-effects/types';

export interface EffectDesignPreviewProps {
	preset: CustomEffectPreset;
	sampleText: string;
	positionY: number;
}

export const EffectDesignPreviewComposition: React.FC<EffectDesignPreviewProps> = ({
	preset,
	sampleText,
	positionY,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: `${positionY}%`,
					transform: 'translateY(-50%)',
					display: 'flex',
					justifyContent: 'center',
					padding: '0 60px',
				}}
			>
				<DataDrivenEffect
					text={sampleText}
					fontSize={80}
					color="#FFFFFF"
					frame={frame}
					startFrame={0}
					fps={fps}
					strokeWidth={0}
					strokeColor="#000000"
					preset={preset}
				/>
			</div>
		</AbsoluteFill>
	);
};
