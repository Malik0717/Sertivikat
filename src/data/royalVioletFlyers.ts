/**
 * Koleksi Royal Violet Flyer 200 — 20 ARSITEKTUR LAYOUT BERBEDA × 10 varian
 * bernuansa ungu (violet, plum, lavender, amethyst, mulberry, indigo, mauve),
 * lengkap dengan FOTO ASLI sesuai tema + lapisan scrim ungu agar teks tajam.
 *
 * Urutan di-interleave per indeks (`index % 20` = model layout) sehingga
 * 20 template berurutan di galeri selalu tampak BERBEDA modelnya.
 */
import { DocumentSlide, DocumentSpec, StudioElement, TemplateRecord } from '../types/studio';
import { ROYAL_VIOLET_PALETTES } from './royalVioletLibrary';
import { buildVioletFlyerArt, VioletFlyerArtKind } from '../lib/royalVioletMediaArt';
import { BuildCtx, CAT_PRESET, F, IM, LN, QR, R, T, TBL } from './proDesigns/shared';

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

interface VioletFlyerTheme {
  kicker: string;
  head: string;
  sub: string;
  bullets: string[];
  date: string;
  dayShort: string;
  monthShort: string;
  place: string;
  cta: string;
  price: string;
  promoNum: string;
  contact: string;
  rows: string[][];
  photo: string;
}

const THEMES: VioletFlyerTheme[] = [
  { kicker: 'SEMINAR NASIONAL', head: 'Inovasi AI & Karier Digital', sub: 'Kupas tuntas strategi adaptasi kerja bersama praktisi industri.', bullets: ['3 Pembicara Utama', 'E-Sertifikat Resmi', 'Sesi Tanya Jawab'], date: 'Sabtu, 20 Feb 2027 · 08.30', dayShort: '20', monthShort: 'FEB', place: 'Grand Ballroom Nusantara', cta: 'Daftar Sekarang', price: 'Rp 150.000', promoNum: '2027', contact: '@forumdigital.id · 0812-3456-7890', rows: [['08.30', 'Registrasi'], ['09.30', 'Keynote'], ['13.00', 'Panel Diskusi']], photo: PHOTOS.conference },
  { kicker: 'PROMO SPESIAL', head: 'Diskon Besar Semua Paket', sub: 'Penawaran terbatas spesial perayaan ulang tahun ke-7.', bullets: ['Berlaku semua cabang', 'Gratis konsultasi', 'Voucher tambahan'], date: '1–10 Maret 2027', dayShort: '01', monthShort: 'MAR', place: 'Seluruh Outlet & Online', cta: 'Klaim Promo', price: 'HEMAT 50%', promoNum: '50%', contact: '@promoroyal.id · 0813-2222-1111', rows: [['Basic', 'Rp 99.000'], ['Standard', 'Rp 179.000'], ['Premium', 'Rp 299.000']], photo: PHOTOS.coffee },
  { kicker: 'WORKSHOP KREATIF', head: 'Kelas Desain & Branding', sub: 'Praktik langsung menyusun identitas visual dari nol.', bullets: ['Modul & template', 'Review portofolio', 'Grup alumni'], date: 'Minggu, 28 Feb 2027 · 09.00', dayShort: '28', monthShort: 'FEB', place: 'Studio Kemang, Jakarta', cta: 'Amankan Kursi', price: 'Rp 225.000', promoNum: '30%', contact: 'halo@ruangkreatif.id', rows: [['Sesi 1', 'Konsep Visual'], ['Sesi 2', 'Tipografi'], ['Sesi 3', 'Finalisasi']], photo: PHOTOS.workshop },
  { kicker: 'PENERIMAAN BARU', head: 'PMB Kampus 2027/2028', sub: 'Program sarjana & vokasi unggulan dengan beasiswa penuh.', bullets: ['Akreditasi Unggul', 'Beasiswa Prestasi', 'Jaringan Industri'], date: 'Gel. 1: Jan – Mar 2027', dayShort: '15', monthShort: 'JAN', place: 'Universitas Nusantara', cta: 'Daftar Online', price: 'Gratis Form', promoNum: 'PMB', contact: 'pmb@nusantara.ac.id', rows: [['Gel. 1', 'Jan – Mar'], ['Gel. 2', 'Apr – Jun'], ['Gel. 3', 'Jul – Agt']], photo: PHOTOS.campus },
  { kicker: 'KONSER & FESTIVAL', head: 'Gala Musik Senja', sub: 'Lima penampil papan atas dalam panggung tata cahaya megah.', bullets: ['VIP & Festival Pass', 'Area Kuliner UMKM', 'Akses Mudah'], date: 'Sabtu, 27 Mar 2027 · 19.00', dayShort: '27', monthShort: 'MAR', place: 'Amphitheater Taman Kota', cta: 'Beli Tiket', price: 'Mulai 120rb', promoNum: 'LIVE', contact: 'tiket@galamusik.id', rows: [['Reguler', 'Rp 120.000'], ['Gold', 'Rp 250.000'], ['VIP', 'Rp 450.000']], photo: PHOTOS.banner },
  { kicker: 'BOOTCAMP INTENSIF', head: 'Data Analytics 8 Minggu', sub: 'Kuasai SQL, dashboard BI, dan proyek riil industri.', bullets: ['Mentoring 1-on-1', 'Portofolio GitHub', 'Career Support'], date: 'Mulai 8 Maret 2027', dayShort: '08', monthShort: 'MAR', place: 'Live Zoom & Bandung', cta: 'Ikut Batch 14', price: 'Cicilan 0%', promoNum: '0%', contact: 'akademi@datanusa.id', rows: [['Mgg 1–2', 'Dasar SQL'], ['Mgg 3–5', 'Visual BI'], ['Mgg 6–8', 'Capstone']], photo: PHOTOS.office },
  { kicker: 'BAZAR UMKM', head: 'Pasar Karya Akhir Pekan', sub: 'Pameran kuliner, kriya, fesyen lokal, dan musik akustik.', bullets: ['75 Tenant Lokal', 'Workshop Gratis', 'Area Keluarga'], date: '14–15 Feb 2027 · 10.00', dayShort: '14', monthShort: 'FEB', place: 'Alun-Alun Kota', cta: 'Info Tenant', price: 'Gratis Masuk', promoNum: 'FREE', contact: '@pasarkarya.id', rows: [['Kuliner', '35 Tenant'], ['Fesyen', '22 Tenant'], ['Kriya', '18 Tenant']], photo: PHOTOS.coffee },
  { kicker: 'NEW COLLECTION', head: 'Parfum Royal Lavender', sub: 'Aroma iris, lavender, dan kayu cendana tahan 12 jam.', bullets: ['Eau de Parfum', 'BPOM Resmi', 'Kemasan Mewah'], date: 'Rilis 12 Februari 2027', dayShort: '12', monthShort: 'FEB', place: 'Official Store', cta: 'Pesan Sekarang', price: 'Rp 189.000', promoNum: 'NEW', contact: '@royalscent.id', rows: [['30 ml', 'Rp 129.000'], ['50 ml', 'Rp 189.000'], ['100 ml', 'Rp 289.000']], photo: PHOTOS.skincare },
  { kicker: 'KAJIAN RAMADHAN', head: 'Tabligh Akbar 1448 H', sub: 'Menyambut bulan suci dengan ilmu dan amal terbaik.', bullets: ['Tausiyah Utama', 'Buka Bersama', 'Santunan Yatim'], date: 'Ahad, 7 Mar 2027 · 15.30', dayShort: '07', monthShort: 'MAR', place: 'Masjid Agung Kota', cta: 'Konfirmasi', price: 'Terbuka Umum', promoNum: '1448', contact: '0822-9988-7766', rows: [['15.30', 'Tilawah'], ['16.15', 'Ceramah Inti'], ['18.00', 'Buka Bersama']], photo: PHOTOS.calendar },
  { kicker: 'OPEN RECRUITMENT', head: 'Bergabung Bersama Tim', sub: 'Lowongan terbuka untuk Designer, Developer, dan Marketing.', bullets: ['Kerja Hybrid', 'Asuransi Penuh', 'Bonus Kinerja'], date: 'Tutup 28 Feb 2027', dayShort: '28', monthShort: 'FEB', place: 'Jakarta · Bandung', cta: 'Kirim CV', price: 'Full-Time', promoNum: 'HIRING', contact: 'karier@perusahaan.co.id', rows: [['UI Designer', '2 Posisi'], ['Frontend', '3 Posisi'], ['Marketing', '2 Posisi']], photo: PHOTOS.office },
  { kicker: 'PROPERTY LAUNCH', head: 'Hunian Modern Elegan', sub: 'Rumah dua lantai strategis dekat akses tol dan sekolah.', bullets: ['3 Kamar Tidur', 'Carport 2 Mobil', 'Keamanan 24 Jam'], date: 'Open House Tiap Minggu', dayShort: '18', monthShort: 'FEB', place: 'Harmoni Residence', cta: 'Survei Lokasi', price: 'Mulai 790jt', promoNum: 'DP 5%', contact: '0811-2233-4455', rows: [['Tipe 65', 'Rp 790 Jt'], ['Tipe 85', 'Rp 980 Jt'], ['Tipe 110', 'Rp 1,25 M']], photo: PHOTOS.nature },
  { kicker: 'KURSUS BAHASA', head: 'English Speaking 30 Hari', sub: 'Kelas kecil maksimal 8 peserta bersama tutor bersertifikat.', bullets: ['Tes Level Gratis', 'Jadwal Fleksibel', 'Sertifikat Akhir'], date: 'Batch 1 Maret 2027', dayShort: '01', monthShort: 'MAR', place: 'Jl. Dago 48, Bandung', cta: 'Tes Gratis', price: 'Rp 450.000', promoNum: '30H', contact: '0821-3344-5566', rows: [['Pagi', '09.00–10.30'], ['Sore', '16.00–17.30'], ['Malam', '19.30–21.00']], photo: PHOTOS.campus },
  { kicker: 'KLINIK ESTETIKA', head: 'Glowing Facial Treatment', sub: 'Perawatan kulit aman bersama dokter berpengalaman.', bullets: ['Konsultasi Dokter', 'Bahan BPOM', 'Ruang Privat'], date: 'Promo s.d. 31 Mar 2027', dayShort: '31', monthShort: 'MAR', place: 'Surabaya Pusat', cta: 'Reservasi', price: 'Rp 199.000', promoNum: '40%', contact: '@estetika.clinic', rows: [['Glow Facial', 'Rp 199.000'], ['Peeling', 'Rp 275.000'], ['Paket 3x', 'Rp 520.000']], photo: PHOTOS.skincare },
  { kicker: 'GRAND OPENING', head: 'Kafe Merdeka Resmi Buka', sub: 'Nikmati beli 1 gratis 1 sepanjang pekan pembukaan.', bullets: ['Specialty Coffee', 'Live Akustik', 'Wi-Fi Kencang'], date: '18–24 Feb 2027', dayShort: '18', monthShort: 'FEB', place: 'Jl. Merdeka No. 88', cta: 'Kunjungi Kami', price: 'Buy 1 Get 1', promoNum: '1+1', contact: '@kafemerdeka', rows: [['Espresso', 'Rp 22.000'], ['Latte Art', 'Rp 30.000'], ['Pastry Box', 'Rp 45.000']], photo: PHOTOS.coffee },
  { kicker: 'WEBINAR EKSPOR', head: 'Tembus Pasar Global', sub: 'Langkah praktis UMKM mengekspor produk ke Asia Tenggara.', bullets: ['Checklist Izin', 'Riset Pasar', 'Kontak Buyer'], date: 'Kamis, 25 Feb · 19.30', dayShort: '25', monthShort: 'FEB', place: 'Online via Zoom', cta: 'Daftar Gratis', price: 'FREE', promoNum: 'FREE', contact: 'ekspor@ukmglobal.id', rows: [['19.30', 'Persiapan'], ['20.15', 'Logistik'], ['20.45', 'Tanya Jawab']], photo: PHOTOS.workshop },
];

