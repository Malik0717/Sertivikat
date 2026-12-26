import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  Copy,
  Eye,
  EyeOff,
  FolderOpen,
  Frame,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Lock,
  Minus,
  Pencil,
  PenTool,
  Plus,
  QrCode,
  Square,
  Circle,
  Trash2,
  Type,
  Unlock,
  Bookmark,
  Check,
  Table2,
  Columns3,
} from 'lucide-react';
import {
  CalendarVariant,
  DocCategory,
  FrameStyle,
  HolidayRecord,
  ProjectRecord,
  ShapeKind,
  StudioElement,
  TemplateRecord,
} from '../types/studio';
import { CATEGORY_LABELS, DYNAMIC_VARIABLES, TEXT_STYLE_PRESETS, TextStylePreset } from '../data/presets';
import { studioApi } from '../lib/api';
import { getCalendarSlidePlan } from '../lib/calendar';
import { TemplateCanvasPreview } from './TemplateCanvasPreview';

export type LeftPanelTab = 'templates' | 'elements' | 'layers' | 'projects';

interface LeftSidebarProps {
  activeTab: LeftPanelTab;
  onTabChange: (tab: LeftPanelTab) => void;
  templates: TemplateRecord[];
  holidays: HolidayRecord[];
  projects: ProjectRecord[];
  elements: StudioElement[];
  selectedId: string | null;
  onSelectElement: (id: string | null) => void;
  onLoadTemplate: (tpl: TemplateRecord) => void;
  onDuplicateTemplate: (tpl: TemplateRecord) => void;
  onDeleteTemplate: (id: string) => void;
  onLoadProject: (prj: ProjectRecord) => void;
  onAddText: (preset: 'heading' | 'paragraph' | 'variable', token?: string, label?: string) => void;
  onAddTextPreset?: (preset: TextStylePreset) => void;
  onAddShape: (kind: ShapeKind) => void;
  onAddFrame: (style: FrameStyle) => void;
  onAddImage: (url: string, asBackground: boolean) => void;
  onOpenSignatureModal: () => void;
  onAddQr: () => void;
  onAddCalendar: (variant: CalendarVariant) => void;
  onAddTable?: (preset: 'table-3x4' | 'table-4x5' | 'cols-2' | 'cols-3' | 'cols-4') => void;
  onOpenExcelTable?: (mode?: 'grid' | 'columns') => void;
  onMoveLayer: (id: string, dir: 'up' | 'down') => void;
  onToggleLayerProp: (id: string, prop: 'visible' | 'locked') => void;
  onDuplicateElement: (id: string) => void;
  onRenameElement: (id: string, newName: string) => void;
  onDeleteElement: (id: string) => void;
  onError: (msg: string) => void;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  activeTab,
  onTabChange,
  templates,
  holidays,
  projects,
  elements,
  selectedId,
  onSelectElement,
  onLoadTemplate,
  onDuplicateTemplate,
  onDeleteTemplate,
  onLoadProject,
  onAddText,
  onAddTextPreset,
  onAddShape,
  onAddFrame,
  onAddImage,
  onOpenSignatureModal,
  onAddQr,
  onAddCalendar,
  onAddTable,
  onOpenExcelTable,
  onMoveLayer,
  onToggleLayerProp,
  onDuplicateElement,
  onRenameElement,
  onDeleteElement,
  onError,
}) => {
  const [catFilter, setCatFilter] = useState<DocCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [presetFilter, setPresetFilter] = useState('all');
  const [visibleLimit, setVisibleLimit] = useState(24);
  const [uploading, setUploading] = useState(false);
  const [addLayerOpen, setAddLayerOpen] = useState(false);
  const [editingLayerId, setEditingLayerId] = useState<string | null>(null);
  const [editingLayerName, setEditingLayerName] = useState('');

  const counts = {
    all: templates.length,
    sertifikat: templates.filter((t) => t.category === 'sertifikat').length,
    flyer: templates.filter((t) => t.category === 'flyer').length,
    banner: templates.filter((t) => t.category === 'banner').length,
    kalender: templates.filter((t) => t.category === 'kalender').length,
  };

  const categoryPool =
    catFilter === 'all' ? templates : templates.filter((t) => t.category === catFilter);

  const availablePresets = Array.from(
    new Set(categoryPool.map((t) => t.doc.spec.presetName))
  ).sort();

  const q = searchQuery.trim().toLowerCase();
  const filteredTemplates = categoryPool.filter((t) => {
    if (presetFilter !== 'all' && t.doc.spec.presetName !== presetFilter) return false;
    if (!q) return true;
    return (
      t.name.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.doc.spec.presetName.toLowerCase().includes(q)
    );
  });

  const shownTemplates = filteredTemplates.slice(0, visibleLimit);

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    asBackground: boolean
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const url = await studioApi.uploadImage(file);
      onAddImage(url, asBackground);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Gagal mengunggah gambar.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <aside className="flex flex-col h-full bg-[#FAF8F4] border-r border-[#D8D2C7] w-full md:w-[272px] shrink-0">
      {/* Segmented panel tabs */}
      <div className="grid grid-cols-4 border-b border-[#D8D2C7] bg-[#F3EFE8]">
        {[
          { id: 'templates' as const, label: 'Template', icon: LayoutTemplate },
          { id: 'elements' as const, label: 'Elemen', icon: Plus },
          { id: 'layers' as const, label: 'Layers', icon: Layers },
          { id: 'projects' as const, label: 'Proyek', icon: FolderOpen },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onTabChange(id)}
            className={`flex flex-col items-center justify-center py-2.5 px-1 text-[11px] font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === id
                ? 'border-[#1F4E46] text-[#1F4E46] bg-[#FAF8F4]'
                : 'border-transparent text-[#5C5A54] hover:text-[#1B1B18]'
            }`}
          >
            <Icon className="w-4 h-4 mb-1" strokeWidth={1.5} />
            {label}
          </button>
        ))}
      </div>

      {/* Panel body */}
      <div className="flex-1 overflow-y-auto studio-scroll p-4 space-y-4">
        {activeTab === 'templates' && (
          <>
            <div className="space-y-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleLimit(24);
                }}
                placeholder={`Cari ${templates.length.toLocaleString('id-ID')} template...`}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D8D2C7] text-[#1B1B18] focus:outline-none focus:border-[#1F4E46]"
              />

              <div className="flex flex-wrap gap-1">
                {(['all', 'sertifikat', 'flyer', 'banner', 'kalender'] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setCatFilter(cat);
                      setPresetFilter('all');
                      setVisibleLimit(24);
                    }}
                    className={`px-2 py-1 text-[10px] font-medium border transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                      catFilter === cat
                        ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46]'
                        : 'bg-white text-[#5C5A54] border-[#D8D2C7] hover:text-[#1B1B18]'
                    }`}
                  >
                    {cat === 'all' ? 'Semua' : CATEGORY_LABELS[cat]} ({counts[cat]})
                  </button>
                ))}
              </div>

              {availablePresets.length > 1 && (
                <select
                  value={presetFilter}
                  onChange={(e) => {
                    setPresetFilter(e.target.value);
                    setVisibleLimit(24);
                  }}
                  className="w-full px-2 py-1 text-[11px] bg-white border border-[#D8D2C7] text-[#1B1B18]"
                >
                  <option value="all">Semua Ukuran ({categoryPool.length})</option>
                  {availablePresets.map((pn) => (
                    <option key={pn} value={pn}>
                      {pn}
                    </option>
                  ))}
                </select>
              )}

              <p className="text-[10px] text-[#5C5A54] font-mono tabular-nums">
                Menampilkan {shownTemplates.length} dari {filteredTemplates.length} template
              </p>
            </div>

            <div className="space-y-2.5">
              {shownTemplates.map((tpl) => {
                const { spec } = tpl.doc;
                const calEl =
                  tpl.doc.elements.find((e) => e.type === 'calendar') ||
                  (tpl.doc.backElements || []).find((e) => e.type === 'calendar');
                const calSlideCount = calEl?.calendarConfig
                  ? getCalendarSlidePlan(calEl.calendarConfig.variant).length
                  : 0;

                return (
                  <div
                    key={tpl.id}
                    className="border border-[#D8D2C7] bg-white hover:border-[#1F4E46] transition-colors overflow-hidden"
                  >
                    <button
                      onClick={() => onLoadTemplate(tpl)}
                      className="w-full text-left block"
                    >
                      <div
                        className="w-full relative overflow-hidden border-b border-[#E4DED4]"
                        style={{
                          aspectRatio: `${spec.widthMm} / ${spec.heightMm}`,
                          maxHeight: 190,
                          backgroundColor: spec.backgroundColor || '#FAF8F4',
                        }}
                      >
                        <TemplateCanvasPreview
                          cacheKey={`${tpl.id}|${tpl.updatedAt}`}
                          doc={tpl.doc}
                          side="front"
                          holidays={holidays}
                          maxWidthPx={260}
                          alt={tpl.name}
                        />
                      </div>
                      <div className="p-2">
                        <p className="text-[11px] font-semibold text-[#1B1B18] leading-snug line-clamp-1">
                          {tpl.name}
                        </p>
                        <p className="text-[10px] text-[#5C5A54] mt-0.5 font-mono tabular-nums">
                          {CATEGORY_LABELS[tpl.category]} · {tpl.doc.spec.presetName}
                          {calSlideCount > 1 ? ` · ${calSlideCount} Hal.` : ''}
                          {tpl.doc.slides && tpl.doc.slides.length > 1
                            ? ` · ${tpl.doc.slides.length} Slide`
                            : ''}
                          {tpl.doc.doubleSided ? ' · 2 Sisi' : ''}
                        </p>
                      </div>
                    </button>
                    <div className="px-2 pb-1.5 pt-0.5 flex items-center justify-between border-t border-[#F0ECE4]">
                      <button
                        onClick={() => onDuplicateTemplate(tpl)}
                        className="flex items-center gap-1 text-[10px] text-[#5C5A54] hover:text-[#1F4E46]"
                      >
                        <Copy className="w-3 h-3" strokeWidth={1.5} />
                        Duplikasi
                      </button>
                      {!tpl.isSystem && (
                        <button
                          onClick={() => onDeleteTemplate(tpl.id)}
                          className="text-[10px] text-[#5C5A54] hover:text-[#B84A39]"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {shownTemplates.length === 0 && (
                <p className="text-xs text-[#5C5A54] text-center py-6">
                  Tidak ada template yang cocok dengan pencarian Anda.
                </p>
              )}

              {filteredTemplates.length > shownTemplates.length && (
                <div className="flex gap-1.5 pt-1">
                  <button
                    onClick={() => setVisibleLimit((v) => v + 24)}
                    className="flex-1 py-2 text-xs font-medium bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-[#1B1B18]"
                  >
                    Muat 24 Lagi
                  </button>
                  <button
                    onClick={() => setVisibleLimit((v) => Math.min(filteredTemplates.length, v + 60))}
                    className="px-3 py-2 text-xs font-medium bg-[#F3EFE8] border border-[#D8D2C7] hover:border-[#1F4E46] text-[#5C5A54]"
                  >
                    {filteredTemplates.length - shownTemplates.length <= 60 ? 'Semua' : '+60'}
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === 'elements' && (
          <div className="space-y-5">
            {/* Text & Dynamic Variables */}
            <section>
              <h3 className="text-xs font-semibold text-[#1B1B18] mb-2">Teks &amp; Tipografi</h3>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => onAddText('heading')}
                  className="flex items-center gap-2 px-2.5 py-2 text-xs bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-left"
                >
                  <Type className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
                  Judul Besar
                </button>
                <button
                  onClick={() => onAddText('paragraph')}
                  className="flex items-center gap-2 px-2.5 py-2 text-xs bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-left"
                >
                  <Type className="w-3.5 h-3.5 text-[#5C5A54] shrink-0" strokeWidth={1.5} />
                  Paragraf
                </button>
              </div>
              <p className="text-[11px] text-[#5C5A54] mt-3 mb-1.5">Variabel Cetak Massal</p>
              <div className="grid grid-cols-2 gap-1.5">
                {DYNAMIC_VARIABLES.map((v) => (
                  <button
                    key={v.key}
                    onClick={() => onAddText('variable', v.token, v.label)}
                    className="px-2 py-1.5 text-[11px] font-mono bg-white border border-[#D8D2C7] hover:border-[#1F4E46] hover:text-[#1F4E46] text-left truncate"
                    title={`Sisipkan ${v.label}`}
                  >
                    {v.token}
                  </button>
                ))}
              </div>

              {onAddTextPreset && (
                <>
                  <p className="text-[11px] font-semibold text-[#1B1B18] mt-3.5 mb-1.5">
                    Model Teks Siap Pakai
                  </p>
                  <div className="space-y-1.5">
                    {TEXT_STYLE_PRESETS.map((tp) => (
                      <button
                        key={tp.id}
                        type="button"
                        onClick={() => onAddTextPreset(tp)}
                        className="w-full px-2.5 py-2 bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-left transition-colors group"
                        title={`Sisipkan gaya ${tp.label}`}
                      >
                        <div
                          className="truncate leading-tight"
                          style={{
                            fontFamily: tp.fontFamily,
                            fontWeight: tp.fontWeight,
                            fontStyle: tp.fontStyle,
                            fontSize: tp.id === 'script-name' ? 18 : tp.id === 'promo-big' ? 16 : 13,
                            color: tp.color,
                            letterSpacing: `${Math.min(0.14, (tp.letterSpacing || 0) / 1000)}em`,
                            textDecoration: tp.underline ? 'underline' : 'none',
                          }}
                        >
                          {tp.preview}
                        </div>
                        <div className="text-[9.5px] text-[#5C5A54] group-hover:text-[#1F4E46] mt-0.5 truncate">
                          {tp.label}
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </section>

            {/* Media & Signature */}
            <section>
              <h3 className="text-xs font-semibold text-[#1B1B18] mb-2">
                Gambar (JPG / JPEG / PNG), TTD &amp; QR
              </h3>
              <div className="space-y-1.5">
                <label className="flex items-center gap-2 px-3 py-2 text-xs bg-white border border-[#D8D2C7] hover:border-[#1F4E46] cursor-pointer">
                  <ImageIcon className="w-4 h-4 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
                  <span>{uploading ? 'Mengunggah...' : 'Impor Gambar (JPG/JPEG/PNG)'}</span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handleImageUpload(e, false)}
                  />
                </label>
                <label className="flex items-center gap-2 px-3 py-2 text-xs bg-white border border-[#D8D2C7] hover:border-[#1F4E46] cursor-pointer">
                  <ImageIcon className="w-4 h-4 text-[#5C5A54] shrink-0" strokeWidth={1.5} />
                  <span>Foto Latar Penuh (JPG/JPEG/PNG)</span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handleImageUpload(e, true)}
                  />
                </label>
                <button
                  onClick={onOpenSignatureModal}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-left"
                >
                  <PenTool className="w-4 h-4 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
                  Tanda Tangan (Gambar / PNG / JPG)
                </button>
                <button
                  onClick={onAddQr}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-left"
                >
                  <QrCode className="w-4 h-4 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
                  QR Code Verifikasi Otomatis
                </button>
              </div>
            </section>

            {/* Frames / Borders */}
            <section>
              <h3 className="text-xs font-semibold text-[#1B1B18] mb-2">Bingkai Sertifikat</h3>
              <div className="space-y-1.5">
                {[
                  { id: 'classic-ornament' as const, label: 'Ornamen Klasik Sudut' },
                  { id: 'minimal-double' as const, label: 'Minimalis Garis Ganda' },
                  { id: 'geometric-corners' as const, label: 'Sudut Geometris Tegas' },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => onAddFrame(f.id)}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-left"
                  >
                    <Frame className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
                    {f.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Shapes */}
            <section>
              <h3 className="text-xs font-semibold text-[#1B1B18] mb-2">Bentuk Geometri</h3>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { kind: 'rect' as const, label: 'Persegi', icon: Square },
                  { kind: 'circle' as const, label: 'Lingkaran', icon: Circle },
                  { kind: 'line' as const, label: 'Garis', icon: Minus },
                  { kind: 'ribbon' as const, label: 'Pita', icon: Bookmark },
                ].map(({ kind, label, icon: Icon }) => (
                  <button
                    key={kind}
                    onClick={() => onAddShape(kind)}
                    className="flex items-center gap-2 px-2.5 py-2 text-xs bg-white border border-[#D8D2C7] hover:border-[#1F4E46]"
                  >
                    <Icon className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
                    {label}
                  </button>
                ))}
              </div>
            </section>

            {/* Tables & Multi-Column Boxes */}
            {(onAddTable || onOpenExcelTable) && (
              <section>
                <h3 className="text-xs font-semibold text-[#1B1B18] mb-2">Tabel &amp; Kotak Kolom</h3>
                <div className="space-y-1.5">
                  {onOpenExcelTable && (
                    <button
                      type="button"
                      onClick={() => onOpenExcelTable('grid')}
                      className="w-full flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold bg-[#1F4E46] text-[#FAF8F4] hover:bg-[#173c36] transition-colors"
                    >
                      <Table2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                      Buat Tabel Excel (Tak Terbatas)
                    </button>
                  )}
                  {onAddTable && (
                    <>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          onClick={() => onAddTable('table-3x4')}
                          className="flex items-center gap-1.5 px-2.5 py-2 text-xs bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-left"
                        >
                          <Table2 className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
                          <span className="truncate">Tabel 3×4</span>
                        </button>
                        <button
                          onClick={() => onAddTable('table-4x5')}
                          className="flex items-center gap-1.5 px-2.5 py-2 text-xs bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-left"
                        >
                          <Table2 className="w-3.5 h-3.5 text-[#B84A39] shrink-0" strokeWidth={1.5} />
                          <span className="truncate">Tabel 4×5</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          onClick={() => onAddTable('cols-2')}
                          className="flex items-center justify-center gap-1 px-1.5 py-2 text-[11px] bg-white border border-[#D8D2C7] hover:border-[#1F4E46]"
                          title="2 Kotak Kolom Berdampingan"
                        >
                          <Columns3 className="w-3 h-3 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
                          2 Kol.
                        </button>
                        <button
                          onClick={() => onAddTable('cols-3')}
                          className="flex items-center justify-center gap-1 px-1.5 py-2 text-[11px] bg-white border border-[#D8D2C7] hover:border-[#1F4E46]"
                          title="3 Kotak Kolom Paket / Fitur"
                        >
                          <Columns3 className="w-3 h-3 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
                          3 Kol.
                        </button>
                        <button
                          onClick={() => onAddTable('cols-4')}
                          className="flex items-center justify-center gap-1 px-1.5 py-2 text-[11px] bg-white border border-[#D8D2C7] hover:border-[#1F4E46]"
                          title="4 Kotak Kolom Ringkasan"
                        >
                          <Columns3 className="w-3 h-3 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
                          4 Kol.
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </section>
            )}

            {/* Calendar Grid */}
            <section>
              <h3 className="text-xs font-semibold text-[#1B1B18] mb-2">Model Tabel Grid Kalender</h3>
              <div className="space-y-1.5">
                {[
                  { v: 'desk' as const, label: 'Kalender Duduk (Landscape)' },
                  { v: 'desk-tent-port' as const, label: 'Kalender Duduk Segitiga (Portrait)' },
                  { v: 'wall-12' as const, label: 'Dinding 12 Lembar (1 Bulan)' },
                  { v: 'wall-6' as const, label: 'Dinding 6 Lembar (2 Bulan)' },
                  { v: 'wall-4' as const, label: 'Dinding 4 Lembar (3 Bulan)' },
                  { v: 'wall-3' as const, label: 'Dinding 3 Lembar (4 Bulan)' },
                  { v: 'wall-1' as const, label: 'Poster 1 Lembar (12 Bulan)' },
                  { v: 'pocket' as const, label: 'Kalender Saku (12 Bulan Mini)' },
                  { v: 'magnet' as const, label: 'Kalender Magnet Kulkas' },
                  { v: 'planner' as const, label: 'Kalender Planner Bulanan' },
                ].map((c) => (
                  <button
                    key={c.v}
                    onClick={() => onAddCalendar(c.v)}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-left"
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#B84A39] shrink-0" strokeWidth={1.5} />
                    <span className="truncate">{c.label}</span>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'layers' && (
          <div className="space-y-2.5">
            {/* Manual Add Layer control right inside Layers panel */}
            <div className="space-y-2 pb-2 border-b border-[#E4DED4]">
              <button
                onClick={() => setAddLayerOpen((v) => !v)}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#1F4E46] text-[#FAF8F4] hover:bg-[#173c36] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                Tambah Layer Manual
              </button>

              {addLayerOpen && (
                <div className="grid grid-cols-2 gap-1.5 p-2 bg-white border border-[#D8D2C7]">
                  <button
                    onClick={() => {
                      onAddText('heading');
                      setAddLayerOpen(false);
                    }}
                    className="px-2 py-1.5 text-[11px] bg-[#FAF8F4] border border-[#D8D2C7] hover:border-[#1F4E46] text-left flex items-center gap-1.5"
                  >
                    <Type className="w-3 h-3 text-[#1F4E46]" strokeWidth={1.5} />
                    Judul
                  </button>
                  <button
                    onClick={() => {
                      onAddText('paragraph');
                      setAddLayerOpen(false);
                    }}
                    className="px-2 py-1.5 text-[11px] bg-[#FAF8F4] border border-[#D8D2C7] hover:border-[#1F4E46] text-left flex items-center gap-1.5"
                  >
                    <Type className="w-3 h-3 text-[#5C5A54]" strokeWidth={1.5} />
                    Teks
                  </button>
                  <button
                    onClick={() => {
                      onAddText('variable', '{{nama}}', 'Nama Penerima');
                      setAddLayerOpen(false);
                    }}
                    className="px-2 py-1.5 text-[11px] font-mono bg-[#FAF8F4] border border-[#D8D2C7] hover:border-[#1F4E46] text-left truncate"
                  >
                    {`{{nama}}`}
                  </button>
                  <label className="px-2 py-1.5 text-[11px] bg-[#FAF8F4] border border-[#D8D2C7] hover:border-[#1F4E46] text-left flex items-center gap-1.5 cursor-pointer">
                    <ImageIcon className="w-3 h-3 text-[#1F4E46]" strokeWidth={1.5} />
                    Gambar
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        void handleImageUpload(e, false);
                        setAddLayerOpen(false);
                      }}
                    />
                  </label>
                  <button
                    onClick={() => {
                      onAddShape('rect');
                      setAddLayerOpen(false);
                    }}
                    className="px-2 py-1.5 text-[11px] bg-[#FAF8F4] border border-[#D8D2C7] hover:border-[#1F4E46] text-left flex items-center gap-1.5"
                  >
                    <Square className="w-3 h-3 text-[#1F4E46]" strokeWidth={1.5} />
                    Kotak
                  </button>
                  <button
                    onClick={() => {
                      onAddShape('circle');
                      setAddLayerOpen(false);
                    }}
                    className="px-2 py-1.5 text-[11px] bg-[#FAF8F4] border border-[#D8D2C7] hover:border-[#1F4E46] text-left flex items-center gap-1.5"
                  >
                    <Circle className="w-3 h-3 text-[#1F4E46]" strokeWidth={1.5} />
                    Lingkaran
                  </button>
                  <button
                    onClick={() => {
                      onAddShape('line');
                      setAddLayerOpen(false);
                    }}
                    className="px-2 py-1.5 text-[11px] bg-[#FAF8F4] border border-[#D8D2C7] hover:border-[#1F4E46] text-left flex items-center gap-1.5"
                  >
                    <Minus className="w-3 h-3 text-[#1F4E46]" strokeWidth={1.5} />
                    Garis
                  </button>
                  <button
                    onClick={() => {
                      onAddFrame('classic-ornament');
                      setAddLayerOpen(false);
                    }}
                    className="px-2 py-1.5 text-[11px] bg-[#FAF8F4] border border-[#D8D2C7] hover:border-[#1F4E46] text-left flex items-center gap-1.5"
                  >
                    <Frame className="w-3 h-3 text-[#1F4E46]" strokeWidth={1.5} />
                    Bingkai
                  </button>
                  <button
                    onClick={() => {
                      onOpenSignatureModal();
                      setAddLayerOpen(false);
                    }}
                    className="px-2 py-1.5 text-[11px] bg-[#FAF8F4] border border-[#D8D2C7] hover:border-[#1F4E46] text-left flex items-center gap-1.5"
                  >
                    <PenTool className="w-3 h-3 text-[#1F4E46]" strokeWidth={1.5} />
                    TTD
                  </button>
                  <button
                    onClick={() => {
                      onAddQr();
                      setAddLayerOpen(false);
                    }}
                    className="px-2 py-1.5 text-[11px] bg-[#FAF8F4] border border-[#D8D2C7] hover:border-[#1F4E46] text-left flex items-center gap-1.5"
                  >
                    <QrCode className="w-3 h-3 text-[#1F4E46]" strokeWidth={1.5} />
                    QR Code
                  </button>
                  {(onAddTable || onOpenExcelTable) && (
                    <>
                      {onOpenExcelTable && (
                        <button
                          onClick={() => {
                            onOpenExcelTable('grid');
                            setAddLayerOpen(false);
                          }}
                          className="col-span-2 px-2 py-1.5 text-[11px] font-semibold bg-[#1F4E46] text-[#FAF8F4] hover:bg-[#173c36] text-left flex items-center gap-1.5"
                        >
                          <Table2 className="w-3 h-3 shrink-0" strokeWidth={1.5} />
                          Buat Tabel / Kolom Excel (Tak Terbatas)
                        </button>
                      )}
                      {onAddTable && (
                        <>
                          <button
                            onClick={() => {
                              onAddTable('table-3x4');
                              setAddLayerOpen(false);
                            }}
                            className="px-2 py-1.5 text-[11px] bg-[#FAF8F4] border border-[#D8D2C7] hover:border-[#1F4E46] text-left flex items-center gap-1.5"
                          >
                            <Table2 className="w-3 h-3 text-[#1F4E46]" strokeWidth={1.5} />
                            Tabel Data
                          </button>
                          <button
                            onClick={() => {
                              onAddTable('cols-3');
                              setAddLayerOpen(false);
                            }}
                            className="px-2 py-1.5 text-[11px] bg-[#FAF8F4] border border-[#D8D2C7] hover:border-[#1F4E46] text-left flex items-center gap-1.5"
                          >
                            <Columns3 className="w-3 h-3 text-[#1F4E46]" strokeWidth={1.5} />
                            Kotak Kolom
                          </button>
                        </>
                      )}
                    </>
                  )}
                  <button
                    onClick={() => {
                      onAddCalendar('desk');
                      setAddLayerOpen(false);
                    }}
                    className="col-span-2 px-2 py-1.5 text-[11px] bg-[#FAF8F4] border border-[#D8D2C7] hover:border-[#1F4E46] text-left flex items-center gap-1.5"
                  >
                    <Calendar className="w-3 h-3 text-[#B84A39]" strokeWidth={1.5} />
                    Tabel Kalender Duduk
                  </button>
                </div>
              )}

              <p className="text-[10px] font-mono text-[#5C5A54] tabular-nums">
                {elements.length} layer aktif (paling atas = paling depan)
              </p>
            </div>

            {elements.length === 0 && (
              <p className="text-xs text-[#5C5A54] text-center py-6">
                Belum ada layer di sisi ini. Klik &ldquo;Tambah Layer Manual&rdquo; di atas untuk menambahkan elemen baru.
              </p>
            )}
            {[...elements].reverse().map((el) => {
              const isSelected = selectedId === el.id;
              const isRenaming = editingLayerId === el.id;
              return (
                <div
                  key={el.id}
                  onClick={() => onSelectElement(el.id)}
                  className={`flex flex-col gap-1 px-2.5 py-2 border cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#1F4E46]/8 border-[#1F4E46] text-[#1B1B18]'
                      : 'bg-white border-[#D8D2C7] text-[#1B1B18] hover:border-[#B4AB9B]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="min-w-0 flex-1">
                      {isRenaming ? (
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="text"
                            autoFocus
                            value={editingLayerName}
                            onChange={(e) => setEditingLayerName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && editingLayerName.trim()) {
                                onRenameElement(el.id, editingLayerName.trim());
                                setEditingLayerId(null);
                              } else if (e.key === 'Escape') {
                                setEditingLayerId(null);
                              }
                            }}
                            className="w-full px-1.5 py-0.5 text-xs bg-white border border-[#1F4E46] focus:outline-none"
                          />
                          <button
                            onClick={() => {
                              if (editingLayerName.trim()) {
                                onRenameElement(el.id, editingLayerName.trim());
                              }
                              setEditingLayerId(null);
                            }}
                            className="p-0.5 text-[#1F4E46]"
                            title="Simpan nama"
                          >
                            <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </button>
                        </div>
                      ) : (
                        <>
                          <p className="text-xs font-medium truncate">{el.name}</p>
                          <p className="text-[10px] text-[#5C5A54] font-mono tabular-nums">
                            {el.type} · {Math.round(el.x)},{Math.round(el.y)} mm
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-0.5 pt-0.5 border-t border-[#F0ECE4]" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => {
                        setEditingLayerId(el.id);
                        setEditingLayerName(el.name);
                      }}
                      className="p-1 text-[#5C5A54] hover:text-[#1F4E46]"
                      title="Ganti nama layer"
                    >
                      <Pencil className="w-3 h-3" strokeWidth={1.5} />
                    </button>
                    <button
                      onClick={() => onDuplicateElement(el.id)}
                      className="p-1 text-[#5C5A54] hover:text-[#1F4E46]"
                      title="Duplikasi layer"
                    >
                      <Copy className="w-3 h-3" strokeWidth={1.5} />
                    </button>
                    <button
                      onClick={() => onMoveLayer(el.id, 'up')}
                      className="p-1 text-[#5C5A54] hover:text-[#1B1B18]"
                      title="Naikkan lapisan"
                    >
                      <ArrowUp className="w-3 h-3" strokeWidth={1.5} />
                    </button>
                    <button
                      onClick={() => onMoveLayer(el.id, 'down')}
                      className="p-1 text-[#5C5A54] hover:text-[#1B1B18]"
                      title="Turunkan lapisan"
                    >
                      <ArrowDown className="w-3 h-3" strokeWidth={1.5} />
                    </button>
                    <button
                      onClick={() => onToggleLayerProp(el.id, 'visible')}
                      className="p-1 text-[#5C5A54] hover:text-[#1B1B18]"
                      title={el.visible ? 'Sembunyikan' : 'Tampilkan'}
                    >
                      {el.visible ? (
                        <Eye className="w-3 h-3" strokeWidth={1.5} />
                      ) : (
                        <EyeOff className="w-3 h-3 text-[#B84A39]" strokeWidth={1.5} />
                      )}
                    </button>
                    <button
                      onClick={() => onToggleLayerProp(el.id, 'locked')}
                      className="p-1 text-[#5C5A54] hover:text-[#1B1B18]"
                      title={el.locked ? 'Buka kunci' : 'Kunci elemen'}
                    >
                      {el.locked ? (
                        <Lock className="w-3 h-3 text-[#B84A39]" strokeWidth={1.5} />
                      ) : (
                        <Unlock className="w-3 h-3" strokeWidth={1.5} />
                      )}
                    </button>
                    <button
                      onClick={() => onDeleteElement(el.id)}
                      className="p-1 text-[#5C5A54] hover:text-[#B84A39]"
                      title="Hapus elemen"
                    >
                      <Trash2 className="w-3 h-3" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="space-y-2.5">
            {projects.length === 0 ? (
              <p className="text-xs text-[#5C5A54] text-center py-8 leading-relaxed">
                Belum ada proyek tersimpan. Klik tombol Simpan di toolbar atas untuk menyimpan desain Anda.
              </p>
            ) : (
              projects.map((p) => (
                <button
                  key={p.id}
                  onClick={() => onLoadProject(p)}
                  className="w-full text-left p-3 bg-white border border-[#D8D2C7] hover:border-[#1F4E46] transition-colors"
                >
                  <p className="text-xs font-semibold text-[#1B1B18] truncate">{p.name}</p>
                  <p className="text-[11px] text-[#5C5A54] mt-0.5 font-mono tabular-nums">
                    {CATEGORY_LABELS[p.category]} · {p.doc.spec.widthMm}×{p.doc.spec.heightMm} mm
                  </p>
                  <p className="text-[10px] text-[#5C5A54] mt-1">
                    Diperbarui {new Date(p.updatedAt).toLocaleDateString('id-ID')}
                  </p>
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
