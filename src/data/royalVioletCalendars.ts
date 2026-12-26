/**
 * Koleksi Royal Violet Kalender 200 — 20 ARSITEKTUR LAYOUT BERBEDA × 10 varian
 * bernuansa ungu, lengkap dengan FOTO ASLI sesuai tema (kampus, alam Nusantara,
 * kantor, hotel, konferensi, kafe, dan studio) di atas header ber-scrim ungu
 * atau panel samping/planner.
 */
import { CalendarConfig, DocumentSpec, StudioElement, TemplateRecord } from '../types/studio';
import { ROYAL_VIOLET_PALETTES } from './royalVioletLibrary';
import { buildVioletCalendarArt, VioletCalendarArtKind } from '../lib/royalVioletMediaArt';
import { BuildCtx, CAT_PRESET, CAL, F, IM, LN, QR, R, T, TBL } from './proDesigns/shared';

const NOW = '2026-12-25T17:05:00.000Z';

const PHOTOS = {
  nature: '/src/assets/images/indonesia_nature_landscape_1798183242761.jpg',
  calendar: '/src/assets/images/calendar_nusantara_photo_1798176979006.jpg',
  campus: '/src/assets/images/campus_university_architecture_1798183242188.jpg',
  coffee: '/src/assets/images/coffee_artisan_cafe_1798183241634.jpg',
  office: '/src/assets/images/modern_office_workspace_1798183242667.jpg',
  banner: '/src/assets/images/banner_exhibition_photo_1798176978714.jpg',
  conference: '/src/assets/images/business_conference_hall_1798183241949.jpg',
  skincare: '/src/assets/images/product_skincare_editorial_1798183240261.jpg',
};

interface VioletCalTheme {
  org: string;
  tagline: string;
  contact: string;
  agenda: string[][];
  photo: string;
}

const THEMES: VioletCalTheme[] = [
  { org: 'UNIVERSITAS NUSANTARA', tagline: 'Kalender Akademik 2027', contact: 'akademik@nusantara.ac.id', agenda: [['Feb', 'Awal Semester Genap'], ['Jun', 'Ujian Akhir Semester'], ['Sep', 'Wisuda Periode II']], photo: PHOTOS.campus },
  { org: 'PEMKAB KEDIRI', tagline: 'Kalender Resmi 2027', contact: 'Sekda · (0354) 123-456', agenda: [['Jan', 'Rapat Kerja Daerah'], ['Agt', 'HUT Kemerdekaan RI'], ['Des', 'Evaluasi Tahunan']], photo: PHOTOS.nature },
  { org: 'PT GRAHA KARYA', tagline: 'Kalender Perusahaan 2027', contact: 'info@grahakarya.co.id', agenda: [['Q1', 'Target Peluncuran'], ['Q2', 'Audit & Review'], ['Q4', 'Gathering Tahunan']], photo: PHOTOS.office },
  { org: 'BANK SEJAHTERA', tagline: 'Kalender Nasabah 2027', contact: 'Call Center 1500-888', agenda: [['Mar', 'Promo KPR Bunga 4%'], ['Jul', 'Undian Tabungan'], ['Des', 'Tutup Buku 2027']], photo: PHOTOS.conference },
  { org: 'INSTITUT HARAPAN', tagline: 'Kalender Pendidikan 2027', contact: 'www.ith.ac.id', agenda: [['Jan', 'Registrasi Ulang'], ['Mei', 'Seminar Nasional'], ['Okt', 'Dies Natalis']], photo: PHOTOS.campus },
  { org: 'NURUL HUDA', tagline: 'Kalender Hijriah 1448 H', contact: '0857-1111-2222', agenda: [['Mar', 'Ramadhan 1448 H'], ['Apr', 'Idul Fitri 1448 H'], ['Jun', 'Idul Adha 1448 H']], photo: PHOTOS.calendar },
  { org: 'KLINIK SENTOSA', tagline: 'Kalender Keluarga 2027', contact: '(0354) 777-888', agenda: [['Feb', 'Cek Kesehatan Gratis'], ['Jul', 'Vaksin Anak'], ['Nov', 'Bakti Sosial']], photo: PHOTOS.skincare },
  { org: 'RUANG WARNA', tagline: 'Kalender Visual 2027', contact: '@ruangwarna.studio', agenda: [['Feb', 'Pameran Poster'], ['Jun', 'Workshop Tipografi'], ['Okt', 'Festival Desain']], photo: PHOTOS.banner },
  { org: 'HOTEL NUSANTARA', tagline: 'Kalender Hospitality 2027', contact: 'reservasi@hotelnusa.id', agenda: [['Mar', 'Paket Ramadhan'], ['Jun', 'Libur Sekolah'], ['Des', 'Gala Tahun Baru']], photo: PHOTOS.conference },
  { org: 'SMA NEGERI 1', tagline: 'Kalender Sekolah 2027', contact: '(0354) 456-789', agenda: [['Mar', 'PTS Genap'], ['Jun', 'Kenaikan Kelas'], ['Jul', 'MPLS Siswa Baru']], photo: PHOTOS.campus },
  { org: 'KOPERASI MAKMUR', tagline: 'Kalender Anggota 2027', contact: '0822-9988-7766', agenda: [['Feb', 'RAT Tahunan'], ['Jun', 'Pembagian SHU'], ['Nov', 'Bazar Anggota']], photo: PHOTOS.coffee },
  { org: 'POLITEKNIK KREATIF', tagline: 'Kalender Vokasi 2027', contact: 'humas@poltek.ac.id', agenda: [['Mar', 'Magang Industri'], ['Agt', 'Uji Kompetensi'], ['Okt', 'Wisuda Vokasi']], photo: PHOTOS.office },
];

