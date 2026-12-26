/**
 * 800 Template PRO Beragam (200 per kategori) — memakai mesin ornamen vektor
 * proArt.ts + 19 arsitektur sertifikat + 10 flyer + 10 banner + 10 kalender
 * + 25 palet warna + 20 tema konten.
 *
 * Urutan memakai langkah koprima sehingga kartu yang bersebelahan di galeri
 * selalu memiliki desain, ornamen, palet warna, dan tema yang berbeda jauh.
 * Tidak mengubah 1.200 template koleksi asli.
 */
import { DocCategory, DocumentSpec, StudioElement, TemplateRecord } from '../types/studio';
import { PRO_PALETTES } from '../lib/proArt';
import { CERT_ARCHETYPES } from './proDesigns/certificates';
import { FLYER_ARCHETYPES, FLYER_THEMES } from './proDesigns/flyers';
import { BANNER_ARCHETYPES, BANNER_THEMES, buildWideBanner } from './proDesigns/banners';
import { CAL_ARCHETYPES, CAL_THEMES } from './proDesigns/calendars';
import { BuildCtx, CERT_THEMES } from './proDesigns/shared';

const NOW = '2026-12-25T00:00:00.000Z';

function paperSpec(
  category: DocCategory,
  presetId: string,
  presetName: string,
  widthMm: number,
  heightMm: number,
  backgroundColor: string,
  unit: 'mm' | 'cm' | 'px' = 'mm',
  dpi: 150 | 300 = 300,
  bleedMm = 3
): DocumentSpec {
  return {
    category,
    presetId,
    presetName,
    widthMm,
    heightMm,
    unit,
    dpi,
    bleedMm,
    orientation: widthMm >= heightMm ? 'landscape' : 'portrait',
    backgroundColor,
  };
}

const CERT_SIZES_LAND = [
  { id: 'cert-a4-land', name: 'A4 Landscape', w: 297, h: 210 },
  { id: 'cert-f4-land', name: 'F4 / Folio Landscape', w: 330, h: 215 },
];
const CERT_SIZE_PORT = { id: 'cert-a4-port', name: 'A4 Portrait', w: 210, h: 297 };

const FLYER_SIZES = [
  { id: 'flyer-a5', name: 'Flyer A5', w: 148, h: 210, unit: 'mm' as const, dpi: 300 as const, bleed: 3 },
  { id: 'flyer-a4', name: 'Flyer A4', w: 210, h: 297, unit: 'mm' as const, dpi: 300 as const, bleed: 3 },
  { id: 'flyer-ig', name: 'Feed Instagram', w: 182.88, h: 228.6, unit: 'px' as const, dpi: 150 as const, bleed: 0 },
];

const BANNER_SIZES = [
  { id: 'banner-rollup', name: 'Roll-Up Banner 80×200', w: 800, h: 2000, unit: 'cm' as const, dpi: 150 as const, bleed: 10 },
  { id: 'banner-x', name: 'X-Banner 60×160', w: 600, h: 1600, unit: 'cm' as const, dpi: 150 as const, bleed: 10 },
  { id: 'banner-outdoor', name: 'Spanduk Outdoor 300×100', w: 3000, h: 1000, unit: 'cm' as const, dpi: 150 as const, bleed: 20 },
  { id: 'banner-web', name: 'Banner Web 1200×400', w: 203.2, h: 67.73, unit: 'px' as const, dpi: 150 as const, bleed: 0 },
];

const CAL_SIZES: Array<{ id: string; name: string; w: number; h: number; bleed: number }> = [
  { id: 'cal-wall-12', name: 'Kalender Dinding 12 Lembar (A3)', w: 297, h: 420, bleed: 3 },
  { id: 'cal-wall-6', name: 'Kalender Dinding 6 Lembar (2 Bln)', w: 320, h: 480, bleed: 3 },
  { id: 'cal-wall-4', name: 'Kalender Dinding 4 Lembar (3 Bln)', w: 320, h: 480, bleed: 3 },
  { id: 'cal-wall-3', name: 'Kalender Dinding 3 Lembar (4 Bln)', w: 320, h: 480, bleed: 3 },
  { id: 'cal-wall-1', name: 'Kalender Poster 1 Lembar', w: 320, h: 480, bleed: 3 },
  { id: 'cal-desk', name: 'Kalender Duduk / Meja (Landscape)', w: 210, h: 148, bleed: 3 },
  { id: 'cal-desk-port', name: 'Kalender Duduk Segitiga (Portrait)', w: 150, h: 210, bleed: 3 },
  { id: 'cal-pocket', name: 'Kalender Saku', w: 90, h: 55, bleed: 2 },
  { id: 'cal-magnet', name: 'Kalender Magnet', w: 100, h: 150, bleed: 2 },
  { id: 'cal-planner', name: 'Planner Kalender', w: 297, h: 210, bleed: 3 },
];

