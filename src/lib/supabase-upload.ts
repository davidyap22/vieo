import {supabase, BUCKET} from './supabase';

/** Upload a buffer to Supabase Storage and return the public URL */
export async function uploadFile(
	path: string,
	fileBuffer: Buffer,
	contentType: string,
): Promise<string> {
	const {error} = await supabase.storage
		.from(BUCKET)
		.upload(path, fileBuffer, {contentType, upsert: true});

	if (error) throw new Error(`Supabase upload failed: ${error.message}`);

	const {data} = supabase.storage.from(BUCKET).getPublicUrl(path);
	return data.publicUrl;
}

/** Download a remote file and upload to Supabase, return public URL */
export async function uploadFromUrl(
	path: string,
	remoteUrl: string,
): Promise<string> {
	const res = await fetch(remoteUrl);
	if (!res.ok) throw new Error(`Failed to download: ${remoteUrl}`);

	const buffer = Buffer.from(await res.arrayBuffer());
	const contentType = res.headers.get('content-type') || 'image/png';

	return uploadFile(path, buffer, contentType);
}

/** Upload a local file (by path) to Supabase */
export async function uploadLocalFile(
	storagePath: string,
	localPath: string,
	contentType: string,
): Promise<string> {
	const {readFile} = await import('fs/promises');
	const buffer = await readFile(localPath);
	return uploadFile(storagePath, Buffer.from(buffer), contentType);
}
