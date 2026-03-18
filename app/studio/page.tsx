'use client';

import {Player, PlayerRef} from '@remotion/player';
import {MyComposition} from '@/remotion/Composition';
import {useCallback, useEffect, useRef, useState} from 'react';
import Link from 'next/link';
import Image from 'next/image';

/* ─── Composition Registry ─── */
const compositions = [
	{id: 'MyComp', label: 'MyComp', width: 1280, height: 720, fps: 30, duration: 240},
];

/* ─── Icons ─── */
function IconPlay({size = 14}: {size?: number}) {
	return (
		<svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
			<polygon points="5 3 19 12 5 21 5 3" />
		</svg>
	);
}
function IconPause({size = 14}: {size?: number}) {
	return (
		<svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
			<rect x="6" y="4" width="4" height="16" />
			<rect x="14" y="4" width="4" height="16" />
		</svg>
	);
}
function IconSkipBack({size = 12}: {size?: number}) {
	return (
		<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<polygon points="19 20 9 12 19 4 19 20" fill="currentColor" />
			<line x1="5" y1="19" x2="5" y2="5" />
		</svg>
	);
}
function IconSkipForward({size = 12}: {size?: number}) {
	return (
		<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<polygon points="5 4 15 12 5 20 5 4" fill="currentColor" />
			<line x1="19" y1="5" x2="19" y2="19" />
		</svg>
	);
}

