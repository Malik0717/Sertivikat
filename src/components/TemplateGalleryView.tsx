import React, { useEffect, useState } from 'react';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Grid3x3,
  LayoutGrid,
  Loader2,
  Search,
  SlidersHorizontal,
  Square,
} from 'lucide-react';
import { DocCategory, HolidayRecord, TemplateRecord } from '../types/studio';
import { CATEGORY_LABELS } from '../data/presets';
import { ARTWORK_STYLE_LABELS } from '../lib/artworkLibrary';
import { getCalendarSlidePlan } from '../lib/calendar';
import { studioApi } from '../lib/api';
import { TemplateCanvasPreview } from './TemplateCanvasPreview';

interface TemplateGalleryViewProps {
  templates?: TemplateRecord[];
  holidays: HolidayRecord[];
  refreshKey?: number;
  onUseTemplate: (tpl: TemplateRecord) => void;
  onDuplicateTemplate: (tpl: TemplateRecord) => void;
}

const PAGE_SIZE = 30;

export const TemplateGalleryView: React.FC<TemplateGalleryViewProps> = ({
  holidays,
  refreshKey = 0,
  onUseTemplate,
  onDuplicateTemplate,
}) => {
  const [category, setCategory] = useState<DocCategory | 'all'>('sertifikat');
  const [styleFilter, setStyleFilter] = useState<string>('all');
  const [presetFilter, setPresetFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortBy, setSortBy] = useState<'curated' | 'name-asc' | 'name-desc'>('curated');
  const [columns, setColumns] = useState<3 | 2 | 1>(3);
  const [filterOpen, setFilterOpen] = useState(false);
  const [cardSlides, setCardSlides] = useState<Record<string, number>>({});

  const [items, setItems] = useState<TemplateRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [counts, setCounts] = useState<Record<'all' | DocCategory, number>>({
    all: 0,
    sertifikat: 0,
    flyer: 0,
    banner: 0,
    kalender: 0,
  });
  const [presets, setPresets] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 200);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    studioApi
      .listTemplatesPage({
        category,
        q: debouncedSearch,
        style: styleFilter,
        preset: presetFilter,
        sort: sortBy,
        limit: PAGE_SIZE,
        offset: 0,
      })
      .then((page) => {
        if (!active) return;
        setItems(page.items);
        setTotal(page.total);
        setHasMore(page.hasMore);
        setCounts(page.counts);
        setPresets(page.presets);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category, debouncedSearch, styleFilter, presetFilter, sortBy, refreshKey]);

  const handleLoadMore = async (count = PAGE_SIZE) => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const page = await studioApi.listTemplatesPage({
        category,
        q: debouncedSearch,
        style: styleFilter,
        preset: presetFilter,
        sort: sortBy,
        limit: count,
        offset: items.length,
      });
      setItems((prev) => {
        const seen = new Set(prev.map((t) => t.id));
        const next = [...prev];
        for (const t of page.items) {
          if (!seen.has(t.id)) next.push(t);
        }
        return next;
      });
      setTotal(page.total);
      setHasMore(page.hasMore);
    } finally {
      setLoadingMore(false);
    }
  };

  const gridClass =
    columns === 3
      ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4'
      : columns === 2
        ? 'grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5'
        : 'grid-cols-1 sm:grid-cols-2 gap-5';

  return (
    <div className="flex-1 overflow-auto studio-scroll bg-[#FAF8F4]">
      <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-5 space-y-4">
        {/* Search & Headline Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="relative w-full sm:w-64 lg:w-72 shrink-0">
              <Search
                className="w-4 h-4 text-[#5C5A54] absolute left-3 top-1/2 -translate-y-1/2"
                strokeWidth={1.5}
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari gaya, warna, tema..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#D8D2C7] text-[#1B1B18] focus:outline-none focus:border-[#1F4E46]"
              />
            </div>
            <h1 className="hidden sm:block text-lg lg:text-xl font-bold tracking-tight text-[#1B1B18] truncate tabular-nums">
              {total} Template {category === 'all' ? 'Siap Cetak' : CATEGORY_LABELS[category]}.
            </h1>
          </div>

          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2 sm:gap-3 shrink-0">
            <div className="flex items-center gap-1 border border-[#D8D2C7] bg-white p-0.5 shrink-0">
              <button
                onClick={() => setColumns(3)}
                className={`p-1.5 ${columns === 3 ? 'bg-[#1F4E46] text-[#FAF8F4]' : 'text-[#5C5A54] hover:text-[#1B1B18]'}`}
                title="Grid Padat"
              >
                <Grid3x3 className="w-4 h-4" strokeWidth={1.5} />
              </button>
              <button
                onClick={() => setColumns(2)}
                className={`p-1.5 ${columns === 2 ? 'bg-[#1F4E46] text-[#FAF8F4]' : 'text-[#5C5A54] hover:text-[#1B1B18]'}`}
                title="Grid Sedang"
              >
                <LayoutGrid className="w-4 h-4" strokeWidth={1.5} />
              </button>
              <button
                onClick={() => setColumns(1)}
                className={`p-1.5 ${columns === 1 ? 'bg-[#1F4E46] text-[#FAF8F4]' : 'text-[#5C5A54] hover:text-[#1B1B18]'}`}
                title="Pratinjau Besar"
              >
                <Square className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <button
              onClick={() => setFilterOpen((v) => !v)}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border whitespace-nowrap shrink-0 ${
                filterOpen || styleFilter !== 'all' || presetFilter !== 'all'
                  ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46]'
                  : 'bg-white text-[#1B1B18] border-[#D8D2C7] hover:border-[#1F4E46]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
              Menyaring
            </button>

            <label className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white border border-[#D8D2C7] text-xs shrink-0">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#5C5A54] shrink-0" strokeWidth={1.5} />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="bg-transparent text-xs font-medium text-[#1B1B18] focus:outline-none"
              >
                <option value="curated">Kurasi</option>
                <option value="name-asc">Nama A–Z</option>
                <option value="name-desc">Nama Z–A</option>
              </select>
            </label>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto studio-scroll pb-1 border-b border-[#E4DED4]">
          {(['all', 'sertifikat', 'flyer', 'banner', 'kalender'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setCategory(cat);
                setPresetFilter('all');
              }}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                category === cat
                  ? 'border-[#1F4E46] text-[#1F4E46]'
                  : 'border-transparent text-[#5C5A54] hover:text-[#1B1B18]'
              }`}
            >
              {cat === 'all' ? 'Semua' : CATEGORY_LABELS[cat]} ({counts[cat]})
            </button>
          ))}
        </div>

        {/* Filter Bar */}
        {filterOpen && (
          <div className="p-3.5 bg-[#F3EFE8] border border-[#D8D2C7] flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-[#5C5A54] mr-1">Gaya Ornamen:</span>
              <button
                onClick={() => setStyleFilter('all')}
                className={`px-2.5 py-1 text-[11px] border ${
                  styleFilter === 'all'
                    ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46]'
                    : 'bg-white text-[#5C5A54] border-[#D8D2C7]'
                }`}
              >
                Semua
              </button>
              {Object.values(ARTWORK_STYLE_LABELS).map((label) => (
                <button
                  key={label}
                  onClick={() => setStyleFilter(label)}
                  className={`px-2.5 py-1 text-[11px] border ${
                    styleFilter === label
                      ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46]'
                      : 'bg-white text-[#5C5A54] border-[#D8D2C7] hover:text-[#1B1B18]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {presets.length > 1 && (
              <div className="flex items-center gap-2 ml-auto">
                <span className="text-[11px] font-semibold text-[#5C5A54]">Ukuran:</span>
                <select
                  value={presetFilter}
                  onChange={(e) => setPresetFilter(e.target.value)}
                  className="px-2.5 py-1 text-xs bg-white border border-[#D8D2C7]"
                >
                  <option value="all">Semua Ukuran</option>
                  {presets.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        {/* Gallery Grid */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-2 text-xs text-[#5C5A54]">
            <Loader2 className="w-5 h-5 animate-spin text-[#1F4E46]" />
            Memuat template halaman pertama...
          </div>
        ) : (
          <div className={`grid ${gridClass}`}>
            {items.map((tpl) => {
              const { spec, elements, doubleSided, backElements, slides } = tpl.doc;
              const aspectRatio = `${spec.widthMm} / ${spec.heightMm}`;
              const hasBack = Boolean(doubleSided && backElements && backElements.length > 0);
              const flyerSlideCount = slides && slides.length > 1 ? slides.length : 0;
              const activeSlideIdx = flyerSlideCount
                ? Math.min(cardSlides[tpl.id] || 0, flyerSlideCount - 1)
                : 0;
              const previewDoc =
                flyerSlideCount && slides
                  ? {
                      ...tpl.doc,
                      spec: {
                        ...spec,
                        backgroundColor: slides[activeSlideIdx].backgroundColor || spec.backgroundColor,
                      },
                      elements: slides[activeSlideIdx].elements,
                    }
                  : tpl.doc;
              const calEl =
                elements.find((e) => e.type === 'calendar' && e.calendarConfig) ||
                (backElements || []).find((e) => e.type === 'calendar' && e.calendarConfig);
              const calSlideCount = calEl?.calendarConfig
                ? getCalendarSlidePlan(calEl.calendarConfig.variant).length
                : 0;
              const thumbWidth = columns === 1 ? 720 : columns === 2 ? 480 : 340;

              return (
                <div
                  key={tpl.id}
                  className="group border border-[#D8D2C7] bg-white hover:border-[#1F4E46] transition-colors flex flex-col overflow-hidden"
                >
                  <div
                    className="block w-full relative overflow-hidden"
                    style={{
                      aspectRatio,
                      backgroundColor: previewDoc.spec.backgroundColor || '#FAF8F4',
                    }}
                  >
                    <button
                      onClick={() => onUseTemplate(tpl)}
                      className="block w-full h-full text-left relative"
                    >
                      <TemplateCanvasPreview
                        cacheKey={`${tpl.id}|${tpl.updatedAt}|s${activeSlideIdx}`}
                        doc={previewDoc}
                        side="front"
                        holidays={holidays}
                        maxWidthPx={thumbWidth}
                        alt={tpl.name}
                      />
                      <div className="absolute inset-0 bg-[#1B1B18]/0 group-hover:bg-[#1B1B18]/24 transition-colors flex items-center justify-center z-20">
                        <span className="opacity-0 group-hover:opacity-100 transition-opacity px-3 py-1.5 text-xs font-semibold bg-[#1F4E46] text-[#FAF8F4] shadow">
                          Pakai Template
                        </span>
                      </div>
                    </button>

                    {(hasBack || calSlideCount > 1 || flyerSlideCount > 1) && (
                      <div className="absolute top-1.5 right-1.5 z-30 flex items-center gap-1 pointer-events-none">
                        {flyerSlideCount > 1 && (
                          <span className="px-1.5 py-0.5 text-[9px] font-mono font-semibold bg-[#1B1B18]/88 text-[#FAF8F4] border border-[#FAF8F4]/25">
                            {activeSlideIdx + 1}/{flyerSlideCount} Slide
                          </span>
                        )}
                        {calSlideCount > 1 && (
                          <span className="px-1.5 py-0.5 text-[9px] font-mono font-semibold bg-[#B84A39] text-[#FAF8F4] border border-[#FAF8F4]/30">
                            {calSlideCount} Hal.
                          </span>
                        )}
                        {hasBack && flyerSlideCount <= 1 && (
                          <span className="px-1.5 py-0.5 text-[9px] font-mono font-semibold bg-[#1F4E46] text-[#FAF8F4] border border-[#FAF8F4]/30">
                            2 Sisi
                          </span>
                        )}
                      </div>
                    )}

                    {flyerSlideCount > 1 && (
                      <div className="absolute bottom-1.5 left-1.5 right-1.5 z-30 flex items-center justify-between opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity pointer-events-none">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setCardSlides((prev) => ({
                              ...prev,
                              [tpl.id]: (activeSlideIdx - 1 + flyerSlideCount) % flyerSlideCount,
                            }));
                          }}
                          className="pointer-events-auto p-1 bg-[#FAF8F4]/95 border border-[#D8D2C7] text-[#1B1B18] hover:border-[#1F4E46] hover:bg-white shadow-sm"
                          title="Slide sebelumnya"
                          aria-label="Slide sebelumnya"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setCardSlides((prev) => ({
                              ...prev,
                              [tpl.id]: (activeSlideIdx + 1) % flyerSlideCount,
                            }));
                          }}
                          className="pointer-events-auto p-1 bg-[#FAF8F4]/95 border border-[#D8D2C7] text-[#1B1B18] hover:border-[#1F4E46] hover:bg-white shadow-sm"
                          title="Slide berikutnya"
                          aria-label="Slide berikutnya"
                        >
                          <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="px-2.5 py-2 border-t border-[#ECE7DD] flex items-center justify-between gap-2 bg-white">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-[#1B1B18] truncate">
                        {tpl.name}
                      </p>
                      <p className="text-[10px] text-[#5C5A54] font-mono truncate">
                        {spec.presetName}
                        {flyerSlideCount > 1 ? ` · ${flyerSlideCount} Slide` : ''}
                        {calSlideCount > 1 ? ` · ${calSlideCount} Lembar Jan–Des` : calSlideCount === 1 ? ' · Jan–Des' : ''}
                        {hasBack && flyerSlideCount <= 1 ? ' · Bolak-Balik' : ''}
                      </p>
                    </div>
                    <button
                      onClick={() => onDuplicateTemplate(tpl)}
                      className="p-1 text-[#5C5A54] hover:text-[#1F4E46] shrink-0"
                      title="Duplikasi template"
                    >
                      <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && items.length === 0 && (
          <p className="py-16 text-center text-sm text-[#5C5A54]">
            Tidak ada template yang cocok dengan filter pencarian Anda.
          </p>
        )}

        {!loading && hasMore && (
          <div className="pt-4 pb-8 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => handleLoadMore(PAGE_SIZE)}
              disabled={loadingMore}
              className="px-6 py-2.5 text-xs font-semibold bg-[#1F4E46] text-[#FAF8F4] hover:bg-[#173c36] flex items-center gap-2"
            >
              {loadingMore && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Muat 30 Template Lagi ({Math.max(0, total - items.length)} tersisa)
            </button>
            <button
              onClick={() => handleLoadMore(90)}
              disabled={loadingMore}
              className="px-4 py-2.5 text-xs font-medium bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-[#1B1B18]"
            >
              {total - items.length <= 90 ? 'Muat Semua Sisa' : 'Muat 90 Lagi'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
