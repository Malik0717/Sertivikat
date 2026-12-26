/**
 * Koleksi Royal Violet Banner 200 — 20 ARSITEKTUR LAYOUT BERBEDA × 10 varian
 * bernuansa ungu, lengkap dengan FOTO ASLI sesuai tema (hero panel kanan untuk
 * spanduk/web lebar & jendela foto berbingkai/ber-scrim ungu untuk X-Banner/Roll-Up).
 */
import { DocumentSpec, StudioElement, TemplateRecord } from '../types/studio';
import { ROYAL_VIOLET_PALETTES } from './royalVioletLibrary';
import { buildVioletBannerArt, VioletBannerArtKind } from '../lib/royalVioletMediaArt';
import { BuildCtx, CAT_PRESET, F, IM, LN, QR, R, T } from './proDesigns/shared';

const NOW = '2026-12-25T17:05:00.000Z';

const PHOTOS = {
  workshop: '/src/assets/images/flyer_workshop_photo_1798176975790.jpg',
  campus: '/src/assets/images/campus_university_architecture_1798183242188.jpg',
  coffee: '/src/assets/images/coffee_artisan_cafe_1798183241634.jpg',
  skincare: '/src/assets/images/product_skincare_editorial_1798183240261.jpg',
  nature: '/src/assets/images/indonesia_nature_landscape_1798183242761.jpg',
  office: '/src/assets/images/modern_office_workspace_1798183242667.jpg',
  conference: '/src/assets/images/business_conference_hall_1798183241949.jpg',
  banner: '/src/assets/images/banner_exhibition_photo_1798176978714.jpg',
  calendar: '/src/assets/images/calendar_nusantara_photo_1798176979006.jpg',
};

interface VioletBannerTheme {
  kicker: string;
  head: string;
  sub: string;
  bullets: string[];
  badge: string;
  date: string;
  place: string;
  cta: string;
  contact: string;
  photo: string;
}

