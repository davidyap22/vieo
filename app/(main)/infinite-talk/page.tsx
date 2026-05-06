import Link from 'next/link';

const modes = [
	{
		id: 'landscape',
		name: 'Avatar Talk 16:9 (720p)',
		href: '/infinite-talk/editor',
		description: 'Upload a face image, pick a voice, and generate a lip-synced talking head video with AI.',
		gradient: 'from-blue-600/30 via-violet-500/20 to-purple-600/30',
		tags: ['lip-sync', 'AI voice', 'talking head'],
		svgSize: {width: 80, height: 80},
		cover: '/infinite Talk/image_00008.png',
	},
	{
		id: 'portrait',
		name: 'Avatar Talk 9:16 (720p)',
		href: '/infinite-talk/portrait',
		description: 'Portrait mode talking head — ideal for TikTok, Reels, and Shorts.',
		gradient: 'from-purple-600/30 via-pink-500/20 to-rose-600/30',
		tags: ['portrait', 'AI voice', 'talking head'],
		svgSize: {width: 60, height: 100},
		cover: '/infinite Talk/9 16 Lucy.png',
	},
	{
		id: 'voice-upload-16-9',
		name: 'Voice Upload 16:9',
		href: '/infinite-talk/voice-upload?ratio=16:9',
		description: 'Upload your own audio (MP3/WAV) and a face image — AI generates a landscape lip-synced video without TTS.',
		gradient: 'from-emerald-600/30 via-teal-500/20 to-cyan-600/30',
		tags: ['voice upload', 'lip-sync', '16:9'],
		svgSize: {width: 80, height: 80},
		cover: '/infinite Talk/image_00008.png',
	},
	{
		id: 'voice-upload-9-16',
		name: 'Voice Upload 9:16',
		href: '/infinite-talk/voice-upload?ratio=9:16',
		description: 'Upload your own audio (MP3/WAV) and a face image — AI generates a portrait lip-synced video without TTS.',
		gradient: 'from-teal-600/30 via-emerald-500/20 to-green-600/30',
		tags: ['voice upload', 'lip-sync', '9:16'],
		svgSize: {width: 60, height: 100},
		cover: '/infinite Talk/9 16 Lucy.png',
	},
	{
		id: '360-image',
		name: '360° Image Generation',
		href: '/infinite-talk/360-image',
		description: 'Upload one image and AI generates views from every angle. Download all results.',
		gradient: 'from-amber-600/30 via-orange-500/20 to-rose-500/30',
		tags: ['360°', 'multi-angle', 'AI generation'],
		svgSize: {width: 70, height: 70},
		cover: '/infinite Talk/360 preview image.jpeg',
	},
	{
		id: 'bg-scene',
		name: 'Background Scene Generator',
		href: '/infinite-talk/bg-scene',
		description: 'Generate AI background scenes for your talking-head videos. Upload a portrait and get a professional studio or custom scene behind you.',
		gradient: 'from-indigo-600/30 via-blue-500/20 to-cyan-500/30',
		tags: ['background', 'scene', 'AI generation'],
		svgSize: {width: 70, height: 70},
		cover: '/infinite Talk/background scene generator/area4.png',
	},
	{
		id: 'character-swap',
		name: 'Character Swap & Motion Transfer',
		href: '/infinite-talk/character-swap',
		description: 'Upload a character image and a motion video. AI replaces the person in the video with your character while keeping the original motion.',
		gradient: 'from-rose-600/30 via-pink-500/20 to-fuchsia-500/30',
		tags: ['character swap', 'motion transfer', 'AI video'],
		svgSize: {width: 70, height: 70},
		coverVideo: '/infinite Talk/Character Swap & Motion Transfer.mp4',
	},
] as const;

export default function InfiniteTalkLandingPage() {
	return (
		<section className="min-h-screen pt-28 pb-20 px-6">
			<div className="max-w-7xl mx-auto">
				{/* Header */}
				<div className="text-center mb-12">
					<span className="inline-block text-xs font-medium tracking-widest uppercase text-[#8b5cf6] mb-4">
						AI Video Generation
					</span>
					<h1
						className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-4"
						style={{fontFamily: 'Syne, sans-serif'}}
					>
						Avatar Talk
					</h1>
					<p className="text-[var(--text-secondary)] text-lg max-w-xl mx-auto">
						Generate AI talking head videos from a face image and script.
					</p>
				</div>

				{/* Cards */}
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
					{modes.map((m) => (
						<Link
							key={m.id}
							href={m.href}
							className="group feature-card overflow-hidden relative z-10"
						>
							{/* Preview area */}
							<div className={`aspect-video bg-gradient-to-br ${m.gradient} flex items-center justify-center relative overflow-hidden`}>
								{'coverVideo' in m && m.coverVideo ? (
									<video src={m.coverVideo} muted loop autoPlay playsInline className="absolute inset-0 w-full h-full object-cover" />
								) : 'cover' in m && m.cover ? (
									<img src={m.cover} alt={m.name} className="absolute inset-0 w-full h-full object-cover" />
								) : null}
							</div>
							{/* Info */}
							<div className="p-5">
								<div className="flex items-center justify-between mb-2">
									<h3 className="text-base font-semibold text-[var(--text-primary)] group-hover:text-white transition-colors">
										{m.name}
									</h3>
									<svg
										width="16" height="16" viewBox="0 0 24 24" fill="none"
										stroke="currentColor" strokeWidth="2" strokeLinecap="round"
										className="text-[var(--text-muted)] group-hover:translate-x-1 transition-transform"
									>
										<path d="M5 12h14M12 5l7 7-7 7" />
									</svg>
								</div>
								<p className="text-xs text-[var(--text-muted)] leading-relaxed mb-3">
									{m.description}
								</p>
								<div className="flex flex-wrap gap-1.5">
									{m.tags.map((tag) => (
										<span key={tag} className="px-2 py-0.5 rounded text-[10px] bg-[var(--bg-secondary)] text-[var(--text-muted)] border border-[var(--border-subtle)]">
											{tag}
										</span>
									))}
								</div>
							</div>
						</Link>
					))}
				</div>
			</div>
		</section>
	);
}
