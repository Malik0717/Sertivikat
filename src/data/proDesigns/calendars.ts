/**
 * 10 arsitektur kalender PRO — satu archetype per model cetak
 * (dinding 12/6/4/3/1 lembar, duduk, segitiga, saku, magnet, planner).
 */
import { CalendarConfig, StudioElement } from '../../types/studio';
import { buildCalendarArt, CalendarArtKind } from '../../lib/proArt';
import { BuildCtx, CAL, F, IM, LN, QR, R, T } from './shared';

export interface CalTheme {
  org: string;
  tagline: string;
  contact: string;
  photo: string;
}

const P = {
  nature: '/src/assets/images/indonesia_nature_landscape_1798183242761.jpg',
  calendar: '/src/assets/images/calendar_nusantara_photo_1798176979006.jpg',
  campus: '/src/assets/images/campus_university_architecture_1798183242188.jpg',
  coffee: '/src/assets/images/coffee_artisan_cafe_1798183241634.jpg',
  office: '/src/assets/images/modern_office_workspace_1798183242667.jpg',
  banner: '/src/assets/images/banner_exhibition_photo_1798176978714.jpg',
  conference: '/src/assets/images/business_conference_hall_1798183241949.jpg',
  skincare: '/src/assets/images/product_skincare_editorial_1798183240261.jpg',
};

export const CAL_THEMES: CalTheme[] = [
  { org: 'PEMERINTAH KABUPATEN KEDIRI', tagline: 'Kalender Resmi Tahun 2027', contact: 'Bagian Umum Sekretariat Daerah · (0354) 123-456', photo: P.nature },
  { org: 'UNIVERSITAS NUSANTARA', tagline: 'Kalender Akademik 2027', contact: 'Kampus Utama · akademik@nusantara.ac.id', photo: P.campus },
  { org: 'PT SUMBER REJEKI ABADI', tagline: 'Kalender Perusahaan 2027', contact: 'Jl. Industri Raya 12, Sidoarjo · (031) 555-1234', photo: P.office },
  { org: 'KOPI SENJA', tagline: 'Kalender Kopi & Cerita 2027', contact: '@kopisenja · 3 cabang di Malang', photo: P.coffee },
  { org: 'BANK DAERAH MANDIRI', tagline: 'Kalender Nasabah 2027', contact: 'Call center 1500-123 · bankmandiri.co.id', photo: P.conference },
  { org: 'KLINIK SEHAT BERSAMA', tagline: 'Kalender Kesehatan 2027', contact: 'Jl. Ahmad Yani 45 · (0354) 777-888', photo: P.skincare },
  { org: 'DINAS PENDIDIKAN KABUPATEN', tagline: 'Kalender Pendidikan 2027', contact: 'Jl. Pemuda 8 · disdik.kab.go.id', photo: P.campus },
  { org: 'RUANG WARNA STUDIO', tagline: 'Kalender Kreatif 2027', contact: '@ruangwarna.studio · 0812-3456-7890', photo: P.banner },
  { org: 'HOTEL NUSANTARA', tagline: 'Kalender Hospitality 2027', contact: 'reservasi@hotelnusantara.id · 1500-999', photo: P.conference },
  { org: 'YAYASAN LITERASI NUSANTARA', tagline: 'Kalender Literasi 2027', contact: 'relawan@literasinusa.org', photo: P.nature },
  { org: 'KOPERASI DESA MAKMUR', tagline: 'Kalender Anggota 2027', contact: 'Balai Desa Sukamaju · 0822-9988-7766', photo: P.nature },
  { org: 'TOKO BANGUNAN JAYA', tagline: 'Kalender Promo 2027', contact: 'Jl. Raya Gamping 90 · 0813-4455-6677', photo: P.office },
  { org: 'AKADEMI BISNIS INDONESIA', tagline: 'Kalender Akademik 2027', contact: 'akademik@abi.ac.id · (021) 555-8899', photo: P.campus },
  { org: 'PANTI ASUHAN KASIH IBU', tagline: 'Kalender Kasih 2027', contact: 'Jl. Melati 12 · 0812-1010-2020', photo: P.nature },
  { org: 'CV KARYA TEKNIK', tagline: 'Kalender Proyek 2027', contact: 'Jl. Industri 45, Bekasi · 0812-7777-8888', photo: P.office },
  { org: 'SMP NEGERI 3 KOTA', tagline: 'Kalender Sekolah 2027', contact: 'Jl. Pendidikan 3 · (0354) 456-789', photo: P.campus },
  { org: 'RUMAH TAHFIDZ NURUL HUDA', tagline: 'Kalender Hijriah 1448 H', contact: 'Jl. Masjid Raya 5 · 0857-1111-2222', photo: P.conference },
  { org: 'APOTEK SEHAT SELALU', tagline: 'Kalender Keluarga 2027', contact: 'Jl. Diponegoro 21 · 0813-2222-1111', photo: P.skincare },
  { org: 'BUMDES SUMBER MAKMUR', tagline: 'Kalender Desa 2027', contact: 'Kantor Desa · 0812-9090-1010', photo: P.nature },
  { org: 'STUDIO FOTO NUSANTARA', tagline: 'Kalender Visual 2027', contact: '@ruangfoto.id · 0813-5555-6666', photo: P.banner },
];