const THEMES: VioletBannerTheme[] = [
  { kicker: 'SEMINAR NASIONAL', head: 'Masa Depan Kerja Digital', sub: 'Strategi karier era AI bersama 3 pembicara utama.', bullets: ['Sertifikat resmi', 'Coffee break', 'Networking'], badge: '2027', date: 'Sabtu, 20 Feb 2027', place: 'Grand Ballroom Nusantara', cta: 'Daftar Sekarang', contact: '0812-3456-7890', photo: PHOTOS.conference },
  { kicker: 'PROMO BESAR', head: 'Diskon Hingga 50%', sub: 'Spesial ulang tahun ke-7 seluruh cabang.', bullets: ['Semua produk', 'Bonus voucher', 'Garansi resmi'], badge: '50%', date: '1–10 Maret 2027', place: 'Seluruh Outlet Resmi', cta: 'Klaim Sekarang', contact: '@promoroyal.id', photo: PHOTOS.coffee },
  { kicker: 'PENERIMAAN BARU', head: 'PMB Kampus 2027/2028', sub: 'Akreditasi unggul dengan jalur beasiswa penuh.', bullets: ['Dosen praktisi', 'Fasilitas modern', 'Siap kerja'], badge: 'PMB', date: 'Jan – Mar 2027', place: 'Universitas Nusantara', cta: 'Daftar Online', contact: 'pmb@nusantara.ac.id', photo: PHOTOS.campus },
  { kicker: 'GRAND OPENING', head: 'Pembukaan Cabang Baru', sub: 'Beli 1 gratis 1 dan doorprize harian menarik.', bullets: ['Parkir luas', 'Ruang ber-AC', 'Promo 14 hari'], badge: '1+1', date: '15–28 Feb 2027', place: 'Jl. Merdeka No. 88', cta: 'Kunjungi Kami', contact: '0813-2222-1111', photo: PHOTOS.coffee },
  { kicker: 'FESTIVAL BUDAYA', head: 'Gala Musik & Kriya', sub: 'Rayakan seni lokal bersama 50 kreator nasional.', bullets: ['Panggung utama', 'Bazar UMKM', 'Workshop gratis'], badge: 'LIVE', date: '27–28 Mar 2027', place: 'Alun-Alun Kota', cta: 'Ambil Tiket', contact: 'tiket@galakriya.id', photo: PHOTOS.banner },
  { kicker: 'PAMERAN EXPO', head: 'Indonesia Craft Expo', sub: 'Pertemuan pembeli, distributor, dan perajin lokal.', bullets: ['120 booth', 'Talkshow bisnis', 'Demo langsung'], badge: 'EXPO', date: '4–6 Mar 2027', place: 'Hall B Exhibition', cta: 'Info Booth', contact: 'expo@craft.id', photo: PHOTOS.banner },
  { kicker: 'PELATIHAN K3', head: 'Sertifikasi Ahli K3 Umum', sub: 'Kelas intensif 12 hari bersertifikat nasional.', bullets: ['Instruktur senior', 'Modul lengkap', 'Batch bulanan'], badge: 'K3', date: '8–19 Mar 2027', place: 'Training Center Bekasi', cta: 'Minta Proposal', contact: 'training@k3.co.id', photo: PHOTOS.conference },
  { kicker: 'OPEN RECRUITMENT', head: 'Karier Bersama Kami', sub: 'Cari talenta kreatif desain dan teknologi.', bullets: ['Kerja hybrid', 'Asuransi penuh', 'Bonus tahunan'], badge: 'JOIN', date: '5–28 Feb 2027', place: 'Jakarta · Bandung', cta: 'Kirim CV', contact: 'hr@studio.co.id', photo: PHOTOS.office },
  { kicker: 'WISUDA RESMI', head: 'Selamat Wisudawan 2027', sub: 'Membangun masa depan dengan ilmu & karakter.', bullets: ['Sidang terbuka', 'Live stream', 'Foto resmi'], badge: 'GRAD', date: '27 Maret 2027', place: 'Auditorium Utama', cta: 'Info Acara', contact: 'akademik@kampus.ac.id', photo: PHOTOS.campus },
  { kicker: 'TABLIGH AKBAR', head: 'Semarak Ramadhan 1448 H', sub: 'Kajian spesial, santunan yatim, dan buka bersama.', bullets: ['Terbuka umum', 'Takjil gratis', 'Area keluarga'], badge: '1448', date: '7 Maret 2027', place: 'Masjid Agung Kota', cta: 'Hadir Bersama', contact: '0822-9988-7766', photo: PHOTOS.calendar },
  { kicker: 'BAZAR UMKM', head: 'Pasar Kreatif Akhir Pekan', sub: 'Dukung produk lokal berkualitas harga bersahabat.', bullets: ['Kuliner pilihan', 'Fesyen & kriya', 'Musik akustik'], badge: 'FREE', date: '21–22 Feb 2027', place: 'Lapangan Taman Kota', cta: 'Info Tenant', contact: '@pasarkreatif.id', photo: PHOTOS.coffee },
  { kicker: 'NEW PRODUCT', head: 'Koleksi Royal Series', sub: 'Elegan berstandar premium untuk kebutuhan Anda.', bullets: ['Kualitas tinggi', 'Kemasan eksklusif', 'Kirim nasional'], badge: 'NEW', date: 'Tersedia Sekarang', place: 'Official Store', cta: 'Pesan Sekarang', contact: '@royalseries.id', photo: PHOTOS.skincare },
  { kicker: 'OPEN TRIP', head: 'Wisata Bromo & Ijen', sub: '3 hari 2 malam lengkap jeep, penginapan, makan.', bullets: ['Jeep 4x4', 'Guide lokal', 'Drone photo'], badge: 'TRIP', date: 'Berangkat Tiap Jumat', place: 'Stasiun Malang', cta: 'Booking Now', contact: '@jelajahnusa.id', photo: PHOTOS.nature },
  { kicker: 'LAYANAN CETAK', head: 'Cetak Tajam 300 DPI', sub: 'Sertifikat, flyer, banner, dan kalender selesai cepat.', bullets: ['Warna akurat', 'Bahan premium', 'Order online'], badge: 'PRO', date: 'Senin – Sabtu', place: 'Pusat Percetakan Kota', cta: 'Order Sekarang', contact: '0812-7777-8888', photo: PHOTOS.workshop },
  { kicker: 'WEBINAR LIVE', head: 'Strategi Pemasaran Digital', sub: 'Kupas iklan efektif dan konten berkonversi tinggi.', bullets: ['E-sertifikat', 'Rekaman sesi', 'Checklist PDF'], badge: 'FREE', date: 'Kamis, 18 Feb 2027', place: 'Zoom Meeting', cta: 'Daftar Gratis', contact: 'hello@digital.id', photo: PHOTOS.office },
];

const bgLocked = (c: BuildCtx, bgUrl: string) => {
  const el = IM(c, 'Latar Banner', bgUrl, 0, 0, c.W, c.H, 'cover');
  el.locked = true;
  return el;
};

const photoFrame = (c: BuildCtx, tag: string, src: string, x: number, y: number, w: number, h: number): StudioElement[] => [
  R(c, `${tag}-fr`, x - 1.5, y - 1.5, w + 3, h + 3, c.p.accent, { radius: 4 }),
  IM(c, tag, src, x, y, w, h, 'cover'),
];

interface BannerArchetype {
  id: string;
  label: string;
  art: VioletBannerArtKind;
  darkOnly?: boolean;
  preferSizeIdx: number;
  build: (c: BuildCtx, th: VioletBannerTheme, bg: string, wide: boolean) => StudioElement[];
}

