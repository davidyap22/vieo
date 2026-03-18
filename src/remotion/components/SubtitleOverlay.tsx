import {interpolate} from 'remotion';
import {z} from 'zod';

export const subtitleSchema = z.object({
	subtitles: z.array(z.object({text: z.string(), startFrame: z.number(), endFrame: z.number()})).default([]),
	subtitleFontSize: z.number().default(48),
	subtitleColor: z.string().default('#ffffff'),
	subtitleBg: z.string().default('rgba(0,0,0,0.6)'),
});

export interface SubtitleOverlayProps {
	subtitles: {text: string; startFrame: number; endFrame: number}[];
	subtitleFontSize: number;
	subtitleColor: string;
	subtitleBg: string;
	frame: number;
	width: number;
}

export const SubtitleOverlay: React.FC<SubtitleOverlayProps> = ({
	subtitles, subtitleFontSize, subtitleColor, subtitleBg, frame, width,
}) => {
	const activeSub = subtitles.find((s) => frame >= s.startFrame && frame < s.endFrame);
	if (!activeSub) return null;

	const fadeIn = interpolate(frame, [activeSub.startFrame, activeSub.startFrame + 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const fadeOut = interpolate(frame, [activeSub.endFrame - 6, activeSub.endFrame], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const opacity = Math.min(fadeIn, fadeOut);

	return (
		<div style={{position: 'absolute', bottom: 40, left: 0, width, display: 'flex', justifyContent: 'center', opacity}}>
			<div style={{background: subtitleBg, padding: '8px 24px', borderRadius: 8, backdropFilter: 'blur(8px)'}}>
				<span style={{color: subtitleColor, fontSize: subtitleFontSize, fontWeight: 700, fontFamily: '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif', letterSpacing: 2, textShadow: '0 2px 8px rgba(0,0,0,0.5)'}}>
					{activeSub.text}
				</span>
			</div>
		</div>
	);
};
