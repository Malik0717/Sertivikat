import React from 'react';
import { ChevronLeft, ChevronRight, Copy, Plus, Trash2 } from 'lucide-react';
import { CalendarConfig, StudioDocument, DocumentSlide } from '../types/studio';
import { CalendarSlide } from '../lib/calendar';

interface SlideBarProps {
  doc: StudioDocument;
  calendarSlides: CalendarSlide[];
  activeCalConfig?: CalendarConfig | null;
  activeCalMonth: number;
  activeSlideIndex: number;
  docSlides: DocumentSlide[];
  safeFlyerSlideIdx: number;
  onSelectCalendarSlide: (startMonth: number) => void;
  onSwitchFlyerSlide: (idx: number) => void;
  onAddFlyerSlide: () => void;
  onDuplicateFlyerSlide: () => void;
  onDeleteFlyerSlide: (idx: number) => void;
}

export const SlideBar: React.FC<SlideBarProps> = ({
  doc,
  calendarSlides,
  activeCalConfig,
  activeCalMonth,
  activeSlideIndex,
  docSlides,
  safeFlyerSlideIdx,
  onSelectCalendarSlide,
  onSwitchFlyerSlide,
  onAddFlyerSlide,
  onDuplicateFlyerSlide,
  onDeleteFlyerSlide,
}) => {
  if (calendarSlides.length > 1) {
    return (
      <div className="relative z-10 shrink-0 bg-[#FAF8F4] border-b border-[#D8D2C7] px-3 md:px-4 py-1.5 flex items-center gap-1.5 overflow-x-auto studio-scroll">
        <span className="text-[11px] font-semibold text-[#1B1B18] whitespace-nowrap shrink-0 mr-1">
          Lembar {activeCalConfig?.year ?? 2027} (Jan–Des):
        </span>
        <button
          onClick={() => {
            const prevSlide = calendarSlides[Math.max(0, activeSlideIndex - 1)];
            if (prevSlide) onSelectCalendarSlide(prevSlide.startMonth);
          }}
          disabled={activeSlideIndex <= 0}
          className="p-1 border border-[#D8D2C7] bg-white text-[#1B1B18] hover:border-[#1F4E46] disabled:opacity-35 shrink-0"
          title="Lembar sebelumnya"
          aria-label="Lembar sebelumnya"
        >
          <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
        </button>
        <div className="flex items-center gap-1 shrink-0">
          {calendarSlides.map((sl) => {
            const isActive = sl.startMonth === activeCalMonth;
            return (
              <button
                key={sl.startMonth}
                onClick={() => onSelectCalendarSlide(sl.startMonth)}
                className={`px-2 py-1 text-[11px] font-mono border whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46] font-semibold'
                    : 'bg-white text-[#5C5A54] border-[#D8D2C7] hover:border-[#1F4E46] hover:text-[#1B1B18]'
                }`}
                title={`Lembar ${sl.index + 1}: ${sl.label}`}
              >
                {sl.index + 1} {sl.shortLabel}
              </button>
            );
          })}
        </div>
        <button
          onClick={() => {
            const nextSlide =
              calendarSlides[Math.min(calendarSlides.length - 1, activeSlideIndex + 1)];
            if (nextSlide) onSelectCalendarSlide(nextSlide.startMonth);
          }}
          disabled={activeSlideIndex >= calendarSlides.length - 1}
          className="p-1 border border-[#D8D2C7] bg-white text-[#1B1B18] hover:border-[#1F4E46] disabled:opacity-35 shrink-0"
          title="Lembar berikutnya"
          aria-label="Lembar berikutnya"
        >
          <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.5} />
        </button>
        <span className="ml-auto hidden lg:inline text-[10px] font-mono text-[#5C5A54] whitespace-nowrap shrink-0 pl-2">
          {calendarSlides[activeSlideIndex]?.label} · Ekspor PDF otomatis {calendarSlides.length}{' '}
          hal.
        </span>
      </div>
    );
  }

  if (doc.spec.category === 'flyer' || docSlides.length > 0) {
    return (
      <div className="relative z-10 shrink-0 bg-[#FAF8F4] border-b border-[#D8D2C7] px-3 md:px-4 py-1.5 flex items-center gap-1.5 overflow-x-auto studio-scroll">
        <span className="text-[11px] font-semibold text-[#1B1B18] whitespace-nowrap shrink-0 mr-1">
          Slide ({Math.max(1, docSlides.length)}):
        </span>
        <div className="flex items-center gap-1 shrink-0">
          {(docSlides.length > 0
            ? docSlides
            : [{ id: 'single-1', name: 'Slide 1', elements: doc.elements }]
          ).map((sl, idx) => {
            const isActive = idx === safeFlyerSlideIdx;
            return (
              <button
                key={sl.id}
                type="button"
                onClick={() => onSwitchFlyerSlide(idx)}
                className={`px-2.5 py-1 text-[11px] font-mono border whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46] font-semibold'
                    : 'bg-white text-[#5C5A54] border-[#D8D2C7] hover:border-[#1F4E46] hover:text-[#1B1B18]'
                }`}
              >
                {sl.name || `Slide ${idx + 1}`}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={onAddFlyerSlide}
          className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-white border border-[#1F4E46] text-[#1F4E46] hover:bg-[#1F4E46] hover:text-[#FAF8F4] whitespace-nowrap shrink-0 transition-colors"
          title="Tambah slide baru ke Flyer ini"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
          Tambah Slide
        </button>
        <button
          type="button"
          onClick={onDuplicateFlyerSlide}
          className="flex items-center gap-1 px-2 py-1 text-[11px] bg-white border border-[#D8D2C7] text-[#5C5A54] hover:border-[#1F4E46] hover:text-[#1B1B18] whitespace-nowrap shrink-0"
          title="Duplikasi slide aktif"
        >
          <Copy className="w-3 h-3" strokeWidth={1.5} />
          <span className="hidden sm:inline">Duplikasi</span>
        </button>
        {docSlides.length > 1 && (
          <button
            type="button"
            onClick={() => onDeleteFlyerSlide(safeFlyerSlideIdx)}
            className="flex items-center gap-1 px-2 py-1 text-[11px] bg-white border border-[#D8D2C7] text-[#5C5A54] hover:border-[#B84A39] hover:text-[#B84A39] whitespace-nowrap shrink-0"
            title="Hapus slide aktif"
          >
            <Trash2 className="w-3 h-3" strokeWidth={1.5} />
            <span className="hidden sm:inline">Hapus</span>
          </button>
        )}
        <span className="ml-auto hidden lg:inline text-[10px] font-mono text-[#5C5A54] whitespace-nowrap shrink-0 pl-2">
          {docSlides.length > 1
            ? `Ekspor PDF otomatis ${docSlides.length} hal. · ZIP PNG/JPG`
            : 'Klik "+ Tambah Slide" untuk flyer banyak halaman / carousel'}
        </span>
      </div>
    );
  }

  return null;
};