const bgLocked = (c: BuildCtx, bgUrl: string) => {
  const el = IM(c, 'Latar Kalender', bgUrl, 0, 0, c.W, c.H, 'cover');
  el.locked = true;
  return el;
};

/** Header foto penuh + scrim ungu elegan agar judul & tahun selalu jelas terbaca */
const headerPhoto = (c: BuildCtx, src: string, hRatio = 0.24, opacity = 0.56): StudioElement[] => [
  IM(c, 'Foto Header', src, 0, 0, c.W, c.H * hRatio, 'cover'),
  R(c, 'Scrim Header', 0, 0, c.W, c.H * hRatio, c.p.primary, { opacity }),
  R(c, 'Garis Header', 0, c.H * hRatio - 1, c.W, 1.4, c.p.accent),
];

const mkCfg = (
  c: BuildCtx,
  variant: CalendarConfig['variant'],
  gridStyle: NonNullable<CalendarConfig['gridStyle']>,
  month: number
): CalendarConfig => ({
  variant,
  year: 2027,
  month,
  weekStartsOn: 1,
  showPasaran: variant !== 'pocket',
  showHolidayNotes: variant !== 'pocket',
  accentColor: c.p.accent,
  holidayColor: '#B84A39',
  headerBgColor: c.p.primary,
  headerTextColor: '#FFFFFF',
  bodyTextColor: c.p.isDark ? '#F5F0FA' : c.p.ink,
  gridBorderColor: c.p.isDark ? '#4C366B' : '#DDD6E8',
  fontFamily: gridStyle === 'academic' ? F.display : F.sans,
  gridStyle,
});

interface CalArchetype {
  id: string;
  label: string;
  art: VioletCalendarArtKind;
  presetIdx: number;
  variant: CalendarConfig['variant'];
  gridStyle: NonNullable<CalendarConfig['gridStyle']>;
  darkOnly?: boolean;
  build: (c: BuildCtx, th: VioletCalTheme, bg: string, month: number) => StudioElement[];
}

