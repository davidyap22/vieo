import Link from 'next/link';
import Image from 'next/image';

export function Footer() {
	return (
		<footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-primary)]">
			<div className="max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row items-center justify-between gap-6">
				<Image
					src="/logo/seavi.webp"
					alt="Seavi"
					width={80}
					height={24}
					className="h-6 w-auto"
				/>

				<div className="flex items-center gap-6 text-xs text-[var(--text-muted)]">
					<Link href="#" className="hover:text-[var(--text-secondary)] transition-colors">
						Privacy
					</Link>
					<Link href="#" className="hover:text-[var(--text-secondary)] transition-colors">
						Terms
					</Link>
					<span>&copy; {new Date().getFullYear()} Seavi</span>
				</div>
			</div>
		</footer>
	);
}