/* ─── Format time ─── */
function formatTime(frame: number, fps: number) {
	const totalSec = frame / fps;
	const min = Math.floor(totalSec / 60);
	const sec = Math.floor(totalSec % 60);
	const fr = Math.floor(frame % fps);
	return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${String(fr).padStart(2, '0')}`;
}

export default function StudioPage() {
	const playerRef = useRef<PlayerRef>(null);
	const [playing, setPlaying] = useState(false);
	const [currentFrame, setCurrentFrame] = useState(0);
	const [selectedComp, setSelectedComp] = useState(compositions[0]);
	const [activePanel, setActivePanel] = useState<'compositions' | 'assets'>('compositions');
	const [activeRight, setActiveRight] = useState<'props' | 'effects'>('props');

	/* Props */
	const [titleText, setTitleText] = useState('Welcome to Seavi');
	const [titleColor, setTitleColor] = useState('#000000');
	const [logoColor, setLogoColor] = useState('#00bfff');
	const [bgColor, setBgColor] = useState('#f3f4f6');
	const [duration, setDuration] = useState(240);
	const [zoom, setZoom] = useState(100);

	/* Frame tracking */
	useEffect(() => {
		const player = playerRef.current;
		if (!player) return;
		const onFrame = () => {
			const frame = player.getCurrentFrame();
			setCurrentFrame(frame);
		};
		const onPlay = () => setPlaying(true);
		const onPause = () => setPlaying(false);
		player.addEventListener('frameupdate', onFrame);
		player.addEventListener('play', onPlay);
		player.addEventListener('pause', onPause);
		return () => {
			player.removeEventListener('frameupdate', onFrame);
			player.removeEventListener('play', onPlay);
			player.removeEventListener('pause', onPause);
		};
	}, []);

	const togglePlay = useCallback(() => {
		const player = playerRef.current;
		if (!player) return;
		if (playing) player.pause();
		else player.play();
	}, [playing]);

	const seekTo = useCallback((frame: number) => {
		playerRef.current?.seekTo(frame);
	}, []);

	/* Keyboard shortcuts */
	useEffect(() => {
		const handler = (e: KeyboardEvent) => {
			if ((e.target as HTMLElement).tagName === 'INPUT') return;
			if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
			if (e.code === 'ArrowLeft') { e.preventDefault(); seekTo(Math.max(0, currentFrame - 1)); }
			if (e.code === 'ArrowRight') { e.preventDefault(); seekTo(Math.min(duration - 1, currentFrame + 1)); }
			if (e.code === 'Home') { e.preventDefault(); seekTo(0); }
			if (e.code === 'End') { e.preventDefault(); seekTo(duration - 1); }
		};
		window.addEventListener('keydown', handler);
		return () => window.removeEventListener('keydown', handler);
	}, [togglePlay, seekTo, currentFrame, duration]);

	const progress = (currentFrame / (duration - 1)) * 100;

	return (
		<div className="h-screen flex flex-col bg-[#1a1a2e] text-[#e0e0e8] overflow-hidden" style={{fontFamily: 'DM Sans, sans-serif'}}>
			{/* ═══ TOP BAR ═══ */}
			<div className="h-10 flex items-center justify-between px-3 bg-[#12121f] border-b border-[#2a2a3e] shrink-0">
				<div className="flex items-center gap-4">
					<Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
						<Image src="/logo/seavi.webp" alt="Seavi" width={80} height={24} className="h-5 w-auto" />
					</Link>
					<div className="flex items-center gap-1 text-[11px]">
						{['File', 'Edit', 'View', 'Tools', 'Help'].map((m) => (
							<button key={m} className="px-2.5 py-1 rounded hover:bg-[#2a2a3e] text-[#8888a0] hover:text-[#e0e0e8] transition-colors">
								{m}
							</button>
						))}
					</div>
				</div>
				<div className="flex items-center gap-3">
					<span className="text-[10px] text-[#55556a] font-mono">
						{selectedComp.width}x{selectedComp.height} · {selectedComp.fps}fps
					</span>
					<button className="px-3 py-1 rounded-md bg-[var(--accent-violet)] text-white text-[11px] font-medium hover:opacity-90 transition-opacity flex items-center gap-1.5">
						<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
							<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" />
						</svg>
						Render
					</button>
				</div>
			</div>

			{/* ═══ MAIN AREA ═══ */}
			<div className="flex-1 flex min-h-0">
				{/* ─── LEFT SIDEBAR ─── */}
				<div className="w-60 bg-[#14142a] border-r border-[#2a2a3e] flex flex-col shrink-0">
					{/* Tabs */}
					<div className="flex border-b border-[#2a2a3e]">
						{(['compositions', 'assets'] as const).map((tab) => (
							<button
								key={tab}
								onClick={() => setActivePanel(tab)}
								className={`flex-1 py-2.5 text-[11px] font-medium uppercase tracking-wider transition-colors ${
									activePanel === tab
										? 'text-[#e0e0e8] border-b-2 border-[var(--accent-violet)]'
										: 'text-[#55556a] hover:text-[#8888a0]'
								}`}
							>
								{tab}
							</button>
						))}
					</div>

					{activePanel === 'compositions' ? (
						<div className="p-3 flex-1 overflow-y-auto">
							{compositions.map((comp) => (
								<button
									key={comp.id}
									onClick={() => setSelectedComp(comp)}
									className={`w-full text-left px-3 py-2.5 rounded-lg mb-1 transition-colors ${
										selectedComp.id === comp.id
											? 'bg-[#2a2a3e] text-[#e0e0e8]'
											: 'hover:bg-[#1e1e34] text-[#8888a0]'
									}`}
								>
									<div className="flex items-center gap-2">
										<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
											<rect x="2" y="2" width="20" height="20" rx="3" />
											<line x1="9" y1="2" x2="9" y2="22" />
											<line x1="2" y1="10" x2="22" y2="10" />
										</svg>
										<span className="text-xs font-medium">{comp.label}</span>
									</div>
									<div className="mt-1 text-[10px] text-[#55556a] pl-[22px]">
										{comp.width}x{comp.height} · {comp.fps}fps · {(comp.duration / comp.fps).toFixed(1)}s
									</div>
								</button>
							))}
						</div>
					) : (
						<div className="p-3 flex-1 overflow-y-auto">
							<p className="text-[11px] text-[#55556a] text-center mt-8">
								Drag files here to add assets
							</p>
						</div>
					)}
				</div>

				{/* ─── CENTER: VIEWER ─── */}
				<div className="flex-1 flex flex-col min-w-0">
					{/* Viewer */}
					<div className="flex-1 flex items-center justify-center bg-[#0d0d1a] p-4 min-h-0">
						<div className="w-full max-w-4xl" style={{aspectRatio: `${selectedComp.width}/${selectedComp.height}`}}>
							<Player
								ref={playerRef}
								component={MyComposition}
								inputProps={{titleText, titleColor, logoColor}}
								durationInFrames={duration}
								fps={selectedComp.fps}
								compositionWidth={selectedComp.width}
								compositionHeight={selectedComp.height}
								style={{width: '100%', height: '100%'}}
								loop
								acknowledgeRemotionLicense
							/>
						</div>
					</div>

					{/* ─── TRANSPORT CONTROLS ─── */}
					<div className="h-10 flex items-center justify-between px-4 bg-[#14142a] border-t border-[#2a2a3e] shrink-0">
						<div className="flex items-center gap-1">
							<span className="text-[11px] font-mono text-[var(--accent-cyan)] w-20">
								{formatTime(currentFrame, selectedComp.fps)}
							</span>
							<span className="text-[11px] font-mono text-[#55556a] mr-2">
								f{currentFrame}
							</span>
						</div>

						<div className="flex items-center gap-1">
							<button onClick={() => seekTo(0)} className="p-1.5 rounded hover:bg-[#2a2a3e] text-[#8888a0] hover:text-white transition-colors">
								<IconSkipBack />
							</button>
							<button onClick={() => seekTo(Math.max(0, currentFrame - 1))} className="p-1.5 rounded hover:bg-[#2a2a3e] text-[#8888a0] hover:text-white transition-colors">
								<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
									<polygon points="19 20 9 12 19 4 19 20" />
									<rect x="5" y="4" width="2" height="16" />
								</svg>
							</button>
							<button
								onClick={togglePlay}
								className="p-2 rounded-lg bg-[var(--accent-violet)] text-white hover:opacity-90 transition-opacity mx-1"
							>
								{playing ? <IconPause size={16} /> : <IconPlay size={16} />}
							</button>
							<button onClick={() => seekTo(Math.min(duration - 1, currentFrame + 1))} className="p-1.5 rounded hover:bg-[#2a2a3e] text-[#8888a0] hover:text-white transition-colors">
								<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
									<polygon points="5 4 15 12 5 20 5 4" />
									<rect x="17" y="4" width="2" height="16" />
								</svg>
							</button>
							<button onClick={() => seekTo(duration - 1)} className="p-1.5 rounded hover:bg-[#2a2a3e] text-[#8888a0] hover:text-white transition-colors">
								<IconSkipForward />
							</button>
						</div>

						<div className="flex items-center gap-3">
							<div className="flex items-center gap-1.5">
								<span className="text-[10px] text-[#55556a]">Zoom</span>
								<input
									type="range"
									min={50}
									max={200}
									value={zoom}
									onChange={(e) => setZoom(Number(e.target.value))}
									className="w-16 h-1 accent-[var(--accent-violet)]"
								/>
								<span className="text-[10px] text-[#8888a0] w-8">{zoom}%</span>
							</div>
						</div>
					</div>

					{/* ─── TIMELINE ─── */}
					<div className="h-40 bg-[#12121f] border-t border-[#2a2a3e] shrink-0 flex flex-col">
						{/* Timeline ruler */}
						<div className="h-6 border-b border-[#2a2a3e] flex items-center px-3 relative">
							<div className="flex-1 relative h-full">
								{Array.from({length: Math.ceil(duration / selectedComp.fps) + 1}).map((_, i) => (
									<span
										key={i}
										className="absolute text-[9px] text-[#55556a] font-mono"
										style={{left: `${(i * selectedComp.fps / duration) * 100}%`, top: '4px'}}
									>
										{String(Math.floor(i / 60)).padStart(2, '0')}:{String(i % 60).padStart(2, '0')}.00
									</span>
								))}
							</div>
						</div>

						{/* Timeline tracks */}
						<div className="flex-1 relative px-3 py-2">
							{/* Track labels */}
							<div className="flex items-center h-full gap-2">
								<div className="w-24 shrink-0">
									<div className="text-[10px] text-[#8888a0] mb-1.5 flex items-center gap-1.5">
										<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
											<circle cx="12" cy="12" r="10" />
										</svg>
										Video
									</div>
									<div className="text-[10px] text-[#8888a0] flex items-center gap-1.5">
										<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
											<path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
										</svg>
										Audio
									</div>
								</div>

								{/* Track bars */}
								<div className="flex-1 relative">
									{/* Video track */}
									<div className="h-6 mb-1.5 rounded bg-gradient-to-r from-[var(--accent-violet)]/40 to-[var(--accent-blue)]/30 border border-[var(--accent-violet)]/20 flex items-center px-2">
										<span className="text-[9px] text-white/60 truncate">{selectedComp.label}</span>
									</div>
									{/* Audio track */}
									<div className="h-6 rounded bg-[var(--accent-cyan)]/15 border border-[var(--accent-cyan)]/10 flex items-center px-2">
										<span className="text-[9px] text-white/40 truncate">audio</span>
									</div>

									{/* Playhead */}
									<div
										className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10 pointer-events-none"
										style={{left: `${progress}%`}}
									>
										<div className="w-3 h-3 bg-red-500 rounded-full -ml-[5px] -mt-1" />
									</div>
								</div>
							</div>

							{/* Clickable timeline overlay */}
							<div
								className="absolute inset-0 pl-[104px] pr-3 cursor-pointer z-20"
								onClick={(e) => {
									const rect = e.currentTarget.getBoundingClientRect();
									const x = e.clientX - rect.left;
									const pct = Math.max(0, Math.min(1, x / rect.width));
									seekTo(Math.round(pct * (duration - 1)));
								}}
							/>
						</div>
					</div>
				</div>

				{/* ─── RIGHT SIDEBAR ─── */}
				<div className="w-64 bg-[#14142a] border-l border-[#2a2a3e] flex flex-col shrink-0">
					{/* Tabs */}
					<div className="flex border-b border-[#2a2a3e]">
						{(['props', 'effects'] as const).map((tab) => (
							<button
								key={tab}
								onClick={() => setActiveRight(tab)}
								className={`flex-1 py-2.5 text-[11px] font-medium uppercase tracking-wider transition-colors ${
									activeRight === tab
										? 'text-[#e0e0e8] border-b-2 border-[var(--accent-violet)]'
										: 'text-[#55556a] hover:text-[#8888a0]'
								}`}
							>
								{tab}
							</button>
						))}
					</div>

					<div className="flex-1 overflow-y-auto p-3">
						{activeRight === 'props' ? (
							<div className="space-y-4">
								{/* Composition */}
								<div>
									<div className="text-[10px] text-[#55556a] uppercase tracking-widest mb-2">Composition</div>
									<div className="space-y-2">
										<div>
											<label className="text-[11px] text-[#8888a0] mb-1 block">Duration (frames)</label>
											<input
												type="number"
												value={duration}
												onChange={(e) => setDuration(Math.max(1, Number(e.target.value)))}
												className="w-full px-3 py-1.5 rounded-md bg-[#1a1a2e] border border-[#2a2a3e] text-[#e0e0e8] text-xs outline-none focus:border-[var(--accent-violet)]"
											/>
										</div>
									</div>
								</div>

								{/* Title */}
								<div>
									<div className="text-[10px] text-[#55556a] uppercase tracking-widest mb-2">Title</div>
									<div className="space-y-2">
										<div>
											<label className="text-[11px] text-[#8888a0] mb-1 block">Text</label>
											<input
												type="text"
												value={titleText}
												onChange={(e) => setTitleText(e.target.value)}
												className="w-full px-3 py-1.5 rounded-md bg-[#1a1a2e] border border-[#2a2a3e] text-[#e0e0e8] text-xs outline-none focus:border-[var(--accent-violet)]"
											/>
										</div>
										<div>
											<label className="text-[11px] text-[#8888a0] mb-1 block">Color</label>
											<div className="flex items-center gap-2">
												<input type="color" value={titleColor} onChange={(e) => setTitleColor(e.target.value)} className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent" />
												<input
													type="text"
													value={titleColor}
													onChange={(e) => setTitleColor(e.target.value)}
													className="flex-1 px-3 py-1.5 rounded-md bg-[#1a1a2e] border border-[#2a2a3e] text-[#e0e0e8] text-xs font-mono outline-none focus:border-[var(--accent-violet)]"
												/>
											</div>
										</div>
									</div>
								</div>

								{/* Logo */}
								<div>
									<div className="text-[10px] text-[#55556a] uppercase tracking-widest mb-2">Logo</div>
									<div>
										<label className="text-[11px] text-[#8888a0] mb-1 block">Color</label>
										<div className="flex items-center gap-2">
											<input type="color" value={logoColor} onChange={(e) => setLogoColor(e.target.value)} className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent" />
											<input
												type="text"
												value={logoColor}
												onChange={(e) => setLogoColor(e.target.value)}
												className="flex-1 px-3 py-1.5 rounded-md bg-[#1a1a2e] border border-[#2a2a3e] text-[#e0e0e8] text-xs font-mono outline-none focus:border-[var(--accent-violet)]"
											/>
										</div>
									</div>
								</div>

								{/* Background */}
								<div>
									<div className="text-[10px] text-[#55556a] uppercase tracking-widest mb-2">Background</div>
									<div>
										<label className="text-[11px] text-[#8888a0] mb-1 block">Color</label>
										<div className="flex items-center gap-2">
											<input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent" />
											<input
												type="text"
												value={bgColor}
												onChange={(e) => setBgColor(e.target.value)}
												className="flex-1 px-3 py-1.5 rounded-md bg-[#1a1a2e] border border-[#2a2a3e] text-[#e0e0e8] text-xs font-mono outline-none focus:border-[var(--accent-violet)]"
											/>
										</div>
									</div>
								</div>
							</div>
						) : (
							<div className="space-y-2">
								<div className="text-[10px] text-[#55556a] uppercase tracking-widest mb-2">Effects</div>
								{['Fade In', 'Fade Out', 'Slide Up', 'Scale', 'Blur', 'Color Shift'].map((effect) => (
									<button
										key={effect}
										className="w-full text-left px-3 py-2 rounded-lg text-xs text-[#8888a0] hover:bg-[#1e1e34] hover:text-[#e0e0e8] transition-colors flex items-center gap-2"
									>
										<div className="w-1.5 h-1.5 rounded-full bg-[var(--accent-cyan)]" />
										{effect}
									</button>
								))}
							</div>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
