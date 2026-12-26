import React from 'react';
import { Download, Eye, Printer, Type } from 'lucide-react';
import { ActiveTab } from '../types/studio';

interface StudioHeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  exportMenuOpen: boolean;
  onToggleExportMenu: () => void;
  onCloseExportMenu: () => void;
  exportMenuRef: React.RefObject<HTMLDivElement | null>;
  calendarSlideCount: number;
  docSlideCount: number;
  onOpenQuickEdit: () => void;
  onOpenPreview: () => void;
  onQuickExport: (format: 'pdf' | 'png' | 'jpg') => void;
  onExportCalendarZip: (format: 'png' | 'jpg') => void;
  onExportDocSlidesZip: (format: 'png' | 'jpg') => void;
}

export const StudioHeader: React.FC<StudioHeaderProps> = ({
  activeTab,
  onTabChange,
  exportMenuOpen,
  onToggleExportMenu,
  onCloseExportMenu,
  exportMenuRef,
  calendarSlideCount,
  docSlideCount,
  onOpenQuickEdit,
  onOpenPreview,
  onQuickExport,
  onExportCalendarZip,
  onExportDocSlidesZip,
}) => {
  return (
    <header className="relative h-14 shrink-0 bg-[#FAF8F4] border-b border-[#D8D2C7] px-3 sm:px-5 lg:px-6 flex items-center justify-between gap-3 md:gap-6 z-40">
      {/* Zone 1: Wordmark */}
      <button
        onClick={() => onTabChange('editor')}
        className="text-base sm:text-lg font-bold tracking-tight text-[#1B1B18] whitespace-nowrap shrink-0"
      >
        CetakStudio
      </button>

      {/* Zone 2: Clean single-line navigation links */}
      <nav className="hidden sm:flex items-center gap-3 md:gap-6 text-xs md:text-sm font-medium min-w-0 overflow-x-auto studio-scroll">
        {[
          { id: 'gallery' as const, label: 'Galeri' },
          { id: 'editor' as const, label: 'Editor' },
          { id: 'bulk' as const, label: 'Cetak Massal' },
          { id: 'portal' as const, label: 'Verifikasi QR' },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === item.id
                ? 'border-[#1F4E46] text-[#1F4E46]'
                : 'border-transparent text-[#5C5A54] hover:text-[#1B1B18]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {/* Zone 3: Single Primary Action */}
      <div className="relative shrink-0" ref={exportMenuRef}>
        <button
          onClick={onToggleExportMenu}
          className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 text-xs font-medium bg-[#B84A39] text-[#FAF8F4] hover:bg-[#9c3d2f] transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
          Ekspor
        </button>

        {exportMenuOpen && (
          <div className="absolute right-0 mt-1.5 w-64 bg-[#FAF8F4] border border-[#D8D2C7] shadow-lg py-1 z-50">
            <button
              onClick={() => {
                onCloseExportMenu();
                onOpenQuickEdit();
              }}
              className="w-full px-3.5 py-2 text-left text-xs text-[#1B1B18] hover:bg-white flex items-center gap-2 border-b border-[#E4DED4]"
            >
              <Type className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
              Isi Cepat Nama &amp; Teks
            </button>
            <button
              onClick={() => {
                onCloseExportMenu();
                onOpenPreview();
              }}
              className="w-full px-3.5 py-2 text-left text-xs text-[#1B1B18] hover:bg-white flex items-center gap-2 border-b border-[#E4DED4]"
            >
              <Eye className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
              Pratinjau Hasil Cetak
            </button>
            <button
              onClick={() => onQuickExport('pdf')}
              className="w-full px-3.5 py-2 text-left text-xs text-[#1B1B18] hover:bg-white flex items-center gap-2"
            >
              <Printer className="w-3.5 h-3.5 text-[#B84A39] shrink-0" strokeWidth={1.5} />
              {calendarSlideCount > 1
                ? `Unduh PDF Setahun (${calendarSlideCount} Lembar)`
                : docSlideCount > 1
                  ? `Unduh PDF Semua Slide (${docSlideCount} Hal.)`
                  : 'Unduh PDF Siap Cetak'}
            </button>
            <button
              onClick={() => onQuickExport('png')}
              className="w-full px-3.5 py-2 text-left text-xs text-[#1B1B18] hover:bg-white flex items-center gap-2"
            >
              <Download className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
              {calendarSlideCount > 1
                ? 'Unduh Lembar Aktif (PNG)'
                : docSlideCount > 1
                  ? 'Unduh Slide Aktif (PNG)'
                  : 'Unduh Gambar PNG'}
            </button>
            <button
              onClick={() => onQuickExport('jpg')}
              className="w-full px-3.5 py-2 text-left text-xs text-[#1B1B18] hover:bg-white flex items-center gap-2"
            >
              <Download className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
              {calendarSlideCount > 1
                ? 'Unduh Lembar Aktif (JPG)'
                : docSlideCount > 1
                  ? 'Unduh Slide Aktif (JPG)'
                  : 'Unduh Gambar JPG'}
            </button>
            {calendarSlideCount > 1 && (
              <>
                <button
                  onClick={() => onExportCalendarZip('png')}
                  className="w-full px-3.5 py-2 text-left text-xs text-[#1B1B18] hover:bg-white flex items-center gap-2"
                >
                  <Download className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
                  ZIP Semua Lembar (PNG)
                </button>
                <button
                  onClick={() => onExportCalendarZip('jpg')}
                  className="w-full px-3.5 py-2 text-left text-xs text-[#1B1B18] hover:bg-white flex items-center gap-2"
                >
                  <Download className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
                  ZIP Semua Lembar (JPG)
                </button>
              </>
            )}
            {docSlideCount > 1 && calendarSlideCount <= 1 && (
              <>
                <button
                  onClick={() => onExportDocSlidesZip('png')}
                  className="w-full px-3.5 py-2 text-left text-xs text-[#1B1B18] hover:bg-white flex items-center gap-2"
                >
                  <Download className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
                  ZIP Semua Slide (PNG)
                </button>
                <button
                  onClick={() => onExportDocSlidesZip('jpg')}
                  className="w-full px-3.5 py-2 text-left text-xs text-[#1B1B18] hover:bg-white flex items-center gap-2"
                >
                  <Download className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
                  ZIP Semua Slide (JPG)
                </button>
              </>
            )}
            <button
              onClick={() => {
                onCloseExportMenu();
                onTabChange('bulk');
              }}
              className="w-full px-3.5 py-2 text-left text-xs text-[#1B1B18] hover:bg-white border-t border-[#E4DED4]"
            >
              Buka Cetak Massal (CSV/Excel)
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
