import React from 'react';
import { RotateCcw, Type, UserCheck, X } from 'lucide-react';
import { ActiveSide, StudioDocument, StudioElement } from '../types/studio';

interface QuickEditTextModalProps {
  open: boolean;
  doc: StudioDocument;
  side: ActiveSide;
  onSideChange: (side: ActiveSide) => void;
  onUpdateText: (id: string, text: string, side: ActiveSide) => void;
  onFillSampleName: () => void;
  onRestoreVariables: () => void;
  onSelectOnCanvas: (id: string) => void;
  onClose: () => void;
}

export const QuickEditTextModal: React.FC<QuickEditTextModalProps> = ({
  open,
  doc,
  side,
  onSideChange,
  onUpdateText,
  onFillSampleName,
  onRestoreVariables,
  onSelectOnCanvas,
  onClose,
}) => {
  if (!open) return null;

  const elements = side === 'back' ? doc.backElements ?? [] : doc.elements;
  const textElements = elements
    .filter((el): el is StudioElement => el.type === 'text')
    .slice()
    .sort((a, b) => a.y - b.y || a.x - b.x);

  return (
    <div className="fixed inset-0 z-50 bg-[#1B1B18]/45 flex items-center justify-center p-4">
      <div className="w-full max-w-xl max-h-[88vh] flex flex-col bg-[#FAF8F4] border border-[#D8D2C7] shadow-2xl">
        {/* Header */}
        <div className="px-4 py-3 border-b border-[#D8D2C7] bg-[#F3EFE8] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Type className="w-4 h-4 text-[#1F4E46] shrink-0" strokeWidth={1.75} />
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-[#1B1B18] leading-tight">
                Isi Cepat Teks &amp; Nama
              </h2>
              <p className="text-[11px] text-[#5C5A54] truncate">
                Ganti semua teks langsung dari satu tempat tanpa klik satu-persatu di kanvas.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#5C5A54] hover:text-[#1B1B18] shrink-0"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Quick Actions Bar */}
        <div className="px-4 py-2.5 border-b border-[#E4DED4] bg-white flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={onFillSampleName}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold bg-[#1F4E46] text-[#FAF8F4] hover:bg-[#173c36]"
            >
              <UserCheck className="w-3.5 h-3.5" strokeWidth={1.5} />
              Isi Contoh: Fathian Raffasaya
            </button>
            <button
              onClick={onRestoreVariables}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium bg-white border border-[#D8D2C7] text-[#1B1B18] hover:border-[#1F4E46]"
              title="Kembalikan field nama agar siap dipakai di Cetak Massal CSV/Excel"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
              Reset ke {`{{nama}}`}
            </button>
          </div>

          {doc.doubleSided && (
            <div className="flex items-center border border-[#D8D2C7] bg-[#F3EFE8] p-0.5 shrink-0">
              <button
                onClick={() => onSideChange('front')}
                className={`px-2 py-0.5 text-[10px] font-semibold ${
                  side === 'front' ? 'bg-[#1F4E46] text-[#FAF8F4]' : 'text-[#5C5A54]'
                }`}
              >
                Depan
              </button>
              <button
                onClick={() => onSideChange('back')}
                className={`px-2 py-0.5 text-[10px] font-semibold ${
                  side === 'back' ? 'bg-[#1F4E46] text-[#FAF8F4]' : 'text-[#5C5A54]'
                }`}
              >
                Belakang
              </button>
            </div>
          )}
        </div>

        {/* Editable Fields */}
        <div className="flex-1 overflow-y-auto studio-scroll p-4 space-y-3">
          {textElements.length === 0 ? (
            <p className="py-10 text-center text-xs text-[#5C5A54]">
              Belum ada layer teks di sisi ini.
            </p>
          ) : (
            textElements.map((el) => {
              const isMultiline = (el.text || '').includes('\n') || (el.text || '').length > 55;
              const isVar = Boolean(el.variableKey) || /\{\{[^}]+\}\}/.test(el.text || '');
              return (
                <div
                  key={el.id}
                  className="p-2.5 bg-white border border-[#D8D2C7] focus-within:border-[#1F4E46] space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-[11px] font-semibold text-[#1B1B18] flex items-center gap-1.5 truncate">
                      <span>{el.name}</span>
                      {isVar && (
                        <span className="px-1.5 py-0.5 text-[9px] font-mono bg-[#1F4E46]/10 text-[#1F4E46]">
                          Variabel
                        </span>
                      )}
                    </label>
                    <button
                      onClick={() => {
                        onSelectOnCanvas(el.id);
                        onClose();
                      }}
                      className="text-[10px] text-[#1F4E46] hover:underline whitespace-nowrap shrink-0"
                    >
                      Pilih di kanvas
                    </button>
                  </div>

                  {isMultiline ? (
                    <textarea
                      rows={2}
                      value={el.text || ''}
                      onChange={(e) => onUpdateText(el.id, e.target.value, side)}
                      className="w-full px-2.5 py-1.5 text-xs bg-[#FAF8F4] border border-[#D8D2C7] text-[#1B1B18] focus:outline-none focus:border-[#1F4E46]"
                    />
                  ) : (
                    <input
                      type="text"
                      value={el.text || ''}
                      onChange={(e) => onUpdateText(el.id, e.target.value, side)}
                      className="w-full px-2.5 py-1.5 text-xs bg-[#FAF8F4] border border-[#D8D2C7] text-[#1B1B18] focus:outline-none focus:border-[#1F4E46]"
                    />
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 border-t border-[#D8D2C7] bg-[#F3EFE8] flex items-center justify-between">
          <span className="text-[10px] text-[#5C5A54]">
            Perubahan langsung tampil di kanvas secara otomatis.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold bg-[#1F4E46] text-[#FAF8F4] hover:bg-[#173c36]"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};
