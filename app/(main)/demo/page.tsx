'use client';

import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {UploadZone} from '@/components/video/UploadZone';

export default function DemoPage() {
	const router = useRouter();
	const [step, setStep] = useState<'upload' | 'done'>('upload');

	return (
		<section className="min-h-screen flex items-center justify-center px-6 pt-24 pb-16">
			<div className="w-full max-w-2xl">
				<div className="text-center mb-12">
					<h1
						className="text-4xl sm:text-5xl font-bold tracking-tight mb-4"
						style={{fontFamily: 'Syne, sans-serif'}}
					>
						{step === 'upload' ? 'Upload your footage' : 'Your video is ready'}
					</h1>
					<p className="text-[var(--text-secondary)] text-lg">
						{step === 'upload'
							? 'Drop a video and watch AI work its magic.'
							: 'AI processing complete. Preview your enhanced video.'}
					</p>
				</div>

				{step === 'upload' ? (
					<UploadZone
						onComplete={() => {
							setStep('done');
							setTimeout(() => router.push('/preview'), 800);
						}}
					/>
				) : (
					<div className="text-center">
						<div className="w-16 h-16 mx-auto mb-6 rounded-full bg-[var(--accent-cyan)]/10 flex items-center justify-center">
							<svg
								width="28"
								height="28"
								viewBox="0 0 24 24"
								fill="none"
								stroke="var(--accent-cyan)"
								strokeWidth="2.5"
								strokeLinecap="round"
								strokeLinejoin="round"
							>
								<polyline points="20 6 9 17 4 12" />
							</svg>
						</div>
						<p className="text-sm text-[var(--text-muted)]">Redirecting to preview...</p>
					</div>
				)}
			</div>
		</section>
	);
}
