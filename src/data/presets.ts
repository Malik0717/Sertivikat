import { DocCategory, DpiValue, UnitType } from '../types/studio';

export interface DocumentPreset {
  id: string;
  name: string;
  category: DocCategory;
  widthMm: number;
  heightMm: number;
  defaultUnit: UnitType;
  orientation: 'landscape' | 'portrait';
  labelSize: string;
  defaultBleedMm: number;
}

export const DOCUMENT_PRESETS: DocumentPreset[] = [
  // Sertifikat
  {
    id: 'cert-a4-land',
    name: 'A4 Landscape',
    category: 'sertifikat',
    widthMm: 297,
    heightMm: 210,
    defaultUnit: 'mm',
    orientation: 'landscape',
    labelSize: '297 × 210 mm',
    defaultBleedMm: 3,
  },
  {
    id: 'cert-a4-port',
    name: 'A4 Portrait',
    category: 'sertifikat',
    widthMm: 210,
    heightMm: 297,
    defaultUnit: 'mm',
    orientation: 'portrait',
    labelSize: '210 × 297 mm',
    defaultBleedMm: 3,
  },
  {
    id: 'cert-f4-land',
    name: 'F4 / Folio Landscape',
    category: 'sertifikat',
    widthMm: 330,
    heightMm: 215,
    defaultUnit: 'mm',
    orientation: 'landscape',
    labelSize: '330 × 215 mm',
    defaultBleedMm: 3,
  },
  {
    id: 'cert-letter-land',
    name: 'Letter Landscape',
    category: 'sertifikat',
    widthMm: 279.4,
    heightMm: 215.9,
    defaultUnit: 'mm',
    orientation: 'landscape',
    labelSize: '279.4 × 215.9 mm',
    defaultBleedMm: 3,
  },

  // Flyer
  {
    id: 'flyer-a5',
    name: 'Flyer A5',
    category: 'flyer',
    widthMm: 148,
    heightMm: 210,
    defaultUnit: 'mm',
    orientation: 'portrait',
    labelSize: '148 × 210 mm',
    defaultBleedMm: 3,
  },
  {
    id: 'flyer-a4',
    name: 'Flyer A4',
    category: 'flyer',
    widthMm: 210,
    heightMm: 297,
    defaultUnit: 'mm',
    orientation: 'portrait',
    labelSize: '210 × 297 mm',
    defaultBleedMm: 3,
  },
  {
    id: 'flyer-dl',
    name: 'DL Brosur',
    category: 'flyer',
    widthMm: 99,
    heightMm: 210,
    defaultUnit: 'mm',
    orientation: 'portrait',
    labelSize: '99 × 210 mm',
    defaultBleedMm: 3,
  },
  {
    id: 'flyer-ig',
    name: 'Feed Instagram',
    category: 'flyer',
    widthMm: 182.88, // 1080 px at 150 DPI
    heightMm: 228.6, // 1350 px at 150 DPI
    defaultUnit: 'px',
    orientation: 'portrait',
    labelSize: '1080 × 1350 px',
    defaultBleedMm: 0,
  },

  // Banner (canonical mm scaled cleanly in viewport)
  {
    id: 'banner-x',
    name: 'X-Banner 60×160',
    category: 'banner',
    widthMm: 600,
    heightMm: 1600,
    defaultUnit: 'cm',
    orientation: 'portrait',
    labelSize: '60 × 160 cm',
    defaultBleedMm: 10,
  },
  {
    id: 'banner-rollup',
    name: 'Roll-Up Banner 80×200',
    category: 'banner',
    widthMm: 800,
    heightMm: 2000,
    defaultUnit: 'cm',
    orientation: 'portrait',
    labelSize: '80 × 200 cm',
    defaultBleedMm: 10,
  },
  {
    id: 'banner-outdoor',
    name: 'Spanduk Outdoor 300×100',
    category: 'banner',
    widthMm: 3000,
    heightMm: 1000,
    defaultUnit: 'cm',
    orientation: 'landscape',
    labelSize: '300 × 100 cm',
    defaultBleedMm: 20,
  },
  {
    id: 'banner-web',
    name: 'Banner Web 1200×400',
    category: 'banner',
    widthMm: 203.2, // 1200 px at 150 DPI
    heightMm: 67.73, // 400 px at 150 DPI
    defaultUnit: 'px',
    orientation: 'landscape',
    labelSize: '1200 × 400 px',
    defaultBleedMm: 0,
  },

  // Kalender (Lengkap berbagai model percetakan Indonesia)
  {
    id: 'cal-desk',
    name: 'Kalender Duduk / Meja (Landscape)',
    category: 'kalender',
    widthMm: 210,
    heightMm: 148,
    defaultUnit: 'mm',
    orientation: 'landscape',
    labelSize: '210 × 148 mm',
    defaultBleedMm: 3,
  },
  {
    id: 'cal-desk-port',
    name: 'Kalender Duduk Segitiga (Portrait)',
    category: 'kalender',
    widthMm: 150,
    heightMm: 210,
    defaultUnit: 'mm',
    orientation: 'portrait',
    labelSize: '150 × 210 mm',
    defaultBleedMm: 3,
  },
  {
    id: 'cal-wall-12',
    name: 'Kalender Dinding 12 Lembar (A3)',
    category: 'kalender',
    widthMm: 297,
    heightMm: 420,
    defaultUnit: 'mm',
    orientation: 'portrait',
    labelSize: '297 × 420 mm',
    defaultBleedMm: 3,
  },
  {
    id: 'cal-wall-6',
    name: 'Kalender Dinding 6 Lembar (2 Bln)',
    category: 'kalender',
    widthMm: 320,
    heightMm: 480,
    defaultUnit: 'mm',
    orientation: 'portrait',
    labelSize: '320 × 480 mm',
    defaultBleedMm: 3,
  },
  {
    id: 'cal-wall-4',
    name: 'Kalender Dinding 4 Lembar (3 Bln)',
    category: 'kalender',
    widthMm: 320,
    heightMm: 480,
    defaultUnit: 'mm',
    orientation: 'portrait',
    labelSize: '320 × 480 mm',
    defaultBleedMm: 3,
  },
  {
    id: 'cal-wall-3',
    name: 'Kalender Dinding 3 Lembar (4 Bln)',
    category: 'kalender',
    widthMm: 320,
    heightMm: 480,
    defaultUnit: 'mm',
    orientation: 'portrait',
    labelSize: '320 × 480 mm',
    defaultBleedMm: 3,
  },
  {
    id: 'cal-wall-1',
    name: 'Kalender Dinding 1 Lembar (Poster)',
    category: 'kalender',
    widthMm: 420,
    heightMm: 594,
    defaultUnit: 'mm',
    orientation: 'portrait',
    labelSize: '420 × 594 mm',
    defaultBleedMm: 3,
  },
  {
    id: 'cal-pocket',
    name: 'Kalender Saku (Kartu Bolak-Balik)',
    category: 'kalender',
    widthMm: 85,
    heightMm: 55,
    defaultUnit: 'mm',
    orientation: 'landscape',
    labelSize: '85 × 55 mm',
    defaultBleedMm: 2,
  },
  {
    id: 'cal-magnet',
    name: 'Kalender Magnet Kulkas',
    category: 'kalender',
    widthMm: 100,
    heightMm: 140,
    defaultUnit: 'mm',
    orientation: 'portrait',
    labelSize: '100 × 140 mm',
    defaultBleedMm: 2,
  },
  {
    id: 'cal-planner',
    name: 'Kalender Planner Bulanan',
    category: 'kalender',
    widthMm: 297,
    heightMm: 210,
    defaultUnit: 'mm',
    orientation: 'landscape',
    labelSize: '297 × 210 mm',
    defaultBleedMm: 3,
  },
];

