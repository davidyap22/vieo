'use client';

import {useCallback, useEffect, useRef, useState} from 'react';

const TARGET_RATIO = 9 / 16; // width / height

interface CropBox {
	x: number;
	y: number;
	w: number;
	h: number;
}

interface Props {
	imageUrl: string;
	originalFile: File;
	onCrop: (croppedFile: File) => void;
	onCancel: () => void;
}

export default function AspectCropper({imageUrl, originalFile, onCrop, onCancel}: Props) {
	const containerRef = useRef<HTMLDivElement>(null);
	const imgRef = useRef<HTMLImageElement>(null);

	const [natW, setNatW] = useState(0);
	const [natH, setNatH] = useState(0);
	const [dispW, setDispW] = useState(0);
	const [dispH, setDispH] = useState(0);
	const [dispX, setDispX] = useState(0);
	const [dispY, setDispY] = useState(0);

	const [crop, setCrop] = useState<CropBox>({x: 0, y: 0, w: 0, h: 0});

	const dragRef = useRef<{type: 'move' | 'nw' | 'ne' | 'sw' | 'se'; startMx: number; startMy: number; startCrop: CropBox} | null>(null);

	const recompute = useCallback(() => {
		const container = containerRef.current;
		const img = imgRef.current;
		if (!container || !img || !img.naturalWidth) return;

		const nw = img.naturalWidth;
		const nh = img.naturalHeight;
		setNatW(nw);
		setNatH(nh);

		const cw = container.clientWidth;
		const ch = container.clientHeight;
		const scale = Math.min(cw / nw, ch / nh);
		const dw = nw * scale;
		const dh = nh * scale;
		setDispW(dw);
		setDispH(dh);
		setDispX((cw - dw) / 2);
		setDispY((ch - dh) / 2);

		return {nw, nh};
	}, []);

	const autoCrop = useCallback((nw: number, nh: number) => {
		const imgRatio = nw / nh;
		let cropW: number, cropH: number;
		if (imgRatio > TARGET_RATIO) {
			cropH = nh;
			cropW = nh * TARGET_RATIO;
		} else {
			cropW = nw;
			cropH = nw / TARGET_RATIO;
		}
		setCrop({
			x: (nw - cropW) / 2,
			y: (nh - cropH) / 2,
			w: cropW,
			h: cropH,
		});
	}, []);

	const handleLoad = useCallback(() => {
		const dims = recompute();
		if (dims) autoCrop(dims.nw, dims.nh);
	}, [recompute, autoCrop]);

	useEffect(() => {
		const onResize = () => recompute();
		window.addEventListener('resize', onResize);
		return () => window.removeEventListener('resize', onResize);
	}, [recompute]);

	const toDisp = useCallback((val: number) => {
		if (!natW || !dispW) return 0;
		return val * (dispW / natW);
	}, [natW, dispW]);

	const toNat = useCallback((val: number) => {
		if (!natW || !dispW) return 0;
		return val * (natW / dispW);
	}, [natW, dispW]);

	const clampCrop = useCallback((c: CropBox): CropBox => {
		let {x, y, w, h} = c;
		w = Math.max(30, Math.min(w, natW));
		h = w / TARGET_RATIO;
		if (h > natH) {
			h = natH;
			w = h * TARGET_RATIO;
		}
		x = Math.max(0, Math.min(x, natW - w));
		y = Math.max(0, Math.min(y, natH - h));
		return {x, y, w, h};
	}, [natW, natH]);

	const handlePointerDown = useCallback((type: 'move' | 'nw' | 'ne' | 'sw' | 'se', e: React.PointerEvent) => {
		e.preventDefault();
		e.stopPropagation();
		(e.target as HTMLElement).setPointerCapture(e.pointerId);
		dragRef.current = {type, startMx: e.clientX, startMy: e.clientY, startCrop: {...crop}};
	}, [crop]);

	const handlePointerMove = useCallback((e: React.PointerEvent) => {
		if (!dragRef.current) return;
		const {type, startMx, startMy, startCrop} = dragRef.current;
		const dx = toNat(e.clientX - startMx);
		const dy = toNat(e.clientY - startMy);

		if (type === 'move') {
			setCrop(clampCrop({...startCrop, x: startCrop.x + dx, y: startCrop.y + dy}));
			return;
		}

		let newW = startCrop.w;
		let newX = startCrop.x;
		let newY = startCrop.y;

		if (type === 'se') {
			newW = startCrop.w + dx;
		} else if (type === 'sw') {
			newW = startCrop.w - dx;
			newX = startCrop.x + dx;
		} else if (type === 'ne') {
			newW = startCrop.w + dx;
			const newH = newW / TARGET_RATIO;
			newY = startCrop.y - (newH - startCrop.h);
		} else if (type === 'nw') {
			newW = startCrop.w - dx;
			const newH = newW / TARGET_RATIO;
			newX = startCrop.x + dx;
			newY = startCrop.y - (newH - startCrop.h);
		}

		const newH = newW / TARGET_RATIO;
		setCrop(clampCrop({x: newX, y: newY, w: newW, h: newH}));
	}, [toNat, clampCrop]);

	const handlePointerUp = useCallback(() => {
		dragRef.current = null;
	}, []);

	const applyCrop = useCallback(async () => {
		const img = imgRef.current;
		if (!img) return;

		const canvas = document.createElement('canvas');
		canvas.width = Math.round(crop.w);
		canvas.height = Math.round(crop.h);
		const ctx = canvas.getContext('2d')!;
		ctx.drawImage(img, crop.x, crop.y, crop.w, crop.h, 0, 0, canvas.width, canvas.height);

		const blob = await new Promise<Blob>((resolve) =>
			canvas.toBlob((b) => resolve(b!), 'image/png'),
		);
		const name = originalFile.name.replace(/\.[^.]+$/, '') + '-cropped.png';
		const file = new File([blob], name, {type: 'image/png'});
		onCrop(file);
	}, [crop, originalFile, onCrop]);

	const cd = {
		x: toDisp(crop.x),
		y: toDisp(crop.y),
		w: toDisp(crop.w),
		h: toDisp(crop.h),
	};

	const handleStyle = 'w-3 h-3 bg-white border-2 border-[var(--accent-violet)] rounded-sm absolute z-20';

	return (
		<div className="flex flex-col items-center gap-4 w-full h-full">
			<div className="text-center">
				<p className="text-xs text-[var(--text-secondary)]">
					Drag to move &middot; corners to resize &middot; locked to 9:16
				</p>
			</div>

			<div
				ref={containerRef}
				className="relative flex-1 w-full select-none overflow-hidden"
				onPointerMove={handlePointerMove}
				onPointerUp={handlePointerUp}
			>
				<img
					ref={imgRef}
					src={imageUrl}
					alt="Crop source"
					onLoad={handleLoad}
					className="absolute"
					draggable={false}
					style={{left: dispX, top: dispY, width: dispW || 'auto', height: dispH || 'auto'}}
				/>

				{/* Dark overlay outside crop — 4 rects */}
				{dispW > 0 && (
					<>
						<div className="absolute bg-black/60 pointer-events-none" style={{left: dispX, top: dispY, width: dispW, height: cd.y}} />
						<div className="absolute bg-black/60 pointer-events-none" style={{left: dispX, top: dispY + cd.y + cd.h, width: dispW, height: dispH - cd.y - cd.h}} />
						<div className="absolute bg-black/60 pointer-events-none" style={{left: dispX, top: dispY + cd.y, width: cd.x, height: cd.h}} />
						<div className="absolute bg-black/60 pointer-events-none" style={{left: dispX + cd.x + cd.w, top: dispY + cd.y, width: dispW - cd.x - cd.w, height: cd.h}} />
					</>
				)}

				{/* Crop box */}
				{dispW > 0 && (
					<div
						className="absolute border-2 border-white/80 cursor-move z-10"
						style={{left: dispX + cd.x, top: dispY + cd.y, width: cd.w, height: cd.h}}
						onPointerDown={(e) => handlePointerDown('move', e)}
					>
						{/* Rule of thirds */}
						<div className="absolute inset-0 pointer-events-none">
							<div className="absolute left-1/3 top-0 bottom-0 w-px bg-white/20" />
							<div className="absolute left-2/3 top-0 bottom-0 w-px bg-white/20" />
							<div className="absolute top-1/3 left-0 right-0 h-px bg-white/20" />
							<div className="absolute top-2/3 left-0 right-0 h-px bg-white/20" />
						</div>

						{/* Corner handles */}
						<div className={`${handleStyle} -top-1.5 -left-1.5 cursor-nw-resize`} onPointerDown={(e) => handlePointerDown('nw', e)} />
						<div className={`${handleStyle} -top-1.5 -right-1.5 cursor-ne-resize`} onPointerDown={(e) => handlePointerDown('ne', e)} />
						<div className={`${handleStyle} -bottom-1.5 -left-1.5 cursor-sw-resize`} onPointerDown={(e) => handlePointerDown('sw', e)} />
						<div className={`${handleStyle} -bottom-1.5 -right-1.5 cursor-se-resize`} onPointerDown={(e) => handlePointerDown('se', e)} />
					</div>
				)}
			</div>

			<div className="flex items-center gap-3 shrink-0 pb-2">
				<button
					onClick={onCancel}
					className="px-4 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)] text-xs font-medium hover:text-[var(--text-primary)] transition-colors"
				>
					Cancel
				</button>
				<button
					onClick={applyCrop}
					className="px-4 py-2 rounded-lg bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-violet)] text-white text-xs font-medium hover:opacity-90 transition-opacity"
				>
					Apply Crop
				</button>
			</div>
		</div>
	);
}