export interface CalArchetype {
  id: string;
  name: string;
  variant: CalendarConfig['variant'];
  build: (ctx: BuildCtx, th: CalTheme) => StudioElement[];
}

const cfg = (c: BuildCtx, variant: CalendarConfig['variant'], month = 1): CalendarConfig => ({
  variant,
  year: c.year,
  month,
  weekStartsOn: 1,
  showPasaran: true,
  showHolidayNotes: true,
  accentColor: c.p.accent,
  holidayColor: '#B84A39',
  headerBgColor: c.p.primary,
  headerTextColor: '#FFFFFF',
  bodyTextColor: c.p.ink,
  gridBorderColor: '#D8D2C7',
  fontFamily: F.sans,
  gridStyle: 'editorial',
});

const art = (c: BuildCtx, kind: CalendarArtKind) =>
  IM(c, 'Latar Kalender', buildCalendarArt(kind, c.p, c.W, c.H, c.year, c.seed), 0, 0, c.W, c.H, 'cover');

/** Header bersama untuk kalender dinding */
function wallHeader(c: BuildCtx, th: CalTheme, headH: number, kind: CalendarArtKind): StudioElement[] {
  const { W, p } = c;
  const s = Math.min(W, headH);
  return [
    art(c, kind),
    IM(c, 'Foto Utama', th.photo, 0, 0, W, headH * 0.72, 'cover'),
    R(c, 'Scrim Foto', 0, headH * 0.45, W, headH * 0.27, p.primary, { opacity: 0.18 }),
    T(c, 'Nama Instansi', W * 0.07, headH * 0.75, W * 0.6, headH * 0.12, th.org, {
      font: F.grotesk, size: s * 0.055, color: '#FFFFFF', ls: 220, weight: '700',
    }),
    T(c, 'Tagline', W * 0.07, headH * 0.86, W * 0.6, headH * 0.1, th.tagline, {
      font: F.sans, size: s * 0.045, color: '#EDE7DA',
    }),
    T(c, 'Tahun', W * 0.7, headH * 0.74, W * 0.24, headH * 0.18, String(c.year), {
      align: 'right', font: F.display, size: s * 0.16, weight: '700', color: p.accent,
    }),
  ];
}