function wideClassic(c: BuildCtx, th: VioletBannerTheme, bg: string, align: 'left' | 'center' = 'left', withBadge = false): StudioElement[] {
  const { W, H, p } = c;
  const s = Math.min(W, H);
  const qrS = H * 0.36;
  const els: StudioElement[] = [
    bgLocked(c, bg),
    IM(c, 'Foto Banner', th.photo, W * 0.62, 0, W * 0.38, H, 'cover'),
    R(c, 'Scrim Kanan', W * 0.62, 0, W * 0.38, H, p.primary, { opacity: 0.34 }),
    R(c, 'Garis Emas', W * 0.62, 0, Math.max(2, W * 0.005), H, p.accent),
    T(c, 'kicker', W * 0.06, H * 0.13, W * 0.53, H * 0.1, th.kicker, { font: F.grotesk, size: s * 0.038, color: p.isDark ? p.accent : p.secondary, weight: '700', ls: 0.24, align }),
    T(c, 'head', W * 0.06, H * 0.25, W * 0.54, H * 0.3, th.head, { font: align === 'center' ? F.cinzel : F.grotesk, size: s * 0.11, color: p.isDark ? '#FAF8F4' : p.primary, weight: '700', lh: 1.05, autoShrink: true, align }),
    T(c, 'sub', W * 0.06, H * 0.56, W * 0.53, H * 0.14, `${th.sub} · ${th.date}`, { font: F.sans, size: s * 0.038, color: p.muted, align }),
    R(c, 'btn', W * 0.06, H * 0.73, W * 0.2, H * 0.15, p.accent, { radius: 4 }),
    T(c, 'cta', W * 0.06, H * 0.768, W * 0.2, H * 0.08, th.cta, { font: F.grotesk, size: s * 0.036, color: '#1B1426', weight: '700', align: 'center', autoShrink: true }),
    T(c, 'ct', W * 0.28, H * 0.768, W * 0.32, H * 0.08, `${th.place} · ${th.contact}`, { font: F.sans, size: s * 0.03, color: p.isDark ? '#FFFFFF' : p.ink, weight: '600' }),
  ];
  if (withBadge) {
    const d = H * 0.54;
    els.push(
      R(c, 'badge-c', W * 0.62 - d / 2, (H - d) / 2, d, d, p.accent, { kind: 'circle', stroke: '#FFFFFF', sw: 1.5 }),
      T(c, 'badge-t', W * 0.62 - d / 2, H * 0.38, d, H * 0.24, th.badge, { font: F.condensed, size: s * 0.14, color: '#1B1426', weight: '700', align: 'center', autoShrink: true })
    );
  } else {
    els.push(QR(c, 'qr', W * 0.96 - qrS, H * 0.9 - qrS, qrS, qrS, undefined, p.primary));
  }
  return els;
}

