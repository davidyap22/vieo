'use client';

import Link from 'next/link';
import Image from 'next/image';
import {useState} from 'react';

export function Navbar() {
	const [open, setOpen] = useState(false);

	return (
		<nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-[var(--bg-primary)]/70 border-b border-[var(--border-subtle)]">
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
						href="/studio"
						className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
					>
						Studio
					</Link>
					<Link
						href="/preview"
						className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
					>
						Preview
					</Link>
					<Link
						href="#features"
						className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
					>
						Features
					</Link>
					<Link
						href="/studio"
						className="text-sm px-5 py-2 rounded-full bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white font-medium hover:opacity-90 transition-opacity"
					>
						Open Studio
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
				<div className="md:hidden px-6 pb-4 flex flex-col gap-3 bg-[var(--bg-primary)]/95 backdrop-blur-xl">
					<Link href="/library" className="text-sm text-[var(--text-secondary)] py-2" onClick={() => setOpen(false)}>
						Library
					</Link>
					<Link href="/studio" className="text-sm text-[var(--text-secondary)] py-2" onClick={() => setOpen(false)}>
						Studio
					</Link>
					<Link href="/preview" className="text-sm text-[var(--text-secondary)] py-2" onClick={() => setOpen(false)}>
						Preview
					</Link>
					<Link href="#features" className="text-sm text-[var(--text-secondary)] py-2" onClick={() => setOpen(false)}>
						Features
					</Link>
					<Link
						href="/studio"
						className="text-sm px-5 py-2 rounded-full bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white font-medium text-center"
						onClick={() => setOpen(false)}
					>
						Open Studio
					</Link>
				</div>
			)}
		</nav>
	);
}