interface FlyerArchetype {
  id: string;
  label: string;
  art: VioletFlyerArtKind;
  darkOnly?: boolean;
  build: (c: BuildCtx, th: VioletFlyerTheme, bgUrl: string, titleFont: string, v: number) => StudioElement[];
}

const bgLocked = (c: BuildCtx, bgUrl: string) => {
  const el = IM(c, 'Latar', bgUrl, 0, 0, c.W, c.H, 'cover');
  el.locked = true;
  return el;
};

/** Helper foto berbingkai emas/ungu halus agar menyatu dengan tema Royal Violet */
const photoCard = (
  c: BuildCtx,
  tag: string,
  src: string,
  x: number,
  y: number,
  w: number,
  h: number,
  withBorder = true
): StudioElement[] => {
  const items: StudioElement[] = [];
  if (withBorder) {
    items.push(R(c, `${tag}-frame`, x - 0.8, y - 0.8, w + 1.6, h + 1.6, c.p.accent, { radius: 2 }));
  }
  items.push(IM(c, tag, src, x, y, w, h, 'cover'));
  return items;
};

const ARCHETYPES: FlyerArchetype[] = [
  // 1. Poster Tipografi Gelap + Foto Hero Bawah Terbingkai
  {
    id: 'big-type',
    label: 'Poster Tipografi',
    art: 'fv-neon-prism-dark',
    darkOnly: true,
    build: (c, th, bg) => {
      const { W, H, p } = c;
      const s = Math.min(W, H);
      return [
        bgLocked(c, bg),
        IM(c, 'Foto Latar Atas', th.photo, 0, 0, W, H * 0.44, 'cover'),
        R(c, 'Scrim Ungu', 0, 0, W, H * 0.44, p.primary, { opacity: 0.62 }),
        T(c, 'kicker', W * 0.08, H * 0.075, W * 0.84, H * 0.035, th.kicker, { font: F.grotesk, size: s * 0.032, color: p.accent, ls: 0.28, weight: '700' }),
        T(c, 'head', W * 0.08, H * 0.13, W * 0.84, H * 0.27, th.head.toUpperCase(), { font: F.condensed, size: s * 0.135, weight: '700', color: '#FAF8F4', lh: 0.96, autoShrink: true, minSize: s * 0.06 }),
        LN(c, 'ln', W * 0.08, H * 0.46, W * 0.84, p.accent, 0.9),
        T(c, 'sub', W * 0.08, H * 0.495, W * 0.82, H * 0.1, th.sub, { font: F.serif, size: s * 0.038, color: '#EFE8FA', lh: 1.5 }),
        T(c, 'date', W * 0.08, H * 0.64, W * 0.84, H * 0.04, th.date, { font: F.grotesk, size: s * 0.036, weight: '700', color: p.accent }),
        T(c, 'place', W * 0.08, H * 0.69, W * 0.84, H * 0.035, th.place, { font: F.sans, size: s * 0.032, color: '#D3C7E5' }),
        R(c, 'cta-box', W * 0.08, H * 0.82, W * 0.84, H * 0.065, p.accent, { radius: 2 }),
        T(c, 'cta', W * 0.08, H * 0.835, W * 0.84, H * 0.035, th.cta.toUpperCase(), { font: F.grotesk, size: s * 0.036, weight: '700', color: '#1B1426', align: 'center', ls: 0.12 }),
        T(c, 'contact', W * 0.08, H * 0.905, W * 0.84, H * 0.03, th.contact, { font: F.mono, size: s * 0.025, color: '#C2B4D6', align: 'center' }),
      ];
    },
  },
  // 2. Split Vertikal 40/60 (Tanggal Kiri + Foto Atas Kanan)
  {
    id: 'split-date',
    label: 'Split Tanggal Kiri',
    art: 'fv-half-split-panel',
    build: (c, th, bg, font) => {
      const { W, H, p } = c;
      const s = Math.min(W, H);
      return [
        bgLocked(c, bg),
        T(c, 'day', W * 0.015, H * 0.34, W * 0.16, H * 0.1, th.dayShort, { font: F.condensed, size: s * 0.1, weight: '700', color: '#F6E6B8', align: 'center' }),
        T(c, 'mon', W * 0.015, H * 0.43, W * 0.16, H * 0.04, th.monthShort, { font: F.grotesk, size: s * 0.036, weight: '700', color: '#FFFFFF', align: 'center', ls: 0.2 }),
        T(c, 'yr', W * 0.015, H * 0.47, W * 0.16, H * 0.035, '2027', { font: F.mono, size: s * 0.026, color: '#DFD2F5', align: 'center' }),
        ...photoCard(c, 'Foto Utama', th.photo, W * 0.25, H * 0.06, W * 0.67, H * 0.25),
        T(c, 'kicker', W * 0.25, H * 0.335, W * 0.67, H * 0.035, th.kicker, { font: F.grotesk, size: s * 0.028, weight: '700', color: p.secondary, ls: 0.22 }),
        T(c, 'head', W * 0.25, H * 0.375, W * 0.67, H * 0.14, th.head, { font, size: s * 0.082, weight: '700', color: p.primary, lh: 1.08, autoShrink: true }),
        T(c, 'sub', W * 0.25, H * 0.525, W * 0.66, H * 0.08, th.sub, { font: F.sans, size: s * 0.032, color: p.muted, lh: 1.45 }),
        T(c, 'bullets', W * 0.25, H * 0.615, W * 0.66, H * 0.11, th.bullets.map((b) => `✓  ${b}`).join('\n'), { font: F.sans, size: s * 0.031, color: p.ink, lh: 1.55 }),
        T(c, 'place', W * 0.25, H * 0.745, W * 0.67, H * 0.06, `${th.date}\n${th.place}`, { font: F.grotesk, size: s * 0.027, weight: '600', color: p.primary, lh: 1.45 }),
        R(c, 'cta-btn', W * 0.25, H * 0.855, W * 0.44, H * 0.058, p.primary, { radius: 99 }),
        T(c, 'cta', W * 0.25, H * 0.87, W * 0.44, H * 0.03, th.cta, { font: F.grotesk, size: s * 0.03, weight: '700', color: '#FFFFFF', align: 'center' }),
        QR(c, 'qr', W * 0.75, H * 0.835, W * 0.17, W * 0.17, undefined, p.primary),
      ];
    },
  },
  // 3. Tabel Harga / Paket Langsung di Depan + Banner Foto Tengah
  {
    id: 'table-front',
    label: 'Tabel Paket Depan',
    art: 'fv-swiss-grid-blocks',
    build: (c, th, bg, font) => {
      const { W, H, p } = c;
      const s = Math.min(W, H);
      return [
        bgLocked(c, bg),
        T(c, 'kicker', W * 0.16, H * 0.05, W * 0.48, H * 0.035, th.kicker, { font: F.grotesk, size: s * 0.028, color: '#F6E6B8', weight: '700', ls: 0.2 }),
        T(c, 'head', W * 0.16, H * 0.09, W * 0.48, H * 0.1, th.head, { font, size: s * 0.066, color: '#FFFFFF', weight: '700', lh: 1.08, autoShrink: true }),
        T(c, 'price', W * 0.68, H * 0.08, W * 0.28, H * 0.07, th.promoNum, { font: F.condensed, size: s * 0.085, color: '#1B1426', weight: '700', align: 'center', autoShrink: true }),
        ...photoCard(c, 'Foto Program', th.photo, W * 0.16, H * 0.245, W * 0.76, H * 0.17),
        TBL(c, 'tbl-paket', W * 0.16, H * 0.445, W * 0.76, H * 0.3, {
          mode: 'grid',
          sheetName: 'Daftar Paket',
          headers: ['Program / Paket', 'Rincian'],
          rows: th.rows,
          headerBgColor: p.primary,
          headerTextColor: '#FFFFFF',
          borderColor: p.accent,
          stripedBgColor: '#F3EEFA',
          bodyBgColor: '#FFFFFF',
          bodyTextColor: p.ink,
          fontSize: Math.max(8, Math.round(s * 0.05)),
          fontFamily: F.sans,
          textAlign: 'left',
          showHeader: true,
        }),
        T(c, 'date', W * 0.16, H * 0.77, W * 0.76, H * 0.06, `${th.date}\n${th.place}`, { font: F.grotesk, size: s * 0.028, color: p.primary, weight: '600', lh: 1.4 }),
        T(c, 'cta', W * 0.16, H * 0.915, W * 0.48, H * 0.04, th.cta.toUpperCase(), { font: F.grotesk, size: s * 0.032, color: p.primary, weight: '700', ls: 0.12 }),
        T(c, 'contact', W * 0.68, H * 0.915, W * 0.28, H * 0.05, th.contact, { font: F.mono, size: s * 0.021, color: '#FFFFFF', align: 'center', autoShrink: true }),
      ];
    },
  },
  // 4. Kartu 3 Pilar Bernomor + Foto Band Atas
  {
    id: 'three-cards',
    label: '3 Kartu Bernomor',
    art: 'fv-ribbon-bookmark-top',
    build: (c, th, bg, font) => {
      const { W, H, p } = c;
      const s = Math.min(W, H);
      return [
        bgLocked(c, bg),
        T(c, 'kicker', W * 0.08, H * 0.065, W * 0.6, H * 0.03, th.kicker, { font: F.grotesk, size: s * 0.028, color: p.secondary, weight: '700', ls: 0.2 }),
        T(c, 'head', W * 0.08, H * 0.1, W * 0.6, H * 0.11, th.head, { font, size: s * 0.072, color: p.primary, weight: '700', lh: 1.08, autoShrink: true }),
        T(c, 'tag-num', W * 0.72, H * 0.08, W * 0.17, H * 0.08, th.promoNum, { font: F.condensed, size: s * 0.068, color: '#F6E6B8', weight: '700', align: 'center', autoShrink: true }),
        ...photoCard(c, 'Foto Kegiatan', th.photo, W * 0.08, H * 0.23, W * 0.84, H * 0.175),
        ...th.bullets.flatMap((b, idx) => {
          const y = H * (0.435 + idx * 0.115);
          return [
            R(c, `card-${idx}`, W * 0.08, y, W * 0.84, H * 0.09, '#FFFFFF', { stroke: p.primary, sw: 0.35, radius: 5 }),
            R(c, `badge-${idx}`, W * 0.08, y, W * 0.15, H * 0.09, idx === 1 ? p.accent : p.primary, { radius: 4 }),
            T(c, `num-${idx}`, W * 0.08, y + H * 0.024, W * 0.15, H * 0.048, `0${idx + 1}`, { font: F.condensed, size: s * 0.052, color: idx === 1 ? '#1B1426' : '#FFFFFF', weight: '700', align: 'center' }),
            T(c, `txt-${idx}`, W * 0.26, y + H * 0.028, W * 0.62, H * 0.045, b, { font: F.grotesk, size: s * 0.034, color: p.ink, weight: '700', autoShrink: true }),
          ];
        }),
        T(c, 'date', W * 0.08, H * 0.79, W * 0.64, H * 0.04, th.date, { font: F.grotesk, size: s * 0.029, color: p.primary, weight: '700' }),
        T(c, 'place', W * 0.08, H * 0.83, W * 0.64, H * 0.04, `${th.place} · ${th.contact}`, { font: F.sans, size: s * 0.024, color: p.muted }),
        QR(c, 'qr', W * 0.76, H * 0.775, W * 0.15, W * 0.15, undefined, p.primary),
      ];
    },
  },
  // 5. Promo Diskon / Badge Raksasa + Foto Produk
  {
    id: 'promo-giant',
    label: 'Promo Angka Raksasa',
    art: 'fv-starburst-badge-burst',
    build: (c, th, bg, font) => {
      const { W, H, p } = c;
      const s = Math.min(W, H);
      return [
        bgLocked(c, bg),
        T(c, 'kicker', W * 0.08, H * 0.075, W * 0.6, H * 0.032, th.kicker, { font: F.grotesk, size: s * 0.03, color: p.secondary, weight: '700', ls: 0.22 }),
        T(c, 'badge-txt', W * 0.72, H * 0.095, W * 0.24, H * 0.075, th.promoNum, { font: F.condensed, size: s * 0.085, color: p.primary, weight: '700', align: 'center', autoShrink: true }),
        T(c, 'big', W * 0.08, H * 0.125, W * 0.64, H * 0.135, th.price.toUpperCase(), { font: F.condensed, size: s * 0.115, color: p.primary, weight: '700', lh: 0.96, autoShrink: true }),
        ...photoCard(c, 'Foto Promo', th.photo, W * 0.08, H * 0.28, W * 0.84, H * 0.23),
        T(c, 'head', W * 0.08, H * 0.535, W * 0.84, H * 0.08, th.head, { font, size: s * 0.068, color: p.ink, weight: '700', autoShrink: true }),
        T(c, 'sub', W * 0.08, H * 0.615, W * 0.82, H * 0.065, th.sub, { font: F.sans, size: s * 0.031, color: p.muted, lh: 1.4 }),
        R(c, 'box', W * 0.08, H * 0.71, W * 0.84, H * 0.135, p.primary, { radius: 6 }),
        T(c, 'b-date', W * 0.12, H * 0.738, W * 0.76, H * 0.038, th.date, { font: F.grotesk, size: s * 0.032, color: p.accent, weight: '700', align: 'center' }),
        T(c, 'b-place', W * 0.12, H * 0.785, W * 0.76, H * 0.035, th.place, { font: F.sans, size: s * 0.028, color: '#FFFFFF', align: 'center' }),
        T(c, 'cta', W * 0.08, H * 0.935, W * 0.84, H * 0.038, `${th.cta.toUpperCase()}  ·  ${th.contact}`, { font: F.grotesk, size: s * 0.028, color: '#FAF8F4', weight: '700', align: 'center', autoShrink: true }),
      ];
    },
  },
  // 6. Kupon / Tiket Berlekuk + Foto Banner Atas
  {
    id: 'ticket-coupon',
    label: 'Tiket & Kupon',
    art: 'fv-ticket-notch-frame',
    build: (c, th, bg, font) => {
      const { W, H, p } = c;
      const s = Math.min(W, H);
      const qrS = Math.min(W * 0.21, H * 0.135);
      return [
        bgLocked(c, bg),
        ...photoCard(c, 'Foto Event', th.photo, W * 0.12, H * 0.095, W * 0.76, H * 0.2),
        T(c, 'admit', W * 0.12, H * 0.315, W * 0.76, H * 0.032, `★  ${th.kicker}  ★`, { font: F.mono, size: s * 0.026, color: p.secondary, align: 'center', ls: 0.22, weight: '700' }),
        T(c, 'head', W * 0.12, H * 0.355, W * 0.76, H * 0.13, th.head, { font, size: s * 0.082, color: p.primary, weight: '700', align: 'center', lh: 1.08, autoShrink: true }),
        R(c, 'pill', W * 0.26, H * 0.505, W * 0.48, H * 0.055, p.accent, { radius: 99 }),
        T(c, 'price', W * 0.26, H * 0.518, W * 0.48, H * 0.032, th.price, { font: F.grotesk, size: s * 0.032, color: '#1B1426', weight: '700', align: 'center' }),
        T(c, 'date', W * 0.14, H * 0.6, W * 0.72, H * 0.045, th.date, { font: F.grotesk, size: s * 0.031, color: p.primary, align: 'center', weight: '700' }),
        T(c, 'stub-lbl', W * 0.14, H * 0.765, W * 0.48, H * 0.035, 'SCAN TIKET MASUK', { font: F.mono, size: s * 0.025, color: p.secondary, weight: '700', ls: 0.16 }),
        T(c, 'stub-pl', W * 0.14, H * 0.805, W * 0.48, H * 0.04, th.place, { font: F.sans, size: s * 0.028, color: p.ink, weight: '600' }),
        T(c, 'stub-ct', W * 0.14, H * 0.855, W * 0.48, H * 0.035, th.contact, { font: F.mono, size: s * 0.023, color: p.muted }),
        QR(c, 'qr-tiket', W * 0.86 - qrS, H * 0.755, qrS, qrS, undefined, p.primary),
      ];
    },
  },
  // 7. Kubah Editorial Majalah + Foto Hero Tengah
  {
    id: 'arch-mag',
    label: 'Editorial Kubah',
    art: 'fv-arch-editorial',
    build: (c, th, bg) => {
      const { W, H, p } = c;
      const s = Math.min(W, H);
      return [
        bgLocked(c, bg),
        T(c, 'kicker', W * 0.16, H * 0.115, W * 0.68, H * 0.032, th.kicker, { font: F.grotesk, size: s * 0.026, color: p.accentDeep, align: 'center', ls: 0.28, weight: '700' }),
        ...photoCard(c, 'Foto Editorial', th.photo, W * 0.18, H * 0.165, W * 0.64, H * 0.25),
        T(c, 'head', W * 0.14, H * 0.44, W * 0.72, H * 0.13, th.head, { font: F.display, size: s * 0.084, style: 'italic', weight: '700', color: p.primary, align: 'center', lh: 1.1, autoShrink: true }),
        LN(c, 'ln', W * 0.38, H * 0.585, W * 0.24, p.accent, 0.7),
        T(c, 'sub', W * 0.16, H * 0.61, W * 0.68, H * 0.08, th.sub, { font: F.serif, size: s * 0.033, color: p.muted, align: 'center', lh: 1.5 }),
        T(c, 'price', W * 0.16, H * 0.705, W * 0.68, H * 0.045, th.price, { font: F.cinzel, size: s * 0.048, weight: '700', color: p.secondary, align: 'center' }),
        T(c, 'date', W * 0.14, H * 0.765, W * 0.72, H * 0.035, th.date, { font: F.grotesk, size: s * 0.029, weight: '700', color: p.ink, align: 'center' }),
        T(c, 'place', W * 0.14, H * 0.805, W * 0.72, H * 0.03, th.place, { font: F.sans, size: s * 0.027, color: p.muted, align: 'center' }),
        T(c, 'cta', W * 0.18, H * 0.86, W * 0.64, H * 0.035, th.cta.toUpperCase(), { font: F.cinzel, size: s * 0.034, weight: '700', color: p.primary, align: 'center', ls: 0.18 }),
        T(c, 'contact', W * 0.14, H * 0.902, W * 0.72, H * 0.028, th.contact, { font: F.sans, size: s * 0.023, color: p.muted, align: 'center' }),
      ];
    },
  },
  // 8. Rundown / Timeline + Foto Hero Atas Ber-Scrim Ungu
  {
    id: 'timeline',
    label: 'Rundown Timeline',
    art: 'fv-wave-contour-top',
    build: (c, th, bg, font) => {
      const { W, H, p } = c;
      const s = Math.min(W, H);
      return [
        bgLocked(c, bg),
        IM(c, 'Foto Hero', th.photo, 0, 0, W, H * 0.34, 'cover'),
        R(c, 'Scrim', 0, 0, W, H * 0.34, p.primary, { opacity: 0.56 }),
        T(c, 'kicker', W * 0.08, H * 0.075, W * 0.84, H * 0.035, th.kicker, { font: F.grotesk, size: s * 0.03, color: '#F6E6B8', weight: '700', ls: 0.24 }),
        T(c, 'head', W * 0.08, H * 0.125, W * 0.84, H * 0.16, th.head, { font, size: s * 0.088, color: '#FFFFFF', weight: '700', lh: 1.08, autoShrink: true }),
        T(c, 'lbl', W * 0.08, H * 0.385, W * 0.84, H * 0.035, 'JADWAL RUNDOWN', { font: F.mono, size: s * 0.026, color: p.secondary, weight: '700', ls: 0.2 }),
        ...th.rows.flatMap((row, idx) => {
          const y = H * (0.445 + idx * 0.105);
          return [
            R(c, `dot-${idx}`, W * 0.09, y + 1.5, s * 0.045, s * 0.045, p.accent, { kind: 'circle' }),
            T(c, `tm-${idx}`, W * 0.17, y, W * 0.24, H * 0.045, row[0], { font: F.mono, size: s * 0.032, color: p.primary, weight: '700' }),
            T(c, `ev-${idx}`, W * 0.42, y, W * 0.5, H * 0.045, row[1], { font: F.sans, size: s * 0.033, color: p.ink, weight: '600' }),
            LN(c, `rln-${idx}`, W * 0.17, y + H * 0.06, W * 0.75, '#DED6E8', 0.3),
          ];
        }),
        T(c, 'date', W * 0.08, H * 0.785, W * 0.64, H * 0.04, th.date, { font: F.grotesk, size: s * 0.029, color: p.primary, weight: '700' }),
        T(c, 'place', W * 0.08, H * 0.825, W * 0.64, H * 0.035, th.place, { font: F.sans, size: s * 0.026, color: p.muted }),
        T(c, 'cta', W * 0.08, H * 0.925, W * 0.64, H * 0.04, `${th.cta} · ${th.contact}`, { font: F.grotesk, size: s * 0.026, color: '#FAF8F4', weight: '700', autoShrink: true }),
        QR(c, 'qr', W * 0.77, H * 0.77, W * 0.15, W * 0.15, undefined, p.primary),
      ];
    },
  },
  // 9. Diagonal Hero Block + Foto Scrim + Clean Body
  {
    id: 'diag-hero',
    label: 'Diagonal Hero',
    art: 'fv-diagonal-ribbon-split',
    build: (c, th, bg, font) => {
      const { W, H, p } = c;
      const s = Math.min(W, H);
      return [
        bgLocked(c, bg),
        IM(c, 'Foto Atas', th.photo, 0, 0, W, H * 0.31, 'cover'),
        R(c, 'Scrim Atas', 0, 0, W, H * 0.31, p.primary, { opacity: 0.56 }),
        T(c, 'kicker', W * 0.08, H * 0.06, W * 0.7, H * 0.032, th.kicker, { font: F.grotesk, size: s * 0.03, color: '#F6E6B8', weight: '700', ls: 0.24 }),
        T(c, 'head', W * 0.08, H * 0.105, W * 0.84, H * 0.16, th.head, { font, size: s * 0.09, color: '#FFFFFF', weight: '700', lh: 1.06, autoShrink: true }),
        T(c, 'sub', W * 0.08, H * 0.44, W * 0.84, H * 0.09, th.sub, { font: F.sans, size: s * 0.036, color: p.ink, lh: 1.5 }),
        R(c, 'accent-tag', W * 0.08, H * 0.555, W * 0.38, H * 0.055, p.accent, { radius: 2 }),
        T(c, 'price', W * 0.08, H * 0.568, W * 0.38, H * 0.032, th.price, { font: F.grotesk, size: s * 0.03, color: '#1B1426', weight: '700', align: 'center' }),
        T(c, 'bullets', W * 0.08, H * 0.64, W * 0.66, H * 0.14, th.bullets.map((b) => `▸  ${b}`).join('\n'), { font: F.sans, size: s * 0.033, color: p.primary, weight: '600', lh: 1.6 }),
        T(c, 'date', W * 0.08, H * 0.905, W * 0.66, H * 0.04, `${th.date} · ${th.place}`, { font: F.grotesk, size: s * 0.026, color: '#FFFFFF', weight: '600', autoShrink: true }),
        T(c, 'cta', W * 0.08, H * 0.945, W * 0.66, H * 0.035, th.contact, { font: F.mono, size: s * 0.023, color: '#F6E6B8' }),
        QR(c, 'qr', W * 0.77, H * 0.75, W * 0.15, W * 0.15, undefined, p.primary),
      ];
    },
  },
  // 10. Kisi Islami / Gala Kartu Tengah + Foto Terbingkai Emas
  {
    id: 'islamic-card',
    label: 'Kisi Gala Tengah',
    art: 'fv-diamond-lattice-dark',
    darkOnly: true,
    build: (c, th, bg) => {
      const { W, H, p } = c;
      const s = Math.min(W, H);
      return [
        bgLocked(c, bg),
        T(c, 'kicker', W * 0.14, H * 0.095, W * 0.72, H * 0.032, th.kicker, { font: F.cinzel, size: s * 0.029, color: p.accent, align: 'center', ls: 0.22, weight: '700' }),
        ...photoCard(c, 'Foto Gala', th.photo, W * 0.16, H * 0.145, W * 0.68, H * 0.21),
        T(c, 'head', W * 0.14, H * 0.385, W * 0.72, H * 0.13, th.head, { font: F.cinzel, size: s * 0.078, color: '#FAF8F4', align: 'center', weight: '700', lh: 1.12, autoShrink: true }),
        LN(c, 'ln', W * 0.34, H * 0.525, W * 0.32, p.accent, 0.8),
        T(c, 'sub', W * 0.16, H * 0.55, W * 0.68, H * 0.085, th.sub, { font: F.serif, size: s * 0.033, color: '#D8CBEB', align: 'center', lh: 1.55 }),
        T(c, 'date', W * 0.14, H * 0.68, W * 0.72, H * 0.04, th.date, { font: F.grotesk, size: s * 0.031, color: '#FFFFFF', align: 'center', weight: '700' }),
        T(c, 'place', W * 0.14, H * 0.725, W * 0.72, H * 0.035, th.place, { font: F.sans, size: s * 0.027, color: '#C5B6DA', align: 'center' }),
        R(c, 'btn', W * 0.26, H * 0.81, W * 0.48, H * 0.055, p.accent, { radius: 99 }),
        T(c, 'cta', W * 0.26, H * 0.824, W * 0.48, H * 0.03, th.cta, { font: F.grotesk, size: s * 0.03, color: '#1B1426', align: 'center', weight: '700' }),
        T(c, 'ct', W * 0.14, H * 0.885, W * 0.72, H * 0.03, th.contact, { font: F.mono, size: s * 0.022, color: p.accent, align: 'center' }),
      ];
    },
  },
  // 11. Botanical Undangan & Acara Elegan + Foto
  {
    id: 'botanical',
    label: 'Botanical Elegan',
    art: 'fv-botanical-corner-frame',
    build: (c, th, bg) => {
      const { W, H, p } = c;
      const s = Math.min(W, H);
      return [
        bgLocked(c, bg),
        ...photoCard(c, 'Foto Suasana', th.photo, W * 0.16, H * 0.14, W * 0.68, H * 0.24),
        T(c, 'kicker', W * 0.14, H * 0.405, W * 0.72, H * 0.032, th.kicker, { font: F.grotesk, size: s * 0.026, color: p.secondary, align: 'center', ls: 0.3, weight: '600' }),
        T(c, 'head', W * 0.12, H * 0.445, W * 0.76, H * 0.13, th.head, { font: F.display, size: s * 0.082, style: 'italic', color: p.primary, align: 'center', weight: '700', lh: 1.12, autoShrink: true }),
        T(c, 'sub', W * 0.16, H * 0.59, W * 0.68, H * 0.08, th.sub, { font: F.serif, size: s * 0.032, color: p.muted, align: 'center', lh: 1.5 }),
        LN(c, 'ln', W * 0.4, H * 0.685, W * 0.2, p.accent, 0.7),
        T(c, 'date', W * 0.14, H * 0.715, W * 0.72, H * 0.035, th.date, { font: F.cinzel, size: s * 0.03, color: p.primary, align: 'center', weight: '700' }),
        T(c, 'place', W * 0.14, H * 0.755, W * 0.72, H * 0.035, th.place, { font: F.serif, size: s * 0.028, color: p.muted, align: 'center' }),
        T(c, 'cta', W * 0.18, H * 0.815, W * 0.64, H * 0.035, `${th.cta}  ·  ${th.price}`, { font: F.grotesk, size: s * 0.029, color: p.secondary, align: 'center', weight: '700' }),
        T(c, 'ct', W * 0.14, H * 0.86, W * 0.72, H * 0.03, th.contact, { font: F.sans, size: s * 0.024, color: p.muted, align: 'center' }),
      ];
    },
  },
  // 12. Bauhaus Minimal Asimetris + Foto Frame Tajam
  {
    id: 'bauhaus',
    label: 'Bauhaus Geometris',
    art: 'fv-bauhaus-circle-arcs',
    build: (c, th, bg) => {
      const { W, H, p } = c;
      const s = Math.min(W, H);
      return [
        bgLocked(c, bg),
        ...photoCard(c, 'Foto Utama', th.photo, W * 0.08, H * 0.08, W * 0.54, H * 0.26),
        T(c, 'kicker', W * 0.08, H * 0.365, W * 0.84, H * 0.032, th.kicker, { font: F.mono, size: s * 0.028, color: p.primary, weight: '700', ls: 0.16 }),
        T(c, 'big', W * 0.08, H * 0.4, W * 0.84, H * 0.16, th.head, { font: F.grotesk, size: s * 0.095, color: p.ink, weight: '700', lh: 1.04, autoShrink: true }),
        T(c, 'sub', W * 0.08, H * 0.57, W * 0.74, H * 0.075, th.sub, { font: F.sans, size: s * 0.033, color: p.muted, lh: 1.45 }),
        LN(c, 'ln', W * 0.08, H * 0.665, W * 0.84, p.primary, 0.7),
        T(c, 'lbl1', W * 0.08, H * 0.69, W * 0.4, H * 0.025, 'WAKTU', { font: F.mono, size: s * 0.022, color: p.secondary, ls: 0.2 }),
        T(c, 'dt', W * 0.08, H * 0.72, W * 0.45, H * 0.05, th.date, { font: F.grotesk, size: s * 0.028, color: p.ink, weight: '700' }),
        T(c, 'lbl2', W * 0.55, H * 0.69, W * 0.37, H * 0.025, 'HARGA', { font: F.mono, size: s * 0.022, color: p.secondary, ls: 0.2 }),
        T(c, 'pr', W * 0.55, H * 0.72, W * 0.37, H * 0.05, th.price, { font: F.grotesk, size: s * 0.034, color: p.primary, weight: '700' }),
        T(c, 'cta', W * 0.08, H * 0.785, W * 0.84, H * 0.04, `${th.place}  ·  ${th.contact}`, { font: F.sans, size: s * 0.026, color: p.muted }),
        T(c, 'go', W * 0.06, H * 0.905, W * 0.46, H * 0.04, th.cta.toUpperCase(), { font: F.grotesk, size: s * 0.034, color: '#FFFFFF', weight: '700', ls: 0.1 }),
      ];
    },
  },
  // 13. Chevron Berlapis + Foto Tengah
  {
    id: 'chevron-stack',
    label: 'Chevron Berlapis',
    art: 'fv-chevron-stripe-header',
    build: (c, th, bg, font) => {
      const { W, H, p } = c;
      const s = Math.min(W, H);
      return [
        bgLocked(c, bg),
        T(c, 'kicker', W * 0.1, H * 0.235, W * 0.8, H * 0.032, th.kicker, { font: F.grotesk, size: s * 0.028, color: p.secondary, align: 'center', weight: '700', ls: 0.24 }),
        T(c, 'head', W * 0.1, H * 0.275, W * 0.8, H * 0.12, th.head, { font, size: s * 0.08, color: p.primary, align: 'center', weight: '700', lh: 1.08, autoShrink: true }),
        ...photoCard(c, 'Foto Utama', th.photo, W * 0.12, H * 0.415, W * 0.76, H * 0.21),
        R(c, 'bar', W * 0.2, H * 0.65, W * 0.6, H * 0.052, p.primary, { radius: 99 }),
        T(c, 'price', W * 0.2, H * 0.663, W * 0.6, H * 0.03, `${th.price} · ${th.dayShort} ${th.monthShort}`, { font: F.grotesk, size: s * 0.029, color: '#F6E6B8', align: 'center', weight: '700' }),
        T(c, 'bul', W * 0.12, H * 0.725, W * 0.76, H * 0.08, th.bullets.join('   ·   '), { font: F.sans, size: s * 0.029, color: p.ink, align: 'center', weight: '600' }),
        T(c, 'ct', W * 0.1, H * 0.81, W * 0.8, H * 0.035, `${th.place}  ·  ${th.contact}`, { font: F.mono, size: s * 0.023, color: p.muted, align: 'center' }),
        T(c, 'cta', W * 0.1, H * 0.935, W * 0.8, H * 0.04, th.cta.toUpperCase(), { font: F.grotesk, size: s * 0.034, color: '#FFFFFF', align: 'center', weight: '700', ls: 0.18 }),
      ];
    },
  },
  // 14. Cat Air Lavender Airy + Foto Editorial
  {
    id: 'watercolor',
    label: 'Cat Air Artistik',
    art: 'fv-watercolor-wash',
    build: (c, th, bg) => {
      const { W, H, p } = c;
      const s = Math.min(W, H);
      const qrS = Math.min(W * 0.15, H * 0.1);
      return [
        bgLocked(c, bg),
        ...photoCard(c, 'Foto Artistik', th.photo, W * 0.14, H * 0.11, W * 0.72, H * 0.25),
        T(c, 'kicker', W * 0.12, H * 0.39, W * 0.76, H * 0.03, th.kicker, { font: F.grotesk, size: s * 0.026, color: p.secondary, align: 'center', ls: 0.28, weight: '700' }),
        T(c, 'head', W * 0.12, H * 0.43, W * 0.76, H * 0.13, th.head, { font: F.display, size: s * 0.086, style: 'italic', color: p.primary, align: 'center', weight: '700', lh: 1.12, autoShrink: true }),
        T(c, 'sub', W * 0.14, H * 0.57, W * 0.72, H * 0.07, th.sub, { font: F.serif, size: s * 0.032, color: p.ink, align: 'center', lh: 1.5 }),
        R(c, 'strip', W * 0.14, H * 0.66, W * 0.72, H * 0.085, '#FFFFFF', { stroke: p.accent, sw: 0.45, radius: 6, opacity: 0.92 }),
        T(c, 'dt', W * 0.16, H * 0.677, W * 0.68, H * 0.03, th.date, { font: F.grotesk, size: s * 0.029, color: p.primary, align: 'center', weight: '700' }),
        T(c, 'pl', W * 0.16, H * 0.71, W * 0.68, H * 0.028, th.place, { font: F.sans, size: s * 0.025, color: p.muted, align: 'center' }),
        QR(c, 'qr', (W - qrS) / 2, H * 0.765, qrS, qrS, undefined, p.primary),
        T(c, 'cta', W * 0.14, H * 0.885, W * 0.72, H * 0.035, `${th.cta}  ·  ${th.contact}`, { font: F.grotesk, size: s * 0.026, color: p.primary, align: 'center', weight: '700' }),
      ];
    },
  },
  // 15. Kubus Isometrik Tekno + Foto Studio
  {
    id: 'iso-tech',
    label: 'Isometrik Tekno',
    art: 'fv-isometric-corner-cubes',
    build: (c, th, bg) => {
      const { W, H, p } = c;
      const s = Math.min(W, H);
      return [
        bgLocked(c, bg),
        T(c, 'kicker', W * 0.08, H * 0.075, W * 0.56, H * 0.032, th.kicker, { font: F.mono, size: s * 0.026, color: p.secondary, weight: '700', ls: 0.16 }),
        T(c, 'head', W * 0.08, H * 0.115, W * 0.64, H * 0.14, th.head, { font: F.grotesk, size: s * 0.082, color: p.primary, weight: '700', lh: 1.05, autoShrink: true }),
        ...photoCard(c, 'Foto Tekno', th.photo, W * 0.08, H * 0.285, W * 0.84, H * 0.23),
        R(c, 'c1', W * 0.08, H * 0.555, W * 0.4, H * 0.11, p.primary, { radius: 4 }),
        T(c, 'c1t', W * 0.1, H * 0.58, W * 0.36, H * 0.06, `${th.dayShort} ${th.monthShort} 2027`, { font: F.condensed, size: s * 0.044, color: p.accent, align: 'center', weight: '700' }),
        R(c, 'c2', W * 0.52, H * 0.555, W * 0.4, H * 0.11, p.accent, { radius: 4 }),
        T(c, 'c2t', W * 0.54, H * 0.585, W * 0.36, H * 0.05, th.price, { font: F.grotesk, size: s * 0.034, color: '#1B1426', align: 'center', weight: '700', autoShrink: true }),
        T(c, 'bul', W * 0.08, H * 0.705, W * 0.84, H * 0.11, th.bullets.map((b) => `// ${b}`).join('\n'), { font: F.mono, size: s * 0.028, color: p.ink, lh: 1.65 }),
        T(c, 'foot', W * 0.08, H * 0.928, W * 0.84, H * 0.04, `${th.cta.toUpperCase()}  ·  ${th.contact}`, { font: F.grotesk, size: s * 0.028, color: '#FFFFFF', weight: '700', align: 'center', autoShrink: true }),
      ];
    },
  },
  // 16. Art Deco Gala Mewah Gelap + Foto
  {
    id: 'deco-gala',
    label: 'Art Deco Gala',
    art: 'fv-framed-double-deco',
    darkOnly: true,
    build: (c, th, bg) => {
      const { W, H, p } = c;
      const s = Math.min(W, H);
      return [
        bgLocked(c, bg),
        T(c, 'kicker', W * 0.14, H * 0.105, W * 0.72, H * 0.032, th.kicker, { font: F.cinzel, size: s * 0.028, color: p.accent, align: 'center', ls: 0.28, weight: '700' }),
        ...photoCard(c, 'Foto Gala', th.photo, W * 0.16, H * 0.155, W * 0.68, H * 0.21),
        T(c, 'head', W * 0.14, H * 0.395, W * 0.72, H * 0.135, th.head.toUpperCase(), { font: F.cinzel, size: s * 0.076, color: '#F7F1E3', align: 'center', weight: '700', lh: 1.12, autoShrink: true }),
        T(c, 'year', W * 0.14, H * 0.545, W * 0.72, H * 0.055, `—  ${th.promoNum}  —`, { font: F.display, size: s * 0.056, color: p.accent, align: 'center', weight: '700' }),
        T(c, 'sub', W * 0.16, H * 0.615, W * 0.68, H * 0.075, th.sub, { font: F.serif, size: s * 0.031, color: '#D7CAE8', align: 'center', lh: 1.5 }),
        T(c, 'date', W * 0.14, H * 0.71, W * 0.72, H * 0.035, th.date, { font: F.grotesk, size: s * 0.029, color: p.accent, align: 'center', weight: '700' }),
        T(c, 'place', W * 0.14, H * 0.75, W * 0.72, H * 0.032, th.place, { font: F.sans, size: s * 0.026, color: '#D1C4E2', align: 'center' }),
        T(c, 'cta', W * 0.18, H * 0.825, W * 0.64, H * 0.038, th.cta.toUpperCase(), { font: F.cinzel, size: s * 0.034, color: '#FAF8F4', align: 'center', weight: '700', ls: 0.2 }),
        T(c, 'ct', W * 0.14, H * 0.875, W * 0.72, H * 0.03, th.contact, { font: F.mono, size: s * 0.022, color: p.accent, align: 'center' }),
      ];
    },
  },
  // 17. Kanopi Butik / Kafe Scallop + Foto Produk
  {
    id: 'boutique-cafe',
    label: 'Butik & Kafe',
    art: 'fv-scallop-awning-top',
    build: (c, th, bg) => {
      const { W, H, p } = c;
      const s = Math.min(W, H);
      return [
        bgLocked(c, bg),
        ...photoCard(c, 'Foto Kafe', th.photo, W * 0.14, H * 0.195, W * 0.72, H * 0.21),
        T(c, 'kicker', W * 0.12, H * 0.425, W * 0.76, H * 0.028, th.kicker, { font: F.grotesk, size: s * 0.026, color: p.secondary, align: 'center', ls: 0.26, weight: '700' }),
        T(c, 'head', W * 0.12, H * 0.46, W * 0.76, H * 0.1, th.head, { font: F.display, size: s * 0.078, style: 'italic', color: p.primary, align: 'center', weight: '700', lh: 1.1, autoShrink: true }),
        R(c, 'oval', W * 0.26, H * 0.575, W * 0.48, H * 0.068, p.accent, { radius: 99 }),
        T(c, 'price', W * 0.26, H * 0.592, W * 0.48, H * 0.035, th.price, { font: F.display, size: s * 0.04, color: '#1B1426', align: 'center', weight: '700' }),
        TBL(c, 'mini-menu', W * 0.14, H * 0.67, W * 0.72, H * 0.19, {
          mode: 'grid',
          sheetName: 'Menu',
          headers: ['Item', 'Harga'],
          rows: th.rows.slice(0, 2),
          headerBgColor: p.secondary,
          headerTextColor: '#FFFFFF',
          borderColor: p.accent,
          stripedBgColor: '#F6F1FC',
          bodyBgColor: '#FFFFFF',
          bodyTextColor: p.ink,
          fontSize: Math.max(8, Math.round(s * 0.046)),
          fontFamily: F.sans,
          textAlign: 'left',
          showHeader: true,
        }),
        T(c, 'foot', W * 0.1, H * 0.914, W * 0.8, H * 0.035, `${th.cta.toUpperCase()}  ·  ${th.contact}`, { font: F.grotesk, size: s * 0.026, color: '#FFFFFF', align: 'center', weight: '700', autoShrink: true }),
      ];
    },
  },
  // 18. Kurva Bukit Berlapis + Foto Hero + Kartu Info
  {
    id: 'hill-waves',
    label: 'Kurva Berlapis',
    art: 'fv-layered-hill-curves',
    build: (c, th, bg, font) => {
      const { W, H, p } = c;
      const s = Math.min(W, H);
      return [
        bgLocked(c, bg),
        ...photoCard(c, 'Foto Destinasi', th.photo, W * 0.08, H * 0.06, W * 0.84, H * 0.25),
        T(c, 'kicker', W * 0.08, H * 0.34, W * 0.84, H * 0.03, th.kicker, { font: F.grotesk, size: s * 0.028, color: p.secondary, weight: '700', ls: 0.22 }),
        T(c, 'head', W * 0.08, H * 0.375, W * 0.84, H * 0.12, th.head, { font, size: s * 0.086, color: p.primary, weight: '700', lh: 1.06, autoShrink: true }),
        R(c, 'info-l', W * 0.08, H * 0.525, W * 0.4, H * 0.16, '#FFFFFF', { stroke: p.secondary, sw: 0.4, radius: 6 }),
        T(c, 'il-t', W * 0.1, H * 0.548, W * 0.36, H * 0.03, 'TANGGAL', { font: F.mono, size: s * 0.022, color: p.secondary, weight: '700', align: 'center' }),
        T(c, 'il-v', W * 0.1, H * 0.585, W * 0.36, H * 0.08, `${th.dayShort} ${th.monthShort}\n2027`, { font: F.condensed, size: s * 0.044, color: p.primary, weight: '700', align: 'center', lh: 1.15 }),
        R(c, 'info-r', W * 0.52, H * 0.525, W * 0.4, H * 0.16, '#FFFFFF', { stroke: p.accent, sw: 0.4, radius: 6 }),
        T(c, 'ir-t', W * 0.54, H * 0.548, W * 0.36, H * 0.03, 'TIKET', { font: F.mono, size: s * 0.022, color: p.accentDeep, weight: '700', align: 'center' }),
        T(c, 'ir-v', W * 0.54, H * 0.59, W * 0.36, H * 0.07, th.price, { font: F.grotesk, size: s * 0.034, color: p.primary, weight: '700', align: 'center', autoShrink: true }),
        T(c, 'pl', W * 0.08, H * 0.71, W * 0.84, H * 0.04, th.place, { font: F.sans, size: s * 0.029, color: p.ink, align: 'center', weight: '600' }),
        T(c, 'cta', W * 0.08, H * 0.905, W * 0.84, H * 0.04, `${th.cta.toUpperCase()}  ·  ${th.contact}`, { font: F.grotesk, size: s * 0.028, color: '#FFFFFF', align: 'center', weight: '700', autoShrink: true }),
      ];
    },
  },
  // 19. Kristal Faset + Foto Hero Atas + Badge Lingkaran
  {
    id: 'crystal-center',
    label: 'Faset Kristal',
    art: 'fv-faceted-crystal-edges',
    build: (c, th, bg, font) => {
      const { W, H, p } = c;
      const s = Math.min(W, H);
      return [
        bgLocked(c, bg),
        ...photoCard(c, 'Foto Kristal', th.photo, W * 0.14, H * 0.09, W * 0.72, H * 0.28),
        R(c, 'circle-hero', W * 0.39, H * 0.31, W * 0.22, W * 0.22, p.primary, { kind: 'circle', stroke: p.accent, sw: 0.9 }),
        T(c, 'circle-txt', W * 0.4, H * 0.31 + W * 0.068, W * 0.2, W * 0.08, th.promoNum, { font: F.condensed, size: s * 0.052, color: p.accent, align: 'center', weight: '700', autoShrink: true }),
        T(c, 'kicker', W * 0.1, H * 0.48, W * 0.8, H * 0.032, th.kicker, { font: F.grotesk, size: s * 0.028, color: p.secondary, align: 'center', ls: 0.24, weight: '700' }),
        T(c, 'head', W * 0.1, H * 0.52, W * 0.8, H * 0.12, th.head, { font, size: s * 0.08, color: p.primary, align: 'center', weight: '700', lh: 1.08, autoShrink: true }),
        T(c, 'sub', W * 0.14, H * 0.65, W * 0.72, H * 0.07, th.sub, { font: F.sans, size: s * 0.031, color: p.muted, align: 'center', lh: 1.45 }),
        T(c, 'dt', W * 0.1, H * 0.735, W * 0.8, H * 0.035, `${th.date} · ${th.place}`, { font: F.grotesk, size: s * 0.026, color: p.ink, align: 'center', weight: '600', autoShrink: true }),
        R(c, 'btn', W * 0.24, H * 0.795, W * 0.52, H * 0.058, p.primary, { radius: 99 }),
        T(c, 'cta', W * 0.24, H * 0.81, W * 0.52, H * 0.03, th.cta, { font: F.grotesk, size: s * 0.031, color: '#FAF8F4', align: 'center', weight: '700' }),
        T(c, 'ct', W * 0.14, H * 0.875, W * 0.72, H * 0.03, th.contact, { font: F.mono, size: s * 0.024, color: p.muted, align: 'center' }),
      ];
    },
  },
  // 20. Konser Halftone Malam + Foto Panggung Atas
  {
    id: 'halftone-night',
    label: 'Halftone Malam',
    art: 'fv-spotlight-halftone-dark',
    darkOnly: true,
    build: (c, th, bg) => {
      const { W, H, p } = c;
      const s = Math.min(W, H);
      const qrS = Math.min(W * 0.17, H * 0.11);
      return [
        bgLocked(c, bg),
        IM(c, 'Foto Panggung', th.photo, 0, 0, W, H * 0.34, 'cover'),
        R(c, 'Scrim Panggung', 0, 0, W, H * 0.34, p.primary, { opacity: 0.52 }),
        T(c, 'kicker', W * 0.08, H * 0.06, W * 0.84, H * 0.032, `●  ${th.kicker}  ●`, { font: F.mono, size: s * 0.028, color: p.accent, align: 'center', ls: 0.24, weight: '700' }),
        T(c, 'head', W * 0.08, H * 0.115, W * 0.84, H * 0.19, th.head.toUpperCase(), { font: F.condensed, size: s * 0.12, color: '#FFFFFF', align: 'center', weight: '700', lh: 0.98, autoShrink: true }),
        R(c, 'pill', W * 0.22, H * 0.39, W * 0.56, H * 0.055, p.accent, { radius: 4 }),
        T(c, 'price', W * 0.22, H * 0.403, W * 0.56, H * 0.03, `${th.dayShort} ${th.monthShort} 2027  ·  ${th.price}`, { font: F.grotesk, size: s * 0.029, color: '#1B1426', align: 'center', weight: '700', autoShrink: true }),
        T(c, 'sub', W * 0.12, H * 0.485, W * 0.76, H * 0.1, th.sub, { font: F.sans, size: s * 0.036, color: '#E8DFF4', align: 'center', lh: 1.55 }),
        T(c, 'bul', W * 0.12, H * 0.62, W * 0.76, H * 0.08, th.bullets.join('   /   '), { font: F.mono, size: s * 0.026, color: p.accent, align: 'center' }),
        T(c, 'place', W * 0.08, H * 0.75, W * 0.62, H * 0.06, `${th.place}\n${th.contact}`, { font: F.sans, size: s * 0.027, color: '#FFFFFF', lh: 1.45 }),
        QR(c, 'qr', W * 0.92 - qrS, H * 0.73, qrS, qrS, undefined, '#3B1D5E'),
        T(c, 'cta', W * 0.08, H * 0.935, W * 0.84, H * 0.038, th.cta.toUpperCase(), { font: F.grotesk, size: s * 0.032, color: p.accent, align: 'center', weight: '700', ls: 0.2 }),
      ];
    },
  },
];