export const CAL_ARCHETYPES: CalArchetype[] = [
  {
    id: 'wall12',
    name: 'Dinding 12 Lembar',
    variant: 'wall-12',
    build: (c, th) => {
      const { W, H, p } = c;
      const headH = H * 0.36;
      return [
        ...wallHeader(c, th, headH, 'hero-top'),
        CAL(c, 'Grid Kalender', W * 0.06, headH + H * 0.02, W * 0.88, H * 0.52, cfg(c, 'wall-12', 1)),
        T(c, 'Footer Kontak', W * 0.06, H * 0.925, W * 0.88, H * 0.03, th.contact, {
          align: 'center', font: F.sans, size: Math.min(W, H) * 0.022, color: p.muted,
        }),
        LN(c, 'Garis Footer', W * 0.3, H * 0.915, W * 0.4, p.accent, 0.4, 0.7),
      ];
    },
  },
  {
    id: 'wall6',
    name: 'Dinding 6 Lembar',
    variant: 'wall-6',
    build: (c, th) => {
      const { W, H, p } = c;
      const headH = H * 0.34;
      return [
        ...wallHeader(c, th, headH, 'hero-top'),
        CAL(c, 'Grid Kalender', W * 0.05, headH + H * 0.015, W * 0.9, H * 0.55, cfg(c, 'wall-6', 1)),
        T(c, 'Footer', W * 0.05, H * 0.935, W * 0.9, H * 0.025, th.contact, {
          align: 'center', font: F.sans, size: Math.min(W, H) * 0.02, color: p.muted,
        }),
      ];
    },
  },
  {
    id: 'wall4',
    name: 'Dinding 4 Lembar',
    variant: 'wall-4',
    build: (c, th) => {
      const { W, H, p } = c;
      const headH = H * 0.3;
      return [
        ...wallHeader(c, th, headH, 'hero-top'),
        CAL(c, 'Grid Kalender', W * 0.05, headH + H * 0.01, W * 0.9, H * 0.6, cfg(c, 'wall-4', 1)),
        T(c, 'Footer', W * 0.05, H * 0.935, W * 0.9, H * 0.025, th.contact, {
          align: 'center', font: F.sans, size: Math.min(W, H) * 0.02, color: p.muted,
        }),
      ];
    },
  },
  {
    id: 'wall3',
    name: 'Dinding 3 Lembar',
    variant: 'wall-3',
    build: (c, th) => {
      const { W, H } = c;
      const headH = H * 0.25;
      return [
        ...wallHeader(c, th, headH, 'hero-top'),
        CAL(c, 'Grid Kalender', W * 0.05, headH + H * 0.01, W * 0.9, H * 0.66, cfg(c, 'wall-3', 1)),
        T(c, 'Footer', W * 0.05, H * 0.94, W * 0.9, H * 0.022, th.contact, {
          align: 'center', font: F.sans, size: Math.min(W, H) * 0.018, color: '#5C5A54',
        }),
      ];
    },
  },
  {
    id: 'wall1',
    name: 'Dinding 1 Lembar',
    variant: 'wall-1',
    build: (c, th) => {
      const { W, H, p } = c;
      const headH = H * 0.2;
      return [
        art(c, 'photo-full'),
        IM(c, 'Foto Utama', th.photo, 0, H * 0.02, W, H * 0.14, 'cover'),
        T(c, 'Nama Instansi', W * 0.06, H * 0.175, W * 0.55, H * 0.03, th.org, {
          font: F.grotesk, size: Math.min(W, H) * 0.028, color: '#FFFFFF', ls: 240, weight: '700',
        }),
        T(c, 'Tahun', W * 0.6, H * 0.15, W * 0.34, H * 0.06, String(c.year), {
          align: 'right', font: F.display, size: Math.min(W, H) * 0.06, weight: '700', color: p.accent,
        }),
        CAL(c, 'Grid Kalender', W * 0.04, headH + H * 0.01, W * 0.92, H * 0.72, cfg(c, 'wall-1', 1)),
        T(c, 'Footer', W * 0.06, H * 0.945, W * 0.88, H * 0.025, th.contact, {
          align: 'center', font: F.sans, size: Math.min(W, H) * 0.017, color: p.muted,
        }),
      ];
    },
  },
  {
    id: 'desk',
    name: 'Duduk / Meja',
    variant: 'desk',
    build: (c, th) => {
      const { W, H, p } = c;
      return [
        art(c, 'side-panel'),
        IM(c, 'Foto Samping', th.photo, W * 0.03, H * 0.06, W * 0.4, H * 0.66, 'cover'),
        T(c, 'Nama Instansi', W * 0.03, H * 0.75, W * 0.4, H * 0.05, th.org, {
          font: F.grotesk, size: Math.min(W, H) * 0.032, color: p.primary, ls: 160, weight: '700', lh: 1.3,
        }),
        T(c, 'Tahun', W * 0.03, H * 0.82, W * 0.4, H * 0.08, String(c.year), {
          font: F.display, size: Math.min(W, H) * 0.1, weight: '700', color: p.accent,
        }),
        T(c, 'Kontak', W * 0.03, H * 0.91, W * 0.42, H * 0.04, th.contact, {
          font: F.sans, size: Math.min(W, H) * 0.024, color: p.muted, lh: 1.4,
        }),
        CAL(c, 'Grid Kalender', W * 0.47, H * 0.05, W * 0.5, H * 0.9, cfg(c, 'desk', 1)),
      ];
    },
  },
  {
    id: 'tent',
    name: 'Duduk Segitiga',
    variant: 'desk-tent-port',
    build: (c, th) => {
      const { W, H, p } = c;
      return [
        art(c, 'hero-top'),
        IM(c, 'Foto Atas', th.photo, 0, 0, W, H * 0.24, 'cover'),
        T(c, 'Nama Instansi', W * 0.06, H * 0.255, W * 0.7, H * 0.03, th.org, {
          font: F.grotesk, size: Math.min(W, H) * 0.026, color: '#FFFFFF', ls: 180, weight: '700',
        }),
        T(c, 'Tahun', W * 0.6, H * 0.24, W * 0.34, H * 0.05, String(c.year), {
          align: 'right', font: F.display, size: Math.min(W, H) * 0.045, weight: '700', color: p.accent,
        }),
        CAL(c, 'Grid Kalender', W * 0.06, H * 0.3, W * 0.88, H * 0.6, cfg(c, 'desk-tent-port', 1)),
        T(c, 'Kontak', W * 0.06, H * 0.93, W * 0.88, H * 0.025, th.contact, {
          align: 'center', font: F.sans, size: Math.min(W, H) * 0.018, color: p.muted,
        }),
      ];
    },
  },
  {
    id: 'pocket',
    name: 'Saku Mini',
    variant: 'pocket',
    build: (c, th) => {
      const { W, H, p } = c;
      return [
        art(c, 'minimal-mono'),
        T(c, 'Nama Instansi', W * 0.04, H * 0.035, W * 0.55, H * 0.08, th.org, {
          font: F.grotesk, size: Math.min(W, H) * 0.034, color: p.primary, weight: '700', ls: 60,
        }),
        T(c, 'Tahun', W * 0.6, H * 0.02, W * 0.36, H * 0.11, String(c.year), {
          align: 'right', font: F.display, size: Math.min(W, H) * 0.1, weight: '700', color: p.accent,
        }),
        CAL(c, 'Grid Kalender', W * 0.03, H * 0.19, W * 0.94, H * 0.72, cfg(c, 'pocket', 1)),
        T(c, 'Kontak', W * 0.03, H * 0.94, W * 0.94, H * 0.05, th.contact, {
          align: 'center', font: F.sans, size: Math.min(W, H) * 0.026, color: p.muted,
        }),
      ];
    },
  },
  {
    id: 'magnet',
    name: 'Magnet Kulkas',
    variant: 'magnet',
    build: (c, th) => {
      const { W, H, p } = c;
      return [
        art(c, 'hero-top'),
        IM(c, 'Foto Atas', th.photo, W * 0.04, H * 0.04, W * 0.92, H * 0.34, 'cover'),
        T(c, 'Nama Instansi', W * 0.06, H * 0.4, W * 0.62, H * 0.04, th.org, {
          font: F.grotesk, size: Math.min(W, H) * 0.03, color: p.primary, ls: 120, weight: '700', lh: 1.2,
        }),
        T(c, 'Tahun', W * 0.66, H * 0.395, W * 0.28, H * 0.06, String(c.year), {
          align: 'right', font: F.display, size: Math.min(W, H) * 0.068, weight: '700', color: p.accent,
        }),
        CAL(c, 'Grid Kalender', W * 0.04, H * 0.46, W * 0.92, H * 0.48, cfg(c, 'magnet', 1)),
        T(c, 'Kontak', W * 0.04, H * 0.95, W * 0.92, H * 0.03, th.contact, {
          align: 'center', font: F.sans, size: Math.min(W, H) * 0.02, color: p.muted,
        }),
      ];
    },
  },
  {
    id: 'planner',
    name: 'Planner Bulanan',
    variant: 'planner',
    build: (c, th) => {
      const { W, H, p } = c;
      return [
        art(c, 'editorial'),
        T(c, 'Judul Planner', W * 0.05, H * 0.06, W * 0.55, H * 0.07, 'Planner ' + c.year, {
          font: F.display, size: Math.min(W, H) * 0.062, weight: '700', color: p.primary,
        }),
        T(c, 'Nama Instansi', W * 0.05, H * 0.125, W * 0.55, H * 0.04, th.org, {
          font: F.grotesk, size: Math.min(W, H) * 0.026, color: p.muted, ls: 200, weight: '600',
        }),
        CAL(c, 'Grid Kalender', W * 0.04, H * 0.19, W * 0.64, H * 0.75, cfg(c, 'planner', 1)),
        R(c, 'Panel Catatan', W * 0.7, H * 0.19, W * 0.26, H * 0.75, '#FFFFFF', { stroke: p.primary, sw: 0.25 }),
        T(c, 'Judul Catatan', W * 0.72, H * 0.215, W * 0.22, H * 0.03, 'CATATAN', {
          font: F.grotesk, size: Math.min(W, H) * 0.024, color: p.primary, ls: 260, weight: '700',
        }),
        T(c, 'Isi Catatan', W * 0.72, H * 0.26, W * 0.22, H * 0.6, '____________________________________\n\n____________________________________\n\n____________________________________\n\n____________________________________\n\n____________________________________\n\n____________________________________', {
          font: F.sans, size: Math.min(W, H) * 0.02, color: p.muted, lh: 1.9,
        }),
        T(c, 'Kontak', W * 0.72, H * 0.89, W * 0.22, H * 0.04, th.contact, {
          font: F.sans, size: Math.min(W, H) * 0.018, color: p.muted, lh: 1.4,
        }),
      ];
    },
  },
];
