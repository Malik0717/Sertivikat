import React, { useEffect, useRef, useState } from 'react';
import {
  Eraser,
  Eye,
  EyeOff,
  Loader2,
  Pipette,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import { StudioElement } from '../types/studio';
import {
  dataUrlToPngFile,
  detectEdgeBackgroundColor,
  hexToRgb,
  loadEditableImage,
  processRemoveBackground,
  RemoveBgMode,
  RemoveBgResult,
  renderRemoveBgToCanvas,
  rgbToHex,
} from '../lib/bgRemover';
import { studioApi } from '../lib/api';

type BackdropStyle = 'checker' | 'dark' | 'cream' | 'teal';

interface RemoveBgModalProps {
  open: boolean;
  element: StudioElement | null;
  onClose: () => void;
  onApply: (patch: Partial<StudioElement>, message: string) => void;
}

const BACKDROP_LABELS: Record<BackdropStyle, string> = {
  checker: 'Transparan',
  dark: 'Gelap',
  cream: 'Krem',
  teal: 'Hijau',
};

const QUICK_COLOR_SWATCHES = ['#FFFFFF', '#F5F3EE', '#E8E4DC', '#000000', '#00FF00', '#0000FF'];

interface ColorPin {
  id: string;
  hex: string;
  nx: number; // 0..1 normalized X on preview image
  ny: number; // 0..1 normalized Y on preview image
}

let pinSeq = 1;
function makePinId(): string {
  pinSeq += 1;
  return `pin-${pinSeq}-${Date.now().toString(36).slice(-4)}`;
}

function getContrastInk(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  return lum > 155 ? '#1B1B18' : '#FAF8F4';
}

function colorDistSq(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number
): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return dr * dr + dg * dg + db * db;
}

/**
 * Locate a representative pixel on the sample canvas closest to targetHex.
 * Prefer edge/corner points for auto-detected backgrounds so the needle sits
 * naturally on the background instead of inside the subject.
 */
function findSamplePointForColor(
  sc: HTMLCanvasElement | null,
  targetHex: string,
  preferEdge: boolean,
  fallbackIndex = 0
): { nx: number; ny: number } {
  const fallbackSlots = [
    { nx: 0.14, ny: 0.14 },
    { nx: 0.86, ny: 0.14 },
    { nx: 0.14, ny: 0.86 },
    { nx: 0.86, ny: 0.86 },
    { nx: 0.5, ny: 0.12 },
    { nx: 0.5, ny: 0.88 },
  ];
  const fallback = fallbackSlots[fallbackIndex % fallbackSlots.length];
  if (!sc) return fallback;

  try {
    const ctx = sc.getContext('2d', { willReadFrequently: true });
    if (!ctx) return fallback;
    const w = sc.width;
    const h = sc.height;
    const data = ctx.getImageData(0, 0, w, h).data;
    const target = hexToRgb(targetHex);

    let bestDist = Infinity;
    let bestX = Math.round(fallback.nx * (w - 1));
    let bestY = Math.round(fallback.ny * (h - 1));

    const marginX = Math.max(4, Math.round(w * 0.08));
    const marginY = Math.max(4, Math.round(h * 0.08));

    if (preferEdge) {
      const candidates: Array<[number, number]> = [
        [marginX, marginY],
        [w - marginX - 1, marginY],
        [marginX, h - marginY - 1],
        [w - marginX - 1, h - marginY - 1],
        [Math.round(w * 0.5), marginY],
        [Math.round(w * 0.5), h - marginY - 1],
      ];
      for (const [cx, cy] of candidates) {
        const idx = (cy * w + cx) * 4;
        if (data[idx + 3] < 20) continue;
        const d = colorDistSq(data[idx], data[idx + 1], data[idx + 2], target.r, target.g, target.b);
        if (d < bestDist) {
          bestDist = d;
          bestX = cx;
          bestY = cy;
        }
      }
      if (bestDist <= 38 * 38) {
        return {
          nx: Math.max(0.03, Math.min(0.97, bestX / Math.max(1, w - 1))),
          ny: Math.max(0.03, Math.min(0.97, bestY / Math.max(1, h - 1))),
        };
      }
    }

    const stepX = Math.max(2, Math.floor(w / 32));
    const stepY = Math.max(2, Math.floor(h / 32));
    for (let y = marginY; y < h - marginY; y += stepY) {
      for (let x = marginX; x < w - marginX; x += stepX) {
        const idx = (y * w + x) * 4;
        if (data[idx + 3] < 20) continue;
        const d = colorDistSq(data[idx], data[idx + 1], data[idx + 2], target.r, target.g, target.b);
        if (d < bestDist) {
          bestDist = d;
          bestX = x;
          bestY = y;
          if (d <= 25) break;
        }
      }
    }

    if (bestDist <= 48 * 48) {
      return {
        nx: Math.max(0.03, Math.min(0.97, bestX / Math.max(1, w - 1))),
        ny: Math.max(0.03, Math.min(0.97, bestY / Math.max(1, h - 1))),
      };
    }
  } catch {
    // ignore readback errors
  }

  return fallback;
}