export const CATEGORY_LABELS: Record<DocCategory, string> = {
  sertifikat: 'Sertifikat',
  flyer: 'Flyer',
  banner: 'Banner',
  kalender: 'Kalender',
};

export const CALENDAR_VARIANT_LABELS: Record<string, string> = {
  desk: 'Kalender Duduk (Landscape)',
  'desk-tent-port': 'Kalender Duduk Segitiga (Portrait)',
  'wall-12': 'Dinding 12 Lembar (1 bln)',
  'wall-6': 'Dinding 6 Lembar (2 bln)',
  'wall-4': 'Dinding 4 Lembar (3 bln)',
  'wall-3': 'Dinding 3 Lembar (4 bln)',
  'wall-1': 'Dinding 1 Lembar (12 bln)',
  pocket: 'Kalender Saku (12 bln mini)',
  magnet: 'Kalender Magnet Kulkas',
  planner: 'Kalender Planner Bulanan',
};

export interface FontOption {
  label: string;
  value: string;
  group: 'Serif' | 'Sans-Serif' | 'Skrip';
}

export const DOCUMENT_FONTS: FontOption[] = [
  { label: 'Times New Roman', value: '"Times New Roman", Times, serif', group: 'Serif' },
  { label: 'Georgia', value: 'Georgia, "Times New Roman", serif', group: 'Serif' },
  { label: 'Merriweather', value: '"Merriweather", Georgia, serif', group: 'Serif' },
  { label: 'Playfair Display', value: '"Playfair Display", Georgia, serif', group: 'Serif' },
  { label: 'Cinzel', value: '"Cinzel", Georgia, serif', group: 'Serif' },
  { label: 'Lora', value: '"Lora", Georgia, serif', group: 'Serif' },
  { label: 'Plus Jakarta Sans', value: '"Plus Jakarta Sans", system-ui, sans-serif', group: 'Sans-Serif' },
  { label: 'Inter', value: '"Inter", system-ui, sans-serif', group: 'Sans-Serif' },
  { label: 'Montserrat', value: '"Montserrat", system-ui, sans-serif', group: 'Sans-Serif' },
  { label: 'Oswald', value: '"Oswald", system-ui, sans-serif', group: 'Sans-Serif' },
  { label: 'Great Vibes', value: '"Great Vibes", Georgia, cursive', group: 'Skrip' },
];