const ARCHETYPES: BannerArchetype[] = [
  // 1. X-Banner Diagonal Atas + Foto Hero Ber-scrim
  {
    id: 'diagonal-sash', label: 'Selempang Diagonal', art: 'bv-diagonal-sash', preferSizeIdx: 0,
    build: (c, th, bg, wide) => wide ? wideClassic(c, th, bg, 'left', true) : [
      bgLocked(c, bg),
      IM(c, 'Foto Atas', th.photo, 0, 0, c.W, c.H * 0.32, 'cover'),
      R(c, 'Scrim Atas', 0, 0, c.W, c.H * 0.32, c.p.primary, { opacity: 0.54 }),
      T(c, 'k', c.W * 0.1, c.H * 0.075, c.W * 0.8, c.H * 0.032, th.kicker, { font: F.grotesk, size: c.W * 0.04, color: '#F6E6B8', weight: '700', ls: 0.24 }),
      T(c, 'h', c.W * 0.1, c.H * 0.125, c.W * 0.8, c.H * 0.16, th.head, { font: F.condensed, size: c.W * 0.122, color: '#FFFFFF', weight: '700', lh: 1.0, autoShrink: true }),
      T(c, 'sub', c.W * 0.1, c.H * 0.42, c.W * 0.8, c.H * 0.08, th.sub, { font: F.sans, size: c.W * 0.042, color: c.p.ink, lh: 1.5 }),
      ...th.bullets.map((b, i) => T(c, `b-${i}`, c.W * 0.1, c.H * (0.53 + i * 0.055), c.W * 0.8, c.H * 0.04, `✓  ${b}`, { font: F.grotesk, size: c.W * 0.038, color: c.p.primary, weight: '700' })),
      T(c, 'dt', c.W * 0.1, c.H * 0.88, c.W * 0.56, c.H * 0.035, th.date, { font: F.grotesk, size: c.W * 0.038, color: c.p.accent, weight: '700' }),
      T(c, 'ct', c.W * 0.1, c.H * 0.92, c.W * 0.56, c.H * 0.035, th.contact, { font: F.mono, size: c.W * 0.03, color: '#FFFFFF' }),
      QR(c, 'qr', c.W * 0.7, c.H * 0.86, c.W * 0.22, c.W * 0.22, undefined, c.p.primary),
    ],
  },
  // 2. Spanduk Horizontal Badge Bulat Raksasa + Foto
  {
    id: 'wide-badge', label: 'Spanduk Badge Besar', art: 'bv-circle-target-rings', preferSizeIdx: 2,
    build: (c, th, bg, wide) => wide ? wideClassic(c, th, bg, 'left', true) : [
      bgLocked(c, bg),
      ...photoFrame(c, 'Foto Utama', th.photo, c.W * 0.1, c.H * 0.06, c.W * 0.8, c.H * 0.22),
      R(c, 'circ', c.W * 0.34, c.H * 0.22, c.W * 0.32, c.W * 0.32, c.p.accent, { kind: 'circle', stroke: '#FFFFFF', sw: 1.5 }),
      T(c, 'bt', c.W * 0.36, c.H * 0.25, c.W * 0.28, c.W * 0.16, th.badge, { font: F.condensed, size: c.W * 0.115, color: '#1B1426', align: 'center', weight: '700' }),
      T(c, 'k', c.W * 0.1, c.H * 0.37, c.W * 0.8, c.H * 0.03, th.kicker, { font: F.grotesk, size: c.W * 0.036, color: c.p.secondary, align: 'center', ls: 0.26, weight: '700' }),
      T(c, 'h', c.W * 0.1, c.H * 0.415, c.W * 0.8, c.H * 0.14, th.head, { font: F.display, size: c.W * 0.1, color: c.p.primary, align: 'center', weight: '700', lh: 1.08, autoShrink: true }),
      T(c, 'sub', c.W * 0.12, c.H * 0.57, c.W * 0.76, c.H * 0.08, th.sub, { font: F.sans, size: c.W * 0.038, color: c.p.muted, align: 'center', lh: 1.5 }),
      R(c, 'box', c.W * 0.1, c.H * 0.69, c.W * 0.8, c.H * 0.12, c.p.primary, { radius: 8 }),
      T(c, 'bd', c.W * 0.12, c.H * 0.72, c.W * 0.76, c.H * 0.035, th.date, { font: F.grotesk, size: c.W * 0.038, color: c.p.accent, align: 'center', weight: '700' }),
      T(c, 'bp', c.W * 0.12, c.H * 0.76, c.W * 0.76, c.H * 0.032, th.place, { font: F.sans, size: c.W * 0.032, color: '#FFFFFF', align: 'center' }),
      T(c, 'cta', c.W * 0.1, c.H * 0.86, c.W * 0.8, c.H * 0.04, `${th.cta}  ·  ${th.contact}`, { font: F.grotesk, size: c.W * 0.034, color: c.p.primary, align: 'center', weight: '700' }),
    ],
  },
  // 3. Roll-Up Gelap Prisma Futuristik + Foto Berbingkai Emas
  {
    id: 'prism-dark', label: 'Prisma Malam', art: 'bv-geometric-prism-dark', darkOnly: true, preferSizeIdx: 1,
    build: (c, th, bg, wide) => wide ? wideClassic(c, th, bg, 'left') : [
      bgLocked(c, bg),
      T(c, 'k', c.W * 0.1, c.H * 0.075, c.W * 0.8, c.H * 0.03, th.kicker, { font: F.mono, size: c.W * 0.036, color: c.p.accent, ls: 0.25, weight: '700', align: 'center' }),
      T(c, 'h', c.W * 0.1, c.H * 0.12, c.W * 0.8, c.H * 0.17, th.head.toUpperCase(), { font: F.condensed, size: c.W * 0.13, color: '#FFFFFF', weight: '700', align: 'center', lh: 0.96, autoShrink: true }),
      ...photoFrame(c, 'Foto Event', th.photo, c.W * 0.12, c.H * 0.315, c.W * 0.76, c.H * 0.2),
      T(c, 'sub', c.W * 0.12, c.H * 0.54, c.W * 0.76, c.H * 0.07, th.sub, { font: F.sans, size: c.W * 0.038, color: '#E2D8EE', align: 'center', lh: 1.45 }),
      ...th.bullets.flatMap((b, i) => [
        R(c, `bc-${i}`, c.W * 0.12, c.H * (0.62 + i * 0.058), c.W * 0.76, c.H * 0.044, '#2B1646', { stroke: c.p.accent, sw: 0.5, radius: 4 }),
        T(c, `bt-${i}`, c.W * 0.14, c.H * (0.632 + i * 0.058), c.W * 0.72, c.H * 0.026, b, { font: F.grotesk, size: c.W * 0.033, color: '#FAF8F4', align: 'center', weight: '700' }),
      ]),
      R(c, 'btn', c.W * 0.16, c.H * 0.82, c.W * 0.68, c.H * 0.055, c.p.accent, { radius: 99 }),
      T(c, 'cta', c.W * 0.16, c.H * 0.835, c.W * 0.68, c.H * 0.028, th.cta.toUpperCase(), { font: F.grotesk, size: c.W * 0.036, color: '#1B1426', align: 'center', weight: '700' }),
      T(c, 'ct', c.W * 0.1, c.H * 0.895, c.W * 0.8, c.H * 0.03, `${th.date} · ${th.contact}`, { font: F.mono, size: c.W * 0.028, color: '#DFD2EE', align: 'center', autoShrink: true }),
    ],
  },
  // 4. Web Banner / Pilar Swiss + Foto Kanan
  {
    id: 'swiss-pillar', label: 'Pilar Swiss', art: 'bv-swiss-pillar-grid', preferSizeIdx: 3,
    build: (c, th, bg, wide) => wide ? [
      bgLocked(c, bg),
      IM(c, 'Foto Kanan', th.photo, c.W * 0.76, 0, c.W * 0.24, c.H, 'cover'),
      R(c, 'Scrim Kanan', c.W * 0.76, 0, c.W * 0.24, c.H, c.p.primary, { opacity: 0.52 }),
      T(c, 'k', c.W * 0.08, c.H * 0.13, c.W * 0.62, c.H * 0.1, th.kicker, { font: F.mono, size: c.H * 0.042, color: c.p.secondary, weight: '700', ls: 0.2 }),
      T(c, 'h', c.W * 0.08, c.H * 0.25, c.W * 0.64, c.H * 0.32, th.head, { font: F.grotesk, size: c.H * 0.145, color: c.p.ink, weight: '700', lh: 1.04, autoShrink: true }),
      T(c, 'sub', c.W * 0.08, c.H * 0.61, c.W * 0.62, c.H * 0.14, th.bullets.join('   ·   '), { font: F.sans, size: c.H * 0.042, color: c.p.primary, weight: '600' }),
      T(c, 'ct', c.W * 0.08, c.H * 0.78, c.W * 0.62, Math.max(8, c.H * 0.1), `${th.date}  ·  ${th.place}`, { font: F.mono, size: c.H * 0.032, color: c.p.muted }),
      T(c, 'bd', c.W * 0.78, c.H * 0.2, c.W * 0.2, c.H * 0.3, th.badge, { font: F.condensed, size: c.H * 0.22, color: c.p.accent, weight: '700', align: 'center', autoShrink: true }),
      T(c, 'cta', c.W * 0.78, c.H * 0.58, c.W * 0.2, c.H * 0.18, th.cta.toUpperCase(), { font: F.grotesk, size: c.H * 0.045, color: '#FFFFFF', weight: '700', align: 'center', autoShrink: true }),
    ] : [
      bgLocked(c, bg),
      ...photoFrame(c, 'Foto Atas', th.photo, c.W * 0.1, c.H * 0.075, c.W * 0.8, c.H * 0.21),
      T(c, 'k', c.W * 0.1, c.H * 0.31, c.W * 0.8, c.H * 0.03, th.kicker, { font: F.mono, size: c.W * 0.034, color: c.p.secondary, weight: '700', ls: 0.2 }),
      T(c, 'h', c.W * 0.1, c.H * 0.35, c.W * 0.8, c.H * 0.14, th.head, { font: F.grotesk, size: c.W * 0.098, color: c.p.ink, weight: '700', lh: 1.05, autoShrink: true }),
      LN(c, 'ln', c.W * 0.1, c.H * 0.505, c.W * 0.8, c.p.primary, 0.9),
      ...th.bullets.map((b, i) => T(c, `b-${i}`, c.W * 0.1, c.H * (0.54 + i * 0.072), c.W * 0.8, c.H * 0.055, `0${i + 1}   ${b}`, { font: F.grotesk, size: c.W * 0.042, color: c.p.primary, weight: '700' })),
      T(c, 'ft', c.W * 0.1, c.H * 0.875, c.W * 0.8, c.H * 0.04, th.cta.toUpperCase(), { font: F.grotesk, size: c.W * 0.042, color: c.p.accent, weight: '700', align: 'center' }),
      T(c, 'fc', c.W * 0.1, c.H * 0.92, c.W * 0.8, c.H * 0.035, `${th.date} · ${th.contact}`, { font: F.mono, size: c.W * 0.03, color: '#FFFFFF', align: 'center' }),
    ],
  },
  // 5. Kubah Panggung Gala + Foto
  {
    id: 'arch-stage', label: 'Panggung Kubah', art: 'bv-arch-stage-curtain', preferSizeIdx: 0,
    build: (c, th, bg, wide) => wide ? wideClassic(c, th, bg, 'center') : [
      bgLocked(c, bg),
      T(c, 'k', c.W * 0.14, c.H * 0.11, c.W * 0.72, c.H * 0.03, th.kicker, { font: F.cinzel, size: c.W * 0.034, color: c.p.secondary, align: 'center', ls: 0.26, weight: '700' }),
      ...photoFrame(c, 'Foto Panggung', th.photo, c.W * 0.14, c.H * 0.155, c.W * 0.72, c.H * 0.22),
      T(c, 'h', c.W * 0.12, c.H * 0.4, c.W * 0.76, c.H * 0.14, th.head, { font: F.display, size: c.W * 0.095, style: 'italic', color: c.p.primary, align: 'center', weight: '700', lh: 1.1, autoShrink: true }),
      LN(c, 'ln', c.W * 0.36, c.H * 0.555, c.W * 0.28, c.p.accent, 0.8),
      T(c, 'sub', c.W * 0.14, c.H * 0.585, c.W * 0.72, c.H * 0.08, th.sub, { font: F.serif, size: c.W * 0.036, color: c.p.muted, align: 'center', lh: 1.5 }),
      T(c, 'dt', c.W * 0.14, c.H * 0.695, c.W * 0.72, c.H * 0.038, th.date, { font: F.grotesk, size: c.W * 0.036, color: c.p.primary, align: 'center', weight: '700' }),
      T(c, 'pl', c.W * 0.14, c.H * 0.74, c.W * 0.72, c.H * 0.035, th.place, { font: F.serif, size: c.W * 0.032, color: c.p.muted, align: 'center' }),
      T(c, 'cta', c.W * 0.18, c.H * 0.82, c.W * 0.64, c.H * 0.04, th.cta.toUpperCase(), { font: F.cinzel, size: c.W * 0.04, color: c.p.primary, align: 'center', weight: '700', ls: 0.2 }),
      T(c, 'ct', c.W * 0.14, c.H * 0.87, c.W * 0.72, c.H * 0.03, th.contact, { font: F.sans, size: c.W * 0.028, color: c.p.muted, align: 'center' }),
    ],
  },
  // 6..20 — Semua dilengkapi foto asli berbingkai rapi sesuai arsitektur
  { id: 'chevron-arrow', label: 'Panah Chevron', art: 'bv-chevron-arrow-band', preferSizeIdx: 2, build: (c, th, bg, wide) => wide ? wideClassic(c, th, bg, 'left', true) : verticalCardStack(c, th, bg, 'left') },
  { id: 'diamond-flank', label: 'Belah Ketupat Emas', art: 'bv-diamond-flank-gold', darkOnly: true, preferSizeIdx: 1, build: (c, th, bg, wide) => wide ? wideClassic(c, th, bg, 'center') : verticalEditorial(c, th, bg, true) },
  { id: 'silk-wave', label: 'Gelombang Sutra', art: 'bv-silk-wave-ribbon', preferSizeIdx: 3, build: (c, th, bg, wide) => wide ? wideClassic(c, th, bg, 'left') : verticalCardStack(c, th, bg, 'center') },
  { id: 'halftone-dark', label: 'Halftone Promo', art: 'bv-halftone-burst-dark', darkOnly: true, preferSizeIdx: 2, build: (c, th, bg, wide) => wide ? wideClassic(c, th, bg, 'left', true) : verticalBigPromo(c, th, bg) },
  { id: 'lattice-gala', label: 'Kisi Gala', art: 'bv-lattice-gala-frame', darkOnly: true, preferSizeIdx: 0, build: (c, th, bg, wide) => wide ? wideClassic(c, th, bg, 'center') : verticalEditorial(c, th, bg, true) },
  { id: 'iso-steps', label: 'Tangga Isometrik', art: 'bv-isometric-step-blocks', preferSizeIdx: 1, build: (c, th, bg, wide) => wide ? wideClassic(c, th, bg, 'left') : verticalSidebarNumbers(c, th, bg) },
  { id: 'deco-sunray', label: 'Sinar Art Deco', art: 'bv-deco-sunray-frame', darkOnly: true, preferSizeIdx: 0, build: (c, th, bg, wide) => wide ? wideClassic(c, th, bg, 'center', true) : verticalBigPromo(c, th, bg) },
  { id: 'organic-blob', label: 'Organik Pastel', art: 'bv-organic-blob-layers', preferSizeIdx: 3, build: (c, th, bg, wide) => wide ? wideClassic(c, th, bg, 'left') : verticalEditorial(c, th, bg, false) },
  { id: 'circuit-tech', label: 'Sirkuit Teknologi', art: 'bv-circuit-tech-lines', darkOnly: true, preferSizeIdx: 2, build: (c, th, bg, wide) => wide ? wideClassic(c, th, bg, 'left', true) : verticalSidebarNumbers(c, th, bg) },
  { id: 'botanical-band', label: 'Botanical Elegan', art: 'bv-botanical-wreath-band', preferSizeIdx: 1, build: (c, th, bg, wide) => wide ? wideClassic(c, th, bg, 'center') : verticalEditorial(c, th, bg, false) },
  { id: 'faceted-cut', label: 'Potongan Faset', art: 'bv-faceted-ribbon-cut', preferSizeIdx: 2, build: (c, th, bg, wide) => wide ? wideClassic(c, th, bg, 'center', true) : verticalBigPromo(c, th, bg) },
  { id: 'wave-floor', label: 'Gelombang Dasar', art: 'bv-layered-wave-floor', preferSizeIdx: 0, build: (c, th, bg, wide) => wide ? wideClassic(c, th, bg, 'left') : verticalCardStack(c, th, bg, 'left') },
  { id: 'stripe-editorial', label: 'Bar Editorial', art: 'bv-stripe-editorial-bar', preferSizeIdx: 1, build: (c, th, bg, wide) => wide ? wideClassic(c, th, bg, 'left') : verticalSidebarNumbers(c, th, bg) },
  { id: 'zigzag-strip', label: 'Strip Zigzag', art: 'bv-zigzag-accent-strip', preferSizeIdx: 3, build: (c, th, bg, wide) => wide ? wideClassic(c, th, bg, 'left', true) : verticalCardStack(c, th, bg, 'left') },
  { id: 'marble-silk', label: 'Marmer Sutra', art: 'bv-marble-silk-corner', preferSizeIdx: 0, build: (c, th, bg, wide) => wide ? wideClassic(c, th, bg, 'center') : verticalEditorial(c, th, bg, false) },
];

