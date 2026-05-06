import {AbsoluteFill, Img} from 'remotion';
import {z} from 'zod';

export const footballPredictionSchema = z.object({
	renderMode: z.enum(['preview', 'render']).default('preview'),
	title: z.string().default('Match Day Predictions'),
	date: z.string().default('Saturday, 12 April 2025'),
	bgColor: z.string().default('#FFFFFF'),
	textColor: z.string().default('#1a1a1a'),
	accentColor: z.string().default('#DC2626'),
	dividerColor: z.string().default('#e5e5e5'),
	channelLogo: z.string().default(''),
	channelName: z.string().default('@YourChannel'),
	fixtureCount: z.number().min(1).max(6).default(1),
	home1: z.string().default('Atletico Madrid'), homeLogo1: z.string().default(''), away1: z.string().default('Real Madrid'), awayLogo1: z.string().default(''), score1: z.string().default('2 : 1'), time1: z.string().default('15:00'),
	home2: z.string().default('Roma'), homeLogo2: z.string().default(''), away2: z.string().default('Hellas Verona'), awayLogo2: z.string().default(''), score2: z.string().default('1 : 0'), time2: z.string().default('18:00'),
	home3: z.string().default('Newcastle'), homeLogo3: z.string().default(''), away3: z.string().default('Arsenal'), awayLogo3: z.string().default(''), score3: z.string().default('0 : 2'), time3: z.string().default('20:00'),
	home4: z.string().default('Barcelona'), homeLogo4: z.string().default(''), away4: z.string().default('Real Sociedad'), awayLogo4: z.string().default(''), score4: z.string().default('3 : 1'), time4: z.string().default('21:00'),
	home5: z.string().default('Milan'), homeLogo5: z.string().default(''), away5: z.string().default('Napoli'), awayLogo5: z.string().default(''), score5: z.string().default('1 : 1'), time5: z.string().default(''),
	home6: z.string().default('Liverpool'), homeLogo6: z.string().default(''), away6: z.string().default('Man City'), awayLogo6: z.string().default(''), score6: z.string().default('2 : 0'), time6: z.string().default(''),
});

export type FootballPredictionProps = z.infer<typeof footballPredictionSchema>;

export const FootballPrediction: React.FC<FootballPredictionProps> = (props) => {
	const {title, date, bgColor, textColor, accentColor, dividerColor, channelLogo, channelName, fixtureCount} = props;

	// Read score fields directly from typed props as fallback
	const scoreMap: Record<number, string> = {
		1: props.score1, 2: props.score2, 3: props.score3,
		4: props.score4, 5: props.score5, 6: props.score6,
	};
	const homeMap: Record<number, string> = {
		1: props.home1, 2: props.home2, 3: props.home3,
		4: props.home4, 5: props.home5, 6: props.home6,
	};
	const awayMap: Record<number, string> = {
		1: props.away1, 2: props.away2, 3: props.away3,
		4: props.away4, 5: props.away5, 6: props.away6,
	};
	const homeLogoMap: Record<number, string> = {
		1: props.homeLogo1, 2: props.homeLogo2, 3: props.homeLogo3,
		4: props.homeLogo4, 5: props.homeLogo5, 6: props.homeLogo6,
	};
	const awayLogoMap: Record<number, string> = {
		1: props.awayLogo1, 2: props.awayLogo2, 3: props.awayLogo3,
		4: props.awayLogo4, 5: props.awayLogo5, 6: props.awayLogo6,
	};

	const fixtures = Array.from({length: fixtureCount}, (_, i) => {
		const n = i + 1;
		return {
			homeName: homeMap[n] || 'Home',
			homeLogo: homeLogoMap[n] || '',
			awayName: awayMap[n] || 'Away',
			awayLogo: awayLogoMap[n] || '',
			score: scoreMap[n] || ':',
		};
	});

	const rowHeight = Math.min(180, (1920 - 400) / fixtureCount);

	const Logo: React.FC<{src: string}> = ({src}) => src ? (
		<Img src={src} style={{width: 64, height: 64, objectFit: 'contain'}} />
	) : (
		<div style={{width: 64, height: 64}} />
	);

	return (
		<AbsoluteFill style={{backgroundColor: bgColor}}>
			{/* Header */}
			<div style={{position: 'absolute', top: 0, left: 0, right: 0, padding: '60px 40px 30px', textAlign: 'center'}}>
				<h1 style={{fontSize: 52, fontWeight: 900, color: textColor, fontFamily: '"Inter", "Noto Sans SC", sans-serif', letterSpacing: '-0.02em', margin: 0}}>
					{title}
				</h1>
				<p style={{fontSize: 26, color: accentColor, fontWeight: 600, fontFamily: '"Inter", sans-serif', marginTop: 8}}>
					{date}
				</p>
			</div>

			{/* Fixtures */}
			<div style={{position: 'absolute', top: 200, left: 40, right: 40, display: 'flex', flexDirection: 'column'}}>
				{fixtures.map((f, i) => (
					<div key={i} style={{
						display: 'flex', alignItems: 'center', justifyContent: 'center',
						height: rowHeight,
						borderBottom: i < fixtures.length - 1 ? `2px solid ${dividerColor}` : 'none',
					}}>
						{/* Home name */}
						<div style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 16}}>
							<span style={{fontSize: 34, fontWeight: 700, color: textColor, fontFamily: '"Inter", "Noto Sans SC", sans-serif', textAlign: 'right'}}>
								{f.homeName}
							</span>
						</div>

						{/* Home logo */}
						<Logo src={f.homeLogo} />

						{/* Score in center between logos */}
						<div style={{
							width: 120, textAlign: 'center',
							fontSize: 38, fontWeight: 900, color: textColor,
							fontFamily: '"Inter", sans-serif',
							padding: '0 8px',
						}}>
							{f.score}
						</div>

						{/* Away logo */}
						<Logo src={f.awayLogo} />

						{/* Away name */}
						<div style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'flex-start', paddingLeft: 16}}>
							<span style={{fontSize: 34, fontWeight: 700, color: textColor, fontFamily: '"Inter", "Noto Sans SC", sans-serif'}}>
								{f.awayName}
							</span>
						</div>
					</div>
				))}
			</div>

			{/* Channel */}
			<div style={{position: 'absolute', bottom: 50, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
				{channelLogo && <Img src={channelLogo} style={{width: 80, height: 80, objectFit: 'contain', borderRadius: '50%'}} />}
				{channelName && <span style={{fontSize: 24, fontWeight: 600, color: '#888', fontFamily: '"Inter", sans-serif'}}>{channelName}</span>}
			</div>
		</AbsoluteFill>
	);
};
