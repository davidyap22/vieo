const FONT_MAP: Record<string, string> = {
	inter: '"Inter", "Noto Sans SC", "PingFang SC", sans-serif',
	notoSerif: '"Noto Serif SC", "STSong", serif',
	notoSans: '"Noto Sans SC", "PingFang SC", sans-serif',
	mono: '"JetBrains Mono", "SF Mono", monospace',
};

/** Shared base style for all effect components */
export function baseStyle(
	fontSize: number,
	color: string,
	strokeWidth?: number,
	strokeColor?: string,
	extra?: {
		fontFamily?: string;
		fontWeight?: number;
		fontStyle?: 'normal' | 'italic';
		textDecoration?: 'none' | 'underline';
		letterSpacing?: number;
		textAlign?: 'left' | 'center' | 'right';
		shadowBlur?: number;
		shadowColor?: string;
	},
): React.CSSProperties {
	const resolvedFont = extra?.fontFamily
		? (FONT_MAP[extra.fontFamily] ?? FONT_MAP.inter)
		: FONT_MAP.inter;

	const shadowBlur = extra?.shadowBlur ?? 12;
	const shadowColorVal = extra?.shadowColor ?? 'rgba(0,0,0,0.8)';

	return {
		fontSize,
		fontWeight: extra?.fontWeight ?? 900,
		fontFamily: resolvedFont,
		fontStyle: extra?.fontStyle ?? 'normal',
		textDecoration: extra?.textDecoration ?? 'none',
		letterSpacing: extra?.letterSpacing != null ? `${extra.letterSpacing}px` : undefined,
		textAlign: extra?.textAlign ?? 'center',
		color,
		display: 'inline-block',
		...(strokeWidth && strokeColor
			? {
					WebkitTextStroke: `${strokeWidth}px ${strokeColor}`,
					paintOrder: 'stroke fill' as const,
				}
			: {}),
		textShadow: `0 4px ${shadowBlur}px ${shadowColorVal}`,
	};
}