const ARCHETYPES: CalArchetype[] = [
  // 1. Akademik Kampus + Foto Kampus Header + Tabel Agenda Semester
  {
    id: 'kampus-agenda', label: 'Akademik + Tabel', art: 'cv-academic-crest-band', presetIdx: 0, variant: 'wall-12', gridStyle: 'academic',
    build: (c, th, bg, m) => [
      bgLocked(c, bg),
      ...headerPhoto(c, th.photo, 0.24, 0.56),
      T(c, 'org', c.W * 0.06, c.H * 0.06, c.W * 0.65, c.H * 0.05, th.org, { font: F.cinzel, size: c.W * 0.038, color: '#FAF8F4', weight: '700', autoShrink: true }),
      T(c, 'tag', c.W * 0.06, c.H * 0.125, c.W * 0.65, c.H * 0.035, th.tagline, { font: F.sans, size: c.W * 0.025, color: '#EFE6F9' }),
      T(c, 'yr', c.W * 0.72, c.H * 0.055, c.W * 0.22, c.H * 0.12, '2027', { font: F.display, size: c.W * 0.095, color: c.p.accent, align: 'right', weight: '700' }),
      CAL(c, 'cal', c.W * 0.05, c.H * 0.27, c.W * 0.9, c.H * 0.45, mkCfg(c, 'wall-12', 'academic', m)),
      TBL(c, 'agenda', c.W * 0.05, c.H * 0.745, c.W * 0.9, c.H * 0.16, {
        mode: 'grid', sheetName: 'Agenda', headers: ['Bulan', 'Agenda Akademik'], rows: th.agenda,
        headerBgColor: c.p.primary, headerTextColor: '#FFFFFF', borderColor: c.p.accent,
        stripedBgColor: '#F3EEFA', bodyBgColor: '#FFFFFF', bodyTextColor: c.p.ink,
        fontSize: 9, fontFamily: F.sans, textAlign: 'left', showHeader: true,
      }),
      T(c, 'ct', c.W * 0.06, c.H * 0.925, c.W * 0.88, c.H * 0.035, th.contact, { font: F.sans, size: c.W * 0.021, color: c.p.muted, align: 'center' }),
    ],
  },
  // 2. Planner Bulanan + Foto di Atas Panel Catatan Kanan
  {
    id: 'planner-notes', label: 'Planner + Catatan', art: 'cv-minimal-hairline-grid', presetIdx: 5, variant: 'planner', gridStyle: 'minimal',
    build: (c, th, bg, m) => [
      bgLocked(c, bg),
      T(c, 'title', c.W * 0.05, c.H * 0.055, c.W * 0.55, c.H * 0.08, 'Planner 2027', { font: F.display, size: c.H * 0.06, color: c.p.primary, weight: '700' }),
      T(c, 'org', c.W * 0.05, c.H * 0.135, c.W * 0.55, c.H * 0.04, th.org, { font: F.grotesk, size: c.H * 0.028, color: c.p.secondary, weight: '700', ls: 0.16 }),
      R(c, 'pf', c.W * 0.695, c.H * 0.052, c.W * 0.26, c.H * 0.175, c.p.accent, { radius: 2 }),
      IM(c, 'Foto Planner', th.photo, c.W * 0.7, c.H * 0.056, c.W * 0.25, c.H * 0.167, 'cover'),
      CAL(c, 'cal', c.W * 0.05, c.H * 0.265, c.W * 0.62, c.H * 0.67, mkCfg(c, 'planner', 'minimal', m)),
      R(c, 'notes', c.W * 0.7, c.H * 0.265, c.W * 0.25, c.H * 0.67, '#FFFFFF', { stroke: c.p.accent, sw: 0.45, radius: 4 }),
      T(c, 'nh', c.W * 0.72, c.H * 0.295, c.W * 0.21, c.H * 0.04, 'CATATAN', { font: F.grotesk, size: c.H * 0.028, color: c.p.primary, weight: '700', ls: 0.2 }),
      T(c, 'nl', c.W * 0.72, c.H * 0.355, c.W * 0.21, c.H * 0.48, '______________________\n\n______________________\n\n______________________\n\n______________________\n\n______________________', { font: F.sans, size: c.H * 0.022, color: c.p.muted, lh: 1.7 }),
      T(c, 'ct', c.W * 0.72, c.H * 0.87, c.W * 0.21, c.H * 0.04, th.contact, { font: F.sans, size: c.H * 0.018, color: c.p.muted, autoShrink: true }),
    ],
  },
  // 3. Meja Lanskap Split 2 Kolom + Foto Vertikal Kiri
  {
    id: 'desk-split', label: 'Meja Split 2 Kolom', art: 'cv-editorial-side-column', presetIdx: 1, variant: 'desk', gridStyle: 'bordered',
    build: (c, th, bg, m) => [
      bgLocked(c, bg),
      IM(c, 'Foto Panel', th.photo, 0, 0, c.W * 0.22, c.H * 0.46, 'cover'),
      R(c, 'Scrim Panel', 0, 0, c.W * 0.22, c.H * 0.46, c.p.primary, { opacity: 0.38 }),
      T(c, 'yr', c.W * 0.015, c.H * 0.49, c.W * 0.19, c.H * 0.14, '2027', { font: F.display, size: c.H * 0.085, color: c.p.accent, align: 'center', weight: '700', autoShrink: true }),
      T(c, 'org', c.W * 0.018, c.H * 0.64, c.W * 0.184, c.H * 0.14, th.org, { font: F.grotesk, size: c.H * 0.024, color: '#FFFFFF', align: 'center', weight: '700', lh: 1.3 }),
      T(c, 'ct', c.W * 0.018, c.H * 0.8, c.W * 0.184, c.H * 0.14, th.contact, { font: F.sans, size: c.H * 0.019, color: '#DFD2EE', align: 'center', lh: 1.35 }),
      CAL(c, 'cal', c.W * 0.26, c.H * 0.09, c.W * 0.69, c.H * 0.82, mkCfg(c, 'desk', 'bordered', m)),
    ],
  },
  // 4. Gala Gelap Mewah Art Deco + Foto Header
  {
    id: 'gala-dark', label: 'Gala Malam Emas', art: 'cv-obsidian-gold-gala', darkOnly: true, presetIdx: 0, variant: 'wall-6', gridStyle: 'editorial',
    build: (c, th, bg, m) => [
      bgLocked(c, bg),
      ...headerPhoto(c, th.photo, 0.23, 0.62),
      T(c, 'org', c.W * 0.08, c.H * 0.055, c.W * 0.84, c.H * 0.045, th.org, { font: F.cinzel, size: c.W * 0.036, color: c.p.accent, align: 'center', ls: 0.22, weight: '700' }),
      T(c, 'yr', c.W * 0.08, c.H * 0.11, c.W * 0.84, c.H * 0.09, '2027', { font: F.display, size: c.W * 0.105, color: '#FAF8F4', align: 'center', weight: '700' }),
      CAL(c, 'cal', c.W * 0.06, c.H * 0.27, c.W * 0.88, c.H * 0.6, mkCfg(c, 'wall-6', 'editorial', m)),
      T(c, 'ct', c.W * 0.06, c.H * 0.905, c.W * 0.88, c.H * 0.04, `${th.tagline}  ·  ${th.contact}`, { font: F.sans, size: c.W * 0.022, color: c.p.accent, align: 'center' }),
    ],
  },
  // 5. Dinding 1 Lembar Penuh + Foto Header Lebar
  {
    id: 'wall-1-full', label: 'Dinding 1 Lembar', art: 'cv-swiss-block-header', presetIdx: 0, variant: 'wall-1', gridStyle: 'bordered',
    build: (c, th, bg, m) => [
      bgLocked(c, bg),
      IM(c, 'Foto Header', th.photo, 0, 0, c.W * 0.72, c.H * 0.24, 'cover'),
      R(c, 'Scrim Header', 0, 0, c.W * 0.72, c.H * 0.24, c.p.primary, { opacity: 0.56 }),
      T(c, 'org', c.W * 0.05, c.H * 0.065, c.W * 0.62, c.H * 0.06, th.org, { font: F.grotesk, size: c.W * 0.04, color: '#FFFFFF', weight: '700', autoShrink: true }),
      T(c, 'tag', c.W * 0.05, c.H * 0.135, c.W * 0.62, c.H * 0.04, th.tagline, { font: F.sans, size: c.W * 0.026, color: '#EDE5F7' }),
      T(c, 'yr', c.W * 0.74, c.H * 0.075, c.W * 0.24, c.H * 0.1, '2027', { font: F.condensed, size: c.W * 0.1, color: '#1B1426', align: 'center', weight: '700' }),
      CAL(c, 'cal', c.W * 0.04, c.H * 0.265, c.W * 0.92, c.H * 0.64, mkCfg(c, 'wall-1', 'bordered', m)),
      T(c, 'ct', c.W * 0.04, c.H * 0.92, c.W * 0.92, c.H * 0.035, th.contact, { font: F.mono, size: c.W * 0.02, color: c.p.muted, align: 'center' }),
    ],
  },
  // 6..19 — Seluruh model punya foto header/berbingkai sesuai tema
  { id: 'royal-dome', label: 'Kubah Royal', art: 'cv-royal-dome-header', presetIdx: 0, variant: 'wall-4', gridStyle: 'editorial', build: (c, th, bg, m) => standardWall(c, th, bg, m, 'wall-4', 'editorial', 'center') },
  { id: 'diag-year', label: 'Pita Diagonal', art: 'cv-diagonal-ribbon-year', presetIdx: 2, variant: 'desk-tent-port', gridStyle: 'pill', build: (c, th, bg, m) => standardWall(c, th, bg, m, 'desk-tent-port', 'pill', 'left') },
  {
    id: 'botanical', label: 'Botanical Halus', art: 'cv-botanical-arch-top', presetIdx: 2, variant: 'desk-tent-port', gridStyle: 'minimal',
    build: (c, th, bg, m) => [
      bgLocked(c, bg),
      ...headerPhoto(c, th.photo, 0.22, 0.48),
      T(c, 'org', c.W * 0.12, c.H * 0.05, c.W * 0.76, c.H * 0.045, th.org, { font: F.display, size: c.W * 0.042, style: 'italic', color: '#FFFFFF', align: 'center', weight: '700', autoShrink: true }),
      T(c, 'yr', c.W * 0.12, c.H * 0.105, c.W * 0.76, c.H * 0.08, '2027', { font: F.cinzel, size: c.W * 0.095, color: c.p.accent, align: 'center', weight: '700' }),
      CAL(c, 'cal', c.W * 0.07, c.H * 0.265, c.W * 0.86, c.H * 0.61, mkCfg(c, 'desk-tent-port', 'minimal', m)),
      T(c, 'ct', c.W * 0.07, c.H * 0.905, c.W * 0.86, c.H * 0.04, th.contact, { font: F.serif, size: c.W * 0.025, color: c.p.muted, align: 'center' }),
    ],
  },
  {
    id: 'hijriah', label: 'Kisi Hijriah', art: 'cv-islamic-arch-lattice', presetIdx: 0, variant: 'wall-3', gridStyle: 'academic',
    build: (c, th, bg, m) => [
      bgLocked(c, bg),
      ...headerPhoto(c, th.photo, 0.23, 0.62),
      T(c, 'org', c.W * 0.08, c.H * 0.055, c.W * 0.84, c.H * 0.045, th.org, { font: F.cinzel, size: c.W * 0.04, color: c.p.accent, align: 'center', weight: '700', ls: 0.16 }),
      T(c, 'tag', c.W * 0.08, c.H * 0.115, c.W * 0.84, c.H * 0.04, '1448 H  ·  2027 M', { font: F.grotesk, size: c.W * 0.032, color: '#FFFFFF', align: 'center', weight: '700', ls: 0.2 }),
      CAL(c, 'cal', c.W * 0.05, c.H * 0.265, c.W * 0.9, c.H * 0.62, mkCfg(c, 'wall-3', 'academic', m)),
      T(c, 'ct', c.W * 0.05, c.H * 0.91, c.W * 0.9, c.H * 0.04, th.contact, { font: F.sans, size: c.W * 0.022, color: c.p.muted, align: 'center' }),
    ],
  },
  { id: 'deco-corp', label: 'Art Deco Korporat', art: 'cv-deco-frame-gold', darkOnly: true, presetIdx: 1, variant: 'desk', gridStyle: 'editorial', build: (c, th, bg, m) => standardWall(c, th, bg, m, 'desk', 'editorial', 'center') },
  { id: 'wave-horizon', label: 'Gelombang Horizon', art: 'cv-wave-horizon-bands', presetIdx: 0, variant: 'wall-12', gridStyle: 'pill', build: (c, th, bg, m) => standardWall(c, th, bg, m, 'wall-12', 'pill', 'left') },
  { id: 'watercolor', label: 'Cat Air Lavender', art: 'cv-watercolor-bloom-top', presetIdx: 2, variant: 'desk-tent-port', gridStyle: 'minimal', build: (c, th, bg, m) => standardLightHead(c, th, bg, m, 'desk-tent-port', 'minimal') },
  { id: 'iso-cube', label: 'Kubus Tekno', art: 'cv-isometric-cube-strip', presetIdx: 5, variant: 'planner', gridStyle: 'bordered', build: (c, th, bg, m) => standardWall(c, th, bg, m, 'planner', 'bordered', 'left') },
  { id: 'chevron', label: 'Pembatas Chevron', art: 'cv-chevron-divider-bar', presetIdx: 3, variant: 'magnet', gridStyle: 'academic', build: (c, th, bg, m) => compactCard(c, th, bg, m, 'magnet', 'academic') },
  { id: 'magnet-crystal', label: 'Kristal Magnet', art: 'cv-faceted-crystal-top', presetIdx: 3, variant: 'magnet', gridStyle: 'bordered', build: (c, th, bg, m) => compactCard(c, th, bg, m, 'magnet', 'bordered') },
  { id: 'starburst', label: 'Starburst Keluarga', art: 'cv-starburst-holiday-bar', presetIdx: 0, variant: 'wall-6', gridStyle: 'pill', build: (c, th, bg, m) => standardWall(c, th, bg, m, 'wall-6', 'pill', 'center') },
  { id: 'scallop', label: 'Kanopi Butik', art: 'cv-scallop-boutique-top', presetIdx: 2, variant: 'desk-tent-port', gridStyle: 'pill', build: (c, th, bg, m) => standardWall(c, th, bg, m, 'desk-tent-port', 'pill', 'center') },
  { id: 'duotone', label: 'Duotone Modern', art: 'cv-dual-tone-split', presetIdx: 1, variant: 'desk', gridStyle: 'bordered', build: (c, th, bg, m) => standardWall(c, th, bg, m, 'desk', 'bordered', 'left') },
  { id: 'guilloche', label: 'Guilloche Resmi', art: 'cv-guilloche-wave-header', presetIdx: 0, variant: 'wall-4', gridStyle: 'academic', build: (c, th, bg, m) => standardWall(c, th, bg, m, 'wall-4', 'academic', 'center') },
  // 20. Saku Mini Kompak + Foto Header Tipis
  {
    id: 'pocket-mini', label: 'Saku Mini', art: 'cv-terrace-curve-base', presetIdx: 4, variant: 'pocket', gridStyle: 'minimal',
    build: (c, th, bg, m) => [
      bgLocked(c, bg),
      ...headerPhoto(c, th.photo, 0.22, 0.58),
      T(c, 'org', c.W * 0.05, c.H * 0.035, c.W * 0.58, c.H * 0.1, th.org, { font: F.grotesk, size: c.H * 0.04, color: '#FFFFFF', weight: '700', autoShrink: true }),
      T(c, 'yr', c.W * 0.66, c.H * 0.03, c.W * 0.29, c.H * 0.12, '2027', { font: F.display, size: c.H * 0.095, color: c.p.accent, align: 'right', weight: '700' }),
      CAL(c, 'cal', c.W * 0.04, c.H * 0.26, c.W * 0.92, c.H * 0.64, mkCfg(c, 'pocket', 'minimal', m)),
      T(c, 'ct', c.W * 0.05, c.H * 0.925, c.W * 0.9, c.H * 0.05, th.contact, { font: F.sans, size: c.H * 0.028, color: '#FFFFFF', align: 'center', autoShrink: true }),
    ],
  },
];

