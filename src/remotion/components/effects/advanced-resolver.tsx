/**
 * Resolves advanced effect IDs (from the subtitle pipeline) to wrapper components
 * that can render inside a Sequence with arbitrary props from the AI assignment.
 */
import React from 'react';
import {Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SimpleTextEffect} from './simple-text';
import {KeywordBurstEffect} from './keyword-burst';
import {ChainRollEffect} from './chain-roll';
import {SlideMergeEffect} from './slide-merge';
import {CascadeSlideEffect} from './cascade-slide';
import {RevealZoomEffect} from './reveal-zoom';
import {CenterBurstEffect} from './center-burst';
import {KickReplaceEffect} from './kick-replace';
import {SlideShrinkEffect} from './slide-shrink';
import {SplitRevealEffect} from './split-reveal';
import {GridBounceDissolveEffect} from './grid-bounce-dissolve';
import {ScatterSwapEffect} from './scatter-swap';
import {getEffectComponent} from './index';
import type {BuiltInEffectType} from './types';

// Default styling for subtitle overlays
const DEFAULTS = {
	fontFamily: 'notoSerif',
	fontWeight: 900,
	letterSpacing: 6,
	shadowBlur: 16,
	shadowColor: 'rgba(0,0,0,0.6)',
	color: '#FFFFFF',
	fontSize: 72,
	positionY: 70,
};

/** Play a sound effect at a given frame offset */
const Sfx: React.FC<{file: string; from: number}> = ({file, from}) => (
	<Sequence from={from} durationInFrames={30}>
		<Audio src={staticFile(`sfx/${file}`)} volume={0.6} />
	</Sequence>
);

/**
 * Each wrapper reads the current frame from Remotion context
 * and delegates to the underlying effect component.
 * Props come from the AI assignment.
 */

const SimpleTextWrapper: React.FC<Record<string, any>> = (props) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: `${DEFAULTS.positionY}%`, transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center'}}>
			<SimpleTextEffect
				text={props.text || ''}
				fontSize={props.fontSize ?? DEFAULTS.fontSize}
				color={props.color ?? DEFAULTS.color}
				frame={frame}
				startFrame={0}
				fps={fps}
				fontFamily={props.fontFamily ?? DEFAULTS.fontFamily}
				fontWeight={props.fontWeight ?? DEFAULTS.fontWeight}
				letterSpacing={DEFAULTS.letterSpacing}
				shadowBlur={DEFAULTS.shadowBlur}
				shadowColor={DEFAULTS.shadowColor}
			/>
		</div>
	);
};

const KeywordBurstWrapper: React.FC<Record<string, any>> = (props) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const dur = props.durationFrames || 90;
	return (
		<>
			<KeywordBurstEffect
				lineA={props.lineA || ''}
				lineB={props.lineB || ''}
				lineC={props.lineC || ''}
				lineD={props.lineD || ''}
				lineE={props.lineE || ''}
				fontSizeA={62} fontSizeB={62} fontSizeC={62} fontSizeD={62} fontSizeE={58}
				colorA="#F0DFC0" colorB="#F0DFC0" colorC="#F0DFC0" colorD="#F0DFC0" colorE="#FFFFFF"
				frame={frame}
				startFrameA={0}
				startFrameB={Math.round(dur * 0.1)}
				startFrameC={Math.round(dur * 0.2)}
				startFrameD={Math.round(dur * 0.3)}
				startFrameE={Math.round(dur * 0.45)}
				fps={fps}
				fontFamily={DEFAULTS.fontFamily}
				fontWeight={700}
				letterSpacing={DEFAULTS.letterSpacing}
				shadowBlur={DEFAULTS.shadowBlur}
				shadowColor={DEFAULTS.shadowColor}
				posA={{x: 71, y: 61}} posB={{x: 28, y: 69}} posC={{x: 36, y: 61}} posD={{x: 71, y: 72}}
				posE={{x: 50, y: 65}}
				keywordDimOpacity={0.5}
			/>
			<Sfx file="happy-drop.mp3" from={0} />
			<Sfx file="happy-drop.mp3" from={Math.round(dur * 0.1)} />
			<Sfx file="happy-drop.mp3" from={Math.round(dur * 0.2)} />
			<Sfx file="happy-drop.mp3" from={Math.round(dur * 0.3)} />
			<Sfx file="sword-draw.mp3" from={Math.round(dur * 0.45)} />
		</>
	);
};