const CAL_GRID_STYLES = ['editorial', 'academic', 'minimal', 'bordered', 'pill'] as const;

function buildProCertificates(): TemplateRecord[] {
  const out: TemplateRecord[] = [];
  for (let i = 0; i < 200; i += 1) {
    const num = String(i + 1).padStart(3, '0');
    const arch = CERT_ARCHETYPES[i % CERT_ARCHETYPES.length];
    const pal = PRO_PALETTES[(i * 7 + Math.floor(i / CERT_ARCHETYPES.length) * 3) % PRO_PALETTES.length];
    const theme = CERT_THEMES[(i * 3 + Math.floor(i / 5)) % CERT_THEMES.length];
    const isPortraitArch = arch.id === 'portrait';
    const sz = isPortraitArch ? CERT_SIZE_PORT : CERT_SIZES_LAND[(i + Math.floor(i / 7)) % CERT_SIZES_LAND.length];
    const id = `pro-cert-${num}-${arch.id}`;
    const ctx: BuildCtx = {
      W: sz.w,
      H: sz.h,
      p: pal,
      th: theme,
      id,
      v: i,
      seed: `cert-${i}-${arch.id}-${pal.id}`,
      year: 2027,
      boost: 1,
    };
    const elements = arch.build(ctx);
    out.push({
      id,
      name: `PRO ${arch.name} · ${pal.name} #${num}`,
      category: 'sertifikat',
      description: `Koleksi PRO — ${theme.title} (${arch.name}) · ${sz.name} · Palet ${pal.name}.`,
      isSystem: true,
      createdAt: NOW,
      updatedAt: NOW,
      doc: {
        spec: paperSpec('sertifikat', sz.id, sz.name, sz.w, sz.h, pal.isDark ? pal.primary : pal.paper, 'mm', 300, 3),
        elements,
        doubleSided: false,
      },
    });
  }
  return out;
}

function buildProFlyers(): TemplateRecord[] {
  const out: TemplateRecord[] = [];
  for (let i = 0; i < 200; i += 1) {
    const num = String(i + 1).padStart(3, '0');
    const arch = FLYER_ARCHETYPES[i % FLYER_ARCHETYPES.length];
    const pal = PRO_PALETTES[(i * 9 + Math.floor(i / 10) * 4) % PRO_PALETTES.length];
    const theme = FLYER_THEMES[(i * 7 + Math.floor(i / 3)) % FLYER_THEMES.length];
    const sz = FLYER_SIZES[(i + Math.floor(i / 10)) % FLYER_SIZES.length];
    const id = `pro-flyer-${num}-${arch.id}`;
    const ctx: BuildCtx = {
      W: sz.w,
      H: sz.h,
      p: pal,
      th: CERT_THEMES[i % CERT_THEMES.length],
      id,
      v: i,
      seed: `flyer-${i}-${arch.id}-${pal.id}`,
      photo: theme.photo,
      year: 2027,
      boost: 1,
    };
    const elements = arch.build(ctx, theme);
    out.push({
      id,
      name: `PRO ${arch.name} · ${theme.kicker} · ${pal.name} #${num}`,
      category: 'flyer',
      description: `Koleksi PRO — ${theme.head} (${arch.name}) · ${sz.name} · Palet ${pal.name}.`,
      isSystem: true,
      createdAt: NOW,
      updatedAt: NOW,
      doc: {
        spec: paperSpec('flyer', sz.id, sz.name, sz.w, sz.h, pal.paper, sz.unit, sz.dpi, sz.bleed),
        elements,
        doubleSided: false,
      },
    });
  }
  return out;
}