function standardWall(c: BuildCtx, th: VioletCalTheme, bg: string, m: number, variant: CalendarConfig['variant'], gridStyle: NonNullable<CalendarConfig['gridStyle']>, align: 'left' | 'center'): StudioElement[] {
  const { W, H, p } = c;
  const s = Math.min(W, H);
  const qrS = Math.min(W * 0.075, H * 0.062);
  return [
    bgLocked(c, bg),
    ...headerPhoto(c, th.photo, 0.24, 0.56),
    T(c, 'org', W * 0.06, H * 0.055, align === 'center' ? W * 0.88 : W * 0.64, H * 0.06, th.org, { font: F.grotesk, size: s * 0.036, color: '#FAF8F4', weight: '700', align, autoShrink: true }),
    T(c, 'tag', W * 0.06, H * 0.125, align === 'center' ? W * 0.88 : W * 0.64, H * 0.04, th.tagline, { font: F.sans, size: s * 0.026, color: '#E9E0F4', align }),
    ...(align === 'left' ? [T(c, 'yr', W * 0.72, H * 0.05, W * 0.22, H * 0.13, '2027', { font: F.display, size: s * 0.09, color: p.accent, align: 'right', weight: '700' })] : []),
    CAL(c, 'cal', W * 0.055, H * 0.27, W * 0.89, H * 0.61, mkCfg(c, variant, gridStyle, m)),
    LN(c, 'ln', W * 0.25, H * 0.902, W * 0.5, p.accent, 0.35, 0.7),
    T(c, 'ct', W * 0.06, H * 0.916, W * 0.76, H * 0.04, th.contact, { font: F.sans, size: s * 0.021, color: p.muted }),
    QR(c, 'qr', W * 0.94 - qrS, H * 0.902, qrS, qrS, undefined, p.primary),
  ];
}

