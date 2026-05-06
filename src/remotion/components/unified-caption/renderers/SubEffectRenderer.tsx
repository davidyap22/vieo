import {AbsoluteFill, Sequence} from 'remotion';
import {getEffectComponent} from '../../effects';
import {resolveAdvancedEffect} from '../../effects/advanced-resolver';
import type {SubEffectCaptionPage} from '../types';
import type {StyleOverrides} from '../types';

const ADVANCED_EFFECTS = new Set([
	'slide-merge', 'cascade-slide', 'reveal-zoom', 'kick-replace',
	'split-reveal', 'scatter-swap', 'slide-shrink', 'keyword-burst',
	'chain-roll', 'center-burst', 'grid-bounce-dissolve',
]);

interface Props {
	page: SubEffectCaptionPage;
	frame: number;
	localFrame: number;
	fps: number;
	positionY: number;
	styleOverrides?: StyleOverrides;
}

export const SubEffectRenderer: React.FC<Props> = ({page, frame, fps, positionY, styleOverrides}) => {
	const pageStartFrame = (page.startMs / 1000) * fps;
	const effectId = page.effectType as string;

	// Advanced multi-line effects (slide-merge, cascade-slide, etc.)
	if (ADVANCED_EFFECTS.has(effectId)) {
		const AdvancedWrapper = resolveAdvancedEffect(effectId);
		if (AdvancedWrapper) {
			const advProps = (page as unknown as Record<string, unknown>)._advancedProps as Record<string, string> | undefined;
			const durationFrames = Math.round((page.durationMs / 1000) * fps);
			const startFrame = Math.round(pageStartFrame);
			return (
				<Sequence from={startFrame} durationInFrames={durationFrames} layout="none">
					<AbsoluteFill>
						<AdvancedWrapper
							fps={fps}
							durationFrames={durationFrames}
							{...advProps}
						/>
					</AbsoluteFill>
				</Sequence>
			);
		}
	}

	const fontSize = styleOverrides?.fontSize ?? 80;
	const color = styleOverrides?.color ?? '#FFFFFF';
	const strokeWidth = styleOverrides?.strokeWidth ?? 8;
	const strokeColor = styleOverrides?.strokeColor ?? '#000000';
	const fontFamily = styleOverrides?.fontFamily;
	const fontWeight = styleOverrides?.fontWeight ?? 900;
	const fontStyle = styleOverrides?.fontStyle;
	const letterSpacing = styleOverrides?.letterSpacing;
	const textAlign = styleOverrides?.textAlign;
	const shadowBlur = styleOverrides?.shadowBlur ?? 12;
	const shadowColor = styleOverrides?.shadowColor ?? 'rgba(0,0,0,0.8)';

	const containerStyle: React.CSSProperties = {
		position: 'absolute',
		left: 0,
		right: 0,
		top: `${positionY}%`,
		display: 'flex',
		justifyContent: 'center',
		padding: '0 40px',
	};

	// No effect — plain static text
	if ((page.effectType as string) === 'none') {
		return (
			<div style={containerStyle}>
				<span style={{
					fontSize,
					fontWeight,
					fontFamily: fontFamily || '"Noto Sans SC", "PingFang SC", sans-serif',
					fontStyle: fontStyle || 'normal',
					letterSpacing: letterSpacing != null ? `${letterSpacing}px` : undefined,
					textAlign: textAlign || 'center',
					color,
					display: 'inline-block',
					textShadow: `0 4px ${shadowBlur}px ${shadowColor}`,
					...(strokeWidth && strokeColor ? {WebkitTextStroke: `${strokeWidth}px ${strokeColor}`, paintOrder: 'stroke fill' as const} : {}),
				}}>
					{page.text}
				</span>
			</div>
		);
	}

	const EffectComponent = getEffectComponent(page.effectType);

	return (
		<div style={containerStyle}>
			<EffectComponent
				text={page.text}
				fontSize={fontSize}
				color={color}
				frame={frame}
				startFrame={pageStartFrame}
				fps={fps}
				strokeWidth={strokeWidth}
				strokeColor={strokeColor}
				fontFamily={fontFamily}
				fontWeight={fontWeight}
				fontStyle={fontStyle}
				letterSpacing={letterSpacing}
				textAlign={textAlign}
				shadowBlur={shadowBlur}
				shadowColor={shadowColor}
			/>
		</div>
	);
};