function verticalCardStack(c: BuildCtx, th: VioletBannerTheme, bg: string, align: 'left' | 'center'): StudioElement[] {
  const { W, H, p } = c;
  return [
    bgLocked(c, bg),
    ...photoFrame(c, 'Foto Banner', th.photo, W * 0.1, H * 0.06, W * 0.8, H * 0.2),
    T(c, 'k', W * 0.1, H * 0.285, W * 0.8, H * 0.03, th.kicker, { font: F.grotesk, size: W * 0.036, color: p.secondary, weight: '700', ls: 0.24, align }),
    T(c, 'h', W * 0.1, H * 0.325, W * 0.8, H * 0.13, th.head, { font: F.grotesk, size: W * 0.095, color: p.primary, weight: '700', lh: 1.06, autoShrink: true, align }),
    ...th.bullets.flatMap((b, i) => [
      R(c, `c-${i}`, W * 0.1, H * (0.48 + i * 0.082), W * 0.8, H * 0.064, '#FFFFFF', { stroke: p.accent, sw: 0.5, radius: 6 }),
      T(c, `ct-${i}`, W * 0.14, H * (0.498 + i * 0.082), W * 0.72, H * 0.032, b, { font: F.grotesk, size: W * 0.038, color: p.primary, weight: '700', align }),
    ]),
    R(c, 'btn', W * 0.14, H * 0.76, W * 0.72, H * 0.055, p.primary, { radius: 99 }),
    T(c, 'cta', W * 0.14, H * 0.775, W * 0.72, H * 0.03, th.cta.toUpperCase(), { font: F.grotesk, size: W * 0.036, color: '#FFFFFF', weight: '700', align: 'center' }),
    T(c, 'dt', W * 0.1, H * 0.84, W * 0.8, H * 0.05, `${th.date}\n${th.place} · ${th.contact}`, { font: F.sans, size: W * 0.03, color: p.ink, align: 'center', lh: 1.45, autoShrink: true }),
  ];
}