function standardLightHead(c: BuildCtx, th: VioletCalTheme, bg: string, m: number, variant: CalendarConfig['variant'], gridStyle: NonNullable<CalendarConfig['gridStyle']>): StudioElement[] {
  const { W, H, p } = c;
  const s = Math.min(W, H);
  return [
    bgLocked(c, bg),
    ...headerPhoto(c, th.photo, 0.24, 0.44),
    T(c, 'org', W * 0.07, H * 0.06, W * 0.62, H * 0.06, th.org, { font: F.display, size: s * 0.04, style: 'italic', color: '#FFFFFF', weight: '700', autoShrink: true }),
    T(c, 'tag', W * 0.07, H * 0.125, W * 0.62, H * 0.04, th.tagline, { font: F.sans, size: s * 0.026, color: '#F0E9F8' }),
    T(c, 'yr', W * 0.72, H * 0.05, W * 0.21, H * 0.12, '2027', { font: F.display, size: s * 0.09, color: p.accent, align: 'right', weight: '700' }),
    CAL(c, 'cal', W * 0.06, H * 0.27, W * 0.88, H * 0.61, mkCfg(c, variant, gridStyle, m)),
    T(c, 'ct', W * 0.06, H * 0.905, W * 0.88, H * 0.04, th.contact, { font: F.sans, size: s * 0.023, color: p.muted, align: 'center' }),
  ];
}

