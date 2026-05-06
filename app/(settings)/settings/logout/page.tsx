'use client';

import {useRouter} from 'next/navigation';

export default function LogoutPage() {
	const router = useRouter();

	return (
		<div>
			<h1 className="text-2xl font-bold mb-2" style={{fontFamily: 'Syne, sans-serif'}}>Log Out</h1>
			<p className="text-[var(--text-muted)] text-sm mb-8">Are you sure you want to log out?</p>

			<div className="feature-card p-6 flex items-center gap-4">
				<button
					onClick={() => router.push('/')}
					className="px-5 py-2.5 rounded-lg bg-red-500 text-white text-sm font-medium hover:bg-red-600 transition-colors"
				>
					Log Out
				</button>
				<button
					onClick={() => router.back()}
					className="px-5 py-2.5 rounded-lg border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-secondary)] hover:border-[var(--text-muted)] transition-colors"
				>
					Cancel
				</button>
			</div>
		</div>
	);
}
