import React, { useRef, useState } from 'react';
import { Eraser, Upload, X } from 'lucide-react';
import { studioApi } from '../lib/api';

interface SignatureModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (dataUrl: string) => void;
}

export const SignatureModal: React.FC<SignatureModalProps> = ({ open, onClose, onConfirm }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawing, setDrawing] = useState(false);
  const [hasStroke, setHasStroke] = useState(false);
  const [inkColor, setInkColor] = useState('#1B1B18');
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'draw' | 'upload'>('draw');

  if (!open) return null;

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = e.currentTarget.width / rect.width;
    const scaleY = e.currentTarget.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const p = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = inkColor;
    setDrawing(true);
    setHasStroke(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const p = getPoint(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    setDrawing(false);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
  };

  const handleUseDrawn = () => {
    if (!canvasRef.current || !hasStroke) {
      setError('Goreskan tanda tangan terlebih dahulu.');
      return;
    }
    const url = canvasRef.current.toDataURL('image/png');
    onConfirm(url);
    onClose();
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const url = await studioApi.uploadImage(file);
      onConfirm(url);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat gambar tanda tangan.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B1B18]/45 p-4">
      <div className="w-full max-w-lg bg-[#FAF8F4] border border-[#D8D2C7] shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#D8D2C7]">
          <h2 className="text-base font-semibold text-[#1B1B18]">Tambah Tanda Tangan</h2>
          <button
            onClick={onClose}
            className="p-1.5 text-[#5C5A54] hover:text-[#1B1B18] transition-colors"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="px-5 pt-4 flex gap-2">
          <button
            onClick={() => setMode('draw')}
            className={`px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              mode === 'draw'
                ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46]'
                : 'bg-white text-[#5C5A54] border-[#D8D2C7] hover:text-[#1B1B18]'
            }`}
          >
            Gambar Langsung
          </button>
          <button
            onClick={() => setMode('upload')}
            className={`px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              mode === 'upload'
                ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46]'
                : 'bg-white text-[#5C5A54] border-[#D8D2C7] hover:text-[#1B1B18]'
            }`}
          >
            Unggah PNG Transparan
          </button>
        </div>

        <div className="p-5">
          {mode === 'draw' ? (
            <div className="space-y-3">
              <div className="border border-[#D8D2C7] bg-white relative touch-none">
                <canvas
                  ref={canvasRef}
                  width={640}
                  height={260}
                  className="w-full h-48 cursor-crosshair block"
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                />
                {!hasStroke && (
                  <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-[#5C5A54]">
                    Tarik mouse atau jari di area ini untuk tanda tangan
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#5C5A54]">Tinta:</span>
                  {['#1B1B18', '#1F4E46', '#1E3A5F'].map((c) => (
                    <button
                      key={c}
                      onClick={() => setInkColor(c)}
                      className={`w-6 h-6 border ${
                        inkColor === c ? 'border-[#B84A39] ring-1 ring-[#B84A39]' : 'border-[#D8D2C7]'
                      }`}
                      style={{ backgroundColor: c }}
                      title={c}
                    />
                  ))}
                </div>
                <button
                  onClick={handleClear}
                  className="flex items-center gap-1.5 text-xs text-[#5C5A54] hover:text-[#B84A39] px-2 py-1"
                >
                  <Eraser className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Bersihkan
                </button>
              </div>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center gap-2 border border-dashed border-[#B4AB9B] bg-white py-10 px-4 cursor-pointer hover:border-[#1F4E46] transition-colors">
              <Upload className="w-6 h-6 text-[#1F4E46]" strokeWidth={1.5} />
              <span className="text-sm font-medium text-[#1B1B18]">Pilih file PNG / JPG / JPEG</span>
              <span className="text-xs text-[#5C5A54]">Disarankan PNG transparan, maksimal 5 MB</span>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleFile}
              />
            </label>
          )}

          {error && <p className="mt-3 text-xs text-[#B84A39]">{error}</p>}
        </div>

        <div className="px-5 py-3 border-t border-[#D8D2C7] flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-[#5C5A54] hover:text-[#1B1B18] border border-[#D8D2C7] bg-white"
          >
            Batal
          </button>
          {mode === 'draw' && (
            <button
              onClick={handleUseDrawn}
              className="px-4 py-2 text-xs font-medium text-[#FAF8F4] bg-[#1F4E46] hover:bg-[#173c36]"
            >
              Masukkan ke Kanvas
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
