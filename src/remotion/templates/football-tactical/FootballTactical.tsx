import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {z} from 'zod';

const playerSchema = z.object({
	x: z.number(),
	y: z.number(),
	number: z.string().default(''),
});

export const footballTacticalSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	title: z.string().default('4-2-3-1 Formation'),
	subtitle: z.string().default('Attacking Phase'),
	teamColor: z.string().default('#FF4444'),
	opponentColor: z.string().default('#FFFFFF'),
	pitchColor: z.string().default('#1a3a1a'),
	lineColor: z.string().default('rgba(255,255,255,0.2)'),
	players: z.array(playerSchema).default([
		// GK
		{x: 50, y: 90, number: '1'},
		// Defenders
		{x: 15, y: 72, number: '3'},
		{x: 38, y: 75, number: '4'},
		{x: 62, y: 75, number: '5'},
		{x: 85, y: 72, number: '2'},
		// Defensive midfield
		{x: 35, y: 55, number: '6'},
		{x: 65, y: 55, number: '8'},
		// Attacking midfield
		{x: 20, y: 38, number: '11'},
		{x: 50, y: 35, number: '10'},
		{x: 80, y: 38, number: '7'},
		// Striker
		{x: 50, y: 18, number: '9'},
	]),
	opponents: z.array(playerSchema).default([
		{x: 50, y: 10, number: ''},
		{x: 25, y: 25, number: ''},
		{x: 50, y: 28, number: ''},
		{x: 75, y: 25, number: ''},
		{x: 40, y: 45, number: ''},
		{x: 60, y: 45, number: ''},
	]),
	showFormationLines: z.boolean().default(true),
	showNumbers: z.boolean().default(true),
});

export type FootballTacticalProps = z.infer<typeof footballTacticalSchema>;

