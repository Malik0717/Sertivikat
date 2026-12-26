import React, { useEffect, useRef, useState } from 'react';
import { Crop, Loader2, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { StudioElement } from '../types/studio';
import { dataUrlToPngFile, loadEditableImage } from '../lib/bgRemover';
import { studioApi } from '../lib/api';

export type CropShape = 'rect' | 'square' | 'rounded' | 'circle' | 'oval';

interface FilterState {
  brightness: number; // 50..160
  contrast: number;   // 50..180
  saturate: number;   // 0..200
  grayscale: number;  // 0..100
  sepia: number;      // 0..100
  blur: number;       // 0..6
}

const DEFAULT_FILTERS: FilterState = {
  brightness: 100,
  contrast: 100,
  saturate: 100,
  grayscale: 0,
  sepia: 0,
  blur: 0,
};

interface ImageCropFilterModalProps {
  open: boolean;
  element: StudioElement | null;
  onClose: () => void;
  onApply: (patch: Partial<StudioElement>, message: string) => void;
}

function buildFilterString(f: FilterState): string {
  return `brightness(${f.brightness}%) contrast(${f.contrast}%) saturate(${f.saturate}%) grayscale(${f.grayscale}%) sepia(${f.sepia}%) blur(${f.blur}px)`;
}

function getOutputDimensions(
  shape: CropShape,
  natW: number,
  natH: number,
  maxSide: number
): { outW: number; outH: number } {
  if (shape === 'square' || shape === 'circle') {
    const s = Math.min(maxSide, Math.max(320, Math.min(natW, natH)));
    return { outW: Math.round(s), outH: Math.round(s) };
  }
  if (shape === 'oval') {
    const outW = Math.min(maxSide, Math.max(400, natW));
    return { outW: Math.round(outW), outH: Math.round(outW * 0.72) };
  }
  const scale = Math.min(1, maxSide / Math.max(natW, natH));
  return {
    outW: Math.max(64, Math.round(natW * scale)),
    outH: Math.max(64, Math.round(natH * scale)),
  };
}

function renderCroppedFiltered(
  img: HTMLImageElement,
  canvas: HTMLCanvasElement,
  shape: CropShape,
  zoom: number,
  panX: number, // normalized -1..1
  panY: number, // normalized -1..1
  filters: FilterState,
  maxSide: number
) {
  const natW = img.naturalWidth || 400;
  const natH = img.naturalHeight || 400;
  const { outW, outH } = getOutputDimensions(shape, natW, natH, maxSide);
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, outW, outH);
  ctx.save();

  // Clip shape mask
  if (shape === 'circle') {
    ctx.beginPath();
    ctx.arc(outW / 2, outH / 2, Math.min(outW, outH) / 2, 0, Math.PI * 2);
    ctx.clip();
  } else if (shape === 'oval') {
    ctx.beginPath();
    ctx.ellipse(outW / 2, outH / 2, outW / 2, outH / 2, 0, 0, Math.PI * 2);
    ctx.clip();
  } else if (shape === 'rounded') {
    const r = Math.min(outW, outH) * 0.14;
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.lineTo(outW - r, 0);
    ctx.quadraticCurveTo(outW, 0, outW, r);
    ctx.lineTo(outW, outH - r);
    ctx.quadraticCurveTo(outW, outH, outW - r, outH);
    ctx.lineTo(r, outH);
    ctx.quadraticCurveTo(0, outH, 0, outH - r);
    ctx.lineTo(0, r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.closePath();
    ctx.clip();
  }

  // Cover-fit image inside crop box * user zoom
  const baseScale = Math.max(outW / natW, outH / natH);
  const drawW = natW * baseScale * zoom;
  const drawH = natH * baseScale * zoom;
  const maxOffsetX = Math.max(0, (drawW - outW) / 2);
  const maxOffsetY = Math.max(0, (drawH - outH) / 2);
  const dx = (outW - drawW) / 2 + panX * maxOffsetX;
  const dy = (outH - drawH) / 2 + panY * maxOffsetY;

  ctx.filter = buildFilterString(filters);
  ctx.drawImage(img, dx, dy, drawW, drawH);
  ctx.restore();
}

export const ImageCropFilterModal: React.FC<ImageCropFilterModalProps> = ({
  open,
  element,
  onClose,
  onApply,
}) => {
  const sourceUrl = element?.originalSrc || element?.src || '';
  const [imgObj, setImgObj] = useState<HTMLImageElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState('');

  const [shape, setShape] = useState<CropShape>('rect');
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  const previewRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<{ startX: number; startY: number; basePanX: number; basePanY: number } | null>(null);

  useEffect(() => {
    if (!open || !element || !sourceUrl) return;
    let cancelled = false;
    setLoading(true);
    setError('');
    setShape('rect');
    setZoom(1);
    setPanX(0);
    setPanY(0);
    setFilters(DEFAULT_FILTERS);

    loadEditableImage(sourceUrl)
      .then((img) => {
        if (!cancelled) setImgObj(img);
      })
      .catch((err) => {
        if (!cancelled) {
          setImgObj(null);
          setError(err instanceof Error ? err.message : 'Gagal memuat gambar.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, element?.id, sourceUrl]);

  useEffect(() => {
    if (!open || !imgObj || !previewRef.current) return;
    try {
      renderCroppedFiltered(imgObj, previewRef.current, shape, zoom, panX, panY, filters, 680);
    } catch {
      setError('Gambar eksternal tidak dapat diproses langsung oleh browser.');
    }
  }, [open, imgObj, shape, zoom, panX, panY, filters]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !applying) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, applying, onClose]);

  if (!open || !element) return null;

  const applyPreset = (id: 'normal' | 'bw' | 'bright' | 'sepia' | 'high') => {
    if (id === 'normal') setFilters(DEFAULT_FILTERS);
    else if (id === 'bw')
      setFilters({ brightness: 105, contrast: 118, saturate: 0, grayscale: 100, sepia: 0, blur: 0 });
    else if (id === 'bright')
      setFilters({ brightness: 115, contrast: 110, saturate: 118, grayscale: 0, sepia: 0, blur: 0 });
    else if (id === 'sepia')
      setFilters({ brightness: 104, contrast: 108, saturate: 95, grayscale: 0, sepia: 72, blur: 0 });
    else
      setFilters({ brightness: 105, contrast: 145, saturate: 122, grayscale: 0, sepia: 0, blur: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { startX: e.clientX, startY: e.clientY, basePanX: panX, basePanY: panY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - dragRef.current.startX) / Math.max(80, rect.width * 0.45);
    const dy = (e.clientY - dragRef.current.startY) / Math.max(80, rect.height * 0.45);
    setPanX(Math.max(-1, Math.min(1, dragRef.current.basePanX + dx)));
    setPanY(Math.max(-1, Math.min(1, dragRef.current.basePanY + dy)));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragRef.current = null;
  };

  const handleApply = async () => {
    if (!imgObj || !element) return;
    setApplying(true);
    setError('');
    try {
      const off = document.createElement('canvas');
      renderCroppedFiltered(imgObj, off, shape, zoom, panX, panY, filters, 1800);
      const dataUrl = off.toDataURL('image/png');

      let finalUrl = dataUrl;
      try {
        const f = await dataUrlToPngFile(dataUrl, 'gambar-crop-filter.png');
        finalUrl = await studioApi.uploadImage(f);
      } catch {
        finalUrl = dataUrl;
      }

      const patch: Partial<StudioElement> = {
        src: finalUrl,
        originalSrc: element.originalSrc || element.src,
        fit: 'contain',
      };

      // Update bounding box ratio to match cropped shape neatly while preserving center
      const newRatio = off.width / Math.max(1, off.height);
      const boxW = element.width;
      const boxH = element.height;
      if (shape === 'square' || shape === 'circle' || shape === 'oval') {
        let nextW = boxW;
        let nextH = boxH;
        if (newRatio > boxW / Math.max(0.01, boxH)) {
          nextH = Math.max(6, Number((boxW / newRatio).toFixed(2)));
        } else {
          nextW = Math.max(6, Number((boxH * newRatio).toFixed(2)));
        }
        patch.width = nextW;
        patch.height = nextH;
        patch.x = Number((element.x + (boxW - nextW) / 2).toFixed(2));
        patch.y = Number((element.y + (boxH - nextH) / 2).toFixed(2));
      }

      onApply(patch, 'Crop & filter gambar berhasil diterapkan.');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menerapkan crop & filter.');
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B1B18]/55 p-3 md:p-5">
      <div className="w-full max-w-4xl max-h-[92vh] flex flex-col bg-[#FAF8F4] border border-[#D8D2C7] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 md:px-5 py-3 border-b border-[#D8D2C7] bg-[#F3EFE8] shrink-0">
          <div className="min-w-0">
            <h2 className="text-sm md:text-base font-semibold text-[#1B1B18] flex items-center gap-2 truncate">
              <Crop className="w-4 h-4 text-[#1F4E46] shrink-0" strokeWidth={1.75} />
              Crop &amp; Filter Gambar Cepat (Tanpa AI)
            </h2>
            <p className="text-[11px] text-[#5C5A54] truncate">
              Geser gambar langsung di pratinjau untuk mengatur posisi potongan.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={applying}
            className="p-1.5 text-[#5C5A54] hover:text-[#1B1B18]"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" strokeWidth={1.6} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-y-auto md:overflow-hidden">
          {/* Preview */}
          <div className="flex-1 min-w-0 flex flex-col items-center justify-center p-4 bg-[#EAE5DC] border-b md:border-b-0 md:border-r border-[#D8D2C7]">
            <div
              className="w-full flex-1 min-h-[260px] flex items-center justify-center border border-[#D8D2C7] p-4 overflow-hidden"
              style={{
                backgroundImage:
                  'linear-gradient(45deg, #E2DDD3 25%, transparent 25%), linear-gradient(-45deg, #E2DDD3 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #E2DDD3 75%), linear-gradient(-45deg, transparent 75%, #E2DDD3 75%)',
                backgroundSize: '18px 18px',
                backgroundPosition: '0 0, 0 9px, 9px -9px, -9px 0',
                backgroundColor: '#FAF8F4',
              }}
            >
              {loading ? (
                <div className="flex items-center gap-2 text-xs text-[#5C5A54] bg-[#FAF8F4]/90 px-3 py-2 border border-[#D8D2C7]">
                  <Loader2 className="w-4 h-4 animate-spin text-[#1F4E46]" />
                  Memuat gambar...
                </div>
              ) : imgObj ? (
                <canvas
                  ref={previewRef}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className="max-w-full max-h-[54vh] w-auto h-auto object-contain cursor-grab active:cursor-grabbing touch-none shadow-sm"
                  title="Tarik untuk menggeser posisi gambar"
                />
              ) : (
                <div className="text-xs text-[#B84A39] bg-[#FAF8F4] px-3 py-2 border border-[#B84A39]/40">
                  {error || 'Gambar tidak tersedia.'}
                </div>
              )}
            </div>
            <div className="mt-2.5 flex items-center gap-3 text-[10.5px] text-[#5C5A54]">
              <span>Zoom: {Math.round(zoom * 100)}%</span>
              <button
                type="button"
                onClick={() => {
                  setZoom(1);
                  setPanX(0);
                  setPanY(0);
                }}
                className="text-[#1F4E46] hover:underline font-medium"
              >
                Reset Posisi
              </button>
            </div>
          </div>

          {/* Controls */}
          <div className="w-full md:w-[300px] shrink-0 p-4 space-y-4 overflow-y-auto studio-scroll bg-[#FAF8F4]">
            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold text-[#1B1B18]">
                Bentuk Potongan (Crop)
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'rect' as CropShape, label: 'Asli' },
                  { id: 'square' as CropShape, label: 'Persegi' },
                  { id: 'rounded' as CropShape, label: 'Sudut Bulat' },
                  { id: 'circle' as CropShape, label: 'Lingkaran' },
                  { id: 'oval' as CropShape, label: 'Oval' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setShape(opt.id)}
                    className={`px-2 py-1.5 text-[10.5px] font-medium border transition-colors ${
                      shape === opt.id
                        ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46]'
                        : 'bg-white text-[#1B1B18] border-[#D8D2C7] hover:border-[#1F4E46]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <div className="pt-1.5">
                <div className="flex justify-between text-[11px] mb-0.5">
                  <span>Perbesar Gambar</span>
                  <span className="font-mono text-[#5C5A54]">{Math.round(zoom * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={280}
                  value={Math.round(zoom * 100)}
                  onChange={(e) => setZoom(Number(e.target.value) / 100)}
                  className="w-full accent-[#1F4E46]"
                />
              </div>
            </div>

            <div className="space-y-2 pt-3 border-t border-[#E4DED4]">
              <label className="text-[11px] font-semibold text-[#1B1B18] flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#1F4E46]" strokeWidth={1.6} />
                Filter Cepat
              </label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'normal' as const, label: 'Asli' },
                  { id: 'bw' as const, label: 'Hitam Putih' },
                  { id: 'bright' as const, label: 'Cerah Cetak' },
                  { id: 'sepia' as const, label: 'Sepia' },
                  { id: 'high' as const, label: 'Kontras Tinggi' },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyPreset(p.id)}
                    className="px-2 py-1 text-[10.5px] font-medium bg-white border border-[#D8D2C7] hover:border-[#1F4E46]"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-[#E4DED4]">
              {[
                { key: 'brightness' as const, label: 'Kecerahan', min: 50, max: 160, unit: '%' },
                { key: 'contrast' as const, label: 'Kontras', min: 50, max: 180, unit: '%' },
                { key: 'saturate' as const, label: 'Saturasi', min: 0, max: 200, unit: '%' },
                { key: 'grayscale' as const, label: 'Hitam Putih', min: 0, max: 100, unit: '%' },
                { key: 'sepia' as const, label: 'Sepia Hangat', min: 0, max: 100, unit: '%' },
                { key: 'blur' as const, label: 'Lembut (Blur)', min: 0, max: 6, unit: 'px' },
              ].map((ctrl) => (
                <div key={ctrl.key}>
                  <div className="flex justify-between text-[11px] mb-0.5">
                    <span>{ctrl.label}</span>
                    <span className="font-mono text-[#5C5A54]">
                      {filters[ctrl.key]}
                      {ctrl.unit}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={ctrl.min}
                    max={ctrl.max}
                    step={ctrl.key === 'blur' ? 0.5 : 1}
                    value={filters[ctrl.key]}
                    onChange={(e) =>
                      setFilters((prev) => ({ ...prev, [ctrl.key]: Number(e.target.value) }))
                    }
                    className="w-full accent-[#1F4E46]"
                  />
                </div>
              ))}
            </div>

            {error && (
              <div className="text-[11px] text-[#B84A39] bg-[#B84A39]/10 border border-[#B84A39]/30 px-2.5 py-2">
                {error}
              </div>
            )}

            {element.originalSrc && element.originalSrc !== element.src && (
              <button
                type="button"
                onClick={() => {
                  onApply(
                    { src: element.originalSrc, originalSrc: undefined },
                    'Gambar asli dikembalikan.'
                  );
                  onClose();
                }}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-[11px] font-medium bg-white border border-[#D8D2C7] hover:border-[#B84A39] hover:text-[#B84A39]"
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.6} />
                Kembalikan Gambar Asli
              </button>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 px-4 md:px-5 py-3 border-t border-[#D8D2C7] bg-[#F3EFE8] shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={applying}
            className="px-3.5 py-2 text-xs font-medium bg-white border border-[#D8D2C7] text-[#1B1B18] hover:border-[#1B1B18]"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => void handleApply()}
            disabled={!imgObj || loading || applying}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#1F4E46] text-[#FAF8F4] hover:bg-[#173b35] disabled:opacity-50"
          >
            {applying ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Menyimpan...
              </>
            ) : (
              <>
                <Crop className="w-3.5 h-3.5" strokeWidth={1.75} />
                Terapkan Crop &amp; Filter
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
