import type {Metadata} from 'next';
import './globals.css';

export const metadata: Metadata = {
	title: 'Seavi — AI Video Editor for Talking-Head Videos, Subtitles & Short-Form Content',
	description:
		'Seavi is an AI video editor for creators. Auto-generate cinematic subtitles, smart-crop for TikTok/Reels/YouTube, clean audio, trim pauses, and export in minutes. Free to start.',
	openGraph: {
		title: 'Seavi — AI Video Editor for Talking-Head Videos & Subtitles',
		description:
			'Auto-generate cinematic subtitles, smart-crop for social platforms, clean audio, and export — all powered by AI.',
		siteName: 'Seavi',
		type: 'website',
	},
	twitter: {
		card: 'summary_large_image',
		title: 'Seavi — AI Video Editor',
		description:
			'AI-powered video editing: cinematic subtitles, smart crop, audio cleanup, and fast export.',
	},
};

const jsonLd = {
	'@context': 'https://schema.org',
	'@graph': [
		{
			'@type': 'WebSite',
			name: 'Seavi',
			alternateName: 'Seavi AI Video Editor',
			url: 'https://seavi.app',
		},
		{
			'@type': 'Organization',
			name: 'Seavi',
			url: 'https://seavi.app',
			logo: 'https://seavi.app/logo/seavi.webp',
			description:
				'AI video editing platform for talking-head videos, podcast clips, and short-form content.',
		},
	],
};

export default function RootLayout({children}: {children: React.ReactNode}) {
	return (
		<html lang="en">
			<head>
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{__html: JSON.stringify(jsonLd)}}
				/>
			</head>
			<body>{children}</body>
		</html>
	);
}