function compactCard(c: BuildCtx, th: VioletCalTheme, bg: string, m: number, variant: CalendarConfig['variant'], gridStyle: NonNullable<CalendarConfig['gridStyle']>): StudioElement[] {
  const { W, H, p } = c;
  return [
    bgLocked(c, bg),
    ...headerPhoto(c, th.photo, 0.24, 0.54),
    T(c, 'org', W * 0.07, H * 0.05, W * 0.6, H * 0.07, th.org, { font: F.grotesk, size: W * 0.042, color: '#FFFFFF', weight: '700', autoShrink: true }),
    T(c, 'yr', W * 0.68, H * 0.045, W * 0.25, H * 0.1, '2027', { font: F.condensed, size: W * 0.1, color: p.accent, align: 'right', weight: '700' }),
    CAL(c, 'cal', W * 0.06, H * 0.275, W * 0.88, H * 0.6, mkCfg(c, variant, gridStyle, m)),
    T(c, 'ct', W * 0.06, H * 0.905, W * 0.88, H * 0.045, th.contact, { font: F.sans, size: W * 0.028, color: p.muted, align: 'center', autoShrink: true }),
  ];
}

const EXTRA_DARK_PALETTES = [
  { id: 'dark-indigo-rose', name: 'Indigo Rose Dark', paper: '#151232', ink: '#F6F2FA', muted: '#C2B7DB', primary: '#2B1F68', secondary: '#7E3AF2', accent: '#E5A99B', accentDeep: '#A86E62', isDark: true },
  { id: 'dark-mulberry-gold', name: 'Mulberry Night Gold', paper: '#220E20', ink: '#FAF2F7', muted: '#D4B4CB', primary: '#4D1847', secondary: '#9E2A83', accent: '#E7C15D', accentDeep: '#AC8626', isDark: true },
  { id: 'dark-grape-mint', name: 'Grape & Mint Dark', paper: '#171026', ink: '#F4F8F6', muted: '#B8C4CC', primary: '#3A1A66', secondary: '#0F766E', accent: '#E0BA58', accentDeep: '#A17E23', isDark: true },
  { id: 'dark-eggplant-silver', name: 'Eggplant Silver', paper: '#1B1124', ink: '#F4F4F8', muted: '#C2BFD1', primary: '#3E2257', secondary: '#6D4294', accent: '#CDD4E3', accentDeep: '#838CA1', isDark: true },
  { id: 'dark-violet-copper', name: 'Violet Copper Dark', paper: '#18102A', ink: '#F8F2EC', muted: '#CEBCD1', primary: '#381C6E', secondary: '#7C3AED', accent: '#D88D63', accentDeep: '#9E5C39', isDark: true },
];

