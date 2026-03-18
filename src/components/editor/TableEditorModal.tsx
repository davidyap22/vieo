'use client';

import {useState, useEffect, useCallback} from 'react';

interface TableEditorModalProps {
	headers: string;
	data: string;
	onSave: (headers: string, data: string) => void;
	onClose: () => void;
}

function parseTable(headers: string, data: string) {
	const cols = headers.split(',').map((h) => h.trim());
	const rows = data
		.split('\n')
		.filter((line) => line.trim())
		.map((line) => line.split('|').map((cell) => cell.trim()));
	return {cols, rows};
}

function serializeTable(cols: string[], rows: string[][]) {
	const headers = cols.join(',');
	const data = rows.map((row) => row.join('|')).join('\n');
	return {headers, data};
}

export function TableEditorModal({headers, data, onSave, onClose}: TableEditorModalProps) {
	const [cols, setCols] = useState<string[]>([]);
	const [rows, setRows] = useState<string[][]>([]);
	const [importOpen, setImportOpen] = useState(false);
	const [importText, setImportText] = useState('');

	useEffect(() => {
		const parsed = parseTable(headers, data);
		setCols(parsed.cols);
		setRows(parsed.rows.map((row) => {
			const padded = [...row];
			while (padded.length < parsed.cols.length) padded.push('');
			return padded.slice(0, parsed.cols.length);
		}));
	}, []);

	const updateCell = useCallback((rowIdx: number, colIdx: number, value: string) => {
		setRows((prev) => prev.map((row, i) => i === rowIdx ? row.map((cell, j) => j === colIdx ? value : cell) : row));
	}, []);

	const updateHeader = useCallback((colIdx: number, value: string) => {
		setCols((prev) => prev.map((col, i) => i === colIdx ? value : col));
	}, []);

	const addRow = useCallback(() => {
		setRows((prev) => [...prev, Array(cols.length).fill('')]);
	}, [cols.length]);

	const removeRow = useCallback((idx: number) => {
		setRows((prev) => prev.filter((_, i) => i !== idx));
	}, []);

	const addColumn = useCallback(() => {
		setCols((prev) => [...prev, `列 ${prev.length + 1}`]);
		setRows((prev) => prev.map((row) => [...row, '']));
	}, []);

	const removeColumn = useCallback((idx: number) => {
		setCols((prev) => prev.filter((_, i) => i !== idx));
		setRows((prev) => prev.map((row) => row.filter((_, i) => i !== idx)));
	}, []);

	const handleImport = useCallback(() => {
		const lines = importText.trim().split('\n').filter((l) => l.trim());
		if (lines.length === 0) return;
		// Auto-detect delimiter: tab, comma, or pipe
		const firstLine = lines[0];
		const delimiter = firstLine.includes('\t') ? '\t' : firstLine.includes(',') ? ',' : '|';
		const parsedRows = lines.map((line) => line.split(delimiter).map((c) => c.trim()));
		// First row = headers, rest = data
		const newCols = parsedRows[0];
		const newRows = parsedRows.slice(1).map((row) => {
			const padded = [...row];
			while (padded.length < newCols.length) padded.push('');
			return padded.slice(0, newCols.length);
		});
		setCols(newCols);
		setRows(newRows.length > 0 ? newRows : [Array(newCols.length).fill('')]);
		setImportOpen(false);
		setImportText('');
	}, [importText]);

	const handleSave = () => {
		const {headers: h, data: d} = serializeTable(cols, rows);
		onSave(h, d);
		onClose();
	};

	return (
		<div className="fixed inset-0 z-[9999] flex items-center justify-center" onClick={onClose}>
			{/* Backdrop */}
			<div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

			{/* Modal */}
			<div
				className="relative bg-[var(--bg-primary)] border border-[var(--border-subtle)] rounded-2xl shadow-2xl w-[90vw] max-w-[1200px] max-h-[85vh] flex flex-col"
				onClick={(e) => e.stopPropagation()}
			>
				{/* Header */}
				<div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-subtle)]">
					<h2 className="text-base font-semibold text-[var(--text-primary)]">表格编辑器</h2>
					<div className="flex items-center gap-3">
						<button
							onClick={() => setImportOpen(true)}
							className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--accent-cyan)]/10 border border-[var(--accent-cyan)]/30 text-[var(--accent-cyan)] hover:bg-[var(--accent-cyan)]/20 transition-colors"
						>
							Import Data
						</button>
						<button
							onClick={addColumn}
							className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
						>
							+ 添加列
						</button>
						<button
							onClick={addRow}
							className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
						>
							+ 添加行
						</button>
						<button
							onClick={onClose}
							className="p-1.5 rounded-lg hover:bg-[var(--bg-secondary)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
						>
							<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
								<path d="M18 6L6 18M6 6l12 12" />
							</svg>
						</button>
					</div>
				</div>

				{/* Import overlay */}
				{importOpen && (
					<div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl" onClick={() => setImportOpen(false)}>
						<div className="absolute inset-0 bg-black/50 rounded-2xl" />
						<div className="relative bg-[var(--bg-primary)] border border-[var(--border-subtle)] rounded-xl shadow-2xl w-[600px] max-h-[70vh] flex flex-col p-5" onClick={(e) => e.stopPropagation()}>
							<h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">Import Data</h3>
							<p className="text-[11px] text-[var(--text-muted)] mb-3">
								粘贴 CSV、TSV 或用 | 分隔的数据。第一行为列标题。自动检测分隔符（Tab / 逗号 / 竖线）。
							</p>
							<textarea
								value={importText}
								onChange={(e) => setImportText(e.target.value)}
								placeholder={"Name,Age,City\nAlice,30,New York\nBob,25,London"}
								className="flex-1 min-h-[200px] bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-xs text-[var(--text-primary)] font-mono outline-none focus:border-[var(--accent-cyan)] resize-none"
							/>
							<div className="flex items-center justify-end gap-3 mt-4">
								<button
									onClick={() => setImportOpen(false)}
									className="px-4 py-2 rounded-lg text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
								>
									取消
								</button>
								<button
									onClick={handleImport}
									disabled={!importText.trim()}
									className="px-5 py-2 rounded-lg text-xs font-semibold bg-[var(--accent-cyan)] text-black hover:opacity-90 transition-opacity disabled:opacity-40"
								>
									导入
								</button>
							</div>
						</div>
					</div>
				)}

				{/* Table */}
				<div className="flex-1 overflow-auto p-4">
					<table className="w-full border-collapse text-sm">
						<thead>
							<tr>
								<th className="w-8 p-1 text-[10px] text-[var(--text-muted)]">#</th>
								{cols.map((col, ci) => (
									<th key={ci} className="p-1">
										<div className="flex items-center gap-1">
											<input
												type="text"
												value={col}
												onChange={(e) => updateHeader(ci, e.target.value)}
												className="w-full bg-white border border-[var(--accent-violet)]/30 rounded px-2 py-1.5 text-xs font-semibold text-black text-center outline-none focus:border-[var(--accent-violet)]"
											/>
											{cols.length > 1 && (
												<button
													onClick={() => removeColumn(ci)}
													className="shrink-0 p-0.5 rounded text-[var(--text-muted)] hover:text-red-400 transition-colors"
													title="删除列"
												>
													<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
														<path d="M18 6L6 18M6 6l12 12" />
													</svg>
												</button>
											)}
										</div>
									</th>
								))}
								<th className="w-8"></th>
							</tr>
						</thead>
						<tbody>
							{rows.map((row, ri) => (
								<tr key={ri} className={ri % 2 === 0 ? '' : 'bg-[var(--bg-secondary)]/30'}>
									<td className="p-1 text-center text-[10px] text-[var(--text-muted)] font-mono">{ri + 1}</td>
									{row.map((cell, ci) => (
										<td key={ci} className="p-1">
											<input
												type="text"
												value={cell}
												onChange={(e) => updateCell(ri, ci, e.target.value)}
												className="w-full bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded px-2 py-1.5 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent-violet)] transition-colors"
											/>
										</td>
									))}
									<td className="p-1">
										{rows.length > 1 && (
											<button
												onClick={() => removeRow(ri)}
												className="p-1 rounded text-[var(--text-muted)] hover:text-red-400 transition-colors"
												title="删除行"
											>
												<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
													<path d="M18 6L6 18M6 6l12 12" />
												</svg>
											</button>
										)}
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>

				{/* Footer */}
				<div className="flex items-center justify-between px-6 py-4 border-t border-[var(--border-subtle)]">
					<span className="text-[11px] text-[var(--text-muted)]">
						{cols.length} 列 × {rows.length} 行
					</span>
					<div className="flex items-center gap-3">
						<button
							onClick={onClose}
							className="px-4 py-2 rounded-lg text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
						>
							取消
						</button>
						<button
							onClick={handleSave}
							className="px-5 py-2 rounded-lg text-xs font-semibold bg-[var(--accent-violet)] text-white hover:opacity-90 transition-opacity"
						>
							保存
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}