export const DYNAMIC_VARIABLES = [
  { key: 'nama', label: 'Nama Penerima', token: '{{nama}}', sample: 'Fathian Raffasaya' },
  { key: 'nomor', label: 'Nomor Sertifikat', token: '{{nomor}}', sample: '001/PAN-EVT/XII/2026' },
  { key: 'peran', label: 'Peran / Jabatan', token: '{{peran}}', sample: 'Peserta Terbaik' },
  { key: 'instansi', label: 'Instansi / Unit', token: '{{instansi}}', sample: 'Universitas Nusantara' },
  { key: 'tanggal', label: 'Tanggal Terbit', token: '{{tanggal}}', sample: '24 Desember 2026' },
  { key: 'kode', label: 'Kode Verifikasi', token: '{{kode}}', sample: 'CS-2026-8F4A' },
];

export interface TextStylePreset {
  id: string;
  label: string;
  preview: string;
  defaultText: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: 'normal' | 'bold' | '600' | '700';
  fontStyle: 'normal' | 'italic';
  letterSpacing: number;
  lineHeight: number;
  underline?: boolean;
  color: string;
  textAlign: 'left' | 'center' | 'right';
}

export const TEXT_STYLE_PRESETS: TextStylePreset[] = [
  {
    id: 'classic-serif',
    label: 'Tajuk Klasik Serif',
    preview: 'SERTIFIKAT',
    defaultText: 'SERTIFIKAT PENGHARGAAN',
    fontFamily: '"Cinzel", Georgia, serif',
    fontSize: 28,
    fontWeight: '700',
    fontStyle: 'normal',
    letterSpacing: 140,
    lineHeight: 1.15,
    color: '#1F4E46',
    textAlign: 'center',
  },
  {
    id: 'script-name',
    label: 'Kaligrafi Nama Elegan',
    preview: 'Fathian Raffasaya',
    defaultText: 'Fathian Raffasaya',
    fontFamily: '"Great Vibes", Georgia, cursive',
    fontSize: 40,
    fontWeight: 'normal',
    fontStyle: 'normal',
    letterSpacing: 20,
    lineHeight: 1.1,
    color: '#1B1B18',
    textAlign: 'center',
  },
  {
    id: 'poster-oswald',
    label: 'Judul Tegas Modern',
    preview: 'EVENT 2027',
    defaultText: 'SEMINAR NASIONAL 2027',
    fontFamily: '"Oswald", system-ui, sans-serif',
    fontSize: 34,
    fontWeight: '700',
    fontStyle: 'normal',
    letterSpacing: 80,
    lineHeight: 1.05,
    color: '#1B1B18',
    textAlign: 'left',
  },
  {
    id: 'editorial-playfair',
    label: 'Editorial Majalah',
    preview: 'Edisi Spesial',
    defaultText: 'Edisi Khusus Kampus & Komunitas',
    fontFamily: '"Playfair Display", Georgia, serif',
    fontSize: 26,
    fontWeight: '700',
    fontStyle: 'italic',
    letterSpacing: 10,
    lineHeight: 1.15,
    color: '#1B1B18',
    textAlign: 'left',
  },
  {
    id: 'subtitle-caps',
    label: 'Subjudul Kapital Rapi',
    preview: 'DIBERIKAN KEPADA',
    defaultText: 'DIBERIKAN KEPADA',
    fontFamily: '"Montserrat", system-ui, sans-serif',
    fontSize: 11,
    fontWeight: '600',
    fontStyle: 'normal',
    letterSpacing: 180,
    lineHeight: 1.25,
    color: '#5C5A54',
    textAlign: 'center',
  },
  {
    id: 'body-formal',
    label: 'Teks Isi Formal',
    preview: 'Paragraf resmi...',
    defaultText: 'Sebagai bentuk apresiasi atas partisipasi aktif dan dedikasi dalam kegiatan akademik tingkat nasional.',
    fontFamily: '"Times New Roman", Times, serif',
    fontSize: 12,
    fontWeight: 'normal',
    fontStyle: 'normal',
    letterSpacing: 0,
    lineHeight: 1.4,
    color: '#1B1B18',
    textAlign: 'center',
  },
  {
    id: 'quote-italic',
    label: 'Kutipan Miring Lora',
    preview: '“Berkarya nyata...”',
    defaultText: '“Pendidikan adalah senjata paling ampuh untuk mengubah dunia.”',
    fontFamily: '"Lora", Georgia, serif',
    fontSize: 16,
    fontWeight: 'normal',
    fontStyle: 'italic',
    letterSpacing: 10,
    lineHeight: 1.35,
    color: '#1F4E46',
    textAlign: 'center',
  },
  {
    id: 'promo-big',
    label: 'Angka / Promo Besar',
    preview: 'DISKON 50%',
    defaultText: 'DISKON 50%',
    fontFamily: '"Oswald", system-ui, sans-serif',
    fontSize: 42,
    fontWeight: '700',
    fontStyle: 'normal',
    letterSpacing: 40,
    lineHeight: 1.0,
    color: '#B84A39',
    textAlign: 'center',
  },
  {
    id: 'signature-role',
    label: 'Nama Pejabat Garis Bawah',
    preview: 'Rektor Universitas',
    defaultText: 'Prof. Dr. Hendra Wijaya',
    fontFamily: '"Playfair Display", Georgia, serif',
    fontSize: 13,
    fontWeight: '700',
    fontStyle: 'normal',
    underline: true,
    letterSpacing: 0,
    lineHeight: 1.25,
    color: '#1B1B18',
    textAlign: 'center',
  },
  {
    id: 'mono-label',
    label: 'Label Kode & Tanggal',
    preview: '001/UNIV/2027',
    defaultText: 'NO. 001/UNIV/XII/2027',
    fontFamily: '"JetBrains Mono", monospace',
    fontSize: 10,
    fontWeight: '600',
    fontStyle: 'normal',
    letterSpacing: 80,
    lineHeight: 1.2,
    color: '#5C5A54',
    textAlign: 'center',
  },
];

