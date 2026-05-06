import type {z} from 'zod';

/* ── Editor Config types ── */

export type EditorControlType =
	| 'upload'
	| 'slider'
	| 'number'
	| 'color'
	| 'select'
	| 'color-grid'
	| 'gradient-picker'
	| 'text'
	| 'textarea'
	| 'table-editor'
	| 'timecode'
	| 'videoTrim'
	| 'videoMute';

export interface EditorControl {
	type: EditorControlType;
	propKey: string;
	label: string;
	/** slider / number */
	min?: number;
	max?: number;
	step?: number;
	suffix?: string;
	/** upload: file accept type (default 'video/*') */
	accept?: string;
	/** select / color-grid / gradient-picker */
	options?: {value: string; label?: string}[];
	/** table-editor: prop key for the headers string */
	headersPropKey?: string;
	/** videoTrim: the propKey of the video URL to read duration from */
	videoPropKey?: string;
	/** videoTrim: propKey for the endAt value (seconds) */
	endPropKey?: string;
}

export interface EditorTab {
	id: string;
	label: string;
	icon: React.ReactNode;
	controls: EditorControl[];
	/** prop keys to reset and their default values */
	resetDefaults?: Record<string, unknown>;
}

export interface EditorPanel {
	id: string;
	label: string;
	icon: React.ReactNode;
	controls: EditorControl[];
	/** prop keys to reset and their default values */
	resetDefaults?: Record<string, unknown>;
}

export interface EditorConfig {
	tabs: EditorTab[];
	panels: EditorPanel[];
}

/* ── Template Definition ── */

export interface TemplateGroup {
	id: string;
	name: string;
	description: string;
	gradient: string;
	accent: string;
	icon?: string;
	cover?: string;
}

export interface TemplateDefinition<T extends z.ZodObject<z.ZodRawShape> = z.ZodObject<z.ZodRawShape>> {
	id: string;
	name: string;
	category: string;
	/** Group ID — templates with the same group are shown together */
	group?: string | string[];
	tags: string[];
	ratio: {width: number; height: number};
	fps: number;
	defaultDuration: number;
	schema: T;
	component: React.FC<z.infer<T>>;
	defaultProps: z.infer<T>;
	/** Prop keys that hold media URLs (for upload/URL resolution) */
	mediaFields: string[];
	editorConfig: EditorConfig;
	/** Optional: fully custom editor component (overrides generic editor) */
	editorComponent?: React.ComponentType<{templateId: string}>;
	/** Library card display */
	gradient?: string;
	accent?: string;
	/** Preview video URL shown on library card hover */
	previewVideo?: string;
	/** When set, total duration = sum of these prop values (in seconds × fps).
	 *  Only sums entries whose corresponding media field has a source uploaded.
	 *  Format: array of {durationProp, mediaProp} pairs. */
	durationFromClips?: {durationProp: string; mediaProp: string}[];
}
