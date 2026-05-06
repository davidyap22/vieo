/**
 * Extract emphasis keywords from transcript using Claude API.
 * Auto-detects Electron IPC vs Web fetch.
 */

export async function extractKeywords(text: string): Promise<string[]> {
	if (typeof window !== 'undefined' && window.electronAPI?.extractKeywords) {
		const result = await window.electronAPI.extractKeywords(text);
		if (!result.success) {
			throw new Error(result.error || 'Keyword extraction failed');
		}
		return result.data as string[];
	}

	// Web fallback
	const res = await fetch('/api/keywords', {
		method: 'POST',
		headers: {'Content-Type': 'application/json'},
		body: JSON.stringify({text}),
	});

	if (!res.ok) {
		const data = await res.json().catch(() => ({}));
		throw new Error(data.error || `Server error ${res.status}`);
	}

	return res.json();
}
