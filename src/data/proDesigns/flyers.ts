/**
 * 10 arsitektur flyer/poster PRO. Setiap model punya grid, hierarki, dan
 * perlakuan foto/tipografi sendiri; varian membedakan palet + detail ornamen.
 */
import { StudioElement } from '../../types/studio';
import { buildFlyerArt, FlyerArtKind } from '../../lib/proArt';
import { BuildCtx, F, IM, LN, QR, R, T } from './shared';

export interface FlyerTheme {
  kicker: string;
  head: string;
  sub: string;
  date: string;
  place: string;
  cta: string;
  contact: string;
  price?: string;
  photo: string;
}

const P = {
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

export const FLYER_THEMES: FlyerTheme[] = [
  { kicker: 'WORKSHOP', head: 'Desain Grafis untuk Pemula', sub: 'Belajar langsung dari praktisi, bawa pulang portofolio pertama kamu.', date: 'Sabtu, 14 Februari 2027 · 09.00–15.00', place: 'Ruang Kreatif Kemang, Jakarta Selatan', cta: 'Daftar Sekarang', contact: '@ruangwarna.studio · 0812-3456-7890', price: 'Rp 150.000', photo: P.workshop },
  { kicker: 'SEMINAR NASIONAL', head: 'Masa Depan Kerja di Era AI', sub: 'Tiga pembicara utama membedah skill yang tetap relevan 2030.', date: 'Rabu, 3 Maret 2027 · 08.30–16.00', place: 'Grand Ballroom, Hotel Nusantara', cta: 'Ambil Tiket', contact: 'seminar.ai@forumtech.id', price: 'Rp 250.000', photo: P.conference },
  { kicker: 'PROMO SPESIAL', head: 'Diskon 50% Semua Menu', sub: 'Rayakan ulang tahun ke-5 kami, berlaku untuk dine-in & take away.', date: '1–7 Februari 2027', place: 'Kopi Senja — 3 cabang di Kota Malang', cta: 'Klaim Voucher', contact: '@kopisenja · 0813-2222-1111', price: 'HEMAT', photo: P.coffee },
  { kicker: 'OPEN RECRUITMENT', head: 'Bergabung dengan Tim Kami', sub: 'Kami mencari desainer, copywriter, dan social media specialist.', date: 'Periode lamaran: 5–28 Februari 2027', place: 'Kantor Pusat — Hybrid (Jakarta/Bandung)', cta: 'Kirim Lamaran', contact: 'karier@studionusantara.co.id', photo: P.office },
  { kicker: 'KONSER', head: 'Malam Musik Nusantara', sub: 'Lima penampil, satu panggung, satu malam yang tak akan terlupakan.', date: 'Sabtu, 20 Maret 2027 · 19.00 WIB', place: 'Lapangan Banteng, Jakarta Pusat', cta: 'Beli Tiket', contact: '@malamnusantara · tiket.malamnusantara.id', price: 'Mulai Rp 99.000', photo: P.banner },
  { kicker: 'BAZAR UMKM', head: 'Pasar Kreatif Akhir Pekan', sub: '60 tenant kuliner, kriya, dan fesyen lokal dalam satu lokasi.', date: '21–22 Februari 2027 · 10.00–21.00', place: 'Alun-Alun Kota, Area Car Free Day', cta: 'Info Tenant', contact: '@pasarkreatif.id · 0857-1111-2222', photo: P.coffee },
  { kicker: 'KURSUS INTENSIF', head: 'Bahasa Inggris 30 Hari', sub: 'Kelas kecil maksimal 8 orang, tutor bersertifikat, jadwal fleksibel.', date: 'Batch baru dibuka 1 Maret 2027', place: 'Bright English Center — Dago, Bandung', cta: 'Tes Penempatan Gratis', contact: '0821-3344-5566 · brightenglish.id', price: 'Cicilan 0%', photo: P.campus },
  { kicker: 'NEW LAUNCH', head: 'Serum Glow Nusantara', sub: 'Formula niacinamide 10% + ekstrak centella untuk kulit lembap seharian.', date: 'Tersedia 10 Februari 2027', place: 'Official store & marketplace resmi', cta: 'Diskon Peluncuran 30%', contact: '@glow.nusantara', price: 'Rp 129.000', photo: P.skincare },
  { kicker: 'DIJUAL', head: 'Rumah Minimalis 2 Lantai', sub: '3 KT · 2 KM · carport 2 mobil · dekat akses tol dan sekolah.', date: 'Open house: 15 Februari 2027', place: 'Cluster Harmoni, Sidoarjo', cta: 'Jadwalkan Survei', contact: '0811-2233-4455 · harmoni.property', price: 'Rp 850 jt', photo: P.campus },
  { kicker: 'TRAINING', head: 'Digital Marketing Bootcamp', sub: 'Praktik langsung kelola iklan Meta & TikTok dengan budget riil.', date: '3–5 Maret 2027 · 09.00–17.00', place: 'Co-working Space Merdeka, Surabaya', cta: 'Ambil Kursi', contact: 'hello@akademidigital.id', price: 'Early bird', photo: P.office },
  { kicker: 'DONOR DARAH', head: 'Setetes Darahmu Menyelamatkan', sub: 'Bersama PMI, kami membuka layanan donor keliling seharian.', date: 'Minggu, 28 Februari 2027 · 08.00–14.00', place: 'Balai Desa Sukamaju', cta: 'Daftar Donor', contact: '0822-9988-7766', photo: P.campus },
  { kicker: 'OPEN TRIP', head: 'Bromo Sunrise Trip', sub: '2 hari 1 malam, transportasi, homestay, dan guide lokal included.', date: 'Keberangkatan 12 Maret 2027', place: 'Meeting point: Stasiun Malang', cta: 'Booking Sekarang', contact: '@jalamterus.trip · 0813-5555-6666', price: 'Rp 750.000', photo: P.nature },
  { kicker: 'KELAS FITNESS', head: 'Bentuk Tubuh dalam 8 Minggu', sub: 'Program latihan terukur, pendampingan coach, dan menu makan.', date: 'Mulai 1 Maret 2027 · 3x seminggu', place: 'Studio Fit — Jl. Ahmad Yani 45', cta: 'Coba Kelas Gratis', contact: '0857-9090-1010 · studiofit.id', price: 'Promo member', photo: P.office },
  { kicker: 'KOMUNITAS', head: 'Ngobrol Desain Vol. 12', sub: 'Diskusi santai soal portofolio, klien, dan tarif yang wajar.', date: 'Jumat, 19 Februari 2027 · 19.30', place: 'Kedai Buku Akar, Yogyakarta', cta: 'RSVP Gratis', contact: '@ngobroldesain', photo: P.workshop },
  { kicker: 'PAMERAN', head: 'Eksposisi Kriya Nusantara', sub: 'Karya 40 perajin dari 12 provinsi, kurasi galeri independen.', date: '1–14 Maret 2027 · 10.00–20.00', place: 'Gedung Kesenian, Semarang', cta: 'Kunjungi', contact: 'galeri@kriya.id', photo: P.banner },
  { kicker: 'PELATIHAN K3', head: 'Sertifikasi Ahli K3 Umum', sub: 'Kelas 12 hari, ujian kompetensi, dan sertifikat resmi Kemnaker.', date: 'Batch 8: 5–16 Maret 2027', place: 'Training Center — Bekasi', cta: 'Minta Proposal', contact: 'training@k3indonesia.co.id', price: 'Corporate rate', photo: P.conference },
  { kicker: 'PROMO RAMADHAN', head: 'Paket Bukber Hemat', sub: 'Menu lengkap untuk 4 orang, gratis takjil dan minuman.', date: 'Sepanjang Ramadhan 1448 H', place: 'Resto Rasa Ibu — semua cabang', cta: 'Reservasi', contact: '0812-7777-8888', price: 'Rp 199.000', photo: P.coffee },
  { kicker: 'WISUDA', head: 'Wisuda Periode Maret', sub: 'Informasi toga, undangan, dan sesi foto resmi keluarga.', date: 'Sabtu, 27 Maret 2027 · 08.00', place: 'Auditorium Kampus Utama', cta: 'Unduh Panduan', contact: 'akademik@kampus.ac.id', photo: P.campus },
  { kicker: 'GARAGE SALE', head: 'Barang Preloved Berkualitas', sub: 'Elektronik, buku, dan perabot rumah dengan harga 70% lebih murah.', date: 'Minggu, 22 Februari 2027 · 07.00', place: 'Perum Griya Asri Blok C', cta: 'Lihat Katalog', contact: '0812-1010-2020', photo: P.office },
  { kicker: 'VOLUNTEER', head: 'Relawan Literasi Desa', sub: 'Mengajar membaca 3 bulan, akomodasi dan transport ditanggung.', date: 'Pendaftaran ditutup 10 Maret 2027', place: 'Desa Sumber Rejo, Kab. Malang', cta: 'Daftar Relawan', contact: 'relawan@literasinusa.org', photo: P.nature },
];

export interface FlyerArchetype {
  id: string;
  name: string;
  art: FlyerArtKind;
  build: (ctx: BuildCtx, th: FlyerTheme) => StudioElement[];
}

const bgArt = (c: BuildCtx, art: FlyerArtKind) =>
  IM(c, 'Latar', buildFlyerArt(art, c.p, c.W, c.H, c.seed), 0, 0, c.W, c.H, 'cover');

const dots = (c: BuildCtx, y: number, color: string, w = 0.08) =>
  R(c, 'Aksen Titik', c.W * 0.08, y, c.W * w, Math.min(c.W, c.H) * 0.012, color, { radius: 999 });

export const FLYER_ARCHETYPES: FlyerArchetype[] = [
  {
    id: 'photo-top',
    name: 'Foto Hero Atas',
    art: 'photo-hero',
    build: (c, th) => {
      const { W, H, p } = c;
      return [
        bgArt(c, 'photo-hero'),
        IM(c, 'Foto Utama', th.photo, 0, 0, W, H * 0.52, 'cover'),
        R(c, 'Scrim', 0, H * 0.36, W, H * 0.16, '#000000', { opacity: 0.22 }),
        T(c, 'Kicker', W * 0.08, H * 0.06, W * 0.5, H * 0.03, th.kicker, {
          font: F.grotesk, size: Math.min(W, H) * 0.032, color: '#FFFFFF', ls: 300, weight: '700',
        }),
        T(c, 'Headline', W * 0.08, H * 0.56, W * 0.84, H * 0.14, th.head, {
          font: F.display, size: Math.min(W, H) * 0.105, weight: '700', color: p.primary, lh: 1.1,
        }),
        T(c, 'Sub', W * 0.08, H * 0.71, W * 0.84, H * 0.07, th.sub, {
          font: F.sans, size: Math.min(W, H) * 0.036, color: p.muted, lh: 1.55,
        }),
        LN(c, 'Garis', W * 0.08, H * 0.795, W * 0.3, p.accent, 0.6),
        T(c, 'Tanggal', W * 0.08, H * 0.815, W * 0.84, H * 0.035, th.date, {
          font: F.grotesk, size: Math.min(W, H) * 0.033, weight: '700', color: p.primary,
        }),
        T(c, 'Lokasi', W * 0.08, H * 0.855, W * 0.84, H * 0.03, th.place, {
          font: F.sans, size: Math.min(W, H) * 0.031, color: p.muted,
        }),
        R(c, 'Tombol', W * 0.08, H * 0.9, W * 0.46, H * 0.048, p.primary, { radius: 2 }),
        T(c, 'CTA', W * 0.08, H * 0.911, W * 0.46, H * 0.03, th.cta, {
          align: 'center', font: F.grotesk, size: Math.min(W, H) * 0.032, color: '#FFFFFF', weight: '700', ls: 80,
        }),
        QR(c, 'QR', W * 0.82, H * 0.895, W * 0.13, W * 0.13, undefined, p.primary),
      ];
    },
  },
  {
    id: 'type-poster',
    name: 'Poster Tipografi',
    art: 'type-poster',
    build: (c, th) => {
      const { W, H, p } = c;
      return [
        bgArt(c, 'type-poster'),
        T(c, 'Kicker', W * 0.08, H * 0.1, W * 0.84, H * 0.03, th.kicker, {
          font: F.grotesk, size: Math.min(W, H) * 0.034, color: p.accent, ls: 420, weight: '700',
        }),
        T(c, 'Headline', W * 0.08, H * 0.155, W * 0.86, H * 0.26, th.head.toUpperCase(), {
          font: F.condensed, size: Math.min(W, H) * 0.145, weight: '700', color: '#FFFFFF', lh: 0.98,
        }),
        LN(c, 'Garis', W * 0.08, H * 0.435, W * 0.84, p.accent, 0.5, 0.6),
        T(c, 'Sub', W * 0.08, H * 0.46, W * 0.8, H * 0.09, th.sub, {
          font: F.serif, size: Math.min(W, H) * 0.039, color: '#EDE8DE', lh: 1.6,
        }),
        T(c, 'Tanggal Besar', W * 0.08, H * 0.6, W * 0.84, H * 0.06, th.date, {
          font: F.grotesk, size: Math.min(W, H) * 0.038, weight: '700', color: p.accent,
        }),
        T(c, 'Lokasi', W * 0.08, H * 0.655, W * 0.84, H * 0.05, th.place, {
          font: F.sans, size: Math.min(W, H) * 0.032, color: '#C9C3B6',
        }),
        R(c, 'Blok CTA', W * 0.08, H * 0.84, W * 0.84, H * 0.06, p.accent, { radius: 1 }),
        T(c, 'CTA', W * 0.08, H * 0.851, W * 0.84, H * 0.035, th.cta, {
          align: 'center', font: F.grotesk, size: Math.min(W, H) * 0.036, weight: '700', color: p.primary, ls: 120,
        }),
        T(c, 'Kontak', W * 0.08, H * 0.91, W * 0.84, H * 0.03, th.contact, {
          align: 'center', font: F.mono, size: Math.min(W, H) * 0.026, color: '#9E988C',
        }),
      ];
    },
  },
  {
    id: 'swiss',
    name: 'Swiss Minimal',
    art: 'swiss-minimal',
    build: (c, th) => {
      const { W, H, p } = c;
      return [
        bgArt(c, 'swiss-minimal'),
        T(c, 'Kicker', W * 0.08, H * 0.12, W * 0.5, H * 0.026, th.kicker, {
          font: F.mono, size: Math.min(W, H) * 0.028, color: p.muted, ls: 120,
        }),
        T(c, 'Headline', W * 0.08, H * 0.16, W * 0.84, H * 0.22, th.head, {
          font: F.grotesk, size: Math.min(W, H) * 0.115, weight: '700', color: p.ink, lh: 1.05,
        }),
        LN(c, 'Garis', W * 0.08, H * 0.4, W * 0.84, p.ink, 0.4),
        T(c, 'Sub', W * 0.08, H * 0.43, W * 0.7, H * 0.11, th.sub, {
          font: F.sans, size: Math.min(W, H) * 0.037, color: p.muted, lh: 1.7,
        }),
        T(c, 'Label Tgl', W * 0.08, H * 0.6, W * 0.3, H * 0.022, 'TANGGAL', {
          font: F.mono, size: Math.min(W, H) * 0.024, color: p.muted, ls: 160,
        }),
        T(c, 'Tanggal', W * 0.08, H * 0.625, W * 0.84, H * 0.03, th.date, {
          font: F.sans, size: Math.min(W, H) * 0.032, weight: '600', color: p.ink,
        }),
        T(c, 'Label Lokasi', W * 0.08, H * 0.68, W * 0.3, H * 0.022, 'LOKASI', {
          font: F.mono, size: Math.min(W, H) * 0.024, color: p.muted, ls: 160,
        }),
        T(c, 'Lokasi', W * 0.08, H * 0.705, W * 0.84, H * 0.03, th.place, {
          font: F.sans, size: Math.min(W, H) * 0.031, color: p.ink,
        }),
        T(c, 'CTA', W * 0.08, H * 0.88, W * 0.5, H * 0.03, th.cta.toUpperCase(), {
          font: F.grotesk, size: Math.min(W, H) * 0.033, weight: '700', color: p.primary, ls: 160,
        }),
        T(c, 'Kontak', W * 0.08, H * 0.915, W * 0.84, H * 0.028, th.contact, {
          font: F.mono, size: Math.min(W, H) * 0.025, color: p.muted,
        }),
        QR(c, 'QR', W * 0.76, H * 0.86, W * 0.16, W * 0.16, undefined, p.ink),
      ];
    },
  },
  {
    id: 'glow',
    name: 'Gradient Glow',
    art: 'gradient-glow',
    build: (c, th) => {
      const { W, H, p } = c;
      return [
        bgArt(c, 'gradient-glow'),
        T(c, 'Kicker', W * 0.08, H * 0.09, W * 0.6, H * 0.028, th.kicker, {
          font: F.grotesk, size: Math.min(W, H) * 0.03, color: p.primary, ls: 320, weight: '700',
        }),
        T(c, 'Headline', W * 0.08, H * 0.14, W * 0.84, H * 0.16, th.head, {
          font: F.display, size: Math.min(W, H) * 0.115, weight: '700', color: p.primary, lh: 1.08,
        }),
        T(c, 'Sub', W * 0.08, H * 0.31, W * 0.8, H * 0.08, th.sub, {
          font: F.sans, size: Math.min(W, H) * 0.037, color: p.ink, lh: 1.6,
        }),
        R(c, 'Kartu', W * 0.06, H * 0.68, W * 0.88, H * 0.24, '#FFFFFF', { radius: 3, opacity: 0.92 }),
        R(c, 'Garis Aksen', W * 0.08, H * 0.7, W * 0.16, Math.min(W, H) * 0.008, p.primary, { radius: 9 }),
        T(c, 'Tanggal', W * 0.08, H * 0.735, W * 0.8, H * 0.03, th.date, {
          font: F.grotesk, size: Math.min(W, H) * 0.032, weight: '700', color: p.primary,
        }),
        T(c, 'Lokasi', W * 0.08, H * 0.775, W * 0.8, H * 0.028, th.place, {
          font: F.sans, size: Math.min(W, H) * 0.029, color: p.muted,
        }),
        T(c, 'CTA', W * 0.08, H * 0.83, W * 0.6, H * 0.03, th.cta + ' →', {
          font: F.grotesk, size: Math.min(W, H) * 0.033, weight: '700', color: p.accentDeep,
        }),
        T(c, 'Kontak', W * 0.08, H * 0.87, W * 0.6, H * 0.026, th.contact, {
          font: F.sans, size: Math.min(W, H) * 0.025, color: p.muted,
        }),
        QR(c, 'QR', W * 0.74, H * 0.72, W * 0.16, W * 0.16, undefined, p.primary),
      ];
    },
  },
  {
    id: 'riso',
    name: 'Risograph',
    art: 'riso',
    build: (c, th) => {
      const { W, H, p } = c;
      return [
        bgArt(c, 'riso'),
        T(c, 'Kicker', W * 0.1, H * 0.11, W * 0.6, H * 0.03, th.kicker, {
          font: F.mono, size: Math.min(W, H) * 0.032, color: p.primary, ls: 240, weight: '700',
        }),
        T(c, 'Headline', W * 0.1, H * 0.16, W * 0.8, H * 0.2, th.head, {
          font: F.display, size: Math.min(W, H) * 0.11, weight: '700', color: p.primary, lh: 1.08,
        }),
        T(c, 'Sub', W * 0.1, H * 0.38, W * 0.76, H * 0.09, th.sub, {
          font: F.serif, size: Math.min(W, H) * 0.037, color: p.ink, lh: 1.6,
        }),
        R(c, 'Kotak Info', W * 0.1, H * 0.62, W * 0.8, H * 0.2, '#FFFFFF', { radius: 1, stroke: p.primary, sw: 0.35 }),
        T(c, 'Tanggal', W * 0.13, H * 0.65, W * 0.74, H * 0.03, th.date, {
          font: F.grotesk, size: Math.min(W, H) * 0.031, weight: '700', color: p.primary,
        }),
        T(c, 'Lokasi', W * 0.13, H * 0.69, W * 0.74, H * 0.03, th.place, {
          font: F.sans, size: Math.min(W, H) * 0.029, color: p.muted,
        }),
        T(c, 'CTA', W * 0.13, H * 0.745, W * 0.74, H * 0.03, th.cta, {
          font: F.display, size: Math.min(W, H) * 0.04, weight: '700', style: 'italic', color: p.accentDeep,
        }),
        T(c, 'Kontak', W * 0.1, H * 0.87, W * 0.8, H * 0.03, th.contact, {
          font: F.mono, size: Math.min(W, H) * 0.027, color: p.primary,
        }),
      ];
    },
  },
  {
    id: 'neon',
    name: 'Neon Malam',
    art: 'neon-night',
    build: (c, th) => {
      const { W, H } = c;
      return [
        bgArt(c, 'neon-night'),
        T(c, 'Kicker', W * 0.08, H * 0.1, W * 0.84, H * 0.03, th.kicker, {
          font: F.grotesk, size: Math.min(W, H) * 0.033, color: '#F2C14E', ls: 460, weight: '700',
        }),
        T(c, 'Headline', W * 0.08, H * 0.17, W * 0.84, H * 0.22, th.head.toUpperCase(), {
          font: F.condensed, size: Math.min(W, H) * 0.14, weight: '700', color: '#FFFFFF', lh: 0.98,
        }),
        T(c, 'Sub', W * 0.08, H * 0.42, W * 0.8, H * 0.08, th.sub, {
          font: F.sans, size: Math.min(W, H) * 0.036, color: '#CFC9C2', lh: 1.6,
        }),
        T(c, 'Tanggal', W * 0.08, H * 0.56, W * 0.84, H * 0.035, th.date, {
          font: F.grotesk, size: Math.min(W, H) * 0.034, weight: '700', color: '#F2C14E',
        }),
        T(c, 'Lokasi', W * 0.08, H * 0.61, W * 0.84, H * 0.03, th.place, {
          font: F.sans, size: Math.min(W, H) * 0.031, color: '#A9A29A',
        }),
        R(c, 'Garis Neon', W * 0.08, H * 0.7, W * 0.3, Math.min(W, H) * 0.006, '#F2C14E'),
        T(c, 'CTA', W * 0.08, H * 0.78, W * 0.7, H * 0.04, th.cta.toUpperCase(), {
          font: F.grotesk, size: Math.min(W, H) * 0.038, weight: '700', color: '#FFFFFF', ls: 200,
        }),
        QR(c, 'QR', W * 0.72, H * 0.8, W * 0.18, W * 0.18, undefined, '#FFFFFF'),
        T(c, 'Kontak', W * 0.08, H * 0.9, W * 0.6, H * 0.028, th.contact, {
          font: F.mono, size: Math.min(W, H) * 0.024, color: '#8C857C',
        }),
      ];
    },
  },
  {
    id: 'menu',
    name: 'Menu Kafe',
    art: 'menu',
    build: (c, th) => {
      const { W, H, p } = c;
      return [
        bgArt(c, 'menu'),
        IM(c, 'Foto Bulat', th.photo, W * 0.29, H * 0.08, W * 0.42, W * 0.42, 'cover'),
        T(c, 'Kicker', W * 0.1, H * 0.36, W * 0.8, H * 0.026, th.kicker, {
          align: 'center', font: F.grotesk, size: Math.min(W, H) * 0.03, color: p.secondary, ls: 300,
        }),
        T(c, 'Headline', W * 0.08, H * 0.39, W * 0.84, H * 0.1, th.head, {
          align: 'center', font: F.display, size: Math.min(W, H) * 0.085, weight: '700', style: 'italic', color: p.primary, lh: 1.15,
        }),
        T(c, 'Sub', W * 0.12, H * 0.5, W * 0.76, H * 0.075, th.sub, {
          align: 'center', font: F.serif, size: Math.min(W, H) * 0.035, color: p.muted, lh: 1.6,
        }),
        LN(c, 'Garis Kiri', W * 0.16, H * 0.6, W * 0.2, p.secondary, 0.3, 0.7),
        T(c, 'Harga', W * 0.3, H * 0.585, W * 0.4, H * 0.035, th.price || '', {
          align: 'center', font: F.display, size: Math.min(W, H) * 0.045, weight: '700', color: p.secondary,
        }),
        LN(c, 'Garis Kanan', W * 0.64, H * 0.6, W * 0.2, p.secondary, 0.3, 0.7),
        T(c, 'Tanggal', W * 0.1, H * 0.65, W * 0.8, H * 0.03, th.date, {
          align: 'center', font: F.grotesk, size: Math.min(W, H) * 0.031, weight: '600', color: p.ink,
        }),
        T(c, 'Lokasi', W * 0.1, H * 0.69, W * 0.8, H * 0.03, th.place, {
          align: 'center', font: F.sans, size: Math.min(W, H) * 0.029, color: p.muted,
        }),
        T(c, 'CTA', W * 0.1, H * 0.82, W * 0.8, H * 0.03, th.cta.toUpperCase(), {
          align: 'center', font: F.grotesk, size: Math.min(W, H) * 0.032, weight: '700', color: p.primary, ls: 200,
        }),
        T(c, 'Kontak', W * 0.1, H * 0.87, W * 0.8, H * 0.028, th.contact, {
          align: 'center', font: F.sans, size: Math.min(W, H) * 0.026, color: p.muted,
        }),
        QR(c, 'QR', W * 0.43, H * 0.9, W * 0.14, W * 0.14, undefined, p.primary),
      ];
    },
  },
  {
    id: 'sale',
    name: 'Promo Sale',
    art: 'sale-burst',
    build: (c, th) => {
      const { W, H, p } = c;
      return [
        bgArt(c, 'sale-burst'),
        T(c, 'Kicker', W * 0.08, H * 0.1, W * 0.5, H * 0.03, th.kicker, {
          font: F.grotesk, size: Math.min(W, H) * 0.037, color: '#FFFFFF', ls: 320, weight: '700',
        }),
        T(c, 'Headline', W * 0.08, H * 0.19, W * 0.56, H * 0.2, th.head.toUpperCase(), {
          font: F.condensed, size: Math.min(W, H) * 0.12, weight: '700', color: '#FFFFFF', lh: 1.0,
        }),
        T(c, 'Diskon', W * 0.74, H * 0.09, W * 0.2, H * 0.09, '50%', {
          align: 'center', font: F.grotesk, size: Math.min(W, H) * 0.085, weight: '700', color: p.primary,
        }),
        T(c, 'Sub', W * 0.08, H * 0.42, W * 0.8, H * 0.08, th.sub, {
          font: F.sans, size: Math.min(W, H) * 0.037, color: '#FFFFFF', lh: 1.6,
        }),
        T(c, 'Harga', W * 0.08, H * 0.58, W * 0.4, H * 0.04, th.price || '', {
          font: F.grotesk, size: Math.min(W, H) * 0.042, weight: '700', color: p.accentDeep,
        }),
        T(c, 'Tanggal', W * 0.08, H * 0.66, W * 0.84, H * 0.03, th.date, {
          font: F.grotesk, size: Math.min(W, H) * 0.032, weight: '700', color: p.primary,
        }),
        T(c, 'Lokasi', W * 0.08, H * 0.7, W * 0.84, H * 0.03, th.place, {
          font: F.sans, size: Math.min(W, H) * 0.029, color: p.muted,
        }),
        R(c, 'Tombol', W * 0.08, H * 0.87, W * 0.7, H * 0.055, p.primary, { radius: 1 }),
        T(c, 'CTA', W * 0.08, H * 0.883, W * 0.7, H * 0.03, th.cta.toUpperCase(), {
          align: 'center', font: F.grotesk, size: Math.min(W, H) * 0.034, weight: '700', color: '#FFFFFF', ls: 140,
        }),
        T(c, 'Kontak', W * 0.08, H * 0.94, W * 0.84, H * 0.025, th.contact, {
          align: 'center', font: F.sans, size: Math.min(W, H) * 0.024, color: p.muted,
        }),
      ];
    },
  },
  {
    id: 'corporate',
    name: 'Korporat Bersih',
    art: 'corporate-band',
    build: (c, th) => {
      const { W, H, p } = c;
      return [
        bgArt(c, 'corporate-band'),
        IM(c, 'Foto Band', th.photo, W * 0.06, H * 0.05, W * 0.88, H * 0.33, 'cover'),
        T(c, 'Kicker', W * 0.06, H * 0.4, W * 0.6, H * 0.026, th.kicker, {
          font: F.grotesk, size: Math.min(W, H) * 0.03, color: p.accentDeep, ls: 300, weight: '700',
        }),
        T(c, 'Headline', W * 0.06, H * 0.43, W * 0.88, H * 0.12, th.head, {
          font: F.display, size: Math.min(W, H) * 0.09, weight: '700', color: p.primary, lh: 1.12,
        }),
        T(c, 'Sub', W * 0.06, H * 0.56, W * 0.88, H * 0.07, th.sub, {
          font: F.sans, size: Math.min(W, H) * 0.035, color: p.muted, lh: 1.6,
        }),
        LN(c, 'Garis', W * 0.06, H * 0.66, W * 0.88, p.accent, 0.4, 0.8),
        T(c, 'Tanggal', W * 0.06, H * 0.68, W * 0.6, H * 0.03, th.date, {
          font: F.sans, size: Math.min(W, H) * 0.031, weight: '600', color: p.ink,
        }),
        T(c, 'Lokasi', W * 0.06, H * 0.715, W * 0.6, H * 0.03, th.place, {
          font: F.sans, size: Math.min(W, H) * 0.029, color: p.muted,
        }),
        R(c, 'Blok CTA', W * 0.06, H * 0.85, W * 0.6, H * 0.06, p.primary, { radius: 1 }),
        T(c, 'CTA', W * 0.06, H * 0.864, W * 0.6, H * 0.032, th.cta, {
          align: 'center', font: F.grotesk, size: Math.min(W, H) * 0.032, weight: '700', color: '#FFFFFF',
        }),
        T(c, 'Kontak', W * 0.06, H * 0.925, W * 0.6, H * 0.026, th.contact, {
          font: F.sans, size: Math.min(W, H) * 0.025, color: p.muted,
        }),
        QR(c, 'QR', W * 0.75, H * 0.83, W * 0.18, W * 0.18, undefined, p.primary),
      ];
    },
  },
  {
    id: 'editorial',
    name: 'Editorial Foto',
    art: 'beauty',
    build: (c, th) => {
      const { W, H, p } = c;
      return [
        bgArt(c, 'beauty'),
        IM(c, 'Foto Editorial', th.photo, 0, 0, W, H * 0.46, 'cover'),
        R(c, 'Gradasi', 0, H * 0.36, W, H * 0.1, p.primary, { opacity: 0.18 }),
        T(c, 'Kicker', W * 0.08, H * 0.49, W * 0.7, H * 0.026, th.kicker, {
          font: F.grotesk, size: Math.min(W, H) * 0.03, color: p.secondary, ls: 340, weight: '700',
        }),
        T(c, 'Headline', W * 0.08, H * 0.52, W * 0.84, H * 0.12, th.head, {
          font: F.display, size: Math.min(W, H) * 0.098, weight: '700', color: p.primary, lh: 1.1,
        }),
        T(c, 'Sub', W * 0.08, H * 0.645, W * 0.84, H * 0.075, th.sub, {
          font: F.serif, size: Math.min(W, H) * 0.035, color: p.muted, lh: 1.6,
        }),
        T(c, 'Harga', W * 0.08, H * 0.73, W * 0.5, H * 0.04, th.price || '', {
          font: F.display, size: Math.min(W, H) * 0.05, weight: '700', color: p.primary,
        }),
        T(c, 'Tanggal', W * 0.08, H * 0.78, W * 0.8, H * 0.028, th.date, {
          font: F.sans, size: Math.min(W, H) * 0.029, color: p.ink,
        }),
        T(c, 'CTA', W * 0.08, H * 0.86, W * 0.8, H * 0.03, th.cta.toUpperCase(), {
          font: F.grotesk, size: Math.min(W, H) * 0.032, weight: '700', color: p.primary, ls: 180,
        }),
        LN(c, 'Garis CTA', W * 0.08, H * 0.9, W * 0.3, p.primary, 0.5),
        T(c, 'Kontak', W * 0.08, H * 0.93, W * 0.8, H * 0.026, th.contact, {
          font: F.sans, size: Math.min(W, H) * 0.025, color: p.muted,
        }),
      ];
    },
  },
];