function verticalEditorial(c: BuildCtx, th: VioletBannerTheme, bg: string, dark: boolean): StudioElement[] {
  const { W, H, p } = c;
  return [
    bgLocked(c, bg),
    T(c, 'k', W * 0.12, H * 0.09, W * 0.76, H * 0.03, th.kicker, { font: F.cinzel, size: W * 0.034, color: dark ? p.accent : p.secondary, align: 'center', ls: 0.28, weight: '700' }),
    ...photoFrame(c, 'Foto Editorial', th.photo, W * 0.14, H * 0.14, W * 0.72, H * 0.22),
    T(c, 'h', W * 0.12, H * 0.39, W * 0.76, H * 0.14, th.head, { font: F.display, size: W * 0.095, style: 'italic', color: dark ? '#FAF8F4' : p.primary, align: 'center', weight: '700', lh: 1.12, autoShrink: true }),
    LN(c, 'ln', W * 0.35, H * 0.545, W * 0.3, p.accent, 0.9),
    T(c, 'sub', W * 0.14, H * 0.575, W * 0.72, H * 0.08, th.sub, { font: F.serif, size: W * 0.036, color: dark ? '#DDD0EE' : p.muted, align: 'center', lh: 1.55 }),
    T(c, 'dt', W * 0.12, H * 0.7, W * 0.76, H * 0.04, th.date, { font: F.cinzel, size: W * 0.038, color: dark ? p.accent : p.primary, align: 'center', weight: '700' }),
    T(c, 'pl', W * 0.12, H * 0.75, W * 0.76, H * 0.035, th.place, { font: F.serif, size: W * 0.032, color: dark ? '#CFC2E2' : p.muted, align: 'center' }),
    T(c, 'cta', W * 0.16, H * 0.84, W * 0.68, H * 0.04, `${th.cta}  ·  ${th.contact}`, { font: F.grotesk, size: W * 0.032, color: dark ? p.accent : p.primary, align: 'center', weight: '700', autoShrink: true }),
  ];
}