function buildMultiSlides(
  ctx: BuildCtx,
  th: VioletFlyerTheme,
  bgUrl: string,
  coverElements: StudioElement[],
  titleFont: string
): DocumentSlide[] {
  const { W, H, p } = ctx;
  const s = Math.min(W, H);
  const padX = W * 0.09;
  const cw = W * 0.82;
  const fg = p.isDark ? '#F6F2FB' : p.ink;
  const baseBg = () => {
    const el = IM(ctx, 'Latar Slide', bgUrl, 0, 0, W, H, 'cover', 0.22);
    el.locked = true;
    return el;
  };
  return [
    { id: `${ctx.id}-sl-1`, name: 'Slide 1 · Sampul', backgroundColor: p.paper, elements: coverElements },
    {
      id: `${ctx.id}-sl-2`,
      name: 'Slide 2 · Keunggulan',
      backgroundColor: p.paper,
      elements: [
        baseBg(),
        ...photoCard(ctx, 'Foto Highlight', th.photo, padX, H * 0.06, cw, H * 0.22),
        T(ctx, 's2-k', padX, H * 0.305, cw, H * 0.035, 'KEUNGGULAN UTAMA', { font: F.grotesk, size: s * 0.026, weight: '700', color: p.secondary, ls: 0.2 }),
        T(ctx, 's2-h', padX, H * 0.345, cw, H * 0.09, 'Mengapa Ikut Program Ini?', { font: titleFont, size: s * 0.064, weight: '700', color: p.isDark ? p.accent : p.primary }),
        ...th.bullets.flatMap((b, i) => [
          R(ctx, `s2-c-${i}`, padX, H * (0.46 + i * 0.14), cw, H * 0.105, p.isDark ? '#27173B' : '#FFFFFF', { stroke: p.accent, sw: 0.45, radius: 5 }),
          T(ctx, `s2-t-${i}`, padX + 8, H * (0.49 + i * 0.14), cw - 16, H * 0.05, `0${i + 1}   ·   ${b}`, { font: F.grotesk, size: s * 0.036, weight: '700', color: fg }),
        ]),
      ],
    },
    {
      id: `${ctx.id}-sl-3`,
      name: 'Slide 3 · Rincian',
      backgroundColor: p.paper,
      elements: [
        baseBg(),
        T(ctx, 's3-k', padX, H * 0.1, cw, H * 0.04, 'JADWAL & PAKET', { font: F.grotesk, size: s * 0.028, weight: '700', color: p.secondary, ls: 0.2 }),
        T(ctx, 's3-h', padX, H * 0.15, cw, H * 0.1, 'Rincian Lengkap', { font: titleFont, size: s * 0.072, weight: '700', color: p.isDark ? p.accent : p.primary }),
        TBL(ctx, 's3-t', padX, H * 0.29, cw, H * 0.44, {
          mode: 'grid', sheetName: 'Rincian', headers: ['Item', 'Keterangan'], rows: th.rows,
          headerBgColor: p.primary, headerTextColor: '#FFFFFF', borderColor: p.accent,
          stripedBgColor: p.isDark ? '#2C1B44' : '#F4EFFA', bodyBgColor: p.isDark ? '#1E112E' : '#FFFFFF',
          bodyTextColor: fg, fontSize: Math.max(8, Math.round(s * 0.055)), fontFamily: F.sans, textAlign: 'left', showHeader: true,
        }),
      ],
    },
    {
      id: `${ctx.id}-sl-4`,
      name: 'Slide 4 · Daftar & QR',
      backgroundColor: p.paper,
      elements: [
        baseBg(),
        T(ctx, 's4-h', padX, H * 0.2, cw, H * 0.14, th.cta, { font: titleFont, size: s * 0.088, weight: '700', color: p.isDark ? p.accent : p.primary, align: 'center' }),
        QR(ctx, 's4-qr', (W - Math.min(W * 0.34, H * 0.22)) / 2, H * 0.38, Math.min(W * 0.34, H * 0.22), Math.min(W * 0.34, H * 0.22), 'Scan Daftar', p.primary),
        T(ctx, 's4-c', padX, H * 0.68, cw, H * 0.1, `${th.contact}\n${th.place}`, { font: F.sans, size: s * 0.032, color: fg, align: 'center', lh: 1.55 }),
      ],
    },
  ];
}

