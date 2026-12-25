import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Printer, X } from 'lucide-react';
import { ActiveSide, HolidayRecord, StudioDocument } from '../types/studio';
import { DEFAULT_PREVIEW_SAMPLE_ROW, renderDocumentToCanvas } from '../lib/canvasRenderer';
import {
  cloneDocWithCalendarMonth,
  getDocumentCalendarConfig,
  getDocumentCalendarSlidePlan,
} from '../lib/bulkExport';

interface PrintPreviewModalProps {
  open: boolean;
  doc: StudioDocument;
  projectName: string;
  initialSide: ActiveSide;
  holidays: HolidayRecord[];
  onExportPdf: () => void;
  onExportPng: () => void;
  onExportJpg: () => void;
  onClose: () => void;
}

export const PrintPreviewModal: React.FC<PrintPreviewModalProps> = ({
  open,
  doc,
  projectName,
  initialSide,
  holidays,
  onExportPdf,
  onExportPng,
  onExportJpg,
  onClose,
}) => {
  const [side, setSide] = useState<ActiveSide>(initialSide);
  const [useSampleVars, setUseSampleVars] = useState(true);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const calSlides = getDocumentCalendarSlidePlan(doc);
  const calConfig = getDocumentCalendarConfig(doc);
  const docSlides = doc.slides && doc.slides.length > 1 ? doc.slides : [];
  const [calMonth, setCalMonth] = useState<number>(calConfig?.month || 1);
  const [flyerSlideIdx, setFlyerSlideIdx] = useState<number>(0);

  useEffect(() => {
    if (open) {
      setSide(initialSide);
      setCalMonth(calConfig?.month || 1);
      setFlyerSlideIdx(0);
    }
  }, [open, initialSide, calConfig?.month]);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    setLoading(true);
    const render = async () => {
      try {
        let targetDoc =
          calSlides.length > 1 ? cloneDocWithCalendarMonth(doc, calMonth) : doc;
        if (docSlides.length > 1) {
          const sl = docSlides[Math.min(flyerSlideIdx, docSlides.length - 1)];
          if (sl) {
            targetDoc = {
              ...targetDoc,
              spec: {
                ...targetDoc.spec,
                backgroundColor: sl.backgroundColor || targetDoc.spec.backgroundColor,
              },
              elements: sl.elements,
            };
          }
        }
        const maxSide = 1280;
        const pxPerMm = Math.min(
          maxSide / Math.max(1, targetDoc.spec.widthMm),
          maxSide / Math.max(1, targetDoc.spec.heightMm)
        );
        const canvas = await renderDocumentToCanvas(targetDoc, {
          pxPerMm: Math.max(0.6, pxPerMm),
          rowData: useSampleVars ? DEFAULT_PREVIEW_SAMPLE_ROW : null,
          holidays,
          autoShrinkEnabled: true,
          side,
        });
        if (!alive) return;
        setPreviewUrl(canvas.toDataURL('image/png'));
      } finally {
        if (alive) setLoading(false);
      }
    };
    void render();
    return () => {
      alive = false;
    };
  }, [open, doc, side, calMonth, flyerSlideIdx, calSlides.length, docSlides.length, holidays, useSampleVars]);

  if (!open) return null;

  const activeIdx = Math.max(
    0,
    calSlides.findIndex((s) => s.startMonth === calMonth)
  );

  return (
    <div className="fixed inset-0 z-50 bg-[#1B1B18]/75 flex flex-col">
      {/* Top Bar */}
      <div className="h-14 px-4 bg-[#FAF8F4] border-b border-[#D8D2C7] flex items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-[#1B1B18] truncate">
            Pratinjau Cetak: {projectName}
          </h2>
          <p className="text-[10px] font-mono text-[#5C5A54] truncate">
            {doc.spec.presetName} · {doc.spec.widthMm}×{doc.spec.heightMm} mm · Tanpa garis bantu
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label className="hidden sm:flex items-center gap-1.5 text-[11px] text-[#1B1B18] cursor-pointer mr-1">
            <input
              type="checkbox"
              checked={useSampleVars}
              onChange={(e) => setUseSampleVars(e.target.checked)}
              className="accent-[#1F4E46]"
            />
            Contoh: Fathian Raffasaya
          </label>

          {doc.doubleSided && (
            <div className="flex items-center border border-[#D8D2C7] bg-white p-0.5">
              <button
                onClick={() => setSide('front')}
                className={`px-2 py-1 text-[11px] font-medium ${
                  side === 'front' ? 'bg-[#1F4E46] text-[#FAF8F4]' : 'text-[#5C5A54]'
                }`}
              >
                Depan
              </button>
              <button
                onClick={() => setSide('back')}
                className={`px-2 py-1 text-[11px] font-medium ${
                  side === 'back' ? 'bg-[#1F4E46] text-[#FAF8F4]' : 'text-[#5C5A54]'
                }`}
              >
                Belakang
              </button>
            </div>
          )}

          <button
            onClick={onExportJpg}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-white border border-[#D8D2C7] text-[#1B1B18] hover:border-[#1F4E46] whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
            JPG
          </button>
          <button
            onClick={onExportPng}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-white border border-[#D8D2C7] text-[#1B1B18] hover:border-[#1F4E46] whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
            PNG
          </button>
          <button
            onClick={onExportPdf}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#B84A39] text-[#FAF8F4] hover:bg-[#9c3d2f] whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" strokeWidth={1.5} />
            {calSlides.length > 1
              ? `PDF (${calSlides.length})`
              : docSlides.length > 1
                ? `PDF (${docSlides.length})`
                : 'PDF'}
          </button>
          <button
            onClick={onClose}
            className="p-1.5 text-[#5C5A54] hover:text-[#1B1B18]"
            aria-label="Tutup pratinjau"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Preview Canvas Stage */}
      <div className="flex-1 min-h-0 flex items-center justify-center p-6 overflow-auto studio-scroll">
        {!previewUrl ? (
          <p className="text-xs text-[#FAF8F4]">Menyiapkan pratinjau hasil cetak...</p>
        ) : (
          <img
            src={previewUrl}
            alt="Pratinjau hasil cetak"
            className={`max-w-full max-h-full object-contain shadow-2xl border border-[#D8D2C7]/40 bg-white transition-opacity ${
              loading ? 'opacity-60' : 'opacity-100'
            }`}
          />
        )}
      </div>

      {/* Calendar Slide Footer inside Full Preview */}
      {calSlides.length > 1 && (
        <div className="px-4 py-2 bg-[#FAF8F4] border-t border-[#D8D2C7] flex items-center justify-center gap-2 overflow-x-auto studio-scroll shrink-0">
          <button
            onClick={() => setCalMonth(calSlides[Math.max(0, activeIdx - 1)].startMonth)}
            disabled={activeIdx <= 0}
            className="p-1 border border-[#D8D2C7] bg-white disabled:opacity-35"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
          </button>
          {calSlides.map((sl) => (
            <button
              key={sl.startMonth}
              onClick={() => setCalMonth(sl.startMonth)}
              className={`px-2 py-1 text-[11px] font-mono border whitespace-nowrap ${
                sl.startMonth === calMonth
                  ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46]'
                  : 'bg-white text-[#5C5A54] border-[#D8D2C7]'
              }`}
            >
              {sl.index + 1} {sl.shortLabel}
            </button>
          ))}
          <button
            onClick={() =>
              setCalMonth(calSlides[Math.min(calSlides.length - 1, activeIdx + 1)].startMonth)
            }
            disabled={activeIdx >= calSlides.length - 1}
            className="p-1 border border-[#D8D2C7] bg-white disabled:opacity-35"
          >
            <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      )}
      {/* Flyer / Document Multi-Slide Footer */}
      {docSlides.length > 1 && calSlides.length <= 1 && (
        <div className="px-4 py-2 bg-[#FAF8F4] border-t border-[#D8D2C7] flex items-center justify-center gap-2 overflow-x-auto studio-scroll shrink-0">
          <button
            onClick={() => setFlyerSlideIdx((i) => Math.max(0, i - 1))}
            disabled={flyerSlideIdx <= 0}
            className="p-1 border border-[#D8D2C7] bg-white disabled:opacity-35"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
          </button>
          {docSlides.map((sl, idx) => (
            <button
              key={sl.id}
              onClick={() => setFlyerSlideIdx(idx)}
              className={`px-2.5 py-1 text-[11px] font-mono border whitespace-nowrap ${
                idx === flyerSlideIdx
                  ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46]'
                  : 'bg-white text-[#5C5A54] border-[#D8D2C7]'
              }`}
            >
              {sl.name || `Slide ${idx + 1}`}
            </button>
          ))}
          <button
            onClick={() => setFlyerSlideIdx((i) => Math.min(docSlides.length - 1, i + 1))}
            disabled={flyerSlideIdx >= docSlides.length - 1}
            className="p-1 border border-[#D8D2C7] bg-white disabled:opacity-35"
          >
            <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      )}
    </div>
  );
};