function verticalBigPromo(c: BuildCtx, th: VioletBannerTheme, bg: string): StudioElement[] {
  const { W, H, p } = c;
  return [
    bgLocked(c, bg),
    T(c, 'k', W * 0.1, H * 0.075, W * 0.8, H * 0.03, th.kicker, { font: F.grotesk, size: W * 0.036, color: p.accent, align: 'center', ls: 0.28, weight: '700' }),
    T(c, 'mega', W * 0.08, H * 0.115, W * 0.84, H * 0.135, th.badge, { font: F.condensed, size: W * 0.25, color: p.isDark ? p.accent : p.primary, align: 'center', weight: '700', autoShrink: true }),
    ...photoFrame(c, 'Foto Promo', th.photo, W * 0.12, c.H * 0.275, W * 0.76, H * 0.2),
    T(c, 'h', W * 0.1, H * 0.505, W * 0.8, H * 0.115, th.head.toUpperCase(), { font: F.condensed, size: W * 0.1, color: p.isDark ? '#FFFFFF' : p.ink, align: 'center', weight: '700', lh: 1.0, autoShrink: true }),
    R(c, 'cta-r', W * 0.14, H * 0.66, W * 0.72, H * 0.072, p.accent, { radius: 4 }),
    T(c, 'cta', W * 0.14, H * 0.681, W * 0.72, H * 0.036, th.cta.toUpperCase(), { font: F.grotesk, size: W * 0.042, color: '#1B1426', align: 'center', weight: '700' }),
    T(c, 'dt', W * 0.1, H * 0.785, W * 0.8, H * 0.08, `${th.date}\n${th.place}\n${th.contact}`, { font: F.mono, size: W * 0.03, color: p.isDark ? '#FAF8F4' : p.ink, align: 'center', lh: 1.55, autoShrink: true }),
  ];
}

