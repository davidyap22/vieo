'use client';

import {useState} from 'react';

interface UserApiKey {
	id: string;
	name: string;
	key: string;
	createdDate: string;
}

function maskKey(key: string) {
	if (!key) return '';
	const visible = key.slice(0, 8);
	return visible + '\u2022'.repeat(28);
}

function formatDate(iso: string) {
	if (!iso) return '-';
	const d = new Date(iso);
	return d.toISOString().replace('T', ' ').slice(0, 19);
}

function generateKey() {
	const chars = 'abcdef0123456789';
	let key = 'sk-seavi-';
	for (let i = 0; i < 32; i++) key += chars[Math.floor(Math.random() * chars.length)];
	return key;
}

export default function ApiKeysPage() {
	const [keys, setKeys] = useState<UserApiKey[]>([
		{id: '1', name: 'Default', key: 'sk-seavi-a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4', createdDate: '2026-04-20T10:30:00Z'},
	]);
	const [copied, setCopied] = useState<string | null>(null);
	const [showCreate, setShowCreate] = useState(false);
	const [newName, setNewName] = useState('');

	const handleCopy = (key: string, id: string) => {
		navigator.clipboard.writeText(key);
		setCopied(id);
		setTimeout(() => setCopied(null), 2000);
	};

	const handleCreate = () => {
		if (!newName.trim()) return;
		const newKey: UserApiKey = {
			id: Date.now().toString(),
			name: newName.trim(),
			key: generateKey(),
			createdDate: new Date().toISOString(),
		};
		setKeys((prev) => [...prev, newKey]);
		setNewName('');
		setShowCreate(false);
	};

	const handleDelete = (id: string) => {
		setKeys((prev) => prev.filter((k) => k.id !== id));
	};

	return (
		<div>
			<div className="flex items-center justify-between mb-10">
				<div>
					<h1 className="text-3xl font-bold mb-2" style={{fontFamily: 'Syne, sans-serif'}}>API Keys</h1>
					<p className="text-[var(--text-muted)] text-base">Your API keys for accessing Seavi services programmatically.</p>
				</div>
				<button
					onClick={() => setShowCreate(true)}
					className="flex items-center gap-2.5 px-6 py-3 rounded-lg bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white text-base font-medium hover:opacity-90 transition-opacity"
				>
					<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
						<path d="M12 5v14M5 12h14" />
					</svg>
					Create New Key
				</button>
			</div>

			{showCreate && (
				<div className="feature-card p-6 mb-8">
					<h3 className="text-base font-semibold text-[var(--text-primary)] mb-5">Create New API Key</h3>
					<div className="mb-5">
						<input
							type="text"
							value={newName}
							onChange={(e) => setNewName(e.target.value)}
							placeholder="Key name (e.g. My App, Production)"
							className="w-full max-w-md rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] px-5 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[var(--accent-cyan)]"
							autoFocus
							onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
						/>
					</div>
					<div className="flex gap-3">
						<button
							onClick={() => {setShowCreate(false); setNewName('');}}
							className="px-5 py-2.5 rounded-lg border border-[var(--border-subtle)] text-base text-[var(--text-secondary)] hover:border-[var(--text-muted)] transition-colors"
						>
							Cancel
						</button>
						<button
							onClick={handleCreate}
							disabled={!newName.trim()}
							className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white text-base font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
						>
							Create
						</button>
					</div>
				</div>
			)}

			<div className="feature-card overflow-hidden">
				<table className="w-full">
					<thead>
						<tr className="border-b border-[var(--border-subtle)]">
							<th className="text-left text-sm font-medium text-[var(--text-muted)] uppercase tracking-wider px-6 py-4">Name</th>
							<th className="text-left text-sm font-medium text-[var(--text-muted)] uppercase tracking-wider px-6 py-4">Key</th>
							<th className="text-left text-sm font-medium text-[var(--text-muted)] uppercase tracking-wider px-6 py-4">Created Date</th>
							<th className="text-right text-sm font-medium text-[var(--text-muted)] uppercase tracking-wider px-6 py-4">Actions</th>
						</tr>
					</thead>
					<tbody>
						{keys.map((item) => (
							<tr key={item.id} className="border-b border-[var(--border-subtle)] last:border-0 hover:bg-white/[0.02] transition-colors">
								<td className="px-6 py-5">
									<span className="text-base font-medium text-[var(--text-primary)]">{item.name}</span>
								</td>
								<td className="px-6 py-5">
									<div className="flex items-center gap-3">
										<span className="text-base font-mono text-[var(--text-muted)]">{maskKey(item.key)}</span>
										<button
											onClick={() => handleCopy(item.key, item.id)}
											className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
											title="Copy to clipboard"
										>
											{copied === item.id ? (
												<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-green-400">
													<path d="M20 6L9 17l-5-5" />
												</svg>
											) : (
												<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
													<rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
													<path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
												</svg>
											)}
										</button>
									</div>
								</td>
								<td className="px-6 py-5">
									<span className="text-base text-[var(--text-muted)]">{formatDate(item.createdDate)}</span>
								</td>
								<td className="px-6 py-5">
									<div className="flex items-center gap-3 justify-end">
										<button
											onClick={() => handleDelete(item.id)}
											className="p-2 rounded-lg hover:bg-red-400/10 text-[var(--text-muted)] hover:text-red-400 transition-colors"
											title="Delete"
										>
											<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
												<path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
											</svg>
										</button>
									</div>
								</td>
							</tr>
						))}
						{keys.length === 0 && (
							<tr>
								<td colSpan={4} className="px-6 py-12 text-center text-base text-[var(--text-muted)]">
									No API keys yet. Create one to get started.
								</td>
							</tr>
						)}
					</tbody>
				</table>
			</div>
		</div>
	);
}