function buildVioletCalendar(index: number): TemplateRecord {
  const archIdx = index % ARCHETYPES.length;
  const variant = Math.floor(index / ARCHETYPES.length);
  const arch = ARCHETYPES[archIdx];

  const darkPalettes = [...ROYAL_VIOLET_PALETTES.filter((pl) => pl.isDark), ...EXTRA_DARK_PALETTES];
  const lightPalettes = ROYAL_VIOLET_PALETTES.filter((pl) => !pl.isDark);
  const pool = arch.darkOnly ? darkPalettes : lightPalettes;
  const palette = arch.darkOnly
    ? pool[(archIdx + variant) % pool.length]
    : pool[(archIdx * 7 + variant) % pool.length];

  const preset = CAT_PRESET.kalender[arch.presetIdx];
  const th = THEMES[(archIdx + variant * 3) % THEMES.length];
  const month = ((archIdx + variant) % 12) + 1;
  const num = String(index + 1).padStart(3, '0');
  const id = `violet-cal-${num}-${arch.id}-${palette.id}`;
  const seed = `vc-${num}-${arch.id}-${palette.id}`;

  const svgW = Math.round(preset.w * 3.5);
  const svgH = Math.round(preset.h * 3.5);
  const bgUrl = buildVioletCalendarArt(arch.art, svgW, svgH, palette, seed);
  const isLandscape = preset.w > preset.h;

  const spec: DocumentSpec = {
    presetId: preset.id, presetName: preset.name, category: 'kalender',
    widthMm: preset.w, heightMm: preset.h, unit: 'mm', dpi: 300,
    backgroundColor: palette.paper, bleedMm: 3,
    orientation: isLandscape ? 'landscape' : 'portrait',
  };

  const ctx: BuildCtx = {
    W: preset.w, H: preset.h, p: palette,
    th: { kicker: th.tagline, title: th.org, event: '2027', desc: th.contact, org: th.org, signers: [] },
    id, v: variant, seed, year: 2027,
  };

  const els = arch.build(ctx, th, bgUrl, month);

  return {
    id,
    name: `Ungu Kalender #${num} · ${arch.label} · ${palette.name} (${preset.name})`,
    category: 'kalender',
    description: `Koleksi Royal Violet Kalender — ${arch.label} · ${th.org} · ${preset.name} · Palet ${palette.name}.`,
    isSystem: true,
    doc: { spec, elements: els },
    createdAt: NOW,
    updatedAt: NOW,
  };
}

export const ROYAL_VIOLET_CALENDARS_200: TemplateRecord[] = Array.from(
  { length: 200 },
  (_, i) => buildVioletCalendar(i)
);