const FLYER_SIZES = CAT_PRESET.flyer;
const TITLE_FONTS = [F.display, F.grotesk, F.cinzel, F.condensed, F.merri];
const EXTRA_DARK_PALETTES = [
  { id: 'dark-indigo-rose', name: 'Indigo Rose Dark', paper: '#151232', ink: '#F6F2FA', muted: '#C2B7DB', primary: '#2B1F68', secondary: '#7E3AF2', accent: '#E5A99B', accentDeep: '#A86E62', isDark: true },
  { id: 'dark-mulberry-gold', name: 'Mulberry Night Gold', paper: '#220E20', ink: '#FAF2F7', muted: '#D4B4CB', primary: '#4D1847', secondary: '#9E2A83', accent: '#E7C15D', accentDeep: '#AC8626', isDark: true },
  { id: 'dark-grape-mint', name: 'Grape & Mint Dark', paper: '#171026', ink: '#F4F8F6', muted: '#B8C4CC', primary: '#3A1A66', secondary: '#0F766E', accent: '#E0BA58', accentDeep: '#A17E23', isDark: true },
  { id: 'dark-eggplant-silver', name: 'Eggplant Silver', paper: '#1B1124', ink: '#F4F4F8', muted: '#C2BFD1', primary: '#3E2257', secondary: '#6D4294', accent: '#CDD4E3', accentDeep: '#838CA1', isDark: true },
  { id: 'dark-violet-copper', name: 'Violet Copper Dark', paper: '#18102A', ink: '#F8F2EC', muted: '#CEBCD1', primary: '#381C6E', secondary: '#7C3AED', accent: '#D88D63', accentDeep: '#9E5C39', isDark: true },
];