export const RemoveBgModal: React.FC<RemoveBgModalProps> = ({
  open,
  element,
  onClose,
  onApply,
}) => {
  const sourceUrl = element?.originalSrc || element?.src || '';
  const isSignatureEl = element?.type === 'signature';

  const [imgObj, setImgObj] = useState<HTMLImageElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState('');

  const [mode, setMode] = useState<RemoveBgMode>(isSignatureEl ? 'signature' : 'flood');
  const [targetHex, setTargetHex] = useState('#FFFFFF');
  const [pins, setPins] = useState<ColorPin[]>([
    { id: 'pin-init', hex: '#FFFFFF', nx: 0.14, ny: 0.14 },
  ]);
  const [activePinId, setActivePinId] = useState<string | null>('pin-init');
  const [draggingPinId, setDraggingPinId] = useState<string | null>(null);
  const [showPins, setShowPins] = useState(true);
  const [addColorOnPick, setAddColorOnPick] = useState(true);
  const [tolerance, setTolerance] = useState(isSignatureEl ? 38 : 28);
  const [feather, setFeather] = useState(isSignatureEl ? 14 : 10);
  const [inkBoost, setInkBoost] = useState(isSignatureEl ? 25 : 0);
  const [autoTrim, setAutoTrim] = useState(isSignatureEl);
  const [seedPoints, setSeedPoints] = useState<Array<{ x: number; y: number }>>([]);
  const [pickTool, setPickTool] = useState<'color' | 'seed'>('color');
  const [backdrop, setBackdrop] = useState<BackdropStyle>('checker');
  const [showOriginal, setShowOriginal] = useState(false);
  const [removedPct, setRemovedPct] = useState(0);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sampleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const dragRafRef = useRef<number | null>(null);
  const pendingDragRef = useRef<{ pinId: string; nx: number; ny: number } | null>(null);
  const targetColors = pins.map((p) => p.hex);

  // Load source image and auto-detect edge color whenever modal opens for an element
  useEffect(() => {
    if (!open || !element || !sourceUrl) return;
    let cancelled = false;
    setLoading(true);
    setError('');
    setShowOriginal(false);
    setSeedPoints([]);
    setPickTool('color');

    const nextMode: RemoveBgMode = element.type === 'signature' ? 'signature' : 'flood';
    setMode(nextMode);
    setTolerance(nextMode === 'signature' ? 38 : 28);
    setFeather(nextMode === 'signature' ? 14 : 10);
    setInkBoost(nextMode === 'signature' ? 25 : 0);
    setAutoTrim(nextMode === 'signature');

    loadEditableImage(sourceUrl)
      .then((img) => {
        if (cancelled) return;
        setImgObj(img);
        const edge = detectEdgeBackgroundColor(img);
        const edgeHex = rgbToHex(edge.r, edge.g, edge.b);

        // Prepare hidden sample canvas for fast eyedropper reads
        const sc = document.createElement('canvas');
        const maxS = 512;
        const scale = Math.min(1, maxS / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
        sc.width = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
        sc.height = Math.max(1, Math.round((img.naturalHeight || 1) * scale));
        const sctx = sc.getContext('2d', { willReadFrequently: true });
        if (sctx) {
          sctx.drawImage(img, 0, 0, sc.width, sc.height);
        }
        sampleCanvasRef.current = sc;

        const pt = findSamplePointForColor(sc, edgeHex, true, 0);
        const initId = makePinId();
        setTargetHex(edgeHex);
        setPins([{ id: initId, hex: edgeHex, nx: pt.nx, ny: pt.ny }]);
        setActivePinId(initId);
        setShowPins(true);
      })
      .catch((err) => {
        if (cancelled) return;
        setImgObj(null);
        setError(
          err instanceof Error
            ? err.message
            : 'Gagal memuat gambar. Pastikan gambar dapat diakses dari browser.'
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, element?.id, sourceUrl]);

  // Re-render live preview smoothly on parameter changes
  useEffect(() => {
    if (!open || !imgObj || !previewCanvasRef.current) return;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);

    rafRef.current = requestAnimationFrame(() => {
      const canvas = previewCanvasRef.current;
      if (!canvas) return;
      try {
        if (showOriginal) {
          const natW = imgObj.naturalWidth || 400;
          const natH = imgObj.naturalHeight || 400;
          const scale = Math.min(1, 720 / Math.max(natW, natH));
          canvas.width = Math.max(1, Math.round(natW * scale));
          canvas.height = Math.max(1, Math.round(natH * scale));
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(imgObj, 0, 0, canvas.width, canvas.height);
          }
          return;
        }
        const activeList = pins.length > 0 ? pins.map((p) => p.hex) : [targetHex];
        const { removedRatio } = renderRemoveBgToCanvas(
          imgObj,
          canvas,
          {
            mode,
            targetColor: hexToRgb(activeList[0]),
            targetColors: activeList.map(hexToRgb),
            tolerance,
            feather,
            inkBoost,
            autoTrim: false, // keep full frame during editing so clicking eyedropper stays accurate
            seedPoints,
          },
          720
        );
        setRemovedPct(Math.round(removedRatio * 100));
        setError('');
      } catch {
        setError('Gambar dari sumber eksternal tidak mengizinkan pengolahan piksel langsung.');
      }
    });

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [open, imgObj, mode, targetHex, pins, tolerance, feather, inkBoost, seedPoints, showOriginal]);

  // Escape key closes modal
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !applying) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, applying, onClose]);

  if (!open || !element) return null;

  const sampleHexAt = (nx: number, ny: number): string | null => {
    const sc = sampleCanvasRef.current;
    if (!sc) return null;
    try {
      const sctx = sc.getContext('2d', { willReadFrequently: true });
      if (!sctx) return null;
      const sx = Math.max(0, Math.min(sc.width - 1, Math.round(nx * (sc.width - 1))));
      const sy = Math.max(0, Math.min(sc.height - 1, Math.round(ny * (sc.height - 1))));
      const px = sctx.getImageData(sx, sy, 1, 1).data;
      return rgbToHex(px[0], px[1], px[2]);
    } catch {
      return null;
    }
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !imgObj) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

    if (pickTool === 'seed' && mode === 'flood') {
      setShowOriginal(false);
      setSeedPoints((prev) => [...prev, { x: nx, y: ny }]);
      return;
    }

    const pickedHex = sampleHexAt(nx, ny);
    if (!pickedHex) {
      setError('Gagal mengambil sampel warna dari gambar ini.');
      return;
    }

    setTargetHex(pickedHex);
    setShowPins(true);
    setShowOriginal(false);

    if (!addColorOnPick) {
      const newId = pins[0]?.id || makePinId();
      setPins([{ id: newId, hex: pickedHex, nx, ny }]);
      setActivePinId(newId);
    } else {
      const newId = makePinId();
      setPins((prev) => [...prev, { id: newId, hex: pickedHex, nx, ny }]);
      setActivePinId(newId);
    }
  };

  const applyPendingPinDrag = () => {
    dragRafRef.current = null;
    const pending = pendingDragRef.current;
    pendingDragRef.current = null;
    if (!pending) return;
    const pickedHex = sampleHexAt(pending.nx, pending.ny);
    if (pickedHex) {
      setTargetHex(pickedHex);
    }
    setPins((prev) =>
      prev.map((p) =>
        p.id === pending.pinId
          ? {
              ...p,
              nx: pending.nx,
              ny: pending.ny,
              hex: pickedHex || p.hex,
            }
          : p
      )
    );
  };

  const handlePinPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    pinId: string
  ) => {
    e.stopPropagation();
    e.preventDefault();
    (e.currentTarget as HTMLButtonElement).setPointerCapture(e.pointerId);
    setDraggingPinId(pinId);
    setActivePinId(pinId);
    const existing = pins.find((p) => p.id === pinId);
    if (existing) setTargetHex(existing.hex);
    setShowOriginal(false);
  };

  const handlePinPointerMove = (
    e: React.PointerEvent<HTMLButtonElement>,
    pinId: string
  ) => {
    if (draggingPinId !== pinId) return;
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = Math.max(0.005, Math.min(0.995, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0.005, Math.min(0.995, (e.clientY - rect.top) / rect.height));
    pendingDragRef.current = { pinId, nx, ny };
    if (dragRafRef.current === null) {
      dragRafRef.current = requestAnimationFrame(applyPendingPinDrag);
    }
  };

  const handlePinPointerUp = (
    e: React.PointerEvent<HTMLButtonElement>,
    pinId: string
  ) => {
    if (draggingPinId === pinId) {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      if (dragRafRef.current !== null) {
        cancelAnimationFrame(dragRafRef.current);
        applyPendingPinDrag();
      }
      setDraggingPinId(null);
    }
  };

  const handleAddTargetColor = (rawHex: string) => {
    const hex = rawHex.trim().toUpperCase();
    if (!/^#[0-9A-F]{6}$/.test(hex)) return;
    setTargetHex(hex);
    setShowPins(true);
    setShowOriginal(false);
    setPins((prev) => {
      const existing = prev.find((p) => p.hex === hex);
      if (existing) {
        setActivePinId(existing.id);
        return prev;
      }
      const pt = findSamplePointForColor(sampleCanvasRef.current, hex, false, prev.length);
      const id = makePinId();
      setActivePinId(id);
      return [...prev, { id, hex, nx: pt.nx, ny: pt.ny }];
    });
  };

  const handleRemovePin = (pinId: string) => {
    setPins((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((p) => p.id !== pinId);
      if (activePinId === pinId) {
        setActivePinId(next[0]?.id ?? null);
        if (next[0]) setTargetHex(next[0].hex);
      }
      return next;
    });
    setShowOriginal(false);
  };

  const handleRemoveColorByHex = (hexToRemove: string) => {
    const match = pins.find((p) => p.hex === hexToRemove);
    if (match) handleRemovePin(match.id);
  };

  const handleAutoDetect = () => {
    if (!imgObj) return;
    const edge = detectEdgeBackgroundColor(imgObj);
    const edgeHex = rgbToHex(edge.r, edge.g, edge.b);
    const pt = findSamplePointForColor(sampleCanvasRef.current, edgeHex, true, 0);
    const id = makePinId();
    setTargetHex(edgeHex);
    setPins([{ id, hex: edgeHex, nx: pt.nx, ny: pt.ny }]);
    setActivePinId(id);
    setShowPins(true);
    setSeedPoints([]);
    setShowOriginal(false);
  };

  const handleApply = async () => {
    if (!imgObj || !element) return;
    setApplying(true);
    setError('');
    try {
      const activeList = pins.length > 0 ? pins.map((p) => p.hex) : [targetHex];
      const result: RemoveBgResult = processRemoveBackground(
        imgObj,
        {
          mode,
          targetColor: hexToRgb(activeList[0]),
          targetColors: activeList.map(hexToRgb),
          tolerance,
          feather,
          inkBoost,
          autoTrim,
          seedPoints,
        },
        2400
      );

      let finalUrl = result.dataUrl;
      try {
        const pngFile = await dataUrlToPngFile(
          result.dataUrl,
          `${element.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'gambar'}-nobg.png`
        );
        finalUrl = await studioApi.uploadImage(pngFile);
      } catch {
        // Fallback smoothly to inline transparent PNG data URL
        finalUrl = result.dataUrl;
      }

      const patch: Partial<StudioElement> = {
        src: finalUrl,
        originalSrc: element.originalSrc || element.src,
        fit: 'contain',
      };

      // If auto-trim cropped margins significantly, keep box proportional and centered
      if (result.trimmed && result.width > 0 && result.height > 0) {
        const newRatio = result.width / result.height;
        const boxW = element.width;
        const boxH = element.height;
        const boxRatio = boxW / Math.max(0.01, boxH);
        let nextW = boxW;
        let nextH = boxH;
        if (newRatio > boxRatio) {
          nextH = Math.max(4, Number((boxW / newRatio).toFixed(2)));
        } else {
          nextW = Math.max(4, Number((boxH * newRatio).toFixed(2)));
        }
        patch.width = nextW;
        patch.height = nextH;
        patch.x = Number((element.x + (boxW - nextW) / 2).toFixed(2));
        patch.y = Number((element.y + (boxH - nextH) / 2).toFixed(2));
      }

      onApply(patch, `Background berhasil dihapus (${Math.round(result.removedRatio * 100)}% area transparan).`);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses background gambar.');
    } finally {
      setApplying(false);
    }
  };

  const handleRestoreOriginal = () => {
    if (!element?.originalSrc) return;
    onApply(
      { src: element.originalSrc, originalSrc: undefined },
      'Gambar asli dikembalikan.'
    );
    onClose();
  };

  const backdropClass =
    backdrop === 'dark'
      ? 'bg-[#1B1B18]'
      : backdrop === 'cream'
      ? 'bg-[#F3EFE8]'
      : backdrop === 'teal'
      ? 'bg-[#1F4E46]'
      : '';

  const checkerStyle: React.CSSProperties | undefined =
    backdrop === 'checker'
      ? {
          backgroundImage:
            'linear-gradient(45deg, #E2DDD3 25%, transparent 25%), linear-gradient(-45deg, #E2DDD3 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #E2DDD3 75%), linear-gradient(-45deg, transparent 75%, #E2DDD3 75%)',
          backgroundSize: '18px 18px',
          backgroundPosition: '0 0, 0 9px, 9px -9px, -9px 0',
          backgroundColor: '#FAF8F4',
        }
      : undefined;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B1B18]/55 p-3 md:p-5">
      <div className="w-full max-w-4xl max-h-[92vh] flex flex-col bg-[#FAF8F4] border border-[#D8D2C7] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 md:px-5 py-3 border-b border-[#D8D2C7] bg-[#F3EFE8] shrink-0">
          <div className="min-w-0">
            <h2 className="text-sm md:text-base font-semibold text-[#1B1B18] flex items-center gap-2 truncate">
              <Eraser className="w-4 h-4 text-[#1F4E46] shrink-0" strokeWidth={1.75} />
              Hapus Background Otomatis (Tanpa AI)
            </h2>
            <p className="text-[11px] text-[#5C5A54] truncate">
              Diproses langsung di browser — gratis &amp; cocok untuk tanda tangan, stempel, logo, atau latar polos.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={applying}
            className="p-1.5 text-[#5C5A54] hover:text-[#1B1B18] disabled:opacity-40"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" strokeWidth={1.6} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-y-auto md:overflow-hidden">
          {/* Preview Area */}
          <div className="flex-1 min-w-0 flex flex-col bg-[#EAE5DC] border-b md:border-b-0 md:border-r border-[#D8D2C7] p-3 md:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-1">
                {(['checker', 'dark', 'cream', 'teal'] as BackdropStyle[]).map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBackdrop(b)}
                    className={`px-2 py-1 text-[10.5px] font-medium border transition-colors ${
                      backdrop === b
                        ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46]'
                        : 'bg-white text-[#5C5A54] border-[#D8D2C7] hover:border-[#1F4E46]'
                    }`}
                  >
                    {BACKDROP_LABELS[b]}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowPins((v) => !v)}
                  className={`flex items-center gap-1 px-2 py-1 text-[10.5px] font-medium border ${
                    showPins
                      ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46]'
                      : 'bg-white text-[#5C5A54] border-[#D8D2C7] hover:border-[#1F4E46]'
                  }`}
                  title="Tampilkan atau sembunyikan jarum penunjuk warna yang dapat digeser"
                >
                  {showPins ? (
                    <Eye className="w-3 h-3" strokeWidth={1.75} />
                  ) : (
                    <EyeOff className="w-3 h-3" strokeWidth={1.75} />
                  )}
                  Jarum ({pins.length})
                </button>
                <button
                  type="button"
                  onClick={() => setShowOriginal((v) => !v)}
                  className={`px-2.5 py-1 text-[10.5px] font-medium border ${
                    showOriginal
                      ? 'bg-[#B84A39] text-[#FAF8F4] border-[#B84A39]'
                      : 'bg-white text-[#1B1B18] border-[#D8D2C7] hover:border-[#1F4E46]'
                  }`}
                >
                  {showOriginal ? 'Tampilkan Hasil' : 'Lihat Asli'}
                </button>
                <span className="text-[10.5px] font-mono text-[#5C5A54]">
                  {removedPct}% dihapus
                </span>
              </div>
            </div>

            <div
              className={`relative flex-1 min-h-[260px] md:min-h-[340px] flex items-center justify-center border border-[#D8D2C7] overflow-hidden p-5 ${backdropClass}`}
              style={checkerStyle}
            >
              {loading ? (
                <div className="flex flex-col items-center gap-2 text-xs text-[#5C5A54] bg-[#FAF8F4]/90 px-4 py-3 border border-[#D8D2C7]">
                  <Loader2 className="w-5 h-5 animate-spin text-[#1F4E46]" />
                  Memuat gambar...
                </div>
              ) : imgObj ? (
                <div className="relative inline-block leading-none max-w-full select-none">
                  <canvas
                    ref={previewCanvasRef}
                    onClick={handleCanvasClick}
                    className="block max-w-full max-h-[50vh] md:max-h-[56vh] w-auto h-auto cursor-crosshair shadow-sm"
                    title={
                      pickTool === 'seed' && mode === 'flood'
                        ? 'Klik area background yang belum terhapus untuk menghapusnya'
                        : 'Klik gambar untuk menaruh jarum warna baru yang akan dihapus'
                    }
                  />

                  {/* Flood-fill seed target dots */}
                  {mode === 'flood' &&
                    showPins &&
                    seedPoints.map((pt, idx) => (
                      <div
                        key={`seed-${idx}`}
                        style={{ left: `${pt.x * 100}%`, top: `${pt.y * 100}%` }}
                        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border-2 border-white bg-[#B84A39]/90 shadow"
                      />
                    ))}

                  {/* Interactive draggable needle pins ("jarum") */}
                  {showPins &&
                    pins.map((pin, idx) => {
                      const isDragging = draggingPinId === pin.id;
                      const isActive = activePinId === pin.id;
                      const inkColor = getContrastInk(pin.hex);
                      const flipDown = pin.ny < 0.2;
                      return (
                        <div
                          key={pin.id}
                          style={{
                            left: `${pin.nx * 100}%`,
                            top: `${pin.ny * 100}%`,
                          }}
                          className={`absolute pointer-events-none ${
                            isDragging ? 'z-40' : isActive ? 'z-30' : 'z-20'
                          }`}
                        >
                          {/* Exact pixel crosshair tip right at (0,0) */}
                          <span
                            className={`absolute -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full border-[1.5px] border-white shadow-[0_0_0_1px_rgba(27,27,24,0.85)] ${
                              isDragging ? 'scale-125' : ''
                            }`}
                            style={{ backgroundColor: pin.hex }}
                          />

                          {/* Draggable needle stem + numbered color head */}
                          <button
                            type="button"
                            onPointerDown={(e) => handlePinPointerDown(e, pin.id)}
                            onPointerMove={(e) => handlePinPointerMove(e, pin.id)}
                            onPointerUp={(e) => handlePinPointerUp(e, pin.id)}
                            onPointerCancel={(e) => handlePinPointerUp(e, pin.id)}
                            onClick={(e) => {
                              e.stopPropagation();
                              setActivePinId(pin.id);
                              setTargetHex(pin.hex);
                            }}
                            style={{ touchAction: 'none' }}
                            title={`Jarum #${idx + 1} (${pin.hex}) — geser ke warna yang ingin dihapus`}
                            aria-label={`Jarum warna ${idx + 1} ${pin.hex}, geser untuk memilih warna`}
                            className={`pointer-events-auto group absolute left-0 -translate-x-1/2 flex items-center focus:outline-none ${
                              flipDown ? 'top-0 flex-col-reverse' : 'bottom-0 flex-col'
                            } ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
                          >
                            {/* Live hex loupe pill shown while dragging or when active */}
                            {(isDragging || isActive) && (
                              <span
                                className={`${
                                  flipDown ? 'mt-1' : 'mb-1'
                                } px-1.5 py-0.5 text-[9.5px] font-mono font-semibold bg-[#1B1B18] text-[#FAF8F4] shadow-md whitespace-nowrap flex items-center gap-1 rounded-[2px]`}
                              >
                                <span
                                  className="w-2.5 h-2.5 border border-white/60 shrink-0"
                                  style={{ backgroundColor: pin.hex }}
                                />
                                {pin.hex}
                              </span>
                            )}

                            {/* Pin head swatch */}
                            <span
                              style={{ backgroundColor: pin.hex, color: inkColor }}
                              className={`relative w-6 h-6 rounded-full border-2 border-white shadow-[0_2px_6px_rgba(0,0,0,0.45)] ring-1 flex items-center justify-center text-[10px] font-bold transition-transform ${
                                isDragging
                                  ? 'scale-125 ring-[#B84A39] ring-2'
                                  : isActive
                                  ? 'scale-110 ring-[#1F4E46] ring-2'
                                  : 'ring-[#1B1B18]/75 group-hover:scale-110'
                              }`}
                            >
                              {idx + 1}
                              {pins.length > 1 && !isDragging && (
                                <span
                                  role="button"
                                  tabIndex={-1}
                                  onPointerDown={(e) => e.stopPropagation()}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleRemovePin(pin.id);
                                  }}
                                  title={`Lepas jarum #${idx + 1}`}
                                  className="hidden group-hover:flex absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-[#B84A39] text-white items-center justify-center border border-white shadow"
                                >
                                  <X className="w-2 h-2" strokeWidth={2.6} />
                                </span>
                              )}
                            </span>

                            {/* Tapered metallic needle pointing to exact tip */}
                            <span className="w-[2px] h-4 bg-gradient-to-b from-white via-[#1B1B18] to-[#1B1B18] shadow-[0_0_2px_rgba(255,255,255,0.9)]" />
                          </button>
                        </div>
                      );
                    })}
                </div>
              ) : (
                <div className="text-xs text-[#B84A39] bg-[#FAF8F4] px-3 py-2 border border-[#B84A39]/40">
                  {error || 'Gambar tidak tersedia.'}
                </div>
              )}

              {showOriginal && imgObj && (
                <span className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-semibold bg-[#1B1B18]/80 text-[#FAF8F4]">
                  ASLI
                </span>
              )}
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-[#5C5A54]">
              <span>
                Tip:{' '}
                {pickTool === 'seed' && mode === 'flood'
                  ? 'Klik langsung area latar dalam/terkurung yang ingin ikut dihapus.'
                  : addColorOnPick
                  ? 'Geser jarum langsung ke warna yang ingin dihapus, atau klik area lain untuk menaruh jarum baru.'
                  : 'Geser jarum atau klik gambar untuk memindahkan warna utama yang dihapus.'}
              </span>
              {seedPoints.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSeedPoints([])}
                  className="text-[#B84A39] hover:underline font-medium"
                >
                  Reset {seedPoints.length} titik klik
                </button>
              )}
            </div>
          </div>

          {/* Controls Panel */}
          <div className="w-full md:w-[300px] shrink-0 p-4 space-y-4 overflow-y-auto studio-scroll bg-[#FAF8F4]">
            {/* Mode Selector */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold text-[#1B1B18]">
                Mode Penghapusan
              </label>
              <div className="grid grid-cols-1 gap-1.5">
                {[
                  {
                    id: 'flood' as RemoveBgMode,
                    title: 'Tepi Terhubung (Flood Fill)',
                    desc: 'Aman untuk logo & objek — warna putih di dalam objek tidak ikut hilang.',
                  },
                  {
                    id: 'global' as RemoveBgMode,
                    title: 'Semua Warna Mirip',
                    desc: 'Hapus warna di seluruh gambar termasuk rongga huruf / lingkaran stempel.',
                  },
                  {
                    id: 'signature' as RemoveBgMode,
                    title: 'Tanda Tangan & Stempel',
                    desc: 'Bersihkan foto kertas putih/krem & pertajam goresan tinta.',
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setMode(opt.id);
                      setShowOriginal(false);
                      if (opt.id !== 'flood') setPickTool('color');
                      if (opt.id === 'signature') {
                        setInkBoost((v) => (v === 0 ? 25 : v));
                      }
                    }}
                    className={`text-left px-2.5 py-2 border transition-colors ${
                      mode === opt.id
                        ? 'bg-[#1F4E46]/8 border-[#1F4E46]'
                        : 'bg-white border-[#D8D2C7] hover:border-[#1F4E46]'
                    }`}
                  >
                    <div className="text-[11.5px] font-semibold text-[#1B1B18]">{opt.title}</div>
                    <div className="text-[10px] text-[#5C5A54] leading-snug mt-0.5">{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Selective Multi-Color Picker & Seed Tool */}
            <div className="space-y-2 pt-3 border-t border-[#E4DED4]">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold text-[#1B1B18]">
                  Warna yang Dihapus ({targetColors.length})
                </label>
                <button
                  type="button"
                  onClick={handleAutoDetect}
                  className="text-[10px] font-medium text-[#1F4E46] hover:underline flex items-center gap-1"
                >
                  <Eraser className="w-3 h-3" strokeWidth={1.75} />
                  Reset Otomatis
                </button>
              </div>

              {/* Active Selected Color Pin Chips */}
              <div className="flex flex-wrap gap-1.5">
                {pins.map((pin, idx) => {
                  const isActive = activePinId === pin.id;
                  return (
                    <div
                      key={pin.id}
                      onClick={() => {
                        setActivePinId(pin.id);
                        setTargetHex(pin.hex);
                        setShowPins(true);
                      }}
                      className={`flex items-center gap-1 pl-1 pr-1.5 py-0.5 bg-white border text-[10px] font-mono text-[#1B1B18] cursor-pointer transition-colors ${
                        isActive
                          ? 'border-[#1F4E46] ring-1 ring-[#1F4E46]/40'
                          : 'border-[#D8D2C7] hover:border-[#1F4E46]'
                      }`}
                      title="Klik untuk menyorot jarum di gambar"
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-[#1B1B18]/25 shrink-0 flex items-center justify-center text-[9px] font-bold font-sans"
                        style={{ backgroundColor: pin.hex, color: getContrastInk(pin.hex) }}
                      >
                        {idx + 1}
                      </span>
                      <span>{pin.hex}</span>
                      {pins.length > 1 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemovePin(pin.id);
                          }}
                          className="text-[#5C5A54] hover:text-[#B84A39] ml-0.5"
                          title={`Hapus jarum #${idx + 1} (${pin.hex})`}
                          aria-label={`Hapus warna ${pin.hex}`}
                        >
                          <X className="w-3 h-3" strokeWidth={2} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Add Color Controls */}
              <div className="flex items-center gap-1.5">
                <input
                  type="color"
                  value={/^#[0-9A-Fa-f]{6}$/.test(targetHex) ? targetHex : '#FFFFFF'}
                  onChange={(e) => {
                    const nextHex = e.target.value.toUpperCase();
                    setTargetHex(nextHex);
                    setShowOriginal(false);
                    if (activePinId) {
                      setPins((prev) =>
                        prev.map((p) => (p.id === activePinId ? { ...p, hex: nextHex } : p))
                      );
                    }
                  }}
                  className="w-8 h-8 border border-[#D8D2C7] bg-white cursor-pointer shrink-0"
                />
                <input
                  type="text"
                  value={targetHex}
                  onChange={(e) => {
                    const nextHex = e.target.value.toUpperCase();
                    setTargetHex(nextHex);
                    setShowOriginal(false);
                    if (/^#[0-9A-F]{6}$/.test(nextHex) && activePinId) {
                      setPins((prev) =>
                        prev.map((p) => (p.id === activePinId ? { ...p, hex: nextHex } : p))
                      );
                    }
                  }}
                  className="flex-1 min-w-0 px-2 py-1.5 text-xs font-mono bg-white border border-[#D8D2C7]"
                  placeholder="#FFFFFF"
                />
                <button
                  type="button"
                  onClick={() => handleAddTargetColor(targetHex)}
                  className="h-8 px-2.5 flex items-center gap-1 text-[10.5px] font-semibold bg-[#1F4E46] text-[#FAF8F4] hover:bg-[#173b35] shrink-0"
                  title="Tambahkan jarum warna baru ke daftar hapus"
                >
                  <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                  Tambah
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {QUICK_COLOR_SWATCHES.map((c) => {
                  const selected = targetColors.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        if (selected && pins.length > 1) {
                          handleRemoveColorByHex(c);
                        } else {
                          handleAddTargetColor(c);
                        }
                      }}
                      className={`w-6 h-6 border ${
                        selected ? 'border-[#1F4E46] ring-1 ring-[#1F4E46]' : 'border-[#D8D2C7]'
                      }`}
                      style={{ backgroundColor: c }}
                      title={selected ? `${c} (klik untuk lepaskan)` : `Tambahkan ${c}`}
                    />
                  );
                })}
              </div>

              {/* Click behavior toggle on preview canvas */}
              <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setPickTool('color');
                    setAddColorOnPick(true);
                  }}
                  className={`flex items-center justify-center gap-1 px-2 py-1.5 text-[10.5px] font-medium border ${
                    pickTool === 'color' && addColorOnPick
                      ? 'bg-[#1F4E46] text-white border-[#1F4E46]'
                      : 'bg-white text-[#1B1B18] border-[#D8D2C7]'
                  }`}
                >
                  <Pipette className="w-3 h-3" strokeWidth={1.75} />
                  + Tambah Warna
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPickTool('color');
                    setAddColorOnPick(false);
                  }}
                  className={`flex items-center justify-center gap-1 px-2 py-1.5 text-[10.5px] font-medium border ${
                    pickTool === 'color' && !addColorOnPick
                      ? 'bg-[#1F4E46] text-white border-[#1F4E46]'
                      : 'bg-white text-[#1B1B18] border-[#D8D2C7]'
                  }`}
                >
                  <Pipette className="w-3 h-3" strokeWidth={1.75} />
                  Ganti 1 Warna
                </button>
              </div>

              {mode === 'flood' && (
                <button
                  type="button"
                  onClick={() => setPickTool('seed')}
                  className={`w-full flex items-center justify-center gap-1 px-2 py-1.5 text-[10.5px] font-medium border ${
                    pickTool === 'seed'
                      ? 'bg-[#B84A39] text-white border-[#B84A39]'
                      : 'bg-white text-[#1B1B18] border-[#D8D2C7] hover:border-[#B84A39]'
                  }`}
                >
                  <Eraser className="w-3 h-3" strokeWidth={1.75} />
                  Klik Hapus Area Tertutup
                </button>
              )}
            </div>

            {/* Sliders */}
            <div className="space-y-3 pt-3 border-t border-[#E4DED4]">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="font-medium text-[#1B1B18]">Toleransi Warna</span>
                  <span className="font-mono text-[#5C5A54]">{tolerance}</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={110}
                  step={1}
                  value={tolerance}
                  onChange={(e) => {
                    setTolerance(Number(e.target.value));
                    setShowOriginal(false);
                  }}
                  className="w-full accent-[#1F4E46]"
                />
                <div className="flex justify-between text-[9.5px] text-[#858178]">
                  <span>Ketat</span>
                  <span>Agresif</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="font-medium text-[#1B1B18]">Haluskan Tepi</span>
                  <span className="font-mono text-[#5C5A54]">{feather}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={40}
                  step={1}
                  value={feather}
                  onChange={(e) => {
                    setFeather(Number(e.target.value));
                    setShowOriginal(false);
                  }}
                  className="w-full accent-[#1F4E46]"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="font-medium text-[#1B1B18]">Perkuat Tinta / Kontras</span>
                  <span className="font-mono text-[#5C5A54]">{inkBoost}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={inkBoost}
                  onChange={(e) => {
                    setInkBoost(Number(e.target.value));
                    setShowOriginal(false);
                  }}
                  className="w-full accent-[#1F4E46]"
                />
              </div>

              <label className="flex items-start gap-2 text-[11px] text-[#1B1B18] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={autoTrim}
                  onChange={(e) => setAutoTrim(e.target.checked)}
                  className="mt-0.5 accent-[#1F4E46]"
                />
                <span>
                  Pangkas margin transparan otomatis
                  <span className="block text-[9.5px] text-[#5C5A54]">
                    Merapikan ruang kosong di sekitar tanda tangan, stempel, atau logo.
                  </span>
                </span>
              </label>
            </div>

            {error && (
              <div className="text-[11px] text-[#B84A39] bg-[#B84A39]/10 border border-[#B84A39]/30 px-2.5 py-2">
                {error}
              </div>
            )}

            {element.originalSrc && element.originalSrc !== element.src && (
              <button
                type="button"
                onClick={handleRestoreOriginal}
                disabled={applying}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-[11px] font-medium bg-white border border-[#D8D2C7] text-[#1B1B18] hover:border-[#B84A39] hover:text-[#B84A39]"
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
            className="px-3.5 py-2 text-xs font-medium bg-white border border-[#D8D2C7] text-[#1B1B18] hover:border-[#1B1B18] disabled:opacity-40"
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
                Memproses...
              </>
            ) : (
              <>
                <Eraser className="w-3.5 h-3.5" strokeWidth={1.75} />
                Terapkan ke Kanvas
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
