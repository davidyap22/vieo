import Link from 'next/link';
import Image from 'next/image';

const columns = [
	{
		title: 'Product',
		links: [
			{label: 'Studio', href: '/studio'},
			{label: 'AI Subtitle', href: '/subtitle'},
			{label: 'Effect Designer', href: '/sub-effect-pro'},
			{label: 'Library', href: '/library'},
		],
	},
	{
		title: 'Resources',
		links: [
			{label: 'Documentation', href: '#'},
			{label: 'Blog', href: '#'},
			{label: 'Use Cases', href: '#'},
			{label: 'Changelog', href: '#'},
		],
	},
	{
		title: 'Company',
		links: [
			{label: 'About', href: '#'},
			{label: 'Contact', href: '#'},
			{label: 'Privacy Policy', href: '#'},
			{label: 'Terms of Service', href: '#'},
		],
	},
];

export function Footer() {
	return (
		<footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-primary)]">
			<div className="max-w-7xl mx-auto px-6 py-16">
				<div className="grid grid-cols-2 md:grid-cols-4 gap-10">
					{/* Brand column */}
					<div className="col-span-2 md:col-span-1">
						<Image
							src="/logo/seavi.webp"
							alt="Seavi"
							width={100}
							height={30}
							className="h-7 w-auto mb-4"
						/>
						<p className="text-xs text-[var(--text-muted)] leading-relaxed max-w-[220px]">
							AI video editor for talking-head videos, podcast clips, and short-form content.
						</p>
					</div>

					{/* Link columns */}
					{columns.map((col) => (
						<div key={col.title}>
							<h4 className="text-xs font-semibold text-[var(--text-primary)] uppercase tracking-widest mb-4">
								{col.title}
							</h4>
							<ul className="space-y-2.5">
								{col.links.map((link) => (
									<li key={link.label}>
										<Link
											href={link.href}
											className="text-xs text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors"
										>
											{link.label}
										</Link>
									</li>
								))}
							</ul>
						</div>
					))}
				</div>

				<div className="mt-12 pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-4">
					<span className="text-xs text-[var(--text-muted)]">
						&copy; {new Date().getFullYear()} Seavi. All rights reserved.
					</span>
					<div className="flex items-center gap-5 text-xs text-[var(--text-muted)]">
						<Link href="#" className="hover:text-[var(--text-secondary)] transition-colors">Privacy</Link>
						<Link href="#" className="hover:text-[var(--text-secondary)] transition-colors">Terms</Link>
						<Link href="#" className="hover:text-[var(--text-secondary)] transition-colors">Security</Link>
					</div>
				</div>
			</div>
		</footer>
	);
}
