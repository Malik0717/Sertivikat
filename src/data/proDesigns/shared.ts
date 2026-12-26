/**
 * Shared primitives untuk koleksi template PRO.
 * Semua ukuran elemen dalam milimeter (koordinat kanvas CetakStudio).
 */
import { CalendarConfig, DocCategory, StudioElement, TableConfig } from '../../types/studio';
import { ProPalette, PRO_PALETTES } from '../../lib/proArt';

export const F = {
  display: '"Playfair Display", Georgia, serif',
  cinzel: '"Cinzel", Georgia, serif',
  serif: '"Lora", Georgia, serif',
  merri: '"Merriweather", Georgia, serif',
  script: '"Great Vibes", "Playfair Display", cursive',
  sans: '"Plus Jakarta Sans", system-ui, sans-serif',
  grotesk: '"Montserrat", system-ui, sans-serif',
  condensed: '"Oswald", system-ui, sans-serif',
  mono: '"JetBrains Mono", monospace',
};


/** Luminance kasar dari hex untuk penjaga kontras */
function luma(hex: string): number {
  const h = (hex || '').replace('#', '');
  if (h.length !== 6) return 0.5;
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Warna teks aman: kalau palet gelap dan warnanya juga gelap,
 * otomatis diganti tinta terang supaya tidak "hilang" di kertas gelap.
 */
export function safeInk(ctx: BuildCtx, color?: string): string {
  const c = color || ctx.p.ink;
  if (ctx.p.isDark && luma(c) < 0.45) return ctx.p.ink;
  return c;
}

export interface ProTheme {
  kicker: string;
  title: string;
  event: string;
  desc: string;
  org: string;
  signers: { name: string; role: string }[];
}

export interface BuildCtx {
  W: number;
  H: number;
  p: ProPalette;
  th: ProTheme;
  id: string;
  v: number;
  seed: string;
  photo?: string;
  year: number;
  /** Pengali tipografi per kategori (flyer/banner butuh huruf lebih besar) */
  boost?: number;
}

let counter = 0;

/**
 * Skala tipografi global koleksi PRO. Ukuran di archetype ditulis dalam
 * "satuan desain" lalu dikalikan konstanta ini agar proporsinya pas cetak
 * (judul sertifikat ±32pt di A4, bukan 20pt yang terlihat kecil).
 */
const FONT_SCALE = 1.55;

function uid(ctx: BuildCtx, tag: string): string {
  counter += 1;
  return `${ctx.id}-${tag}-${counter}`;
}

interface TextOpts {
  name?: string;
  font?: string;
  size?: number;
  weight?: StudioElement['fontWeight'];
  style?: 'normal' | 'italic';
  color?: string;
  align?: 'left' | 'center' | 'right';
  ls?: number;
  lh?: number;
  underline?: boolean;
  autoShrink?: boolean;
  minSize?: number;
  rotation?: number;
  opacity?: number;
  variableKey?: string;
  shadow?: StudioElement['shadow'];
}

export function T(
  ctx: BuildCtx,
  tag: string,
  x: number,
  y: number,
  w: number,
  h: number,
  text: string,
  o: TextOpts = {}
): StudioElement {
  return {
    id: uid(ctx, tag),
    type: 'text',
    name: o.name || tag,
    x,
    y,
    width: w,
    height: h,
    rotation: o.rotation || 0,
    opacity: o.opacity ?? 1,
    visible: true,
    locked: false,
    text,
    variableKey: o.variableKey,
    fontFamily: o.font || F.sans,
    fontSize: (o.size ?? 12) * FONT_SCALE * (ctx.boost ?? 1),
    fontWeight: o.weight || 'normal',
    fontStyle: o.style || 'normal',
    letterSpacing: o.ls ?? 0,
    lineHeight: o.lh ?? 1.35,
    textAlign: o.align || 'left',
    color: safeInk(ctx, o.color || ctx.p.ink),
    underline: o.underline || false,
    autoShrink: o.autoShrink ?? false,
    minFontSize: o.minSize ? o.minSize * FONT_SCALE * (ctx.boost ?? 1) : undefined,
    shadow: o.shadow,
  };
}

export function R(
  ctx: BuildCtx,
  tag: string,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  o: { stroke?: string; sw?: number; radius?: number; opacity?: number; rotation?: number; kind?: 'rect' | 'circle' | 'ribbon' } = {}
): StudioElement {
  return {
    id: uid(ctx, tag),
    type: 'shape',
    name: tag,
    x,
    y,
    width: w,
    height: h,
    rotation: o.rotation || 0,
    opacity: o.opacity ?? 1,
    visible: true,
    locked: false,
    shapeKind: o.kind || 'rect',
    fill,
    stroke: o.stroke,
    strokeWidth: o.sw,
    borderRadius: o.radius ?? 0,
  };
}

export function LN(
  ctx: BuildCtx,
  tag: string,
  x: number,
  y: number,
  w: number,
  color: string,
  sw = 0.35,
  opacity = 1
): StudioElement {
  return {
    id: uid(ctx, tag),
    type: 'shape',
    name: tag,
    x,
    y,
    width: w,
    height: sw,
    rotation: 0,
    opacity,
    visible: true,
    locked: false,
    shapeKind: 'line',
    stroke: safeInk(ctx, color),
    strokeWidth: sw,
  };
}

export function IM(
  ctx: BuildCtx,
  tag: string,
  src: string,
  x: number,
  y: number,
  w: number,
  h: number,
  fit: 'cover' | 'contain' = 'cover',
  opacity = 1
): StudioElement {
  return {
    id: uid(ctx, tag),
    type: 'image',
    name: tag,
    x,
    y,
    width: w,
    height: h,
    rotation: 0,
    opacity,
    visible: true,
    locked: false,
    src,
    fit,
  };
}

export function QR(
  ctx: BuildCtx,
  tag: string,
  x: number,
  y: number,
  w: number,
  h: number,
  caption?: string,
  color?: string
): StudioElement {
  return {
    id: uid(ctx, tag),
    type: 'qr',
    name: tag,
    x,
    y,
    width: w,
    height: h,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    qrValue: 'https://cetakstudio.local/verify/{{kode}}',
    qrColor: color || ctx.p.ink,
    qrBgColor: '#FFFFFF',
    qrCaption: caption,
  };
}

export function CAL(
  ctx: BuildCtx,
  tag: string,
  x: number,
  y: number,
  w: number,
  h: number,
  cfg: CalendarConfig
): StudioElement {
  return {
    id: uid(ctx, tag),
    type: 'calendar',
    name: tag,
    x,
    y,
    width: w,
    height: h,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    calendarConfig: cfg,
  };
}

export function TBL(
  ctx: BuildCtx,
  tag: string,
  x: number,
  y: number,
  w: number,
  h: number,
  cfg: TableConfig
): StudioElement {
  return {
    id: uid(ctx, tag),
    type: 'table',
    name: tag,
    x,
    y,
    width: w,
    height: h,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    tableConfig: cfg,
  };
}

/** Ambil palet dengan rotasi supaya tiap varian beda */
export function paletteFor(v: number, offset = 0): ProPalette {
  return PRO_PALETTES[(v + offset) % PRO_PALETTES.length];
}

export const CAT_PRESET: Record<DocCategory, { id: string; name: string; w: number; h: number }[]> = {
  sertifikat: [
    { id: 'cert-a4-land', name: 'A4 Landscape', w: 297, h: 210 },
    { id: 'cert-a4-port', name: 'A4 Portrait', w: 210, h: 297 },
    { id: 'cert-f4-land', name: 'F4 / Folio Landscape', w: 330, h: 215 },
  ],
  flyer: [
    { id: 'flyer-a5', name: 'Flyer A5', w: 148, h: 210 },
    { id: 'flyer-a4', name: 'Flyer A4', w: 210, h: 297 },
    { id: 'flyer-dl', name: 'DL Brosur', w: 99, h: 210 },
    { id: 'flyer-ig', name: 'Feed Instagram', w: 182.88, h: 228.6 },
  ],
  banner: [
    { id: 'banner-x', name: 'X-Banner 60×160', w: 600, h: 1600 },
    { id: 'banner-rollup', name: 'Roll-Up Banner 80×200', w: 800, h: 2000 },
    { id: 'banner-outdoor', name: 'Spanduk Outdoor 300×100', w: 3000, h: 1000 },
    { id: 'banner-web', name: 'Banner Web 1200×400', w: 203.2, h: 67.73 },
  ],
  kalender: [
    { id: 'cal-wall-12', name: 'Kalender Dinding 12 Lembar (A3)', w: 297, h: 420 },
    { id: 'cal-desk', name: 'Kalender Duduk / Meja', w: 210, h: 148 },
    { id: 'cal-desk-port', name: 'Kalender Duduk Segitiga', w: 150, h: 210 },
    { id: 'cal-magnet', name: 'Kalender Magnet Kulkas', w: 100, h: 140 },
    { id: 'cal-pocket', name: 'Kalender Saku', w: 85, h: 55 },
    { id: 'cal-planner', name: 'Kalender Planner Bulanan', w: 297, h: 210 },
  ],
};

/** Blok tanda tangan standar (kiri & kanan) */
export function signatureRow(
  ctx: BuildCtx,
  y: number,
  opts: { widthRatio?: number; ink?: string; roleColor?: string; size?: number; count?: 1 | 2 } = {}
): StudioElement[] {
  const { W, p, th } = ctx;
  const ink = opts.ink || p.ink;
  const roleColor = opts.roleColor || p.muted;
  const size = opts.size ?? Math.max(7.5, Math.min(W, ctx.H) * 0.037);
  const ratio = opts.widthRatio ?? 0.26;
  const w = W * ratio;
  const h = ctx.H * 0.12;
  const leftX = W * 0.1;
  // sisakan ruang untuk QR verifikasi di kanan bawah
  const rightX = W * 0.83 - w;
  const lineY = y + h * 0.45;
  const els: StudioElement[] = [];

  const block = (x: number, person: { name: string; role: string }, tag: string) => {
    els.push(LN(ctx, `${tag}-line`, x + w * 0.05, lineY, w * 0.9, ink, 0.3, 0.75));
    els.push(
      T(ctx, `${tag}-name`, x, lineY + ctx.H * 0.008, w, ctx.H * 0.03, person.name, {
        align: 'center',
        font: F.display,
        size: size * 1.15,
        weight: '700',
        color: ink,
      })
    );
    els.push(
      T(ctx, `${tag}-role`, x, lineY + ctx.H * 0.045, w, ctx.H * 0.024, person.role, {
        align: 'center',
        font: F.sans,
        size: size * 0.82,
        color: roleColor,
      })
    );
  };

  block(leftX, th.signers[0], 'sig-l');
  if ((opts.count ?? 2) === 2) block(rightX, th.signers[1] || th.signers[0], 'sig-r');
  return els;
}

/** Footer kecil: tanggal + kode verifikasi */
export function metaRow(
  ctx: BuildCtx,
  y: number,
  opts: { ink?: string; align?: 'center' | 'split'; size?: number; withDate?: boolean } = {}
): StudioElement[] {
  const { W, p } = ctx;
  const ink = opts.ink || p.muted;
  const size = opts.size ?? Math.max(6.5, Math.min(W, ctx.H) * 0.032);
  if (opts.align === 'split') {
    return [
      T(ctx, 'meta-date', W * 0.1, y, W * 0.32, ctx.H * 0.03, '{{tanggal}}', { font: F.mono, size, color: ink }),
      T(ctx, 'meta-code', W * 0.58, y, W * 0.32, ctx.H * 0.03, 'No. {{kode}}', {
        font: F.mono,
        size,
        color: ink,
        align: 'right',
      }),
    ];
  }
  const parts = opts.withDate === false ? 'No. {{kode}}' : '{{tanggal}}   ·   No. {{kode}}';
  return [
    T(ctx, 'meta', W * 0.2, y, W * 0.6, ctx.H * 0.03, parts, {
      align: 'center',
      font: F.mono,
      size,
      color: ink,
      ls: 40,
    }),
  ];
}

export const CERT_THEMES: ProTheme[] = [
  {
    kicker: 'SERTIFIKAT PENGHARGAAN',
    title: 'Certificate of Achievement',
    event: 'Seminar Nasional Transformasi Digital 2027',
    desc: 'atas partisipasi aktif dan kelulusan penuh dalam seluruh rangkaian kegiatan',
    org: 'LEMBAGA PENGEMBANGAN SDM NUSANTARA',
    signers: [
      { name: 'Dr. Anindita Prameswari', role: 'Direktur Program' },
      { name: 'Bagas Wicaksono, M.M.', role: 'Ketua Pelaksana' },
    ],
  },
  {
    kicker: 'SERTIFIKAT PELATIHAN',
    title: 'Certificate of Completion',
    event: 'Pelatihan Manajemen Keuangan untuk UMKM',
    desc: 'telah menyelesaikan 32 jam pelatihan dengan predikat sangat baik',
    org: 'AKADEMI BISNIS INDONESIA MANDIRI',
    signers: [
      { name: 'Rina Kusumawardhani', role: 'Head of Academy' },
      { name: 'Hendra Saputra, Ak., CA', role: 'Fasilitator Utama' },
    ],
  },
  {
    kicker: 'SERTIFIKAT KELULUSAN',
    title: 'Certificate of Excellence',
    event: 'Workshop Desain Grafis Profesional',
    desc: 'dinyatakan lulus dengan nilai terbaik pada evaluasi akhir program',
    org: 'STUDIO KREATIF RUANG WARNA',
    signers: [
      { name: 'Maya Anggraini', role: 'Creative Director' },
      { name: 'Yusuf Ramadhan', role: 'Lead Instructor' },
    ],
  },
  {
    kicker: 'SERTIFIKAT KEHADIRAN',
    title: 'Certificate of Attendance',
    event: 'Webinar AI untuk Produktivitas Kerja',
    desc: 'telah hadir dan berpartisipasi dalam sesi daring selama 4 jam',
    org: 'FORUM TEKNOLOGI PENDIDIKAN',
    signers: [
      { name: 'Dian Puspitasari', role: 'Moderator' },
      { name: 'Rizky Ardiansyah', role: 'Head of Program' },
    ],
  },
  {
    kicker: 'PIAGAM PENGHARGAAN',
    title: 'Piagam Juara I',
    event: 'Lomba Karya Tulis Ilmiah Remaja Tingkat Nasional',
    desc: 'atas prestasi luar biasa sebagai juara pertama dalam kompetisi tahun ini',
    org: 'YAYASAN PENDIDIKAN CAHAYA BANGSA',
    signers: [
      { name: 'Prof. Dr. Suharyanto', role: 'Ketua Dewan Juri' },
      { name: 'Nadia Kirana, S.Pd.', role: 'Ketua Yayasan' },
    ],
  },
  {
    kicker: 'SERTIFIKAT KOMPETENSI',
    title: 'Professional Certificate',
    event: 'Program Magang Bersertifikat Industri 4.0',
    desc: 'telah menyelesaikan seluruh kompetensi yang dipersyaratkan dengan baik',
    org: 'KONSORSIUM INDUSTRI DIGITAL',
    signers: [
      { name: 'Arif Budiman', role: 'HR Development Lead' },
      { name: 'Sinta Maharani', role: 'Program Manager' },
    ],
  },
  {
    kicker: 'PENGHARGAAN KARYAWAN',
    title: 'Employee of the Year',
    event: 'Apresiasi Kinerja Terbaik Tahun 2026',
    desc: 'diberikan sebagai bentuk apresiasi atas dedikasi dan kontribusi luar biasa',
    org: 'PT SUMBER REJEKI ABADI',
    signers: [
      { name: 'Bambang Setiawan', role: 'Direktur Utama' },
      { name: 'Lestari Wulandari', role: 'HR Manager' },
    ],
  },
  {
    kicker: 'SERTIFIKAT PELATIHAN',
    title: 'Safety Training Certificate',
    event: 'Pelatihan Keselamatan & Kesehatan Kerja (K3)',
    desc: 'telah mengikuti pelatihan K3 selama 24 jam dan dinyatakan kompeten',
    org: 'LEMBAGA SERTIFIKASI K3 INDONESIA',
    signers: [
      { name: 'Ir. Gunawan Prasetyo', role: 'Instruktur Senior' },
      { name: 'Ratna Dewi', role: 'Koordinator Pelatihan' },
    ],
  },
  {
    kicker: 'SERTIFIKAT KURSUS',
    title: 'Language Proficiency Certificate',
    event: 'Kursus Bahasa Inggris Intensif Level Intermediate',
    desc: 'telah menyelesaikan 48 sesi pembelajaran dengan hasil memuaskan',
    org: 'BRIGHT ENGLISH CENTER',
    signers: [
      { name: 'Sarah Lim', role: 'Academic Director' },
      { name: 'Andi Kurniawan', role: 'Head Teacher' },
    ],
  },
  {
    kicker: 'SERTIFIKAT KEPANITIAAN',
    title: 'Certificate of Appreciation',
    event: 'Festival Budaya Nusantara 2026',
    desc: 'atas dedikasi dan kontribusi sebagai panitia pelaksana kegiatan',
    org: 'DEWAN KESENIAN DAERAH',
    signers: [
      { name: 'Ki Ageng Wirautama', role: 'Ketua Dewan' },
      { name: 'Wulan Safitri', role: 'Ketua Panitia' },
    ],
  },
  {
    kicker: 'PIAGAM TAHFIDZ',
    title: 'Piagam Hafalan Al-Qur\u2019an',
    event: 'Program Tahfidz 5 Juz Tahun Ajaran 2026/2027',
    desc: 'telah menyelesaikan hafalan dan lulus ujian tasmi\u2019 dengan predikat mumtaz',
    org: 'RUMAH TAHFIDZ NURUL HUDA',
    signers: [
      { name: 'Ust. Ahmad Fauzan, Lc.', role: 'Mudir Ma\u2019had' },
      { name: 'Ustzh. Aisyah Nur, S.Ag.', role: 'Koordinator Tahfidz' },
    ],
  },
  {
    kicker: 'SERTIFIKAT KEPEMIMPINAN',
    title: 'Leadership Development Certificate',
    event: 'Pelatihan Kepemimpinan Dasar Tingkat Kecamatan',
    desc: 'telah menyelesaikan program pengembangan kapasitas kepemudaan',
    org: 'BADAN PENGEMBANGAN SUMBER DAYA PEMUDA',
    signers: [
      { name: 'Fajar Nugroho', role: 'Fasilitator' },
      { name: 'Ketua Umum', role: 'Organisasi Penyelenggara' },
    ],
  },
  {
    kicker: 'SERTIFIKAT BOOTCAMP',
    title: 'Data Analytics Bootcamp',
    event: 'Intensive Data Analytics Bootcamp Batch 12',
    desc: 'telah menyelesaikan 120 jam pembelajaran proyek berbasis industri',
    org: 'SEKOLAH DATA INDONESIA',
    signers: [
      { name: 'Kevin Tanuwijaya', role: 'Lead Mentor' },
      { name: 'Putri Amelia', role: 'Program Director' },
    ],
  },
  {
    kicker: 'SERTIFIKAT PROFESI',
    title: 'Barista Professional Certificate',
    event: 'Pelatihan Barista Profesional Level Dasar',
    desc: 'telah lulus uji praktik espresso, latte art, dan manajemen bar',
    org: 'INDONESIA COFFEE ACADEMY',
    signers: [
      { name: 'Rio Pratama', role: 'Head Barista Trainer' },
      { name: 'Eka Suryani', role: 'Academy Manager' },
    ],
  },
  {
    kicker: 'SERTIFIKAT VOKASI',
    title: 'Vocational Skills Certificate',
    event: 'Pelatihan Menjahit & Konstruksi Pola Busana',
    desc: 'telah menguasai kompetensi dasar menjahit dan menghasilkan karya akhir',
    org: 'BALAI LATIHAN KERJA MASYARAKAT',
    signers: [
      { name: 'Siti Hajar, S.T.', role: 'Instruktur Vokasi' },
      { name: 'Agus Salim', role: 'Kepala BLK' },
    ],
  },
  {
    kicker: 'PIAGAM PRESTASI',
    title: 'Siswa Berprestasi',
    event: 'Pemilihan Siswa Berprestasi Tingkat Kabupaten 2026',
    desc: 'atas prestasi akademik dan non-akademik yang membanggakan sekolah',
    org: 'DINAS PENDIDIKAN KABUPATEN',
    signers: [
      { name: 'Drs. Hartono, M.Pd.', role: 'Kepala Dinas' },
      { name: 'Ibu Ratih Purnama', role: 'Kepala Sekolah' },
    ],
  },
  {
    kicker: 'SERTIFIKAT DIGITAL',
    title: 'Digital Marketing Certificate',
    event: 'Pelatihan Digital Marketing & Social Media Ads',
    desc: 'telah menyelesaikan seluruh modul praktik kampanye digital',
    org: 'AKADEMI PEMASARAN DIGITAL',
    signers: [
      { name: 'Dewi Anggraeni', role: 'Head of Curriculum' },
      { name: 'Tommy Halim', role: 'Performance Marketing Lead' },
    ],
  },
  {
    kicker: 'SERTIFIKAT AKUNTANSI',
    title: 'Accounting Competency Certificate',
    event: 'Uji Kompetensi Akuntansi Dasar & Myob',
    desc: 'dinyatakan kompeten berdasarkan uji tertulis dan praktik',
    org: 'ASOSIASI AKUNTAN INDONESIA',
    signers: [
      { name: 'Sri Wahyuni, S.E., Ak.', role: 'Penguji Utama' },
      { name: 'Doni Firmansyah', role: 'Koordinator Uji' },
    ],
  },
  {
    kicker: 'SERTIFIKAT WORKSHOP',
    title: 'Product Photography Workshop',
    event: 'Workshop Fotografi Produk & Lighting Studio',
    desc: 'telah mengikuti workshop intensif selama 16 jam praktik langsung',
    org: 'RUANG FOTO NUSANTARA',
    signers: [
      { name: 'Aldi Mahendra', role: 'Fotografer Senior' },
      { name: 'Nina Kartika', role: 'Studio Manager' },
    ],
  },
  {
    kicker: 'SERTIFIKAT RELAWAN',
    title: 'Volunteer Certificate',
    event: 'Program Relawan Literasi Desa 2026',
    desc: 'atas pengabdian sebagai relawan pengajar selama 3 bulan penuh',
    org: 'YAYASAN LITERASI NUSANTARA',
    signers: [
      { name: 'Rara Sekarwangi', role: 'Koordinator Relawan' },
      { name: 'Bimo Aditya', role: 'Direktur Eksekutif' },
    ],
  },
];
