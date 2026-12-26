import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Stamp, Waves, X } from 'lucide-react';
import { studioApi } from '../lib/api';
import { dataUrlToPngFile } from '../lib/bgRemover';

type ToolTab = 'stamp' | 'watermark';
type StampShape = 'circle-double' | 'circle' | 'oval' | 'rect';
type WatermarkPattern = 'tiled' | 'center';

interface StampWatermarkModalProps {
  open: boolean;
  initialTab?: ToolTab;
  docWidthMm: number;
  docHeightMm: number;
  onClose: () => void;
  onInsertStamp: (url: string, name: string, widthMm: number, heightMm: number) => void;
  onInsertWatermark: (url: string, name: string) => void;
}

const STAMP_COLORS = [
  { label: 'Biru', hex: '#1E40AF' },
  { label: 'Merah', hex: '#B91C1C' },
  { label: 'Hijau', hex: '#1F4E46' },
  { label: 'Ungu', hex: '#6D28D9' },
  { label: 'Hitam', hex: '#1B1B18' },
];

function drawCurvedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  isTop: boolean,
  maxArcRad: number
) {
  const upper = text.trim();
  if (!upper) return;
  const chars = Array.from(upper);
  const count = chars.length;
  const estAngle = Math.min(maxArcRad, Math.max(0.28, count * 0.145));
  const step = count > 1 ? estAngle / (count - 1) : 0;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  chars.forEach((ch, idx) => {
    const offset = count > 1 ? -estAngle / 2 + idx * step : 0;
    const angle = isTop ? -Math.PI / 2 + offset : Math.PI / 2 - offset;
    const x = cx + Math.cos(angle) * rx;
    const y = cy + Math.sin(angle) * ry;
    ctx.save();
    ctx.translate(x, y);
    // Rotate perpendicular to ellipse tangent
    const rot = Math.atan2(Math.cos(angle) * ry, -Math.sin(angle) * rx);
    ctx.rotate(isTop ? rot + Math.PI : rot);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  });
}

function applyVintageInkGrain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  strength: number
) {
  if (strength <= 0) return;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  // Deterministic lightweight hash so texture doesn't flicker while typing
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < w * h; i++) {
    const aIdx = i * 4 + 3;
    if (d[aIdx] < 10) continue;
    const r = rand();
    if (r < strength * 0.32) {
      d[aIdx] = Math.round(d[aIdx] * (0.18 + rand() * 0.45));
    } else if (r < strength * 0.65) {
      d[aIdx] = Math.round(d[aIdx] * (0.72 + rand() * 0.28));
    }
  }
  ctx.putImageData(img, 0, 0);
}

interface StampParams {
  shape: StampShape;
  topText: string;
  centerText: string;
  subText: string;
  bottomText: string;
  color: string;
  opacity: number;
  lineWidth: number;
  rotation: number;
  distress: boolean;
}

