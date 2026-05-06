'use client';

import Link from 'next/link';
import {usePathname} from 'next/navigation';

const MENU = [
	{href: '/settings', label: 'Pricing', icon: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5'},
	{href: '/settings/api-keys', label: 'API Keys', icon: 'M21 2l-2 2m-7.61 7.61a5.5 5.5 0 11-7.778 7.778 5.5 5.5 0 017.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4'},
	{href: '/settings/billing', label: 'Billing', icon: 'M21 4H3a2 2 0 00-2 2v12a2 2 0 002 2h18a2 2 0 002-2V6a2 2 0 00-2-2zM1 10h22'},
	{href: '/settings/api-usage', label: 'API Usage', icon: 'M18 20V10M12 20V4M6 20v-6'},
	{href: '/settings/logs', label: 'Logs', icon: 'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8'},
	{href: '/settings/api-updates', label: 'API Updates', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'},
];

const BOTTOM_MENU = [
	{href: '/settings/logout', label: 'Log Out', icon: 'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9'},
];

export default function SettingsLayout({children}: {children: React.ReactNode}) {
	const pathname = usePathname();

	return (
		<div className="min-h-screen flex">
			{/* Sidebar */}
			<aside className="w-72 fixed top-0 left-0 bottom-0 bg-[var(--bg-secondary)] border-r border-[var(--border-subtle)] flex flex-col z-50">
				<div className="h-16 flex items-center px-6 border-b border-[var(--border-subtle)]">
					<Link href="/" className="flex items-center gap-2.5 text-base text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
							<path d="M15 18l-6-6 6-6" />
						</svg>
						Back to Home
					</Link>
				</div>

				<div className="px-4 py-6 flex-1">
					<p className="px-3 text-xs font-semibold tracking-widest uppercase text-[var(--text-muted)] mb-4">Settings</p>
					<nav className="space-y-1">
						{MENU.map((item) => {
							const active = pathname === item.href;
							return (
								<Link
									key={item.href}
									href={item.href}
									className={`flex items-center gap-3.5 px-4 py-3 rounded-lg text-base font-medium transition-all ${
										active
											? 'bg-[var(--accent-cyan)]/10 text-[var(--accent-cyan)]'
											: 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5'
									}`}
								>
									<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
										<path d={item.icon} />
									</svg>
									{item.label}
								</Link>
							);
						})}
					</nav>
				</div>

				<div className="px-4 py-5 border-t border-[var(--border-subtle)]">
					<nav className="space-y-1">
						{BOTTOM_MENU.map((item) => {
							const active = pathname === item.href;
							return (
								<Link
									key={item.href}
									href={item.href}
									className={`flex items-center gap-3.5 px-4 py-3 rounded-lg text-base font-medium transition-all ${
										active
											? 'bg-[var(--accent-cyan)]/10 text-[var(--accent-cyan)]'
											: 'text-red-400 hover:text-red-300 hover:bg-red-400/5'
									}`}
								>
									<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
										<path d={item.icon} />
									</svg>
									{item.label}
								</Link>
							);
						})}
					</nav>
				</div>
			</aside>

			{/* Main content */}
			<main className="flex-1 ml-72">
				<div className="max-w-6xl mx-auto px-12 py-16">
					{children}
				</div>
			</main>
		</div>
	);
}