export const FootballTactical: React.FC<FootballTacticalProps> = ({
	title, subtitle, teamColor, opponentColor, pitchColor, lineColor,
	players, opponents, showFormationLines, showNumbers,
}) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();

	// Pitch dimensions (centered, with padding)
	const padX = width * 0.08;
	const padTop = height * 0.12;
	const padBot = height * 0.06;
	const pitchW = width - padX * 2;
	const pitchH = height - padTop - padBot;
	const pitchX = padX;
	const pitchY = padTop;

	// Player animation: stagger entrance
	const playerEntrance = (idx: number) => {
		const delay = idx * 3;
		return spring({frame: frame - delay, fps, config: {damping: 14, stiffness: 120}});
	};

	// Formation line connections (defense, midfield, attack)
	const defLine = players.slice(1, 5);
	const midLine = players.slice(5, 7);
	const atkMidLine = players.slice(7, 10);

	return (
		<AbsoluteFill style={{backgroundColor: '#0a0a0a'}}>
			{/* Pitch background */}
			<div style={{
				position: 'absolute',
				left: pitchX, top: pitchY,
				width: pitchW, height: pitchH,
				background: pitchColor,
				borderRadius: 16,
				border: `2px solid ${lineColor}`,
				overflow: 'hidden',
			}}>
				{/* Center line */}
				<div style={{position: 'absolute', left: 0, right: 0, top: '50%', height: 1, background: lineColor}} />
				{/* Center circle */}
				<div style={{
					position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
					width: pitchW * 0.22, height: pitchW * 0.22, borderRadius: '50%',
					border: `1px solid ${lineColor}`,
				}} />
				{/* Center dot */}
				<div style={{
					position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
					width: 6, height: 6, borderRadius: '50%', background: lineColor,
				}} />
				{/* Top penalty area */}
				<div style={{
					position: 'absolute', left: '50%', top: 0, transform: 'translateX(-50%)',
					width: pitchW * 0.44, height: pitchH * 0.16,
					borderBottom: `1px solid ${lineColor}`,
					borderLeft: `1px solid ${lineColor}`,
					borderRight: `1px solid ${lineColor}`,
				}} />
				{/* Top goal area */}
				<div style={{
					position: 'absolute', left: '50%', top: 0, transform: 'translateX(-50%)',
					width: pitchW * 0.2, height: pitchH * 0.06,
					borderBottom: `1px solid ${lineColor}`,
					borderLeft: `1px solid ${lineColor}`,
					borderRight: `1px solid ${lineColor}`,
				}} />
				{/* Bottom penalty area */}
				<div style={{
					position: 'absolute', left: '50%', bottom: 0, transform: 'translateX(-50%)',
					width: pitchW * 0.44, height: pitchH * 0.16,
					borderTop: `1px solid ${lineColor}`,
					borderLeft: `1px solid ${lineColor}`,
					borderRight: `1px solid ${lineColor}`,
				}} />
				{/* Bottom goal area */}
				<div style={{
					position: 'absolute', left: '50%', bottom: 0, transform: 'translateX(-50%)',
					width: pitchW * 0.2, height: pitchH * 0.06,
					borderTop: `1px solid ${lineColor}`,
					borderLeft: `1px solid ${lineColor}`,
					borderRight: `1px solid ${lineColor}`,
				}} />

				{/* Formation lines */}
				{showFormationLines && (
					<svg style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
						{[defLine, midLine, atkMidLine].map((line, li) => (
							line.length >= 2 && line.map((p, pi) => {
								if (pi === 0) return null;
								const prev = line[pi - 1];
								const opacity = interpolate(playerEntrance(li * 3 + 5), [0, 1], [0, 0.3]);
								return (
									<line
										key={`${li}-${pi}`}
										x1={`${prev.x}%`} y1={`${prev.y}%`}
										x2={`${p.x}%`} y2={`${p.y}%`}
										stroke={teamColor} strokeWidth={1} opacity={opacity}
										strokeDasharray="4 4"
									/>
								);
							})
						))}
					</svg>
				)}

				{/* Opponent players */}
				{opponents.map((p, i) => {
					const s = playerEntrance(i + players.length);
					return (
						<div key={`opp-${i}`} style={{
							position: 'absolute',
							left: `${p.x}%`, top: `${p.y}%`,
							transform: `translate(-50%, -50%) scale(${s})`,
							width: 28, height: 28, borderRadius: '50%',
							background: opponentColor,
							opacity: 0.5,
							display: 'flex', alignItems: 'center', justifyContent: 'center',
						}}>
							{showNumbers && p.number && (
								<span style={{fontSize: 11, fontWeight: 700, color: '#000'}}>{p.number}</span>
							)}
						</div>
					);
				})}

				{/* Team players */}
				{players.map((p, i) => {
					const s = playerEntrance(i);
					return (
						<div key={`p-${i}`} style={{
							position: 'absolute',
							left: `${p.x}%`, top: `${p.y}%`,
							transform: `translate(-50%, -50%) scale(${s})`,
						}}>
							{/* Glow */}
							<div style={{
								position: 'absolute', inset: -8,
								borderRadius: '50%',
								background: `radial-gradient(circle, ${teamColor}40 0%, transparent 70%)`,
							}} />
							{/* Dot */}
							<div style={{
								width: 32, height: 32, borderRadius: '50%',
								background: teamColor,
								border: '2px solid rgba(255,255,255,0.8)',
								display: 'flex', alignItems: 'center', justifyContent: 'center',
								boxShadow: `0 0 12px ${teamColor}80`,
							}}>
								{showNumbers && p.number && (
									<span style={{fontSize: 13, fontWeight: 800, color: '#fff', textShadow: '0 1px 2px rgba(0,0,0,0.5)'}}>{p.number}</span>
								)}
							</div>
						</div>
					);
				})}
			</div>

			{/* Title */}
			<div style={{
				position: 'absolute', top: 20, left: 0, right: 0,
				display: 'flex', flexDirection: 'column', alignItems: 'center',
			}}>
				<span style={{
					fontSize: 42, fontWeight: 900, color: '#FFFFFF',
					fontFamily: '"Inter", "Noto Sans SC", sans-serif',
					textShadow: '0 2px 8px rgba(0,0,0,0.8)',
					opacity: interpolate(spring({frame, fps, config: {damping: 20}}), [0, 1], [0, 1]),
				}}>
					{title}
				</span>
				{subtitle && (
					<span style={{
						fontSize: 22, fontWeight: 500, color: 'rgba(255,255,255,0.6)',
						fontFamily: '"Inter", sans-serif',
						marginTop: 4,
						opacity: interpolate(spring({frame: frame - 5, fps, config: {damping: 20}}), [0, 1], [0, 1]),
					}}>
						{subtitle}
					</span>
				)}
			</div>
		</AbsoluteFill>
	);
};
