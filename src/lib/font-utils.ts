/** Detect if text is primarily CJK (Chinese/Japanese/Korean) */
export function isCJK(text: string): boolean {
	const cjk = text.match(/[\u4e00-\u9fff\u3400-\u4dbf\u3000-\u303f\uff00-\uffef]/g);
	return (cjk?.length ?? 0) / Math.max(text.replace(/\s/g, '').length, 1) > 0.3;
}

/** Return appropriate font family based on text content */
export function autoFont(text: string): string {
	return isCJK(text)
		? '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif'
		: '"Inter", "Helvetica Neue", Arial, sans-serif';
}

/** Return appropriate font family for serif style */
export function autoSerifFont(text: string): string {
	return isCJK(text)
		? '"Noto Serif SC", "STSong", "SimSun", serif'
		: '"Georgia", "Times New Roman", serif';
}

/** Return appropriate letterSpacing based on text content */
export function autoSpacing(text: string, cjkSpacing = '0.15em', enSpacing = '0.02em'): string {
	return isCJK(text) ? cjkSpacing : enSpacing;
}

/** Auto-scale fontSize to fit within a container width */
export function autoFontSize(text: string, baseFontSize: number, maxWidthPx: number): number {
	if (!text) return baseFontSize;
	const charWidth = isCJK(text) ? 1.0 : 0.55;
	const estimatedWidth = text.length * charWidth * baseFontSize;
	if (estimatedWidth <= maxWidthPx) return baseFontSize;
	return Math.max(14, Math.round(maxWidthPx / (text.length * charWidth)));
}