function buildProBanners(): TemplateRecord[] {
  const out: TemplateRecord[] = [];
  for (let i = 0; i < 200; i += 1) {
    const num = String(i + 1).padStart(3, '0');
    const arch = BANNER_ARCHETYPES[i % BANNER_ARCHETYPES.length];
    const pal = PRO_PALETTES[(i * 11 + Math.floor(i / 10) * 3) % PRO_PALETTES.length];
    const theme = BANNER_THEMES[(i * 7 + Math.floor(i / 4)) % BANNER_THEMES.length];
    const sz = BANNER_SIZES[(i + Math.floor(i / 5)) % BANNER_SIZES.length];
    const id = `pro-banner-${num}-${arch.id}`;
    const ctx: BuildCtx = {
      W: sz.w,
      H: sz.h,
      p: pal,
      th: CERT_THEMES[i % CERT_THEMES.length],
      id,
      v: i,
      seed: `banner-${i}-${arch.id}-${pal.id}`,
      photo: theme.photo,
      year: 2027,
      boost: 1,
    };
    const isWide = sz.w / sz.h > 2;
    const elements: StudioElement[] = isWide
      ? buildWideBanner(ctx, theme, arch.art)
      : arch.build(ctx, theme);
    out.push({
      id,
      name: `PRO ${arch.name} · ${theme.kicker} · ${pal.name} #${num}`,
      category: 'banner',
      description: `Koleksi PRO — ${theme.head} (${arch.name}) · ${sz.name} · Palet ${pal.name}.`,
      isSystem: true,
      createdAt: NOW,
      updatedAt: NOW,
      doc: {
        spec: paperSpec('banner', sz.id, sz.name, sz.w, sz.h, pal.paper, sz.unit, sz.dpi, sz.bleed),
        elements,
        doubleSided: false,
      },
    });
  }
  return out;
}

function buildProCalendars(): TemplateRecord[] {
  const out: TemplateRecord[] = [];
  for (let i = 0; i < 200; i += 1) {
    const num = String(i + 1).padStart(3, '0');
    const archIdx = i % CAL_ARCHETYPES.length;
    const arch = CAL_ARCHETYPES[archIdx];
    const sz = CAL_SIZES[archIdx];
    const pal = PRO_PALETTES[(i * 7 + Math.floor(i / 10) * 5) % PRO_PALETTES.length];
    const theme = CAL_THEMES[(i * 3 + Math.floor(i / 2)) % CAL_THEMES.length];
    const id = `pro-cal-${num}-${arch.id}`;
    const ctx: BuildCtx = {
      W: sz.w,
      H: sz.h,
      p: pal,
      th: CERT_THEMES[i % CERT_THEMES.length],
      id,
      v: i,
      seed: `cal-${i}-${arch.id}-${pal.id}`,
      photo: theme.photo,
      year: 2027,
      boost: 1,
    };
    const rawEls = arch.build(ctx, theme);
    const gridStyle = CAL_GRID_STYLES[(i + Math.floor(i / 10)) % CAL_GRID_STYLES.length];
    const elements = rawEls.map((el) =>
      el.type === 'calendar' && el.calendarConfig
        ? { ...el, calendarConfig: { ...el.calendarConfig, gridStyle } }
        : el
    );
    out.push({
      id,
      name: `PRO Kalender ${arch.name} · ${pal.name} #${num}`,
      category: 'kalender',
      description: `Koleksi PRO — ${theme.org} (${arch.name}) · ${sz.name} · Palet ${pal.name}.`,
      isSystem: true,
      createdAt: NOW,
      updatedAt: NOW,
      doc: {
        spec: paperSpec('kalender', sz.id, sz.name, sz.w, sz.h, pal.paper, 'mm', 300, sz.bleed),
        elements,
        doubleSided: false,
      },
    });
  }
  return out;
}

export const PRO_TEMPLATES: TemplateRecord[] = [
  ...buildProCertificates(),
  ...buildProFlyers(),
  ...buildProBanners(),
  ...buildProCalendars(),
];
