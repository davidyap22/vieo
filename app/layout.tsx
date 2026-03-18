import type {Metadata} from 'next';
import './globals.css';

export const metadata: Metadata = {
	title: 'Seavi — AI Video Editing',
	description:
		'Seavi — Transform raw footage into polished content with AI-powered editing. Upload, enhance, deliver.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
	return (
		<html lang="en">
			<body>{children}</body>
		</html>
	);
}
