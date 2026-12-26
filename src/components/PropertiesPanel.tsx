import React, { useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  CalendarCog,
  ChevronsDown,
  ChevronsUp,
  Copy,
  Crop,
  Eraser,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Italic,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  Table2,
  Trash2,
  Underline,
  Unlock,
} from 'lucide-react';
import {
  ActiveSide,
  CalendarConfig,
  CalendarVariant,
  DpiValue,
  StudioDocument,
  StudioElement,
  TableConfig,
  UnitType,
} from '../types/studio';
import {
  DOCUMENT_FONTS,
  DOCUMENT_PRESETS,
  mmToUnit,
  PRINT_COLOR_SWATCHES,
  TEXT_STYLE_PRESETS,
  unitToMm,
} from '../data/presets';
import { getCalendarSlidePlan, MONTH_NAMES_ID } from '../lib/calendar';
import { studioApi } from '../lib/api';

interface PropertiesPanelProps {
  doc: StudioDocument;
  side: ActiveSide;
  selected: StudioElement | null;
  onUpdateSpec: (patch: Partial<StudioDocument['spec']>) => void;
  onUpdateBackBackground: (color: string) => void;
  onToggleDoubleSided: (enabled: boolean) => void;
  onCopyFrontToBack: () => void;
  onSwapSides: () => void;
  onApplyBackPreset: () => void;
  onDeleteBackSide?: () => void;
  onApplyPreset: (presetId: string) => void;
  onUpdateElement: (id: string, patch: Partial<StudioElement>, recordHistory?: boolean) => void;
  onReorderZ: (id: string, action: 'front' | 'back' | 'forward' | 'backward') => void;
  onDuplicateElement: (id: string) => void;
  onDeleteElement: (id: string) => void;
  onOpenHolidayModal: () => void;
  onOpenExcelTable?: (el: StudioElement) => void;
  onOpenRemoveBg?: (el: StudioElement) => void;
  onOpenCropFilter?: (el: StudioElement) => void;
}

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({
  doc,
  side,
  selected,
  onUpdateSpec,
  onUpdateBackBackground,
  onToggleDoubleSided,
  onCopyFrontToBack,
  onSwapSides,
  onApplyBackPreset,
  onDeleteBackSide,
  onApplyPreset,
  onUpdateElement,
  onReorderZ,
  onDuplicateElement,
  onDeleteElement,
  onOpenHolidayModal,
  onOpenExcelTable,
  onOpenRemoveBg,
  onOpenCropFilter,
}) => {
  const [replacingImg, setReplacingImg] = useState(false);
  const [imgReplaceErr, setImgReplaceErr] = useState('');
  const { unit, dpi } = doc.spec;
  const activeBg =
    side === 'back' ? doc.backBackgroundColor || doc.spec.backgroundColor : doc.spec.backgroundColor;

  if (!selected) {
    return (
      <aside className="flex flex-col h-full bg-[#FAF8F4] border-l border-[#D8D2C7] w-full md:w-[276px] shrink-0 overflow-y-auto studio-scroll">
        <div className="px-4 py-3 border-b border-[#D8D2C7] bg-[#F3EFE8]">
          <h2 className="text-xs font-semibold text-[#1B1B18]">Pengaturan Dokumen</h2>
        </div>

        <div className="p-4 space-y-5">
          <div>
            <label className="block text-[11px] font-medium text-[#5C5A54] mb-1.5">
              Preset Ukuran Otomatis
            </label>
            <select
              value={doc.spec.presetId}
              onChange={(e) => onApplyPreset(e.target.value)}
              className="w-full px-2.5 py-2 text-xs bg-white border border-[#D8D2C7] text-[#1B1B18] focus:outline-none focus:border-[#1F4E46]"
            >
              {['sertifikat', 'flyer', 'banner', 'kalender'].map((cat) => (
                <optgroup key={cat} label={cat.toUpperCase()}>
                  {DOCUMENT_PRESETS.filter((p) => p.category === cat).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.labelSize})
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-medium text-[#5C5A54] mb-1">Satuan</label>
              <select
                value={unit}
                onChange={(e) => onUpdateSpec({ unit: e.target.value as UnitType })}
                className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-[#D8D2C7]"
              >
                <option value="mm">mm</option>
                <option value="cm">cm</option>
                <option value="px">px</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#5C5A54] mb-1">Resolusi DPI</label>
              <select
                value={dpi}
                onChange={(e) => onUpdateSpec({ dpi: Number(e.target.value) as DpiValue })}
                className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-[#D8D2C7]"
              >
                <option value={150}>150 DPI</option>
                <option value={300}>300 DPI</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-medium text-[#5C5A54] mb-1">
                Lebar ({unit})
              </label>
              <input
                type="number"
                step="any"
                value={mmToUnit(doc.spec.widthMm, unit, dpi)}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (v > 0) onUpdateSpec({ widthMm: Number(unitToMm(v, unit, dpi).toFixed(2)) });
                }}
                className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums bg-white border border-[#D8D2C7]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#5C5A54] mb-1">
                Tinggi ({unit})
              </label>
              <input
                type="number"
                step="any"
                value={mmToUnit(doc.spec.heightMm, unit, dpi)}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (v > 0) onUpdateSpec({ heightMm: Number(unitToMm(v, unit, dpi).toFixed(2)) });
                }}
                className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums bg-white border border-[#D8D2C7]"
              />
            </div>
          </div>

          <button
            onClick={() =>
              onUpdateSpec({
                widthMm: doc.spec.heightMm,
                heightMm: doc.spec.widthMm,
                orientation: doc.spec.orientation === 'landscape' ? 'portrait' : 'landscape',
              })
            }
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-[#D8D2C7] hover:border-[#1F4E46]"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
            Putar Orientasi ({doc.spec.orientation === 'landscape' ? 'Portrait' : 'Landscape'})
          </button>

          <div>
            <label className="block text-[11px] font-medium text-[#5C5A54] mb-1">
              Bleed Margin (mm)
            </label>
            <input
              type="number"
              min={0}
              max={50}
              step={1}
              value={doc.spec.bleedMm}
              onChange={(e) => onUpdateSpec({ bleedMm: Math.max(0, Number(e.target.value)) })}
              className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums bg-white border border-[#D8D2C7]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#5C5A54] mb-1.5">
              Warna Kertas ({side === 'back' ? 'Sisi Belakang' : 'Sisi Depan'})
            </label>
            <div className="flex items-center gap-2 mb-2">
              <input
                type="color"
                value={activeBg}
                onChange={(e) =>
                  side === 'back'
                    ? onUpdateBackBackground(e.target.value)
                    : onUpdateSpec({ backgroundColor: e.target.value })
                }
                className="w-8 h-8 border border-[#D8D2C7] bg-white cursor-pointer"
              />
              <input
                type="text"
                value={activeBg}
                onChange={(e) =>
                  side === 'back'
                    ? onUpdateBackBackground(e.target.value)
                    : onUpdateSpec({ backgroundColor: e.target.value })
                }
                className="flex-1 px-2.5 py-1.5 text-xs font-mono bg-white border border-[#D8D2C7]"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PRINT_COLOR_SWATCHES.map((c) => (
                <button
                  key={c}
                  onClick={() =>
                    side === 'back'
                      ? onUpdateBackBackground(c)
                      : onUpdateSpec({ backgroundColor: c })
                  }
                  className="w-6 h-6 border border-[#D8D2C7] hover:scale-105 transition-transform"
                  style={{ backgroundColor: c }}
                  title={c}
                />
              ))}
            </div>
          </div>

          {/* Double-sided / Bolak-Balik controls for ALL categories */}
          <div className="pt-3 border-t border-[#D8D2C7] space-y-2">
            <label className="flex items-center gap-2 text-xs font-semibold text-[#1B1B18] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(doc.doubleSided)}
                onChange={(e) => onToggleDoubleSided(e.target.checked)}
                className="accent-[#1F4E46]"
              />
              Cetak Bolak-Balik (2 Sisi)
            </label>
            <p className="text-[10px] text-[#5C5A54] leading-relaxed">
              Berlaku untuk Sertifikat, Flyer, Banner, dan Kalender. Ekspor PDF otomatis menjadi 2 halaman berurutan.
            </p>
            {doc.doubleSided && (
              <div className="space-y-1.5 pt-1">
                <button
                  onClick={onApplyBackPreset}
                  className="w-full py-1.5 px-2.5 text-[11px] font-medium bg-white border border-[#1F4E46] text-[#1F4E46] hover:bg-[#1F4E46]/5"
                >
                  Buat Belakang Senada Depan
                </button>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={onCopyFrontToBack}
                    className="py-1.5 px-2 text-[11px] bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-[#1B1B18]"
                  >
                    Salin ke Blkg
                  </button>
                  <button
                    onClick={onSwapSides}
                    className="py-1.5 px-2 text-[11px] bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-[#1B1B18]"
                  >
                    Tukar Sisi
                  </button>
                </div>
                {onDeleteBackSide && (
                  <button
                    onClick={onDeleteBackSide}
                    className="w-full py-1.5 px-2.5 text-[11px] font-medium bg-white border border-[#B84A39]/50 text-[#B84A39] hover:bg-[#B84A39]/10 flex items-center justify-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                    Hapus Sisi Belakang
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-[#D8D2C7]">
            <p className="text-[11px] text-[#5C5A54] leading-relaxed">
              Pilih elemen di kanvas atau panel Layers untuk mengatur tipografi, warna, bingkai, QR code, maupun grid kalender.
            </p>
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside className="flex flex-col h-full bg-[#FAF8F4] border-l border-[#D8D2C7] w-full md:w-[276px] shrink-0 overflow-y-auto studio-scroll">
      <div className="px-4 py-3 border-b border-[#D8D2C7] bg-[#F3EFE8] flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold text-[#1B1B18] truncate">{selected.name}</h2>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => onDuplicateElement(selected.id)}
            className="p-1 text-[#5C5A54] hover:text-[#1F4E46]"
            title="Duplikasi"
          >
            <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
          <button
            onClick={() => onUpdateElement(selected.id, { visible: !selected.visible }, true)}
            className="p-1 text-[#5C5A54] hover:text-[#1B1B18]"
            title="Tampil / Sembunyi"
          >
            {selected.visible ? (
              <Eye className="w-3.5 h-3.5" strokeWidth={1.5} />
            ) : (
              <EyeOff className="w-3.5 h-3.5 text-[#B84A39]" strokeWidth={1.5} />
            )}
          </button>
          <button
            onClick={() => onUpdateElement(selected.id, { locked: !selected.locked }, true)}
            className="p-1 text-[#5C5A54] hover:text-[#1B1B18]"
            title="Kunci / Buka"
          >
            {selected.locked ? (
              <Lock className="w-3.5 h-3.5 text-[#B84A39]" strokeWidth={1.5} />
            ) : (
              <Unlock className="w-3.5 h-3.5" strokeWidth={1.5} />
            )}
          </button>
          <button
            onClick={() => onDeleteElement(selected.id)}
            className="p-1 text-[#5C5A54] hover:text-[#B84A39]"
            title="Hapus"
          >
            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Editable Layer Name */}
        <div>
          <label className="block text-[10px] text-[#5C5A54] mb-0.5">Nama Layer</label>
          <input
            type="text"
            value={selected.name}
            onChange={(e) => onUpdateElement(selected.id, { name: e.target.value }, false)}
            className="w-full px-2 py-1 text-xs bg-white border border-[#D8D2C7] focus:outline-none focus:border-[#1F4E46]"
          />
        </div>

        {/* Geometry */}
        <section className="space-y-2">
          <p className="text-[11px] font-semibold text-[#1B1B18]">Posisi &amp; Dimensi ({unit})</p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'X', key: 'x' as const, val: selected.x },
              { label: 'Y', key: 'y' as const, val: selected.y },
              { label: 'Lebar', key: 'width' as const, val: selected.width },
              { label: 'Tinggi', key: 'height' as const, val: selected.height },
            ].map((f) => (
              <div key={f.key}>
                <label className="block text-[10px] text-[#5C5A54] mb-0.5">{f.label}</label>
                <input
                  type="number"
                  step="any"
                  value={mmToUnit(f.val, unit, dpi)}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (!Number.isNaN(v)) {
                      onUpdateElement(
                        selected.id,
                        { [f.key]: Number(unitToMm(v, unit, dpi).toFixed(2)) },
                        true
                      );
                    }
                  }}
                  className="w-full px-2 py-1 text-xs font-mono tabular-nums bg-white border border-[#D8D2C7]"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <div>
              <label className="block text-[10px] text-[#5C5A54] mb-0.5">Rotasi (°)</label>
              <input
                type="number"
                value={selected.rotation || 0}
                onChange={(e) =>
                  onUpdateElement(selected.id, { rotation: Number(e.target.value) }, true)
                }
                className="w-full px-2 py-1 text-xs font-mono tabular-nums bg-white border border-[#D8D2C7]"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#5C5A54] mb-0.5">
                Opacity ({Math.round((selected.opacity ?? 1) * 100)}%)
              </label>
              <input
                type="range"
                min={0.05}
                max={1}
                step={0.05}
                value={selected.opacity ?? 1}
                onChange={(e) =>
                  onUpdateElement(selected.id, { opacity: Number(e.target.value) }, false)
                }
                className="w-full accent-[#1F4E46] mt-1.5"
              />
            </div>
          </div>

          {/* Z-Index ordering */}
          <div className="grid grid-cols-4 gap-1 pt-1">
            {[
              { id: 'back' as const, label: 'Belakang', icon: ChevronsDown },
              { id: 'backward' as const, label: 'Mundur', icon: ChevronsDown },
              { id: 'forward' as const, label: 'Maju', icon: ChevronsUp },
              { id: 'front' as const, label: 'Depan', icon: ChevronsUp },
            ].map((b) => (
              <button
                key={b.id}
                onClick={() => onReorderZ(selected.id, b.id)}
                className="px-1 py-1 text-[10px] bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-[#1B1B18] whitespace-nowrap"
              >
                {b.label}
              </button>
            ))}
          </div>
        </section>

        {/* Text controls */}
        {selected.type === 'text' && (
          <section className="space-y-2.5 pt-3 border-t border-[#D8D2C7]">
            <p className="text-[11px] font-semibold text-[#1B1B18]">Tipografi</p>
            <textarea
              rows={3}
              value={selected.text || ''}
              onChange={(e) => onUpdateElement(selected.id, { text: e.target.value }, false)}
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D8D2C7] focus:outline-none focus:border-[#1F4E46]"
            />

            <div>
              <label className="block text-[10px] text-[#5C5A54] mb-0.5">Model Gaya Teks</label>
              <select
                value=""
                onChange={(e) => {
                  const preset = TEXT_STYLE_PRESETS.find((p) => p.id === e.target.value);
                  if (!preset) return;
                  onUpdateElement(
                    selected.id,
                    {
                      fontFamily: preset.fontFamily,
                      fontSize: preset.fontSize,
                      fontWeight: preset.fontWeight,
                      fontStyle: preset.fontStyle,
                      letterSpacing: preset.letterSpacing,
                      lineHeight: preset.lineHeight,
                      underline: Boolean(preset.underline),
                      color: preset.color,
                      textAlign: preset.textAlign,
                    },
                    true
                  );
                }}
                className="w-full px-2 py-1.5 text-xs bg-white border border-[#D8D2C7] focus:outline-none focus:border-[#1F4E46]"
              >
                <option value="">Terapkan model teks cepat...</option>
                {TEXT_STYLE_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] text-[#5C5A54] mb-0.5">Jenis Font</label>
              <select
                value={selected.fontFamily || '"Plus Jakarta Sans", system-ui, sans-serif'}
                onChange={(e) =>
                  onUpdateElement(selected.id, { fontFamily: e.target.value }, true)
                }
                className="w-full px-2 py-1.5 text-xs bg-white border border-[#D8D2C7]"
              >
                {DOCUMENT_FONTS.map((f) => (
                  <option key={f.label} value={f.value} style={{ fontFamily: f.value }}>
                    {f.label} ({f.group})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] text-[#5C5A54] mb-0.5">Ukuran (pt)</label>
                <input
                  type="number"
                  min={5}
                  max={400}
                  step={0.5}
                  value={selected.fontSize || 14}
                  onChange={(e) =>
                    onUpdateElement(selected.id, { fontSize: Number(e.target.value) }, true)
                  }
                  className="w-full px-2 py-1 text-xs font-mono tabular-nums bg-white border border-[#D8D2C7]"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#5C5A54] mb-0.5">Warna Teks</label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={selected.color || '#1B1B18'}
                    onChange={(e) => onUpdateElement(selected.id, { color: e.target.value }, true)}
                    className="w-7 h-7 border border-[#D8D2C7] bg-white cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    value={selected.color || '#1B1B18'}
                    onChange={(e) => onUpdateElement(selected.id, { color: e.target.value }, true)}
                    className="w-full px-1.5 py-1 text-[11px] font-mono bg-white border border-[#D8D2C7]"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-1">
              <div className="flex gap-1">
                <button
                  onClick={() =>
                    onUpdateElement(
                      selected.id,
                      { fontWeight: selected.fontWeight === 'bold' || selected.fontWeight === '700' ? 'normal' : '700' },
                      true
                    )
                  }
                  className={`p-1.5 border ${
                    selected.fontWeight === 'bold' || selected.fontWeight === '700'
                      ? 'bg-[#1F4E46] text-white border-[#1F4E46]'
                      : 'bg-white border-[#D8D2C7]'
                  }`}
                >
                  <Bold className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
                <button
                  onClick={() =>
                    onUpdateElement(
                      selected.id,
                      { fontStyle: selected.fontStyle === 'italic' ? 'normal' : 'italic' },
                      true
                    )
                  }
                  className={`p-1.5 border ${
                    selected.fontStyle === 'italic'
                      ? 'bg-[#1F4E46] text-white border-[#1F4E46]'
                      : 'bg-white border-[#D8D2C7]'
                  }`}
                >
                  <Italic className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
                <button
                  onClick={() =>
                    onUpdateElement(selected.id, { underline: !selected.underline }, true)
                  }
                  className={`p-1.5 border ${
                    selected.underline
                      ? 'bg-[#1F4E46] text-white border-[#1F4E46]'
                      : 'bg-white border-[#D8D2C7]'
                  }`}
                >
                  <Underline className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </div>
              <div className="flex gap-1">
                {[
                  { a: 'left' as const, icon: AlignLeft },
                  { a: 'center' as const, icon: AlignCenter },
                  { a: 'right' as const, icon: AlignRight },
                ].map(({ a, icon: Icon }) => (
                  <button
                    key={a}
                    onClick={() => onUpdateElement(selected.id, { textAlign: a }, true)}
                    className={`p-1.5 border ${
                      selected.textAlign === a
                        ? 'bg-[#1F4E46] text-white border-[#1F4E46]'
                        : 'bg-white border-[#D8D2C7]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] text-[#5C5A54] mb-0.5">Spasi Huruf</label>
                <input
                  type="number"
                  step={10}
                  value={selected.letterSpacing || 0}
                  onChange={(e) =>
                    onUpdateElement(selected.id, { letterSpacing: Number(e.target.value) }, true)
                  }
                  className="w-full px-2 py-1 text-xs font-mono tabular-nums bg-white border border-[#D8D2C7]"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#5C5A54] mb-0.5">Tinggi Baris</label>
                <input
                  type="number"
                  step={0.05}
                  min={0.8}
                  max={3}
                  value={selected.lineHeight || 1.25}
                  onChange={(e) =>
                    onUpdateElement(selected.id, { lineHeight: Number(e.target.value) }, true)
                  }
                  className="w-full px-2 py-1 text-xs font-mono tabular-nums bg-white border border-[#D8D2C7]"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-[#1B1B18] pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(selected.autoShrink)}
                onChange={(e) =>
                  onUpdateElement(selected.id, { autoShrink: e.target.checked }, true)
                }
                className="accent-[#1F4E46]"
              />
              Auto-shrink saat nama panjang
            </label>
          </section>
        )}

        {/* Shape & Frame controls */}
        {(selected.type === 'shape' || selected.type === 'frame') && (
          <section className="space-y-2.5 pt-3 border-t border-[#D8D2C7]">
            <p className="text-[11px] font-semibold text-[#1B1B18]">Warna &amp; Garis</p>
            {selected.type === 'shape' && selected.shapeKind !== 'line' && (
              <div className="flex items-center justify-between gap-2">
                <label className="text-[11px] text-[#5C5A54]">Isi (Fill)</label>
                <input
                  type="color"
                  value={selected.fill && selected.fill !== 'transparent' ? selected.fill : '#1F4E46'}
                  onChange={(e) => onUpdateElement(selected.id, { fill: e.target.value }, true)}
                  className="w-8 h-7 border border-[#D8D2C7] bg-white"
                />
              </div>
            )}
            <div className="flex items-center justify-between gap-2">
              <label className="text-[11px] text-[#5C5A54]">Garis (Stroke)</label>
              <input
                type="color"
                value={selected.stroke && selected.stroke !== 'transparent' ? selected.stroke : '#1F4E46'}
                onChange={(e) => onUpdateElement(selected.id, { stroke: e.target.value }, true)}
                className="w-8 h-7 border border-[#D8D2C7] bg-white"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#5C5A54] mb-0.5">Tebal Garis (mm)</label>
              <input
                type="number"
                min={0}
                max={20}
                step={0.2}
                value={selected.strokeWidth ?? 0.6}
                onChange={(e) =>
                  onUpdateElement(selected.id, { strokeWidth: Number(e.target.value) }, true)
                }
                className="w-full px-2 py-1 text-xs font-mono tabular-nums bg-white border border-[#D8D2C7]"
              />
            </div>
            {selected.type === 'frame' && (
              <div>
                <label className="block text-[10px] text-[#5C5A54] mb-0.5">Model Bingkai</label>
                <select
                  value={selected.frameStyle || 'classic-ornament'}
                  onChange={(e) =>
                    onUpdateElement(
                      selected.id,
                      { frameStyle: e.target.value as StudioElement['frameStyle'] },
                      true
                    )
                  }
                  className="w-full px-2 py-1.5 text-xs bg-white border border-[#D8D2C7]"
                >
                  <option value="classic-ornament">Ornamen Klasik</option>
                  <option value="minimal-double">Minimalis Garis Ganda</option>
                  <option value="geometric-corners">Sudut Geometris</option>
                </select>
              </div>
            )}
          </section>
        )}

        {/* Image & Signature controls */}
        {(selected.type === 'image' || selected.type === 'signature') && (
          <section className="space-y-2.5 pt-3 border-t border-[#D8D2C7]">
            <p className="text-[11px] font-semibold text-[#1B1B18]">
              {selected.type === 'signature' ? 'Tanda Tangan & Latar' : 'Gambar & Penyesuaian'}
            </p>
            {onOpenRemoveBg && selected.src && (
              <button
                type="button"
                onClick={() => onOpenRemoveBg(selected)}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold bg-[#1F4E46] text-[#FAF8F4] hover:bg-[#173b35] transition-colors"
                title="Hapus background polos secara otomatis langsung di browser (tanpa AI)"
              >
                <Eraser className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                Hapus Background (Tanpa AI)
              </button>
            )}
            {onOpenCropFilter && selected.src && (
              <button
                type="button"
                onClick={() => onOpenCropFilter(selected)}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold bg-white border border-[#1F4E46] text-[#1F4E46] hover:bg-[#1F4E46]/5 transition-colors"
                title="Potong bentuk (bulat/oval/persegi) dan atur filter warna gambar tanpa AI"
              >
                <Crop className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                Crop &amp; Filter (Tanpa AI)
              </button>
            )}
            {selected.originalSrc && selected.originalSrc !== selected.src && (
              <button
                type="button"
                onClick={() =>
                  onUpdateElement(
                    selected.id,
                    { src: selected.originalSrc, originalSrc: undefined },
                    true
                  )
                }
                className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 text-[11px] font-medium bg-white border border-[#D8D2C7] text-[#1B1B18] hover:border-[#B84A39] hover:text-[#B84A39]"
              >
                <RotateCcw className="w-3 h-3 shrink-0" strokeWidth={1.6} />
                Kembalikan Gambar Asli
              </button>
            )}
            {selected.type === 'image' && (
              <>
                <label className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium bg-white border border-[#1F4E46] text-[#1F4E46] hover:bg-[#1F4E46]/5 cursor-pointer">
                  <ImageIcon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                  <span>{replacingImg ? 'Mengunggah...' : 'Ganti Gambar (JPG / JPEG / PNG)'}</span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      setReplacingImg(true);
                      setImgReplaceErr('');
                      try {
                        const url = await studioApi.uploadImage(file);
                        onUpdateElement(selected.id, { src: url, originalSrc: undefined }, true);
                      } catch (err) {
                        setImgReplaceErr(
                          err instanceof Error ? err.message : 'Gagal mengganti gambar.'
                        );
                      } finally {
                        setReplacingImg(false);
                      }
                    }}
                  />
                </label>
                {imgReplaceErr && <p className="text-[10px] text-[#B84A39]">{imgReplaceErr}</p>}
                <div>
                  <label className="block text-[10px] text-[#5C5A54] mb-0.5">Mode Pemasangan</label>
                  <select
                    value={selected.fit || 'contain'}
                    onChange={(e) =>
                      onUpdateElement(
                        selected.id,
                        { fit: e.target.value as 'contain' | 'cover' },
                        true
                      )
                    }
                    className="w-full px-2 py-1.5 text-xs bg-white border border-[#D8D2C7]"
                  >
                    <option value="contain">Pas Proporsional (Contain)</option>
                    <option value="cover">Penuhi Bingkai (Cover)</option>
                  </select>
                </div>
              </>
            )}
          </section>
        )}

        {/* QR controls */}
        {selected.type === 'qr' && (
          <section className="space-y-2.5 pt-3 border-t border-[#D8D2C7]">
            <p className="text-[11px] font-semibold text-[#1B1B18]">QR Code Verifikasi</p>
            <div>
              <label className="block text-[10px] text-[#5C5A54] mb-0.5">URL / Data QR</label>
              <input
                type="text"
                value={selected.qrValue || ''}
                onChange={(e) => onUpdateElement(selected.id, { qrValue: e.target.value }, true)}
                className="w-full px-2 py-1.5 text-xs font-mono bg-white border border-[#D8D2C7]"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#5C5A54] mb-0.5">Label Bawah QR</label>
              <input
                type="text"
                value={selected.qrCaption || ''}
                onChange={(e) => onUpdateElement(selected.id, { qrCaption: e.target.value }, true)}
                className="w-full px-2 py-1.5 text-xs bg-white border border-[#D8D2C7]"
              />
            </div>
          </section>
        )}

        {/* Table & Multi-Column Boxes controls */}
        {selected.type === 'table' && selected.tableConfig && (() => {
          const tc = selected.tableConfig;
          const updateTc = (patch: Partial<TableConfig>, record = true) =>
            onUpdateElement(
              selected.id,
              { tableConfig: { ...tc, ...patch } },
              record
            );

          const colCountGrid = Math.max(1, tc.headers.length);
          const colTitles = tc.columnTitles && tc.columnTitles.length > 0 ? tc.columnTitles : tc.headers;
          const colBodies = tc.columnBodies && tc.columnBodies.length > 0 ? tc.columnBodies : colTitles.map(() => 'Isi poin ringkas untuk kolom ini.');

          return (
            <section className="space-y-3 pt-3 border-t border-[#D8D2C7]">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold text-[#1B1B18]">
                  {tc.mode === 'columns' ? 'Kotak Kolom' : 'Tabel Data'}
                </p>
                <span className="text-[9.5px] font-mono text-[#5C5A54]">
                  {tc.mode === 'columns'
                    ? `${colTitles.length} kol.`
                    : `${tc.rows.length}×${colCountGrid}`}
                </span>
              </div>

              {onOpenExcelTable && (
                <button
                  type="button"
                  onClick={() => onOpenExcelTable(selected)}
                  className="w-full flex items-center justify-center gap-1.5 px-2.5 py-2 text-[11px] font-semibold bg-[#1F4E46] text-[#FAF8F4] hover:bg-[#173c36] transition-colors"
                >
                  <Table2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                  Buka Editor Excel (Tak Terbatas)
                </button>
              )}

              {/* Mode toggle */}
              <div className="grid grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={() => updateTc({ mode: 'grid' })}
                  className={`py-1.5 text-[11px] font-medium border ${
                    tc.mode === 'grid'
                      ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46]'
                      : 'bg-white text-[#5C5A54] border-[#D8D2C7]'
                  }`}
                >
                  Tabel Grid
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateTc({
                      mode: 'columns',
                      columnTitles:
                        tc.columnTitles && tc.columnTitles.length > 0
                          ? tc.columnTitles
                          : ['Kolom 1', 'Kolom 2', 'Kolom 3'],
                      columnBodies:
                        tc.columnBodies && tc.columnBodies.length > 0
                          ? tc.columnBodies
                          : [
                              'Poin ringkas pertama.\nSiap diedit langsung.',
                              'Poin ringkas kedua.\nGanti sesuai kebutuhan.',
                              'Poin ringkas ketiga.\nTambah atau kurangi kolom.',
                            ],
                      gapMm: tc.gapMm ?? 4,
                    })
                  }
                  className={`py-1.5 text-[11px] font-medium border ${
                    tc.mode === 'columns'
                      ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46]'
                      : 'bg-white text-[#5C5A54] border-[#D8D2C7]'
                  }`}
                >
                  Kotak Kolom
                </button>
              </div>

              {/* Font size & align */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-[#5C5A54] mb-0.5">Ukuran Teks</label>
                  <input
                    type="number"
                    min={6}
                    max={28}
                    value={tc.fontSize}
                    onChange={(e) => updateTc({ fontSize: Math.max(6, Number(e.target.value)) })}
                    className="w-full px-2 py-1 text-xs font-mono tabular-nums bg-white border border-[#D8D2C7]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-[#5C5A54] mb-0.5">Perataan</label>
                  <div className="grid grid-cols-3 gap-1">
                    {[
                      { a: 'left' as const, icon: AlignLeft },
                      { a: 'center' as const, icon: AlignCenter },
                      { a: 'right' as const, icon: AlignRight },
                    ].map(({ a, icon: Icon }) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => updateTc({ textAlign: a })}
                        className={`p-1.5 border flex items-center justify-center ${
                          tc.textAlign === a
                            ? 'bg-[#1F4E46] text-white border-[#1F4E46]'
                            : 'bg-white border-[#D8D2C7]'
                        }`}
                      >
                        <Icon className="w-3 h-3" strokeWidth={1.5} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Colors */}
              <div className="grid grid-cols-3 gap-1.5">
                <div>
                  <label className="block text-[9.5px] text-[#5C5A54] mb-0.5">Header</label>
                  <input
                    type="color"
                    value={tc.headerBgColor}
                    onChange={(e) =>
                      updateTc({ headerBgColor: e.target.value, columnAccent: e.target.value })
                    }
                    className="w-full h-7 border border-[#D8D2C7] bg-white cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[9.5px] text-[#5C5A54] mb-0.5">Garis</label>
                  <input
                    type="color"
                    value={tc.borderColor === 'transparent' ? '#D8D2C7' : tc.borderColor}
                    onChange={(e) => updateTc({ borderColor: e.target.value })}
                    className="w-full h-7 border border-[#D8D2C7] bg-white cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[9.5px] text-[#5C5A54] mb-0.5">Latar Sel</label>
                  <input
                    type="color"
                    value={tc.bodyBgColor}
                    onChange={(e) => updateTc({ bodyBgColor: e.target.value })}
                    className="w-full h-7 border border-[#D8D2C7] bg-white cursor-pointer"
                  />
                </div>
              </div>

              {tc.mode === 'grid' ? (
                <div className="space-y-2.5">
                  <label className="flex items-center gap-2 text-xs text-[#1B1B18] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tc.showHeader !== false}
                      onChange={(e) => updateTc({ showHeader: e.target.checked })}
                      className="accent-[#1F4E46]"
                    />
                    Tampilkan baris header
                  </label>

                  {/* Add / remove rows & cols */}
                  <div className="grid grid-cols-2 gap-1.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateTc({
                            rows: [...tc.rows, Array(colCountGrid).fill('—')],
                          })
                        }
                        className="flex-1 flex items-center justify-center gap-1 py-1 text-[10px] font-medium bg-white border border-[#D8D2C7] hover:border-[#1F4E46]"
                      >
                        <Plus className="w-3 h-3" strokeWidth={1.5} />
                        Baris
                      </button>
                      <button
                        type="button"
                        disabled={tc.rows.length <= 1}
                        onClick={() => updateTc({ rows: tc.rows.slice(0, -1) })}
                        className="p-1 bg-white border border-[#D8D2C7] hover:border-[#B84A39] disabled:opacity-35"
                        title="Hapus baris terakhir"
                      >
                        <Minus className="w-3 h-3" strokeWidth={1.5} />
                      </button>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateTc({
                            headers: [...tc.headers, `Kol ${colCountGrid + 1}`],
                            colWidths: [...(tc.colWidths || Array(colCountGrid).fill(1)), 1],
                            rows: tc.rows.map((row) => [...row, '—']),
                          })
                        }
                        className="flex-1 flex items-center justify-center gap-1 py-1 text-[10px] font-medium bg-white border border-[#D8D2C7] hover:border-[#1F4E46]"
                      >
                        <Plus className="w-3 h-3" strokeWidth={1.5} />
                        Kolom
                      </button>
                      <button
                        type="button"
                        disabled={colCountGrid <= 1}
                        onClick={() =>
                          updateTc({
                            headers: tc.headers.slice(0, -1),
                            colWidths: (tc.colWidths || Array(colCountGrid).fill(1)).slice(0, -1),
                            rows: tc.rows.map((row) => row.slice(0, -1)),
                          })
                        }
                        className="p-1 bg-white border border-[#D8D2C7] hover:border-[#B84A39] disabled:opacity-35"
                        title="Hapus kolom terakhir"
                      >
                        <Minus className="w-3 h-3" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>

                  {/* Header editor */}
                  <div>
                    <p className="text-[10px] font-medium text-[#5C5A54] mb-1">Judul Kolom</p>
                    <div className="space-y-1">
                      {tc.headers.map((hVal, cIdx) => (
                        <input
                          key={cIdx}
                          type="text"
                          value={hVal}
                          onChange={(e) => {
                            const next = [...tc.headers];
                            next[cIdx] = e.target.value;
                            updateTc({ headers: next }, false);
                          }}
                          placeholder={`Header ${cIdx + 1}`}
                          className="w-full px-2 py-1 text-[11px] font-semibold bg-white border border-[#D8D2C7] focus:outline-none focus:border-[#1F4E46]"
                        />
                      ))}
                    </div>
                  </div>

                  {/* Rows editor */}
                  <div>
                    <p className="text-[10px] font-medium text-[#5C5A54] mb-1">
                      Isi Sel ({tc.rows.length} baris × {colCountGrid} kol.)
                    </p>
                    <div className="max-h-52 overflow-y-auto studio-scroll space-y-2 pr-0.5">
                      {tc.rows.map((row, rIdx) => (
                        <div key={rIdx} className="p-1.5 bg-[#F3EFE8] border border-[#E4DED4] space-y-1">
                          <p className="text-[9px] font-mono text-[#5C5A54]">Baris {rIdx + 1}</p>
                          {tc.headers.map((hdr, cIdx) => (
                            <input
                              key={cIdx}
                              type="text"
                              value={row[cIdx] ?? ''}
                              placeholder={hdr || `Sel ${cIdx + 1}`}
                              onChange={(e) => {
                                const nextRows = tc.rows.map((rw, ri) =>
                                  ri === rIdx
                                    ? tc.headers.map((_, ci) =>
                                        ci === cIdx ? e.target.value : (rw[ci] ?? '')
                                      )
                                    : rw
                                );
                                updateTc({ rows: nextRows }, false);
                              }}
                              className="w-full px-1.5 py-1 text-[10.5px] bg-white border border-[#D8D2C7] focus:outline-none focus:border-[#1F4E46]"
                            />
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-[10px] text-[#5C5A54]">
                        Jumlah Kotak Kolom (Tak Terbatas)
                      </label>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={colTitles.length <= 1}
                          onClick={() =>
                            updateTc({
                              columnTitles: colTitles.slice(0, -1),
                              columnBodies: colBodies.slice(0, -1),
                            })
                          }
                          className="p-1 bg-white border border-[#D8D2C7] hover:border-[#B84A39] disabled:opacity-35"
                          title="Kurangi 1 kolom"
                        >
                          <Minus className="w-3 h-3" strokeWidth={1.5} />
                        </button>
                        <span className="text-[11px] font-mono tabular-nums px-1.5">
                          {colTitles.length}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateTc({
                              columnTitles: [...colTitles, `Kolom ${colTitles.length + 1}`],
                              columnBodies: [
                                ...colBodies,
                                `Keterangan singkat kolom ${colBodies.length + 1}.`,
                              ],
                            })
                          }
                          className="p-1 bg-white border border-[#D8D2C7] hover:border-[#1F4E46]"
                          title="Tambah 1 kolom"
                        >
                          <Plus className="w-3 h-3" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      {[2, 3, 4].map((cnt) => (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => {
                            const nextT = Array.from(
                              { length: cnt },
                              (_, i) => colTitles[i] || `Kolom ${i + 1}`
                            );
                            const nextB = Array.from(
                              { length: cnt },
                              (_, i) => colBodies[i] || `Keterangan singkat kolom ${i + 1}.`
                            );
                            updateTc({ columnTitles: nextT, columnBodies: nextB });
                          }}
                          className={`py-1 text-[11px] font-mono border ${
                            colTitles.length === cnt
                              ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46]'
                              : 'bg-white text-[#5C5A54] border-[#D8D2C7]'
                          }`}
                        >
                          {cnt} Kolom
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] text-[#5C5A54] mb-0.5">Jarak Antar Kolom (mm)</label>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      step={0.5}
                      value={tc.gapMm ?? 4}
                      onChange={(e) => updateTc({ gapMm: Math.max(0, Number(e.target.value)) })}
                      className="w-full px-2 py-1 text-xs font-mono tabular-nums bg-white border border-[#D8D2C7]"
                    />
                  </div>
                  <div className="max-h-60 overflow-y-auto studio-scroll space-y-2 pr-0.5">
                    {colTitles.map((tVal, idx) => (
                      <div key={idx} className="p-2 bg-[#F3EFE8] border border-[#E4DED4] space-y-1">
                        <p className="text-[9px] font-mono text-[#5C5A54]">Kolom {idx + 1}</p>
                        <input
                          type="text"
                          value={tVal}
                          onChange={(e) => {
                            const nextT = [...colTitles];
                            nextT[idx] = e.target.value;
                            updateTc({ columnTitles: nextT }, false);
                          }}
                          placeholder="Judul kolom"
                          className="w-full px-2 py-1 text-[11px] font-semibold bg-white border border-[#D8D2C7] focus:outline-none focus:border-[#1F4E46]"
                        />
                        <textarea
                          rows={2}
                          value={colBodies[idx] ?? ''}
                          onChange={(e) => {
                            const nextB = [...colBodies];
                            nextB[idx] = e.target.value;
                            updateTc({ columnBodies: nextB }, false);
                          }}
                          placeholder="Isi poin kolom..."
                          className="w-full px-2 py-1 text-[10.5px] bg-white border border-[#D8D2C7] focus:outline-none focus:border-[#1F4E46]"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          );
        })()}

        {/* Calendar configuration */}
        {selected.type === 'calendar' && selected.calendarConfig && (
          <section className="space-y-2.5 pt-3 border-t border-[#D8D2C7]">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold text-[#1B1B18]">Generator Kalender</p>
              <button
                onClick={onOpenHolidayModal}
                className="flex items-center gap-1 text-[11px] text-[#B84A39] hover:underline"
              >
                <CalendarCog className="w-3.5 h-3.5" strokeWidth={1.5} />
                Hari Libur
              </button>
            </div>

            <div>
              <label className="block text-[10px] text-[#5C5A54] mb-0.5">Format Kalender</label>
              <select
                value={selected.calendarConfig.variant}
                onChange={(e) =>
                  onUpdateElement(
                    selected.id,
                    {
                      calendarConfig: {
                        ...selected.calendarConfig!,
                        variant: e.target.value as CalendarVariant,
                      },
                    },
                    true
                  )
                }
                className="w-full px-2 py-1.5 text-xs bg-white border border-[#D8D2C7]"
              >
                <option value="desk">Kalender Duduk (Landscape)</option>
                <option value="desk-tent-port">Kalender Duduk Segitiga (Portrait)</option>
                <option value="wall-12">Dinding 12 Lembar (1 bln)</option>
                <option value="wall-6">Dinding 6 Lembar (2 bln)</option>
                <option value="wall-4">Dinding 4 Lembar (3 bln)</option>
                <option value="wall-3">Dinding 3 Lembar (4 bln)</option>
                <option value="wall-1">Dinding 1 Lembar (12 bln)</option>
                <option value="pocket">Kalender Saku (12 bln mini)</option>
                <option value="magnet">Kalender Magnet Kulkas</option>
                <option value="planner">Kalender Planner Bulanan</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] text-[#5C5A54] mb-0.5">Gaya Tabel Grid</label>
              <select
                value={selected.calendarConfig.gridStyle || 'editorial'}
                onChange={(e) =>
                  onUpdateElement(
                    selected.id,
                    {
                      calendarConfig: {
                        ...selected.calendarConfig!,
                        gridStyle: e.target.value as CalendarConfig['gridStyle'],
                      },
                    },
                    true
                  )
                }
                className="w-full px-2 py-1.5 text-xs bg-white border border-[#D8D2C7]"
              >
                <option value="academic">Akademik / Kampus (Resmi)</option>
                <option value="editorial">Editorial Klasik</option>
                <option value="minimal">Minimalis Garis Tipis</option>
                <option value="bordered">Bingkai Tegas</option>
                <option value="pill">Badge Libur Bulat</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] text-[#5C5A54] mb-0.5">Tahun</label>
                <input
                  type="number"
                  min={1970}
                  max={2100}
                  value={selected.calendarConfig.year}
                  onChange={(e) =>
                    onUpdateElement(
                      selected.id,
                      {
                        calendarConfig: {
                          ...selected.calendarConfig!,
                          year: Math.max(1970, Number(e.target.value)),
                        },
                      },
                      true
                    )
                  }
                  className="w-full px-2 py-1 text-xs font-mono tabular-nums bg-white border border-[#D8D2C7]"
                />
              </div>
              {selected.calendarConfig.variant !== 'wall-1' &&
                selected.calendarConfig.variant !== 'pocket' && (
                  <div>
                    <label className="block text-[10px] text-[#5C5A54] mb-0.5">
                      {['wall-6', 'wall-4', 'wall-3'].includes(selected.calendarConfig.variant)
                        ? 'Mulai Bulan'
                        : 'Bulan'}
                    </label>
                  <select
                    value={selected.calendarConfig.month}
                    onChange={(e) =>
                      onUpdateElement(
                        selected.id,
                        {
                          calendarConfig: {
                            ...selected.calendarConfig!,
                            month: Number(e.target.value),
                          },
                        },
                        true
                      )
                    }
                    className="w-full px-2 py-1 text-xs bg-white border border-[#D8D2C7]"
                  >
                    {MONTH_NAMES_ID.map((m, idx) => (
                      <option key={m} value={idx + 1}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {(() => {
              const plan = getCalendarSlidePlan(selected.calendarConfig.variant);
              return (
                <div className="p-2 bg-[#F3EFE8] border border-[#D8D2C7] space-y-1.5">
                  <p className="text-[10px] font-medium text-[#1B1B18] leading-snug">
                    Otomatis 1 tahun penuh (Jan–Des):{' '}
                    <span className="font-mono font-semibold text-[#1F4E46]">
                      {plan.length} lembar
                    </span>{' '}
                    siap ekspor PDF / ZIP.
                  </p>
                  {plan.length > 1 && (
                    <div className="flex flex-wrap gap-1">
                      {plan.map((sl) => (
                        <button
                          key={sl.startMonth}
                          type="button"
                          onClick={() =>
                            onUpdateElement(
                              selected.id,
                              {
                                calendarConfig: {
                                  ...selected.calendarConfig!,
                                  month: sl.startMonth,
                                },
                              },
                              false
                            )
                          }
                          className={`px-1.5 py-0.5 text-[9px] font-mono border ${
                            selected.calendarConfig!.month === sl.startMonth
                              ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46]'
                              : 'bg-white text-[#5C5A54] border-[#D8D2C7] hover:border-[#1F4E46]'
                          }`}
                          title={sl.label}
                        >
                          {sl.shortLabel}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}

            <div>
              <label className="block text-[10px] text-[#5C5A54] mb-0.5">Awal Pekan</label>
              <select
                value={selected.calendarConfig.weekStartsOn}
                onChange={(e) =>
                  onUpdateElement(
                    selected.id,
                    {
                      calendarConfig: {
                        ...selected.calendarConfig!,
                        weekStartsOn: Number(e.target.value) as 0 | 1,
                      },
                    },
                    true
                  )
                }
                className="w-full px-2 py-1.5 text-xs bg-white border border-[#D8D2C7]"
              >
                <option value={1}>Senin</option>
                <option value={0}>Minggu</option>
              </select>
            </div>

            <label className="flex items-center gap-2 text-xs text-[#1B1B18] cursor-pointer">
              <input
                type="checkbox"
                checked={selected.calendarConfig.showPasaran}
                onChange={(e) =>
                  onUpdateElement(
                    selected.id,
                    {
                      calendarConfig: {
                        ...selected.calendarConfig!,
                        showPasaran: e.target.checked,
                      },
                    },
                    true
                  )
                }
                className="accent-[#1F4E46]"
              />
              Tampilkan Pasaran Jawa (Legi–Kliwon)
            </label>

            <label className="flex items-center gap-2 text-xs text-[#1B1B18] cursor-pointer">
              <input
                type="checkbox"
                checked={selected.calendarConfig.showHolidayNotes}
                onChange={(e) =>
                  onUpdateElement(
                    selected.id,
                    {
                      calendarConfig: {
                        ...selected.calendarConfig!,
                        showHolidayNotes: e.target.checked,
                      },
                    },
                    true
                  )
                }
                className="accent-[#1F4E46]"
              />
              Tampilkan catatan hari libur
            </label>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <label className="block text-[10px] text-[#5C5A54] mb-0.5">Warna Header</label>
                <input
                  type="color"
                  value={selected.calendarConfig.headerBgColor}
                  onChange={(e) =>
                    onUpdateElement(
                      selected.id,
                      {
                        calendarConfig: {
                          ...selected.calendarConfig!,
                          headerBgColor: e.target.value,
                        },
                      },
                      true
                    )
                  }
                  className="w-full h-7 border border-[#D8D2C7] bg-white"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#5C5A54] mb-0.5">Warna Libur</label>
                <input
                  type="color"
                  value={selected.calendarConfig.holidayColor}
                  onChange={(e) =>
                    onUpdateElement(
                      selected.id,
                      {
                        calendarConfig: {
                          ...selected.calendarConfig!,
                          holidayColor: e.target.value,
                        },
                      },
                      true
                    )
                  }
                  className="w-full h-7 border border-[#D8D2C7] bg-white"
                />
              </div>
            </div>
          </section>
        )}

        {/* Shadow controls */}
        <section className="space-y-2 pt-3 border-t border-[#D8D2C7]">
          <p className="text-[11px] font-semibold text-[#1B1B18]">Bayangan (Shadow)</p>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] text-[#5C5A54] mb-0.5">Blur</label>
              <input
                type="number"
                min={0}
                max={30}
                value={selected.shadow?.blur ?? 0}
                onChange={(e) =>
                  onUpdateElement(
                    selected.id,
                    {
                      shadow: {
                        color: selected.shadow?.color || 'rgba(27,27,24,0.22)',
                        blur: Number(e.target.value),
                        offsetX: selected.shadow?.offsetX ?? 2,
                        offsetY: selected.shadow?.offsetY ?? 2,
                      },
                    },
                    true
                  )
                }
                className="w-full px-2 py-1 text-xs font-mono tabular-nums bg-white border border-[#D8D2C7]"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#5C5A54] mb-0.5">Offset Y</label>
              <input
                type="number"
                min={-20}
                max={20}
                value={selected.shadow?.offsetY ?? 0}
                onChange={(e) =>
                  onUpdateElement(
                    selected.id,
                    {
                      shadow: {
                        color: selected.shadow?.color || 'rgba(27,27,24,0.22)',
                        blur: selected.shadow?.blur ?? 0,
                        offsetX: selected.shadow?.offsetX ?? 2,
                        offsetY: Number(e.target.value),
                      },
                    },
                    true
                  )
                }
                className="w-full px-2 py-1 text-xs font-mono tabular-nums bg-white border border-[#D8D2C7]"
              />
            </div>
          </div>
        </section>
      </div>
    </aside>
  );
};
