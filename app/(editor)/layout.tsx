import {Navbar} from '@/components/layout/Navbar';

export default function EditorLayout({children}: {children: React.ReactNode}) {
	return (
		<>
			<Navbar />
			<main>{children}</main>
		</>
	);
}
