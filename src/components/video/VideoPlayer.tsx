'use client';

import {Player} from '@remotion/player';
import {MyComposition} from '@/remotion/Composition';

export function VideoPlayer() {
	return (
		<div className="w-full max-w-4xl mx-auto">
			<div className="rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-2xl shadow-[var(--accent-violet)]/5">
				<div className="flex items-center gap-2 px-4 py-3 border-b border-[var(--border-subtle)]">
					<div className="w-3 h-3 rounded-full bg-[#ff5f57]" />
					<div className="w-3 h-3 rounded-full bg-[#febc2e]" />
					<div className="w-3 h-3 rounded-full bg-[#28c840]" />
					<span className="ml-3 text-xs text-[var(--text-muted)]">
						seavi — preview
					</span>
				</div>
				<Player
					component={MyComposition}
					inputProps={{
						titleText: 'Welcome to Seavi',
						titleColor: '#ffffff',
						logoColor: '#8b5cf6',
					}}
					durationInFrames={240}
					fps={30}
					compositionWidth={1280}
					compositionHeight={720}
					style={{width: '100%', aspectRatio: '16/9'}}
					controls
					autoPlay
					loop
					acknowledgeRemotionLicense
				/>
			</div>
		</div>
	);
}