const ChainRollWrapper: React.FC<Record<string, any>> = (props) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const dur = props.durationFrames || 90;
	return (
		<>
			<div style={{position: 'absolute', left: 0, right: 0, top: '67%', transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center'}}>
				<ChainRollEffect
					lineA={props.lineA || ''}
					lineB={props.lineB || ''}
					lineC={props.lineC || ''}
					lineD={props.lineD || ''}
					fontSizeA={80} fontSizeB={80} fontSizeC={80} fontSizeD={80}
					colorA="#FFFFFF" colorB="#FFFFFF" colorC="#FFFFFF" colorD="#FFFFFF"
					frame={frame}
					startFrameA={0}
					startFrameB={Math.round(dur * 0.15)}
					startFrameC={Math.round(dur * 0.3)}
					startFrameD={Math.round(dur * 0.5)}
					fps={fps}
					fontFamily="notoSans"
					fontWeight={DEFAULTS.fontWeight}
					letterSpacing={DEFAULTS.letterSpacing}
					shadowBlur={DEFAULTS.shadowBlur}
					shadowColor={DEFAULTS.shadowColor}
					separatorBC=" +"
					separatorD="="
					rowGap={16}
				/>
			</div>
			<Sfx file="stapler.mp3" from={0} />
			<Sfx file="stapler.mp3" from={Math.round(dur * 0.15)} />
			<Sfx file="stapler.mp3" from={Math.round(dur * 0.3)} />
			<Sfx file="cashier.mp3" from={Math.round(dur * 0.5)} />
		</>
	);
};

const SlideMergeWrapper: React.FC<Record<string, any>> = (props) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const dur = props.durationFrames || 90;
	return (
		<>
			<div style={{position: 'absolute', left: 0, right: 0, top: '65%', transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center'}}>
				<SlideMergeEffect
					lineA={props.lineA || ''}
					lineB={props.lineB || ''}
					fontSizeA={80} fontSizeB={80}
					colorA="#FFFFFF" colorB="#FFFFFF"
					frame={frame}
					startFrameA={0}
					startFrameB={Math.round(dur * 0.25)}
					mergeStartFrame={Math.round(dur * 0.55)}
					fps={fps}
					fontFamily="notoSans"
					fontWeight={DEFAULTS.fontWeight}
					letterSpacing={DEFAULTS.letterSpacing}
					shadowBlur={DEFAULTS.shadowBlur}
					shadowColor={DEFAULTS.shadowColor}
					separationY={0.5}
					spreadX={60}
					tiltAngle={5}
				/>
			</div>
			<Sfx file="mouse-click.mp3" from={0} />
			<Sfx file="ker-ching.mp3" from={Math.round(dur * 0.25)} />
		</>
	);
};

const CascadeSlideWrapper: React.FC<Record<string, any>> = (props) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const dur = props.durationFrames || 90;
	return (
		<>
			<div style={{position: 'absolute', left: 0, right: 0, top: '60%', transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center'}}>
				<CascadeSlideEffect
					lineA={props.lineA || ''}
					lineB={props.lineB || ''}
					lineC={props.lineC || ''}
					fontSizeA={62} fontSizeB={62} fontSizeC={62}
					colorA="#FFFFFF" colorB="#FFFFFF" colorC="#FFFFFF"
					frame={frame}
					startFrameA={0}
					startFrameB={Math.round(dur * 0.2)}
					startFrameC={Math.round(dur * 0.4)}
					fps={fps}
					fontFamily="notoSans"
					fontWeight={DEFAULTS.fontWeight}
					letterSpacing={DEFAULTS.letterSpacing}
					shadowBlur={DEFAULTS.shadowBlur}
					shadowColor={DEFAULTS.shadowColor}
					rotationA={0} rotationB={0} rotationC={0}
					rowGap={20}
					offsetAX={0} offsetBX={0} offsetCX={0}
					offsetAY={0} offsetBY={0} offsetCY={0}
				/>
			</div>
			<Sfx file="variety-dong.mp3" from={0} />
			<Sfx file="variety-dong.mp3" from={Math.round(dur * 0.2)} />
			<Sfx file="variety-dong.mp3" from={Math.round(dur * 0.4)} />
		</>
	);
};

const RevealZoomWrapper: React.FC<Record<string, any>> = (props) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const dur = props.durationFrames || 90;
	return (
		<>
			<div style={{position: 'absolute', left: 0, right: 0, top: '65%', transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center'}}>
				<RevealZoomEffect
					lineA={props.lineA || ''}
					lineB={props.lineB || ''}
					fontSizeA={80} fontSizeB={80}
					colorA="#F0DFC0" colorB="#F0DFC0"
					frame={frame}
					startFrameA={0}
					startFrameB={Math.round(dur * 0.2)}
					zoomStartFrame={Math.round(dur * 0.5)}
					fps={fps}
					fontFamily={DEFAULTS.fontFamily}
					fontWeight={DEFAULTS.fontWeight}
					letterSpacing={DEFAULTS.letterSpacing}
					shadowBlur={DEFAULTS.shadowBlur}
					shadowColor={DEFAULTS.shadowColor}
					zoomScale={1.6}
					dimOpacity={0.5}
					spreadX={80}
					spreadY={30}
				/>
			</div>
			<Sfx file="swoosh-double.mp3" from={0} />
			<Sfx file="gear.mp3" from={Math.round(dur * 0.2)} />
		</>
	);
};

const CenterBurstWrapper: React.FC<Record<string, any>> = (props) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const dur = props.durationFrames || 120;
	return (
		<>
			<CenterBurstEffect
				lineA={props.lineA || ''}
				lineB={props.lineB || ''}
				lineC={props.lineC || ''}
				lineD={props.lineD || ''}
				fontSizeA={62} fontSizeB={62} fontSizeC={62} fontSizeD={72}
				colorA="#F0DFC0" colorB="#F0DFC0" colorC="#F0DFC0" colorD="#FFFFFF"
				frame={frame}
				startFrameA={0}
				startFrameB={Math.round(dur * 0.1)}
				startFrameC={Math.round(dur * 0.2)}
				returnFrame={Math.round(dur * 0.45)}
				startFrameD={Math.round(dur * 0.6)}
				fps={fps}
				fontFamily={DEFAULTS.fontFamily}
				fontWeight={DEFAULTS.fontWeight}
				letterSpacing={DEFAULTS.letterSpacing}
				shadowBlur={DEFAULTS.shadowBlur}
				shadowColor={DEFAULTS.shadowColor}
				posA={{x: 35, y: 25}}
				posB={{x: 70, y: 30}}
				posC={{x: 50, y: 78}}
				center={{x: 50, y: 50}}
				lineColor="#8B2020"
				returnDuration={15}
				showLines={true}
			/>
			<Sfx file="happy-drop.mp3" from={0} />
			<Sfx file="happy-drop.mp3" from={Math.round(dur * 0.1)} />
			<Sfx file="happy-drop.mp3" from={Math.round(dur * 0.2)} />
			<Sfx file="water-drop.mp3" from={Math.round(dur * 0.6)} />
		</>
	);
};

const KickReplaceWrapper: React.FC<Record<string, any>> = (props) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const dur = props.durationFrames || 90;
	return (
		<>
			<div style={{position: 'absolute', left: 0, right: 0, top: '65%', transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center'}}>
				<KickReplaceEffect
					lineA={props.lineA || ''}
					lineB={props.lineB || ''}
					fontSizeA={72} fontSizeB={72}
					colorA="#F0DFC0" colorB="#F0DFC0"
					frame={frame}
					startFrameA={0}
					startFrameB={Math.round(dur * 0.35)}
					fps={fps}
					fontFamily={DEFAULTS.fontFamily}
					fontWeight={DEFAULTS.fontWeight}
					letterSpacing={DEFAULTS.letterSpacing}
					shadowBlur={DEFAULTS.shadowBlur}
					shadowColor={DEFAULTS.shadowColor}
					zoomScaleA={1.15}
					kickDuration={10}
				/>
			</div>
			<Sfx file="stapler.mp3" from={0} />
			<Sfx file="punch.mp3" from={Math.round(dur * 0.35)} />
		</>
	);
};

const SlideShrinkWrapper: React.FC<Record<string, any>> = (props) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const dur = props.durationFrames || 90;
	return (
		<>
			<div style={{position: 'absolute', left: 0, right: 0, top: '65%', transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center'}}>
				<SlideShrinkEffect
					lineA={props.lineA || ''}
					lineB={props.lineB || ''}
					fontSizeA={72} fontSizeB={72}
					colorA="#F0DFC0" colorB="#F0DFC0"
					frame={frame}
					startFrameA={0}
					startFrameB={Math.round(dur * 0.2)}
					shrinkFrame={Math.round(dur * 0.4)}
					fps={fps}
					fontFamily={DEFAULTS.fontFamily}
					fontWeight={DEFAULTS.fontWeight}
					letterSpacing={DEFAULTS.letterSpacing}
					shadowBlur={DEFAULTS.shadowBlur}
					shadowColor={DEFAULTS.shadowColor}
					bigScale={4}
					slideDistance={200}
				/>
			</div>
			<Sfx file="page-flip.mp3" from={0} />
			<Sfx file="dong.mp3" from={Math.round(dur * 0.2)} />
		</>
	);
};

const SplitRevealWrapper: React.FC<Record<string, any>> = (props) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const dur = props.durationFrames || 90;
	return (
		<>
			<div style={{position: 'absolute', left: 0, right: 0, top: '45%', transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center'}}>
				<SplitRevealEffect
					line1Left={props.line1Left || ''}
					line1Right={props.line1Right || ''}
					line2={props.line2 || ''}
					fontSize={90}
					color="#F0DFC0"
					color2="#FFFFFF"
					frame={frame}
					startFrameA={0}
					startFrameB={0}
					startFrameC={Math.round(dur * 0.15)}
					fps={fps}
					fontFamily={DEFAULTS.fontFamily}
					fontWeight={700}
					letterSpacing={DEFAULTS.letterSpacing}
					shadowBlur={DEFAULTS.shadowBlur}
					shadowColor={DEFAULTS.shadowColor}
				/>
			</div>
			<Sfx file="popup.mp3" from={0} />
			<Sfx file="whoosh.mp3" from={Math.round(dur * 0.15)} />
		</>
	);
};

const GridBounceDissolveWrapper: React.FC<Record<string, any>> = (props) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const dur = props.durationFrames || 90;
	return (
		<>
			<div style={{position: 'absolute', left: 0, right: 0, top: '45%', display: 'flex', justifyContent: 'center'}}>
				<GridBounceDissolveEffect
					lineA={props.lineA || ''}
					lineB={props.lineB || ''}
					lineC={props.lineC || ''}
					fontSizeA={38} fontSizeB={154} fontSizeC={154}
					colorA="#333333" colorB="#F0DFC0" colorC="#F0DFC0"
					frame={frame}
					startFrameA={0}
					startFrameB={Math.round(dur * 0.15)}
					startFrameC={Math.round(dur * 0.35)}
					fps={fps}
					fontFamily={DEFAULTS.fontFamily}
					fontWeight={700}
					letterSpacing={DEFAULTS.letterSpacing}
					shadowBlur={DEFAULTS.shadowBlur}
					shadowColor={DEFAULTS.shadowColor}
				/>
			</div>
			<Sfx file="ppt-switch.mp3" from={0} />
			<Sfx file="short-appear.mp3" from={Math.round(dur * 0.15)} />
			<Sfx file="cartoon-squeeze.mp3" from={Math.round(dur * 0.35)} />
		</>
	);
};

const ScatterSwapWrapper: React.FC<Record<string, any>> = (props) => {
	const dur = props.durationFrames || 90;
	return (
		<>
			<div style={{position: 'absolute', left: 0, right: 0, top: '64%', transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center'}}>
				<ScatterSwapEffect
					lineA={props.lineA || ''}
					lineB={props.lineB || ''}
					fontSizeA={90}
					fontSizeB={88}
					colorA="#F0DFC0"
					colorB="#FFFFFF"
					swapFrame={Math.round(dur * 0.35)}
					fontFamily={DEFAULTS.fontFamily}
					fontWeight={700}
					letterSpacing={DEFAULTS.letterSpacing}
				/>
			</div>
			<Sfx file="tom.mp3" from={0} />
			<Sfx file="swoosh.mp3" from={Math.round(dur * 0.35)} />
		</>
	);
};

// ── Dynamic font size for CJK text ──
function calcFontSize(text: string, base: number, maxWidthPx: number): number {
	const charWidth = /[\u4e00-\u9fff]/.test(text) ? 1.0 : 0.6;
	const estimated = text.length * charWidth * base;
	if (estimated <= maxWidthPx) return base;
	return Math.max(36, Math.round(maxWidthPx / (text.length * charWidth)));
}

// ── Sub-effect animation wrapper (Tier 1) ──
// Reuses the 12 built-in sub-effect animations via getEffectComponent()
const SUB_EFFECT_MAX_WIDTH = 960; // px, safe content area inside 1080p

const SubEffectAnimationWrapper: React.FC<Record<string, any>> = (props) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const effectType = (props._effectType || 'fadeIn') as BuiltInEffectType;
	const EffectComp = getEffectComponent(effectType);
	const text = props.text || '';
	const fontSize = calcFontSize(text, 72, SUB_EFFECT_MAX_WIDTH);

	if (!EffectComp) {
		return (
			<div style={{position: 'absolute', left: 0, right: 0, top: `${DEFAULTS.positionY}%`, transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center', padding: '0 60px'}}>
				<span style={{color: '#fff', fontSize: 48}}>{text}</span>
			</div>
		);
	}

	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: `${DEFAULTS.positionY}%`, transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center', padding: '0 60px'}}>
			<EffectComp
				text={text}
				fontSize={fontSize}
				color={DEFAULTS.color}
				frame={frame}
				startFrame={0}
				fps={fps}
				fontFamily={DEFAULTS.fontFamily}
				fontWeight={DEFAULTS.fontWeight}
				shadowBlur={DEFAULTS.shadowBlur}
				shadowColor={DEFAULTS.shadowColor}
			/>
		</div>
	);
};

const advancedEffectMap: Record<string, React.FC<any>> = {
	'simple-text': SimpleTextWrapper,
	'keyword-burst': KeywordBurstWrapper,
	'chain-roll': ChainRollWrapper,
	'slide-merge': SlideMergeWrapper,
	'cascade-slide': CascadeSlideWrapper,
	'reveal-zoom': RevealZoomWrapper,
	'center-burst': CenterBurstWrapper,
	'kick-replace': KickReplaceWrapper,
	'slide-shrink': SlideShrinkWrapper,
	'split-reveal': SplitRevealWrapper,
	'grid-bounce-dissolve': GridBounceDissolveWrapper,
	'scatter-swap': ScatterSwapWrapper,
	// Tier 1 sub-effect animations (prefix "sub:")
	'sub:fadeIn': SubEffectAnimationWrapper,
	'sub:blurReveal': SubEffectAnimationWrapper,
	'sub:rollIn': SubEffectAnimationWrapper,
	'sub:curtain': SubEffectAnimationWrapper,
	'sub:drop': SubEffectAnimationWrapper,
	'sub:shine': SubEffectAnimationWrapper,
	'sub:scaleUp': SubEffectAnimationWrapper,
	'sub:typewriter': SubEffectAnimationWrapper,
	'sub:bounceIn': SubEffectAnimationWrapper,
	'sub:stagger': SubEffectAnimationWrapper,
	'sub:rotateIn': SubEffectAnimationWrapper,
	'sub:glitch': SubEffectAnimationWrapper,
};

export function resolveAdvancedEffect(effectId: string): React.FC<any> | null {
	return advancedEffectMap[effectId] ?? advancedEffectMap['simple-text'];
}