export function mmToUnit(mm: number, unit: UnitType, dpi: DpiValue = 300): number {
  if (unit === 'cm') return Number((mm / 10).toFixed(2));
  if (unit === 'px') return Math.round((mm / 25.4) * dpi);
  return Number(mm.toFixed(1));
}

export function unitToMm(val: number, unit: UnitType, dpi: DpiValue = 300): number {
  if (unit === 'cm') return val * 10;
  if (unit === 'px') return (val * 25.4) / dpi;
  return val;
}

export function formatDimension(mm: number, unit: UnitType, dpi: DpiValue = 300): string {
  const value = mmToUnit(mm, unit, dpi);
  return `${value} ${unit}`;
}

export function ptToMm(pt: number): number {
  return pt * 0.352778;
}

export function getDisplayBaseScale(widthMm: number, heightMm: number): number {
  // Keeps very large banners light inside the Fabric canvas while keeping crisp proportions
  const maxDim = Math.max(widthMm, heightMm);
  if (maxDim >= 2500) return 0.45; // 3000 mm -> 1350 logical px
  if (maxDim >= 1500) return 0.7; // 2000 mm -> 1400 logical px
  if (maxDim >= 600) return 1.5;
  if (maxDim >= 400) return 2.2;
  return 3.0; // A4 297 mm -> ~891 logical px
}

export const PRINT_COLOR_SWATCHES = [
  '#1B1B18',
  '#1F4E46',
  '#B84A39',
  '#8C6D3F',
  '#2D3A4B',
  '#5C5A54',
  '#D8D2C7',
  '#FAF8F4',
  '#FFFFFF',
];