function buildVioletFlyer(index: number): TemplateRecord {
  const archIdx = index % ARCHETYPES.length;
  const variant = Math.floor(index / ARCHETYPES.length);
  const arch = ARCHETYPES[archIdx];

  const darkPalettes = [...ROYAL_VIOLET_PALETTES.filter((pl) => pl.isDark), ...EXTRA_DARK_PALETTES];
  const lightPalettes = ROYAL_VIOLET_PALETTES.filter((pl) => !pl.isDark);
  const pool = arch.darkOnly ? darkPalettes : lightPalettes;
  const palette = arch.darkOnly
    ? pool[(archIdx + variant) % pool.length]
    : pool[(archIdx * 7 + variant) % pool.length];

  const size = FLYER_SIZES[(archIdx + variant) % FLYER_SIZES.length];
  const th = THEMES[(archIdx + variant * 3) % THEMES.length];
  const titleFont = TITLE_FONTS[(archIdx + variant) % TITLE_FONTS.length];
  const num = String(index + 1).padStart(3, '0');
  const id = `violet-flyer-${num}-${arch.id}-${palette.id}`;
  const seed = `vf-${num}-${arch.id}-${palette.id}`;

  const svgW = Math.round(size.w * 4.5);
  const svgH = Math.round(size.h * 4.5);
  const bgUrl = buildVioletFlyerArt(arch.art, svgW, svgH, palette, seed);

  const spec: DocumentSpec = {
    presetId: size.id, presetName: size.name, category: 'flyer',
    widthMm: size.w, heightMm: size.h, unit: 'mm', dpi: 300,
    backgroundColor: palette.paper, bleedMm: 3, orientation: 'portrait',
  };

  const ctx: BuildCtx = {
    W: size.w, H: size.h, p: palette,
    th: { kicker: th.kicker, title: th.head, event: th.date, desc: th.sub, org: th.place, signers: [] },
    id, v: variant, seed, year: 2027,
  };

  const coverElements = arch.build(ctx, th, bgUrl, titleFont, variant);
  const isMultiSlide = variant % 2 === 0;
  const slides = isMultiSlide ? buildMultiSlides(ctx, th, bgUrl, coverElements, titleFont) : undefined;

  return {
    id,
    name: `Ungu Flyer #${num} · ${arch.label} · ${palette.name}${isMultiSlide ? ' (4 Slide)' : ''}`,
    category: 'flyer',
    description: `Koleksi Royal Violet Flyer — ${arch.label} · ${th.head} · ${size.name} · Palet ${palette.name}${isMultiSlide ? ' · 4 slide siap edit.' : '.'}`,
    isSystem: true,
    doc: { spec, elements: coverElements, ...(slides ? { slides } : {}) },
    createdAt: NOW,
    updatedAt: NOW,
  };
}

export const ROYAL_VIOLET_FLYERS_200: TemplateRecord[] = Array.from(
  { length: 200 },
  (_, i) => buildVioletFlyer(i)
);