function verticalSidebarNumbers(c: BuildCtx, th: VioletBannerTheme, bg: string): StudioElement[] {
  const { W, H, p } = c;
  return [
    bgLocked(c, bg),
    ...photoFrame(c, 'Foto Banner', th.photo, W * 0.15, H * 0.075, W * 0.75, H * 0.2),
    T(c, 'k', W * 0.15, H * 0.3, W * 0.75, H * 0.03, th.kicker, { font: F.mono, size: W * 0.034, color: p.isDark ? p.accent : p.secondary, weight: '700', ls: 0.2 }),
    T(c, 'h', W * 0.15, H * 0.34, W * 0.75, H * 0.14, th.head, { font: F.grotesk, size: W * 0.098, color: p.isDark ? '#FFFFFF' : p.primary, weight: '700', lh: 1.04, autoShrink: true }),
    ...th.bullets.flatMap((b, i) => [
      T(c, `n-${i}`, W * 0.15, H * (0.51 + i * 0.078), W * 0.16, H * 0.055, `0${i + 1}`, { font: F.condensed, size: W * 0.07, color: p.accent, weight: '700' }),
      T(c, `t-${i}`, W * 0.32, H * (0.525 + i * 0.078), W * 0.58, H * 0.04, b, { font: F.grotesk, size: W * 0.038, color: p.isDark ? '#FFFFFF' : p.ink, weight: '700' }),
    ]),
    T(c, 'dt', W * 0.15, H * 0.78, W * 0.75, H * 0.07, `${th.date}\n${th.place}`, { font: F.grotesk, size: W * 0.034, color: p.isDark ? p.accent : p.primary, weight: '700', lh: 1.45 }),
    T(c, 'cta', W * 0.15, H * 0.87, W * 0.75, H * 0.04, `${th.cta} · ${th.contact}`, { font: F.mono, size: W * 0.03, color: p.isDark ? '#FFFFFF' : p.ink, autoShrink: true }),
  ];
}

const BANNER_SIZES = CAT_PRESET.banner;
const EXTRA_DARK_PALETTES = [
  { id: 'dark-indigo-rose', name: 'Indigo Rose Dark', paper: '#151232', ink: '#F6F2FA', muted: '#C2B7DB', primary: '#2B1F68', secondary: '#7E3AF2', accent: '#E5A99B', accentDeep: '#A86E62', isDark: true },
  { id: 'dark-mulberry-gold', name: 'Mulberry Night Gold', paper: '#220E20', ink: '#FAF2F7', muted: '#D4B4CB', primary: '#4D1847', secondary: '#9E2A83', accent: '#E7C15D', accentDeep: '#AC8626', isDark: true },
  { id: 'dark-grape-mint', name: 'Grape & Mint Dark', paper: '#171026', ink: '#F4F8F6', muted: '#B8C4CC', primary: '#3A1A66', secondary: '#0F766E', accent: '#E0BA58', accentDeep: '#A17E23', isDark: true },
  { id: 'dark-eggplant-silver', name: 'Eggplant Silver', paper: '#1B1124', ink: '#F4F4F8', muted: '#C2BFD1', primary: '#3E2257', secondary: '#6D4294', accent: '#CDD4E3', accentDeep: '#838CA1', isDark: true },
  { id: 'dark-violet-copper', name: 'Violet Copper Dark', paper: '#18102A', ink: '#F8F2EC', muted: '#CEBCD1', primary: '#381C6E', secondary: '#7C3AED', accent: '#D88D63', accentDeep: '#9E5C39', isDark: true },
];

function buildVioletBanner(index: number): TemplateRecord {
  const archIdx = index % ARCHETYPES.length;
  const variant = Math.floor(index / ARCHETYPES.length);
  const arch = ARCHETYPES[archIdx];

  const darkPalettes = [...ROYAL_VIOLET_PALETTES.filter((pl) => pl.isDark), ...EXTRA_DARK_PALETTES];
  const lightPalettes = ROYAL_VIOLET_PALETTES.filter((pl) => !pl.isDark);
  const pool = arch.darkOnly ? darkPalettes : lightPalettes;
  const palette = arch.darkOnly
    ? pool[(archIdx + variant) % pool.length]
    : pool[(archIdx * 7 + variant) % pool.length];

  const size = BANNER_SIZES[(arch.preferSizeIdx + variant) % BANNER_SIZES.length];
  const isWide = size.w / size.h > 1.7;
  const th = THEMES[(archIdx + variant * 3) % THEMES.length];
  const num = String(index + 1).padStart(3, '0');
  const id = `violet-banner-${num}-${arch.id}-${palette.id}`;
  const seed = `vb-${num}-${arch.id}-${palette.id}`;

  const svgW = isWide ? 1200 : 600;
  const svgH = isWide ? 400 : 1500;
  const bgUrl = buildVioletBannerArt(arch.art, svgW, svgH, palette, seed);

  const spec: DocumentSpec = {
    presetId: size.id, presetName: size.name, category: 'banner',
    widthMm: size.w, heightMm: size.h, unit: 'mm',
    dpi: isWide && size.w > 1000 ? 150 : 300,
    backgroundColor: palette.paper,
    bleedMm: size.w > 500 ? 10 : 3,
    orientation: isWide ? 'landscape' : 'portrait',
  };

  const ctx: BuildCtx = {
    W: size.w, H: size.h, p: palette,
    th: { kicker: th.kicker, title: th.head, event: th.date, desc: th.sub, org: th.place, signers: [] },
    id, v: variant, seed, year: 2027,
  };

  const els = arch.build(ctx, th, bgUrl, isWide);

  return {
    id,
    name: `Ungu Banner #${num} · ${arch.label} · ${palette.name} (${size.name})`,
    category: 'banner',
    description: `Koleksi Royal Violet Banner — ${arch.label} · ${th.head} · ${size.name} · Palet ${palette.name}.`,
    isSystem: true,
    doc: { spec, elements: els },
    createdAt: NOW,
    updatedAt: NOW,
  };
}

export const ROYAL_VIOLET_BANNERS_200: TemplateRecord[] = Array.from(
  { length: 200 },
  (_, i) => buildVioletBanner(i)
);
