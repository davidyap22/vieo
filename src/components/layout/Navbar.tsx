'use client';

import Link from 'next/link';
import Image from 'next/image';
import {useState} from 'react';

export function Navbar() {
	const [open, setOpen] = useState(false);

	return (
		<nav className="fixed top-0 left-0 right-0 z-50 bg-[var(--bg-primary)] border-b border-[var(--border-subtle)]">
			<div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
				<Link href="/" className="flex items-center gap-2 group">
					<Image
						src="/logo/seavi.webp"
						alt="Seavi"
						width={120}
						height={36}
						className="h-8 w-auto transition-transform group-hover:scale-105"
						priority
					/>
				</Link>

				<div className="hidden md:flex items-center gap-6">
					<Link
						href="/library"
						className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
					>
						Library
					</Link>
					<Link
						href="/image-generator"
						className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
					>
						Image
					</Link>
					<Link
						href="/ai-video"
						className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
					>
						AI Video
					</Link>
					<Link
						href="/script"
						className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
					>
						Script
					</Link>
					<Link
						href="/subtitle"
						className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
					>
						Subtitle
					</Link>
					<Link
						href="/sub-effect-pro"
						className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
					>
						Sub Effect
					</Link>
					<Link
						href="/infinite-talk"
						className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
					>
						Avatar Talk
					</Link>
					<Link
						href="/tasks"
						className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
					>
						Tasks
					</Link>
					<Link
						href="#features"
						className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
					>
						Features
					</Link>
					<Link
						href="/library"
						className="text-sm px-5 py-2 rounded-full bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white font-medium hover:opacity-90 transition-opacity"
					>
						Open Studio
					</Link>
					<Link
						href="/settings"
						className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
						title="Settings"
					>
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
							<path d="M12 15a3 3 0 100-6 3 3 0 000 6z" />
							<path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
						</svg>
					</Link>
				</div>

				<button
					className="md:hidden text-[var(--text-secondary)]"
					onClick={() => setOpen(!open)}
				>
					<svg
						width="24"
						height="24"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
					>
						{open ? (
							<path d="M18 6L6 18M6 6l12 12" />
						) : (
							<path d="M3 12h18M3 6h18M3 18h18" />
						)}
					</svg>
				</button>
			</div>

			{open && (
				<div className="md:hidden px-6 pb-4 flex flex-col gap-3 bg-[var(--bg-primary)]">
					<Link href="/library" className="text-sm text-[var(--text-secondary)] py-2" onClick={() => setOpen(false)}>
						Library
					</Link>
					<Link href="/image-generator" className="text-sm text-[var(--text-secondary)] py-2" onClick={() => setOpen(false)}>
						Image
					</Link>
					<Link href="/ai-video" className="text-sm text-[var(--text-secondary)] py-2" onClick={() => setOpen(false)}>
						AI Video
					</Link>
					<Link href="/script" className="text-sm text-[var(--text-secondary)] py-2" onClick={() => setOpen(false)}>
						Script
					</Link>
					<Link href="/subtitle" className="text-sm text-[var(--text-secondary)] py-2" onClick={() => setOpen(false)}>
						Subtitle
					</Link>
					<Link href="/sub-effect-pro" className="text-sm text-[var(--text-secondary)] py-2" onClick={() => setOpen(false)}>
						Sub Effect
					</Link>
					<Link href="/infinite-talk" className="text-sm text-[var(--text-secondary)] py-2" onClick={() => setOpen(false)}>
						Avatar Talk
					</Link>
					<Link href="/tasks" className="text-sm text-[var(--text-secondary)] py-2" onClick={() => setOpen(false)}>
						Tasks
					</Link>
					<Link href="#features" className="text-sm text-[var(--text-secondary)] py-2" onClick={() => setOpen(false)}>
						Features
					</Link>
					<Link
						href="/library"
						className="text-sm px-5 py-2 rounded-full bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white font-medium text-center"
						onClick={() => setOpen(false)}
					>
						Open Studio
					</Link>
					<Link href="/settings" className="text-sm text-[var(--text-secondary)] py-2 flex items-center gap-2" onClick={() => setOpen(false)}>
						<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
							<path d="M12 15a3 3 0 100-6 3 3 0 000 6z" />
							<path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
						</svg>
						Settings
					</Link>
				</div>
			)}
		</nav>
	);
}