function drawStampToCanvas(canvas: HTMLCanvasElement, p: StampParams) {
  const isWide = p.shape === 'oval' || p.shape === 'rect';
  const w = isWide ? 820 : 680;
  const h = isWide ? 480 : 680;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate((p.rotation * Math.PI) / 180);
  ctx.strokeStyle = p.color;
  ctx.fillStyle = p.color;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const lw = Math.max(2, p.lineWidth);

  if (p.shape === 'circle' || p.shape === 'circle-double') {
    const rOuter = 260;
    const rMid = rOuter - lw * 2.2 - 4;
    const rInner = rOuter - 74;

    ctx.lineWidth = lw * 1.45;
    ctx.beginPath();
    ctx.arc(0, 0, rOuter, 0, Math.PI * 2);
    ctx.stroke();

    if (p.shape === 'circle-double') {
      ctx.lineWidth = Math.max(1.8, lw * 0.7);
      ctx.beginPath();
      ctx.arc(0, 0, rMid, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.lineWidth = Math.max(2, lw * 0.85);
    ctx.beginPath();
    ctx.arc(0, 0, rInner, 0, Math.PI * 2);
    ctx.stroke();

    // Stars on left and right between arcs
    const rText = (rMid + rInner) / 2 + (p.shape === 'circle' ? lw : 0);
    ctx.font = `700 26px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', -rText, 0);
    ctx.fillText('★', rText, 0);

    // Top & bottom curved text
    ctx.font = `700 32px "Plus Jakarta Sans", sans-serif`;
    drawCurvedText(ctx, p.topText.toUpperCase(), 0, 0, rText, rText, true, Math.PI * 0.84);
    ctx.font = `700 28px "Plus Jakarta Sans", sans-serif`;
    drawCurvedText(ctx, p.bottomText.toUpperCase(), 0, 0, rText, rText, false, Math.PI * 0.76);

    // Center divider lines & main text
    ctx.lineWidth = Math.max(1.5, lw * 0.55);
    ctx.beginPath();
    ctx.moveTo(-rInner + 22, -46);
    ctx.lineTo(rInner - 22, -46);
    ctx.moveTo(-rInner + 22, 46);
    ctx.lineTo(rInner - 22, 46);
    ctx.stroke();

    const mainSize = Math.min(54, Math.max(24, Math.round(330 / Math.max(4, p.centerText.length * 0.72))));
    ctx.font = `800 ${mainSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(p.centerText.toUpperCase(), 0, p.subText ? -6 : 2);

    if (p.subText.trim()) {
      ctx.font = `600 22px "JetBrains Mono", monospace`;
      ctx.fillText(p.subText.toUpperCase(), 0, 26);
    }
  } else if (p.shape === 'oval') {
    const rx = 335;
    const ry = 178;
    ctx.lineWidth = lw * 1.45;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = Math.max(1.8, lw * 0.7);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx - lw * 2 - 4, ry - lw * 2 - 4, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = Math.max(1.8, lw * 0.7);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx - 62, ry - 58, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.font = `700 24px "Plus Jakarta Sans", sans-serif`;
    drawCurvedText(ctx, p.topText.toUpperCase(), 0, 0, rx - 35, ry - 33, true, Math.PI * 0.62);
    drawCurvedText(ctx, p.bottomText.toUpperCase(), 0, 0, rx - 35, ry - 33, false, Math.PI * 0.6);

    const mainSize = Math.min(54, Math.max(24, Math.round(420 / Math.max(4, p.centerText.length * 0.7))));
    ctx.font = `800 ${mainSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.centerText.toUpperCase(), 0, p.subText ? -10 : 2);
    if (p.subText.trim()) {
      ctx.font = `600 22px "JetBrains Mono", monospace`;
      ctx.fillText(p.subText.toUpperCase(), 0, 28);
    }
  } else {
    // Rectangular rubber stamp
    const bw = 660;
    const bh = 280;
    ctx.lineWidth = lw * 1.65;
    ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
    ctx.lineWidth = Math.max(2, lw * 0.7);
    const inset = lw * 2.2 + 8;
    ctx.strokeRect(-bw / 2 + inset, -bh / 2 + inset, bw - inset * 2, bh - inset * 2);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (p.topText.trim()) {
      ctx.font = `700 24px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(p.topText.toUpperCase(), 0, -bh / 2 + inset + 32);
    }

    const mainSize = Math.min(78, Math.max(30, Math.round(540 / Math.max(4, p.centerText.length * 0.68))));
    ctx.font = `800 ${mainSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(p.centerText.toUpperCase(), 0, p.subText ? -2 : 4);

    if (p.subText.trim() || p.bottomText.trim()) {
      ctx.font = `600 22px "JetBrains Mono", monospace`;
      ctx.fillText(
        [p.subText, p.bottomText].filter((s) => s.trim()).join(' · ').toUpperCase(),
        0,
        bh / 2 - inset - 30
      );
    }
  }

  ctx.restore();

  if (p.distress) {
    applyVintageInkGrain(ctx, w, h, 0.34);
  }

  if (p.opacity < 100) {
    const img = ctx.getImageData(0, 0, w, h);
    const factor = Math.max(0.1, Math.min(1, p.opacity / 100));
    for (let i = 3; i < img.data.length; i += 4) {
      if (img.data[i] > 0) {
        img.data[i] = Math.round(img.data[i] * factor);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
}

interface WatermarkParams {
  text: string;
  pattern: WatermarkPattern;
  color: string;
  opacity: number;
  fontSize: number;
  angle: number;
  spacing: number;
}

function drawWatermarkToCanvas(
  canvas: HTMLCanvasElement,
  p: WatermarkParams,
  docWidthMm: number,
  docHeightMm: number,
  maxSide = 1600
) {
  const ratio = docWidthMm / Math.max(1, docHeightMm);
  const w = ratio >= 1 ? maxSide : Math.max(400, Math.round(maxSide * ratio));
  const h = ratio >= 1 ? Math.max(400, Math.round(maxSide / ratio)) : maxSide;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, w, h);
  const txt = (p.text || 'SALINAN').toUpperCase();
  ctx.save();
  ctx.fillStyle = p.color;
  ctx.globalAlpha = Math.max(0.04, Math.min(0.8, p.opacity / 100));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (p.pattern === 'center') {
    ctx.translate(w / 2, h / 2);
    ctx.rotate((p.angle * Math.PI) / 180);
    const fs = Math.round((Math.min(w, h) * p.fontSize) / 260);
    ctx.font = `800 ${Math.max(24, fs)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(txt, 0, 0);
  } else {
    const fs = Math.round((Math.min(w, h) * p.fontSize) / 900);
    ctx.font = `700 ${Math.max(14, fs)}px "Plus Jakarta Sans", sans-serif`;
    const stepX = Math.max(120, Math.round((Math.min(w, h) * p.spacing) / 260));
    const stepY = Math.max(90, Math.round(stepX * 0.65));

    ctx.translate(w / 2, h / 2);
    ctx.rotate((p.angle * Math.PI) / 180);
    const diag = Math.hypot(w, h) * 1.15;
    let rowIdx = 0;
    for (let y = -diag; y <= diag; y += stepY) {
      const stagger = rowIdx % 2 === 0 ? 0 : stepX / 2;
      for (let x = -diag; x <= diag; x += stepX) {
        ctx.fillText(txt, x + stagger, y);
      }
      rowIdx++;
    }
  }
  ctx.restore();
}

export const StampWatermarkModal: React.FC<StampWatermarkModalProps> = ({
  open,
  initialTab = 'stamp',
  docWidthMm,
  docHeightMm,
  onClose,
  onInsertStamp,
  onInsertWatermark,
}) => {
  const [tab, setTab] = useState<ToolTab>(initialTab);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Stamp state
  const [shape, setShape] = useState<StampShape>('circle-double');
  const [topText, setTopText] = useState('INSTANSI / PANITIA RESMI');
  const [centerText, setCenterText] = useState('SAH');
  const [subText, setSubText] = useState('TERVERIFIKASI');
  const [bottomText, setBottomText] = useState('INDONESIA');
  const [stampColor, setStampColor] = useState('#1E40AF');
  const [stampOpacity, setStampOpacity] = useState(82);
  const [lineWidth, setLineWidth] = useState(6);
  const [rotation, setRotation] = useState(-10);
  const [distress, setDistress] = useState(true);

  // Watermark state
  const [wmText, setWmText] = useState('SALINAN RESMI');
  const [wmPattern, setWmPattern] = useState<WatermarkPattern>('tiled');
  const [wmColor, setWmColor] = useState('#1B1B18');
  const [wmOpacity, setWmOpacity] = useState(12);
  const [wmFontSize, setWmFontSize] = useState(34);
  const [wmAngle, setWmAngle] = useState(-30);
  const [wmSpacing, setWmSpacing] = useState(95);

  const previewRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setError('');
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!open || !previewRef.current) return;
    if (tab === 'stamp') {
      drawStampToCanvas(previewRef.current, {
        shape,
        topText,
        centerText,
        subText,
        bottomText,
        color: stampColor,
        opacity: stampOpacity,
        lineWidth,
        rotation,
        distress,
      });
    } else {
      drawWatermarkToCanvas(
        previewRef.current,
        {
          text: wmText,
          pattern: wmPattern,
          color: wmColor,
          opacity: wmOpacity,
          fontSize: wmFontSize,
          angle: wmAngle,
          spacing: wmSpacing,
        },
        docWidthMm,
        docHeightMm,
        920
      );
    }
  }, [
    open,
    tab,
    shape,
    topText,
    centerText,
    subText,
    bottomText,
    stampColor,
    stampOpacity,
    lineWidth,
    rotation,
    distress,
    wmText,
    wmPattern,
    wmColor,
    wmOpacity,
    wmFontSize,
    wmAngle,
    wmSpacing,
    docWidthMm,
    docHeightMm,
  ]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, saving, onClose]);

  if (!open) return null;

  const applyStampPreset = (preset: 'instansi' | 'lunas' | 'asli' | 'draft') => {
    if (preset === 'instansi') {
      setShape('circle-double');
      setTopText('PANITIA PENYELENGGARA');
      setCenterText('RESMI');
      setSubText('2026');
      setBottomText('INDONESIA');
      setStampColor('#1E40AF');
      setRotation(-8);
    } else if (preset === 'lunas') {
      setShape('rect');
      setTopText('STATUS PEMBAYARAN');
      setCenterText('LUNAS');
      setSubText('TERBAYAR');
      setBottomText('');
      setStampColor('#1F4E46');
      setRotation(-12);
    } else if (preset === 'asli') {
      setShape('oval');
      setTopText('DOKUMEN RESMI');
      setCenterText('ASLI');
      setSubText('TERVERIFIKASI');
      setBottomText('ORIGINAL');
      setStampColor('#B91C1C');
      setRotation(-9);
    } else {
      setShape('rect');
      setTopText('');
      setCenterText('DRAFT');
      setSubText('BELUM FINAL');
      setBottomText('');
      setStampColor('#B91C1C');
      setRotation(-10);
    }
  };

  const handleInsert = async () => {
    setSaving(true);
    setError('');
    try {
      const offscreen = document.createElement('canvas');
      if (tab === 'stamp') {
        drawStampToCanvas(offscreen, {
          shape,
          topText,
          centerText,
          subText,
          bottomText,
          color: stampColor,
          opacity: stampOpacity,
          lineWidth,
          rotation,
          distress,
        });
        const dataUrl = offscreen.toDataURL('image/png');
        let finalUrl = dataUrl;
        try {
          const f = await dataUrlToPngFile(dataUrl, 'stempel-digital.png');
          finalUrl = await studioApi.uploadImage(f);
        } catch {
          finalUrl = dataUrl;
        }
        const isWide = shape === 'oval' || shape === 'rect';
        const baseW = Math.min(docWidthMm, docHeightMm) * (isWide ? 0.28 : 0.22);
        const aspect = offscreen.width / Math.max(1, offscreen.height);
        onInsertStamp(
          finalUrl,
          `Stempel ${centerText.trim() || 'Digital'}`,
          Number(baseW.toFixed(1)),
          Number((baseW / aspect).toFixed(1))
        );
      } else {
        drawWatermarkToCanvas(
          offscreen,
          {
            text: wmText,
            pattern: wmPattern,
            color: wmColor,
            opacity: wmOpacity,
            fontSize: wmFontSize,
            angle: wmAngle,
            spacing: wmSpacing,
          },
          docWidthMm,
          docHeightMm,
          1800
        );
        const dataUrl = offscreen.toDataURL('image/png');
        let finalUrl = dataUrl;
        try {
          const f = await dataUrlToPngFile(dataUrl, 'watermark.png');
          finalUrl = await studioApi.uploadImage(f);
        } catch {
          finalUrl = dataUrl;
        }
        onInsertWatermark(finalUrl, `Watermark ${wmText.trim() || 'Otomatis'}`);
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat elemen.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B1B18]/55 p-3 md:p-5">
      <div className="w-full max-w-4xl max-h-[92vh] flex flex-col bg-[#FAF8F4] border border-[#D8D2C7] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 md:px-5 py-3 border-b border-[#D8D2C7] bg-[#F3EFE8] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <h2 className="text-sm md:text-base font-semibold text-[#1B1B18] flex items-center gap-2 whitespace-nowrap">
              {tab === 'stamp' ? (
                <Stamp className="w-4 h-4 text-[#1F4E46]" strokeWidth={1.75} />
              ) : (
                <Waves className="w-4 h-4 text-[#1F4E46]" strokeWidth={1.75} />
              )}
              Stempel &amp; Watermark
            </h2>
            <div className="flex items-center border border-[#D8D2C7] bg-white h-7 divide-x divide-[#E4DED4]">
              <button
                type="button"
                onClick={() => setTab('stamp')}
                className={`h-full px-2.5 text-[11px] font-medium transition-colors ${
                  tab === 'stamp'
                    ? 'bg-[#1F4E46] text-[#FAF8F4]'
                    : 'text-[#5C5A54] hover:text-[#1B1B18]'
                }`}
              >
                Stempel Digital
              </button>
              <button
                type="button"
                onClick={() => setTab('watermark')}
                className={`h-full px-2.5 text-[11px] font-medium transition-colors ${
                  tab === 'watermark'
                    ? 'bg-[#1F4E46] text-[#FAF8F4]'
                    : 'text-[#5C5A54] hover:text-[#1B1B18]'
                }`}
              >
                Watermark Otomatis
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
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
              className="w-full max-w-lg min-h-[260px] flex items-center justify-center border border-[#D8D2C7] bg-[#FAF8F4] p-4 shadow-sm"
              style={
                tab === 'stamp'
                  ? {
                      backgroundImage:
                        'linear-gradient(45deg, #ECE7DE 25%, transparent 25%), linear-gradient(-45deg, #ECE7DE 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ECE7DE 75%), linear-gradient(-45deg, transparent 75%, #ECE7DE 75%)',
                      backgroundSize: '18px 18px',
                      backgroundPosition: '0 0, 0 9px, 9px -9px, -9px 0',
                    }
                  : undefined
              }
            >
              <canvas
                ref={previewRef}
                className="max-w-full max-h-[54vh] w-auto h-auto object-contain"
              />
            </div>
            <p className="mt-2.5 text-[10.5px] text-[#5C5A54]">
              {tab === 'stamp'
                ? 'Hasil PNG transparan resolusi tinggi — bisa langsung digeser, diubah ukuran, atau dihapus dari menu Hapus.'
                : `Menyesuaikan rasio dokumen aktif (${Math.round(docWidthMm)} × ${Math.round(docHeightMm)} mm).`}
            </p>
          </div>

          {/* Controls */}
          <div className="w-full md:w-[310px] shrink-0 p-4 space-y-3.5 overflow-y-auto studio-scroll bg-[#FAF8F4]">
            {tab === 'stamp' ? (
              <>
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-[#1B1B18]">
                    Preset Cepat
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: 'instansi' as const, label: 'Stempel Instansi' },
                      { id: 'lunas' as const, label: 'LUNAS' },
                      { id: 'asli' as const, label: 'ASLI / SAH' },
                      { id: 'draft' as const, label: 'DRAFT' },
                    ].map((pr) => (
                      <button
                        key={pr.id}
                        type="button"
                        onClick={() => applyStampPreset(pr.id)}
                        className="px-2 py-1.5 text-[10.5px] font-medium bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-[#1B1B18]"
                      >
                        {pr.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-[#E4DED4]">
                  <label className="block text-[11px] font-semibold text-[#1B1B18]">
                    Bentuk Stempel
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: 'circle-double' as StampShape, label: 'Lingkaran Ganda' },
                      { id: 'circle' as StampShape, label: 'Lingkaran' },
                      { id: 'oval' as StampShape, label: 'Oval' },
                      { id: 'rect' as StampShape, label: 'Persegi' },
                    ].map((sh) => (
                      <button
                        key={sh.id}
                        type="button"
                        onClick={() => setShape(sh.id)}
                        className={`px-2 py-1.5 text-[10.5px] font-medium border ${
                          shape === sh.id
                            ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46]'
                            : 'bg-white text-[#1B1B18] border-[#D8D2C7] hover:border-[#1F4E46]'
                        }`}
                      >
                        {sh.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-[#E4DED4]">
                  <div>
                    <label className="block text-[10.5px] text-[#5C5A54] mb-0.5">Teks Atas</label>
                    <input
                      type="text"
                      value={topText}
                      onChange={(e) => setTopText(e.target.value)}
                      className="w-full px-2 py-1.5 text-xs bg-white border border-[#D8D2C7]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10.5px] text-[#5C5A54] mb-0.5">Teks Utama (Tengah)</label>
                    <input
                      type="text"
                      value={centerText}
                      onChange={(e) => setCenterText(e.target.value)}
                      className="w-full px-2 py-1.5 text-xs font-semibold bg-white border border-[#D8D2C7]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <div>
                      <label className="block text-[10.5px] text-[#5C5A54] mb-0.5">Sub-Teks</label>
                      <input
                        type="text"
                        value={subText}
                        onChange={(e) => setSubText(e.target.value)}
                        className="w-full px-2 py-1.5 text-xs bg-white border border-[#D8D2C7]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10.5px] text-[#5C5A54] mb-0.5">Teks Bawah</label>
                      <input
                        type="text"
                        value={bottomText}
                        onChange={(e) => setBottomText(e.target.value)}
                        className="w-full px-2 py-1.5 text-xs bg-white border border-[#D8D2C7]"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-[#E4DED4]">
                  <label className="block text-[11px] font-semibold text-[#1B1B18]">
                    Warna Tinta
                  </label>
                  <div className="flex items-center gap-1.5">
                    {STAMP_COLORS.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => setStampColor(c.hex)}
                        className={`w-7 h-7 border ${
                          stampColor.toUpperCase() === c.hex
                            ? 'border-[#1B1B18] ring-1 ring-[#1B1B18]'
                            : 'border-[#D8D2C7]'
                        }`}
                        style={{ backgroundColor: c.hex }}
                        title={c.label}
                      />
                    ))}
                    <input
                      type="color"
                      value={stampColor}
                      onChange={(e) => setStampColor(e.target.value)}
                      className="w-7 h-7 border border-[#D8D2C7] bg-white cursor-pointer"
                    />
                  </div>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-[#E4DED4]">
                  <div>
                    <div className="flex justify-between text-[11px] mb-0.5">
                      <span>Kepekatan Tinta</span>
                      <span className="font-mono text-[#5C5A54]">{stampOpacity}%</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={100}
                      value={stampOpacity}
                      onChange={(e) => setStampOpacity(Number(e.target.value))}
                      className="w-full accent-[#1F4E46]"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] mb-0.5">
                      <span>Tebal Garis</span>
                      <span className="font-mono text-[#5C5A54]">{lineWidth}</span>
                    </div>
                    <input
                      type="range"
                      min={3}
                      max={12}
                      value={lineWidth}
                      onChange={(e) => setLineWidth(Number(e.target.value))}
                      className="w-full accent-[#1F4E46]"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] mb-0.5">
                      <span>Kemiringan</span>
                      <span className="font-mono text-[#5C5A54]">{rotation}°</span>
                    </div>
                    <input
                      type="range"
                      min={-35}
                      max={35}
                      value={rotation}
                      onChange={(e) => setRotation(Number(e.target.value))}
                      className="w-full accent-[#1F4E46]"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-[11px] text-[#1B1B18] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={distress}
                      onChange={(e) => setDistress(e.target.checked)}
                      className="accent-[#1F4E46]"
                    />
                    Efek tekstur tinta stempel asli
                  </label>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-[#1B1B18]">
                    Preset Teks
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {['SALINAN', 'DRAFT', 'RAHASIA', 'CONTOH', 'ASLI'].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setWmText(preset)}
                        className="px-2 py-1 text-[10.5px] font-medium bg-white border border-[#D8D2C7] hover:border-[#1F4E46]"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#1B1B18] mb-1">
                    Teks Watermark
                  </label>
                  <input
                    type="text"
                    value={wmText}
                    onChange={(e) => setWmText(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D8D2C7]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-[#1B1B18]">
                    Pola Watermark
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setWmPattern('tiled')}
                      className={`px-2 py-1.5 text-[11px] font-medium border ${
                        wmPattern === 'tiled'
                          ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46]'
                          : 'bg-white text-[#1B1B18] border-[#D8D2C7]'
                      }`}
                    >
                      Ubin Miring
                    </button>
                    <button
                      type="button"
                      onClick={() => setWmPattern('center')}
                      className={`px-2 py-1.5 text-[11px] font-medium border ${
                        wmPattern === 'center'
                          ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46]'
                          : 'bg-white text-[#1B1B18] border-[#D8D2C7]'
                      }`}
                    >
                      Tengah Besar
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-[11px] font-semibold text-[#1B1B18]">
                    Warna Watermark
                  </label>
                  <div className="flex items-center gap-1.5">
                    {['#1B1B18', '#1F4E46', '#B91C1C', '#1E40AF', '#78716C'].map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setWmColor(hex)}
                        className={`w-7 h-7 border ${
                          wmColor.toUpperCase() === hex
                            ? 'border-[#1B1B18] ring-1 ring-[#1B1B18]'
                            : 'border-[#D8D2C7]'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                    <input
                      type="color"
                      value={wmColor}
                      onChange={(e) => setWmColor(e.target.value)}
                      className="w-7 h-7 border border-[#D8D2C7] bg-white cursor-pointer"
                    />
                  </div>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-[#E4DED4]">
                  <div>
                    <div className="flex justify-between text-[11px] mb-0.5">
                      <span>Transparansi</span>
                      <span className="font-mono text-[#5C5A54]">{wmOpacity}%</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={45}
                      value={wmOpacity}
                      onChange={(e) => setWmOpacity(Number(e.target.value))}
                      className="w-full accent-[#1F4E46]"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] mb-0.5">
                      <span>Ukuran Teks</span>
                      <span className="font-mono text-[#5C5A54]">{wmFontSize}</span>
                    </div>
                    <input
                      type="range"
                      min={18}
                      max={72}
                      value={wmFontSize}
                      onChange={(e) => setWmFontSize(Number(e.target.value))}
                      className="w-full accent-[#1F4E46]"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] mb-0.5">
                      <span>Sudut Kemiringan</span>
                      <span className="font-mono text-[#5C5A54]">{wmAngle}°</span>
                    </div>
                    <input
                      type="range"
                      min={-60}
                      max={60}
                      value={wmAngle}
                      onChange={(e) => setWmAngle(Number(e.target.value))}
                      className="w-full accent-[#1F4E46]"
                    />
                  </div>
                  {wmPattern === 'tiled' && (
                    <div>
                      <div className="flex justify-between text-[11px] mb-0.5">
                        <span>Jarak Ubin</span>
                        <span className="font-mono text-[#5C5A54]">{wmSpacing}</span>
                      </div>
                      <input
                        type="range"
                        min={55}
                        max={160}
                        value={wmSpacing}
                        onChange={(e) => setWmSpacing(Number(e.target.value))}
                        className="w-full accent-[#1F4E46]"
                      />
                    </div>
                  )}
                </div>
              </>
            )}

            {error && (
              <div className="text-[11px] text-[#B84A39] bg-[#B84A39]/10 border border-[#B84A39]/30 px-2.5 py-2">
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 px-4 md:px-5 py-3 border-t border-[#D8D2C7] bg-[#F3EFE8] shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="px-3.5 py-2 text-xs font-medium bg-white border border-[#D8D2C7] text-[#1B1B18] hover:border-[#1B1B18]"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => void handleInsert()}
            disabled={saving}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#1F4E46] text-[#FAF8F4] hover:bg-[#173b35] disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Menyisipkan...
              </>
            ) : (
              <>
                {tab === 'stamp' ? (
                  <Stamp className="w-3.5 h-3.5" strokeWidth={1.75} />
                ) : (
                  <Waves className="w-3.5 h-3.5" strokeWidth={1.75} />
                )}
                {tab === 'stamp' ? 'Sisipkan Stempel' : 'Pasang Watermark'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
