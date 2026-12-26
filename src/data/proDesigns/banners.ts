/**
 * 10 arsitektur banner PRO (X-banner, roll-up, spanduk, web banner).
 * Layout otomatis menyesuaikan orientasi: vertikal (X-banner/roll-up)
 * vs horizontal (spanduk/web) — bukan skala paksa.
 */
import { StudioElement } from '../../types/studio';
import { BannerArtKind, buildBannerArt } from '../../lib/proArt';
import { BuildCtx, F, IM, LN, QR, R, T } from './shared';

export interface BannerTheme {
  kicker: string;
  head: string;
  sub: string;
  bullets: string[];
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
};

export const BANNER_THEMES: BannerTheme[] = [
  { kicker: 'SEMINAR NASIONAL', head: 'Masa Depan Kerja di Era AI', sub: 'Bekali diri dengan skill yang dicari industri 2030.', bullets: ['3 pembicara utama', 'Sertifikat resmi', 'Networking session'], date: 'Rabu, 3 Maret 2027', place: 'Grand Ballroom Hotel Nusantara', cta: 'Daftar Sekarang', contact: 'seminar.ai@forumtech.id · 0812-3456-7890', price: 'Rp 250.000', photo: P.conference },
  { kicker: 'PROMO SPESIAL', head: 'Diskon 50% Semua Menu', sub: 'Rayakan ulang tahun ke-5, hemat untuk semua pesanan.', bullets: ['Dine-in & take away', 'Berlaku semua cabang', 'Min. transaksi 50rb'], date: '1–7 Februari 2027', place: 'Kopi Senja — 3 cabang Malang', cta: 'Klaim Voucher', contact: '@kopisenja · 0813-2222-1111', price: 'HEMAT', photo: P.coffee },
  { kicker: 'PENERIMAAN SISWA BARU', head: 'PPDB 2027/2028 Dibuka', sub: 'Kurikulum merdeka, kelas kecil, dan pembinaan karakter.', bullets: ['Akreditasi A', 'Program bilingual', 'Beasiswa prestasi'], date: 'Gelombang 1: 1 Feb – 31 Mar 2027', place: 'Kampus Cahaya Bangsa, Kediri', cta: 'Daftar Online', contact: 'ppdb@cahayabangsa.sch.id · 0812-1111-2222', photo: P.campus },
  { kicker: 'NEW LAUNCH', head: 'Serum Glow Nusantara', sub: 'Niacinamide 10% + centella untuk kulit lembap seharian.', bullets: ['BPOM terdaftar', 'Cruelty free', 'Cocok semua tipe kulit'], date: 'Tersedia 10 Februari 2027', place: 'Official store & marketplace', cta: 'Diskon 30%', contact: '@glow.nusantara', price: 'Rp 129.000', photo: P.skincare },
  { kicker: 'FESTIVAL', head: 'Pasar Kreatif Akhir Pekan', sub: '60 tenant kuliner, kriya, dan fesyen lokal.', bullets: ['Live music', 'Workshop gratis', 'Area anak'], date: '21–22 Februari 2027 · 10.00–21.00', place: 'Alun-Alun Kota', cta: 'Info Tenant', contact: '@pasarkreatif.id', photo: P.banner },
  { kicker: 'OPEN RECRUITMENT', head: 'Kami Mencari Talenta Baru', sub: 'Desainer, copywriter, dan social media specialist.', bullets: ['Hybrid working', 'Asuransi kesehatan', 'Jenjang karier jelas'], date: '5–28 Februari 2027', place: 'Jakarta · Bandung', cta: 'Kirim Lamaran', contact: 'karier@studionusantara.co.id', photo: P.office },
  { kicker: 'KURSUS INTENSIF', head: 'Bahasa Inggris 30 Hari', sub: 'Kelas kecil, tutor bersertifikat, jadwal fleksibel.', bullets: ['Maks. 8 murid', 'Tes penempatan gratis', 'Sertifikat'], date: 'Batch baru 1 Maret 2027', place: 'Bright English Center, Bandung', cta: 'Konsultasi Gratis', contact: '0821-3344-5566', photo: P.campus },
  { kicker: 'WISUDA', head: 'Selamat Wisuda Periode Maret', sub: 'Informasi toga, undangan, dan sesi foto keluarga.', bullets: ['Gladi bersih 26 Maret', 'Live streaming', 'Foto resmi'], date: 'Sabtu, 27 Maret 2027 · 08.00', place: 'Auditorium Kampus Utama', cta: 'Unduh Panduan', contact: 'akademik@kampus.ac.id', photo: P.campus },
  { kicker: 'TRAINING K3', head: 'Sertifikasi Ahli K3 Umum', sub: 'Kelas 12 hari, ujian kompetensi, sertifikat Kemnaker.', bullets: ['Instruktur bersertifikat', 'Modul lengkap', 'Batch bulanan'], date: 'Batch 8: 5–16 Maret 2027', place: 'Training Center Bekasi', cta: 'Minta Proposal', contact: 'training@k3indonesia.co.id', photo: P.conference },
  { kicker: 'OPEN TRIP', head: 'Bromo Sunrise Trip', sub: '2 hari 1 malam, transport, homestay, dan guide lokal.', bullets: ['Jeep 4x4', 'Guide lokal', 'Dokumentasi'], date: 'Keberangkatan 12 Maret 2027', place: 'Meeting point Stasiun Malang', cta: 'Booking Sekarang', contact: '@jalamterus.trip', price: 'Rp 750.000', photo: P.nature },
  { kicker: 'GRAND OPENING', head: 'Cabang Baru di Sidoarjo', sub: 'Promo pembukaan selama dua minggu penuh.', bullets: ['Buy 1 get 1', 'Doorprize harian', 'Free consultation'], date: '15–28 Februari 2027', place: 'Ruko Gateway Blok A-12', cta: 'Kunjungi', contact: '0812-9090-1010', photo: P.office },
  { kicker: 'PAMERAN', head: 'Eksposisi Kriya Nusantara', sub: 'Karya 40 perajin dari 12 provinsi.', bullets: ['Kurasi galeri', 'Talkshow perajin', 'Workshop tenun'], date: '1–14 Maret 2027', place: 'Gedung Kesenian Semarang', cta: 'Kunjungi', contact: 'galeri@kriya.id', photo: P.banner },
  { kicker: 'DONOR DARAH', head: 'Setetes Darahmu Menyelamatkan', sub: 'Layanan donor keliling bersama PMI.', bullets: ['Cek kesehatan gratis', 'Snack & souvenir', 'Durasi 15 menit'], date: 'Minggu, 28 Februari 2027', place: 'Balai Desa Sukamaju', cta: 'Daftar Donor', contact: '0822-9988-7766', photo: P.campus },
  { kicker: 'KELAS FITNESS', head: 'Bentuk Tubuh 8 Minggu', sub: 'Program terukur dengan pendampingan coach.', bullets: ['Body check', 'Menu makan', 'Kelas grup'], date: 'Mulai 1 Maret 2027', place: 'Studio Fit — Jl. Ahmad Yani 45', cta: 'Coba Gratis', contact: '0857-9090-1010', price: 'Promo member', photo: P.office },
  { kicker: 'PROMO RAMADHAN', head: 'Paket Bukber Hemat', sub: 'Menu lengkap untuk 4 orang, gratis takjil.', bullets: ['Porsi besar', 'Gratis minuman', 'Reservasi online'], date: 'Sepanjang Ramadhan 1448 H', place: 'Resto Rasa Ibu — semua cabang', cta: 'Reservasi', contact: '0812-7777-8888', price: 'Rp 199.000', photo: P.coffee },
  { kicker: 'WEBINAR GRATIS', head: 'Digital Marketing 101', sub: 'Belajar dasar iklan Meta dan TikTok Ads.', bullets: ['E-sertifikat', 'Rekaman sesi', 'Q&A langsung'], date: 'Kamis, 18 Februari 2027 · 19.00', place: 'Zoom Meeting (online)', cta: 'Daftar Gratis', contact: 'hello@akademidigital.id', photo: P.office },
  { kicker: 'BAZAR UMKM', head: 'Pasar Kreatif Ramadan', sub: 'Kuliner, fesyen, dan kriya lokal.', bullets: ['80 tenant', 'Takjil gratis', 'Parkir luas'], date: '10–20 Maret 2027', place: 'Lapangan Kecamatan Kota', cta: 'Info Tenant', contact: '@bazarumkm.id', photo: P.coffee },
  { kicker: 'LAUNCHING', head: 'Aplikasi Baru Kami', sub: 'Lebih cepat, lebih ringan, lebih aman.', bullets: ['Gratis 3 bulan', 'Tanpa iklan', 'Mode offline'], date: 'Rilis 1 Maret 2027', place: 'Google Play & App Store', cta: 'Unduh Sekarang', contact: 'support@aplikasi.id', photo: P.office },
  { kicker: 'PENGHARGAAN', head: 'Apresiasi Mitra Terbaik', sub: 'Malam penghargaan tahunan mitra jaringan.', bullets: ['Gala dinner', 'Doorprize', 'Penghargaan mitra'], date: 'Sabtu, 20 Maret 2027 · 18.00', place: 'Ballroom Hotel Grand City', cta: 'Konfirmasi Hadir', contact: 'partner@perusahaan.co.id', photo: P.conference },
  { kicker: 'EDUKASI PAJAK', head: 'Lapor SPT Lebih Mudah', sub: 'Pendampingan gratis untuk wajib pajak pribadi.', bullets: ['Konsultasi gratis', 'E-filing assist', 'Slot terbatas'], date: 'Setiap Sabtu, Februari 2027', place: 'Kantor Konsultan Pajak Sentosa', cta: 'Buat Jadwal', contact: '0813-4455-6677', photo: P.office },
];

export interface BannerArchetype {
  id: string;
  name: string;
  art: BannerArtKind;
  build: (ctx: BuildCtx, th: BannerTheme) => StudioElement[];
}

const bgArt = (c: BuildCtx, art: BannerArtKind) =>
  IM(c, 'Latar', buildBannerArt(art, c.p, c.W, c.H, c.seed), 0, 0, c.W, c.H, 'cover');

const isVertical = (c: BuildCtx) => c.H / c.W > 1.4;
const isWide = (c: BuildCtx) => c.W / c.H > 2;

/** Skala huruf dasar: pakai sisi terpendek supaya konsisten di semua ukuran cetak */
const u = (c: BuildCtx) => Math.min(c.W, c.H);

export const BANNER_ARCHETYPES: BannerArchetype[] = [
  {
    id: 'hero',
    name: 'Foto Hero',
    art: 'hero-photo',
    build: (c, th) => {
      const { W, H, p } = c;
      const s = u(c);
      if (isWide(c)) {
        return [
          bgArt(c, 'hero-photo'),
          IM(c, 'Foto Hero', th.photo, W * 0.6, 0, W * 0.4, H, 'cover'),
          T(c, 'Kicker', W * 0.06, H * 0.12, W * 0.5, H * 0.12, th.kicker, { font: F.grotesk, size: s * 0.034, color: p.accentDeep, ls: 300, weight: '700' }),
          T(c, 'Headline', W * 0.06, H * 0.26, W * 0.5, H * 0.34, th.head, { font: F.display, size: s * 0.1, weight: '700', color: p.primary, lh: 1.08 }),
          T(c, 'Sub', W * 0.06, H * 0.62, W * 0.48, H * 0.12, th.sub, { font: F.sans, size: s * 0.036, color: p.muted, lh: 1.5 }),
          T(c, 'Date', W * 0.06, H * 0.78, W * 0.48, H * 0.1, th.date + '  ·  ' + th.place, { font: F.sans, size: s * 0.032, color: p.ink, weight: '600' }),
          R(c, 'Tombol', W * 0.06, H * 0.82, W * 0.2, H * 0.12, p.primary, { radius: 2 }),
          T(c, 'CTA', W * 0.06, H * 0.845, W * 0.2, H * 0.07, th.cta, { align: 'center', font: F.grotesk, size: s * 0.034, color: '#FFFFFF', weight: '700' }),
        ];
      }
      return [
        bgArt(c, 'hero-photo'),
        IM(c, 'Foto Hero', th.photo, 0, 0, W, H * 0.55, 'cover'),
        T(c, 'Kicker', W * 0.08, H * 0.05, W * 0.84, H * 0.03, th.kicker, { font: F.grotesk, size: s * 0.032, color: '#FFFFFF', ls: 360, weight: '700' }),
        T(c, 'Headline', W * 0.08, H * 0.58, W * 0.84, H * 0.12, th.head, { font: F.display, size: s * 0.085, weight: '700', color: p.primary, lh: 1.1 }),
        T(c, 'Sub', W * 0.08, H * 0.71, W * 0.84, H * 0.06, th.sub, { font: F.sans, size: s * 0.033, color: p.muted, lh: 1.55 }),
        R(c, 'Garis', W * 0.08, H * 0.785, W * 0.2, s * 0.004, p.accent),
        T(c, 'Date', W * 0.08, H * 0.8, W * 0.84, H * 0.03, th.date, { font: F.grotesk, size: s * 0.033, weight: '700', color: p.primary }),
        T(c, 'Place', W * 0.08, H * 0.835, W * 0.84, H * 0.03, th.place, { font: F.sans, size: s * 0.03, color: p.muted }),
        R(c, 'Tombol', W * 0.08, H * 0.89, W * 0.5, H * 0.045, p.primary),
        T(c, 'CTA', W * 0.08, H * 0.9, W * 0.5, H * 0.03, th.cta, { align: 'center', font: F.grotesk, size: s * 0.031, color: '#FFFFFF', weight: '700' }),
        QR(c, 'QR', W * 0.76, H * 0.87, W * 0.16, W * 0.16, undefined, p.primary),
      ];
    },
  },
  {
    id: 'diagonal',
    name: 'Split Diagonal',
    art: 'diagonal',
    build: (c, th) => {
      const { W, H, p } = c;
      const s = u(c);
      const wide = isWide(c);
      return [
        bgArt(c, 'diagonal'),
        T(c, 'Kicker', W * 0.08, wide ? H * 0.12 : H * 0.15, W * 0.84, H * 0.035, th.kicker, { font: F.grotesk, size: s * 0.034, color: '#FFFFFF', ls: 380, weight: '700' }),
        T(c, 'Headline', W * 0.08, wide ? H * 0.24 : H * 0.2, wide ? W * 0.5 : W * 0.84, wide ? H * 0.4 : H * 0.16, th.head, { font: F.condensed, size: s * (wide ? 0.115 : 0.14), weight: '700', color: '#FFFFFF', lh: 0.98 }),
        T(c, 'Sub', W * 0.08, wide ? H * 0.68 : H * 0.37, wide ? W * 0.44 : W * 0.8, H * 0.1, th.sub, { font: F.sans, size: s * 0.034, color: p.isDark ? '#E8E2D6' : '#F3EFE6', lh: 1.55 }),
        T(c, 'Bullets', W * 0.08, wide ? H * 0.6 : H * 0.49, W * 0.6, H * 0.08, th.bullets.map((b) => '•  ' + b).join('\n'), { font: F.sans, size: s * 0.03, color: p.isDark ? '#F3EFE6' : '#EDE7DA', lh: 1.6 }),
        T(c, 'Date', W * 0.08, H * 0.72, W * 0.84, H * 0.03, th.date, { font: F.grotesk, size: s * 0.033, weight: '700', color: p.accent }),
        T(c, 'Place', W * 0.08, H * 0.765, W * 0.84, H * 0.03, th.place, { font: F.sans, size: s * 0.03, color: p.muted }),
        T(c, 'CTA', W * 0.08, H * 0.88, W * 0.8, H * 0.04, th.cta.toUpperCase(), { font: F.grotesk, size: s * 0.036, weight: '700', color: p.primary, ls: 180 }),
        T(c, 'Contact', W * 0.08, H * 0.93, W * 0.84, H * 0.028, th.contact, { font: F.sans, size: s * 0.026, color: p.muted }),
      ];
    },
  },
  {
    id: 'bigtype',
    name: 'Tipografi Besar',
    art: 'big-type',
    build: (c, th) => {
      const { W, H, p } = c;
      const s = u(c);
      const wide = isWide(c);
      return [
        bgArt(c, 'big-type'),
        T(c, 'Kicker', W * 0.07, H * 0.08, W * 0.86, H * 0.03, th.kicker, { font: F.grotesk, size: s * 0.032, color: p.accent, ls: 420, weight: '700' }),
        T(c, 'Headline', W * 0.07, wide ? H * 0.2 : H * 0.14, W * 0.86, wide ? H * 0.42 : H * 0.24, th.head.toUpperCase(), { font: F.condensed, size: s * (wide ? 0.16 : 0.155), weight: '700', color: '#FFFFFF', lh: 0.95 }),
        LN(c, 'Garis', W * 0.07, wide ? H * 0.66 : H * 0.42, W * 0.86, p.accent, s * 0.003, 0.8),
        T(c, 'Sub', W * 0.07, wide ? H * 0.7 : H * 0.45, W * 0.86, H * 0.08, th.sub, { font: F.serif, size: s * 0.036, color: '#EDE7DA', lh: 1.55 }),
        T(c, 'Bullets', W * 0.07, H * 0.56, W * 0.86, H * 0.08, th.bullets.map((b) => '· ' + b).join('   '), { font: F.sans, size: s * 0.028, color: '#C9C3B6' }),
        T(c, 'Date', W * 0.07, H * 0.78, W * 0.86, H * 0.035, th.date, { font: F.grotesk, size: s * 0.034, weight: '700', color: p.accent }),
        T(c, 'Place', W * 0.07, H * 0.825, W * 0.86, H * 0.03, th.place, { font: F.sans, size: s * 0.03, color: '#A9A29A' }),
        T(c, 'CTA', W * 0.07, H * 0.9, W * 0.86, H * 0.04, th.cta.toUpperCase() + '  →', { font: F.grotesk, size: s * 0.036, weight: '700', color: '#FFFFFF', ls: 160 }),
      ];
    },
  },
  {
    id: 'mosaic',
    name: 'Mosaik Kolase',
    art: 'mosaic',
    build: (c, th) => {
      const { W, H, p } = c;
      const s = u(c);
      const wide = isWide(c);
      return [
        bgArt(c, 'mosaic'),
        IM(c, 'Foto 1', th.photo, W * 0.55, H * 0.1, wide ? W * 0.38 : W * 0.35, H * 0.3, 'cover'),
        T(c, 'Kicker', W * 0.08, H * 0.1, W * 0.45, H * 0.03, th.kicker, { font: F.mono, size: s * 0.03, color: p.secondary, ls: 200 }),
        T(c, 'Headline', W * 0.08, H * 0.15, wide ? W * 0.44 : W * 0.8, wide ? H * 0.42 : H * 0.18, th.head, { font: F.display, size: s * (wide ? 0.095 : 0.1), weight: '700', color: p.ink, lh: 1.08 }),
        T(c, 'Sub', W * 0.08, wide ? H * 0.62 : H * 0.35, wide ? W * 0.42 : W * 0.8, H * 0.08, th.sub, { font: F.sans, size: s * 0.033, color: p.muted, lh: 1.55 }),
        R(c, 'Kotak Info', W * 0.08, wide ? H * 0.74 : H * 0.52, wide ? W * 0.5 : W * 0.84, wide ? H * 0.2 : H * 0.26, '#FFFFFF', { stroke: p.primary, sw: 0.3, opacity: 0.95 }),
        T(c, 'Date', W * 0.1, wide ? H * 0.77 : H * 0.55, W * 0.4, H * 0.03, th.date, { font: F.grotesk, size: s * 0.03, weight: '700', color: p.primary }),
        T(c, 'Place', W * 0.1, wide ? H * 0.82 : H * 0.6, W * 0.4, H * 0.03, th.place, { font: F.sans, size: s * 0.028, color: p.muted }),
        T(c, 'Bullets', W * 0.1, wide ? H * 0.87 : H * 0.65, W * 0.4, H * 0.06, th.bullets.join(' · '), { font: F.sans, size: s * 0.026, color: p.muted }),
        T(c, 'CTA', W * 0.08, H * 0.9, W * 0.6, H * 0.04, th.cta, { font: F.grotesk, size: s * 0.033, weight: '700', color: p.accentDeep }),
        T(c, 'Contact', W * 0.08, H * 0.95, W * 0.84, H * 0.025, th.contact, { font: F.mono, size: s * 0.024, color: p.muted }),
      ];
    },
  },
  {
    id: 'mesh',
    name: 'Gradient Mesh',
    art: 'mesh',
    build: (c, th) => {
      const { W, H, p } = c;
      const s = u(c);
      return [
        bgArt(c, 'mesh'),
        T(c, 'Kicker', W * 0.08, H * 0.1, W * 0.84, H * 0.03, th.kicker, { font: F.grotesk, size: s * 0.032, color: p.accentDeep, ls: 340, weight: '700' }),
        T(c, 'Headline', W * 0.08, H * 0.15, W * 0.84, H * 0.16, th.head, { font: F.display, size: s * 0.095, weight: '700', color: p.primary, lh: 1.08 }),
        T(c, 'Sub', W * 0.08, H * 0.33, W * 0.84, H * 0.07, th.sub, { font: F.sans, size: s * 0.034, color: p.muted, lh: 1.55 }),
        T(c, 'Date', W * 0.08, H * 0.55, W * 0.84, H * 0.035, th.date, { font: F.grotesk, size: s * 0.033, weight: '700', color: p.primary }),
        T(c, 'Place', W * 0.08, H * 0.6, W * 0.84, H * 0.03, th.place, { font: F.sans, size: s * 0.03, color: p.muted }),
        R(c, 'Pil CTA', W * 0.08, H * 0.86, W * 0.6, H * 0.055, p.primary, { radius: 99 }),
        T(c, 'CTA', W * 0.08, H * 0.875, W * 0.6, H * 0.03, th.cta, { align: 'center', font: F.grotesk, size: s * 0.032, color: '#FFFFFF', weight: '700' }),
        QR(c, 'QR', W * 0.74, H * 0.84, W * 0.18, W * 0.18, undefined, p.primary),
        T(c, 'Contact', W * 0.08, H * 0.95, W * 0.84, H * 0.025, th.contact, { font: F.sans, size: s * 0.024, color: p.muted }),
      ];
    },
  },
  {
    id: 'retail',
    name: 'Retail Promo',
    art: 'retail',
    build: (c, th) => {
      const { W, H, p } = c;
      const s = u(c);
      const wide = isWide(c);
      return [
        bgArt(c, 'retail'),
        T(c, 'Kicker', W * 0.08, H * 0.1, W * 0.3, H * 0.03, th.kicker, { font: F.grotesk, size: s * 0.032, color: p.accent, ls: 300, weight: '700' }),
        T(c, 'Disc', W * 0.68, H * 0.08, W * 0.24, H * 0.1, '50%', { align: 'center', font: F.grotesk, size: s * 0.075, weight: '700', color: p.primary }),
        T(c, 'Headline', wide ? W * 0.4 : W * 0.08, wide ? H * 0.22 : H * 0.16, wide ? W * 0.46 : W * 0.84, H * 0.16, th.head, { font: F.condensed, size: s * (wide ? 0.1 : 0.115), weight: '700', color: p.primary, lh: 1.0 }),
        T(c, 'Sub', W * 0.08, wide ? H * 0.5 : H * 0.36, wide ? W * 0.84 : W * 0.8, H * 0.07, th.sub, { font: F.sans, size: s * 0.033, color: p.muted, lh: 1.55 }),
        T(c, 'Price', W * 0.08, H * 0.58, W * 0.5, H * 0.04, th.price || '', { font: F.grotesk, size: s * 0.045, weight: '700', color: p.accentDeep }),
        T(c, 'Bullets', W * 0.08, H * 0.64, W * 0.84, H * 0.06, th.bullets.map((b) => '✓ ' + b).join('\n'), { font: F.sans, size: s * 0.028, color: p.ink, lh: 1.6 }),
        T(c, 'Date', W * 0.08, H * 0.78, W * 0.84, H * 0.03, th.date, { font: F.grotesk, size: s * 0.032, weight: '700', color: p.primary }),
        T(c, 'Place', W * 0.08, H * 0.825, W * 0.84, H * 0.03, th.place, { font: F.sans, size: s * 0.029, color: p.muted }),
        R(c, 'Tombol', W * 0.08, H * 0.89, W * 0.6, H * 0.05, p.primary),
        T(c, 'CTA', W * 0.08, H * 0.903, W * 0.6, H * 0.03, th.cta.toUpperCase(), { align: 'center', font: F.grotesk, size: s * 0.032, weight: '700', color: '#FFFFFF', ls: 120 }),
      ];
    },
  },
  {
    id: 'stage',
    name: 'Panggung Event',
    art: 'stage',
    build: (c, th) => {
      const { W, H } = c;
      const s = u(c);
      const wide = isWide(c);
      return [
        bgArt(c, 'stage'),
        T(c, 'Kicker', W * 0.08, H * 0.1, W * 0.84, H * 0.03, th.kicker, { align: 'center', font: F.grotesk, size: s * 0.033, color: '#F2C14E', ls: 520, weight: '700' }),
        T(c, 'Headline', W * 0.06, wide ? H * 0.2 : H * 0.15, W * 0.88, wide ? H * 0.36 : H * 0.2, th.head.toUpperCase(), { align: 'center', font: F.condensed, size: s * (wide ? 0.14 : 0.135), weight: '700', color: '#FFFFFF', lh: 0.98 }),
        T(c, 'Sub', W * 0.1, wide ? H * 0.6 : H * 0.38, W * 0.8, H * 0.07, th.sub, { align: 'center', font: F.sans, size: s * 0.034, color: '#CFC9C2', lh: 1.55 }),
        T(c, 'Date', W * 0.08, H * 0.62, W * 0.84, H * 0.035, th.date, { align: 'center', font: F.grotesk, size: s * 0.034, weight: '700', color: '#FFFFFF' }),
        T(c, 'Place', W * 0.08, H * 0.665, W * 0.84, H * 0.03, th.place, { align: 'center', font: F.sans, size: s * 0.03, color: '#A9A29A' }),
        R(c, 'Tombol', W * 0.28, H * 0.86, W * 0.44, H * 0.05, '#F2C14E', { radius: 99 }),
        T(c, 'CTA', W * 0.28, H * 0.872, W * 0.44, H * 0.03, th.cta.toUpperCase(), { align: 'center', font: F.grotesk, size: s * 0.03, weight: '700', color: '#111111', ls: 140 }),
        T(c, 'Contact', W * 0.08, H * 0.94, W * 0.84, H * 0.025, th.contact, { align: 'center', font: F.mono, size: s * 0.024, color: '#8C857C' }),
      ];
    },
  },
  {
    id: 'corporate',
    name: 'Korporat Formal',
    art: 'corporate',
    build: (c, th) => {
      const { W, H, p } = c;
      const s = u(c);
      const wide = isWide(c);
      return [
        bgArt(c, 'corporate'),
        T(c, 'Kicker', W * 0.07, H * (wide ? 0.06 : 0.09), W * 0.5, H * 0.03, th.kicker, { font: F.grotesk, size: s * 0.03, color: p.accent, ls: 320, weight: '700' }),
        T(c, 'Headline', W * 0.07, wide ? H * 0.16 : H * 0.13, wide ? W * 0.5 : W * 0.86, wide ? H * 0.4 : H * 0.16, th.head, { font: F.display, size: s * (wide ? 0.085 : 0.09), weight: '700', color: p.primary, lh: 1.1 }),
        T(c, 'Sub', W * 0.07, wide ? H * 0.62 : H * 0.31, wide ? W * 0.46 : W * 0.86, H * 0.08, th.sub, { font: F.sans, size: s * 0.032, color: p.muted, lh: 1.55 }),
        R(c, 'Panel Info', wide ? W * 0.6 : W * 0.07, wide ? H * 0.14 : H * 0.44, wide ? W * 0.34 : W * 0.86, wide ? H * 0.7 : H * 0.34, p.paper, { stroke: p.accent, sw: s * 0.002 }),
        T(c, 'Date', wide ? W * 0.63 : W * 0.1, wide ? H * 0.2 : H * 0.48, W * 0.3, H * 0.03, th.date, { font: F.grotesk, size: s * 0.03, weight: '700', color: p.primary }),
        T(c, 'Place', wide ? W * 0.63 : W * 0.1, wide ? H * 0.26 : H * 0.54, W * 0.3, H * 0.03, th.place, { font: F.sans, size: s * 0.028, color: p.muted }),
        T(c, 'Bullets', wide ? W * 0.63 : W * 0.1, wide ? H * 0.33 : H * 0.6, W * 0.3, H * 0.12, th.bullets.map((b) => '• ' + b).join('\n'), { font: F.sans, size: s * 0.027, color: p.ink, lh: 1.65 }),
        T(c, 'CTA', wide ? W * 0.63 : W * 0.1, wide ? H * 0.72 : H * 0.72, W * 0.3, H * 0.035, th.cta, { font: F.grotesk, size: s * 0.03, weight: '700', color: p.accentDeep }),
        T(c, 'Contact', W * 0.07, H * 0.93, W * 0.86, H * 0.028, th.contact, { font: F.sans, size: s * 0.025, color: p.muted }),
        QR(c, 'QR', wide ? W * 0.82 : W * 0.78, wide ? H * 0.74 : H * 0.865, s * 0.11, s * 0.11, undefined, p.primary),
      ];
    },
  },
  {
    id: 'nature',
    name: 'Alam Nusantara',
    art: 'nature',
    build: (c, th) => {
      const { W, H, p } = c;
      const s = u(c);
      const wide = isWide(c);
      return [
        bgArt(c, 'nature'),
        IM(c, 'Foto Alam', th.photo, wide ? W * 0.52 : 0, wide ? H * 0.12 : H * 0.04, wide ? W * 0.42 : W * 0.92, wide ? H * 0.76 : H * 0.4, 'cover'),
        T(c, 'Kicker', W * 0.07, H * (wide ? 0.12 : 0.5), W * 0.4, H * 0.03, th.kicker, { font: F.grotesk, size: s * 0.031, color: p.secondary, ls: 300, weight: '700' }),
        T(c, 'Headline', W * 0.07, wide ? H * 0.18 : H * 0.53, wide ? W * 0.42 : W * 0.86, wide ? H * 0.34 : H * 0.14, th.head, { font: F.display, size: s * (wide ? 0.09 : 0.095), weight: '700', style: 'italic', color: p.primary, lh: 1.1 }),
        T(c, 'Sub', W * 0.07, wide ? H * 0.55 : H * 0.68, wide ? W * 0.4 : W * 0.86, H * 0.08, th.sub, { font: F.serif, size: s * 0.033, color: p.muted, lh: 1.55 }),
        T(c, 'Date', W * 0.07, wide ? H * 0.66 : H * 0.78, W * 0.4, H * 0.03, th.date, { font: F.grotesk, size: s * 0.031, weight: '700', color: p.primary }),
        T(c, 'Place', W * 0.07, wide ? H * 0.71 : H * 0.82, W * 0.4, H * 0.03, th.place, { font: F.sans, size: s * 0.029, color: p.muted }),
        T(c, 'CTA', W * 0.07, wide ? H * 0.82 : H * 0.88, W * 0.4, H * 0.04, th.cta, { font: F.display, size: s * 0.038, weight: '700', color: p.secondary }),
        T(c, 'Contact', W * 0.07, H * 0.94, W * 0.86, H * 0.025, th.contact, { font: F.sans, size: s * 0.024, color: p.muted }),
      ];
    },
  },
  {
    id: 'ramadhan',
    name: 'Ramadhan',
    art: 'ramadhan',
    build: (c, th) => {
      const { W, H } = c;
      const s = u(c);
      return [
        bgArt(c, 'ramadhan'),
        T(c, 'Salam', W * 0.1, H * 0.11, W * 0.8, H * 0.04, 'Marhaban Ya Ramadhan', { align: 'center', font: F.display, size: s * 0.06, style: 'italic', color: '#F6E3B0' }),
        T(c, 'Kicker', W * 0.1, H * 0.18, W * 0.8, H * 0.03, th.kicker, { align: 'center', font: F.grotesk, size: s * 0.03, color: '#D9C48A', ls: 380, weight: '600' }),
        T(c, 'Headline', W * 0.08, H * 0.23, W * 0.84, H * 0.14, th.head, { align: 'center', font: F.display, size: s * 0.085, weight: '700', color: '#FFFFFF', lh: 1.12 }),
        T(c, 'Sub', W * 0.12, H * 0.4, W * 0.76, H * 0.08, th.sub, { align: 'center', font: F.serif, size: s * 0.033, color: '#EDE7DA', lh: 1.55 }),
        T(c, 'Price', W * 0.3, H * 0.5, W * 0.4, H * 0.04, th.price || '', { align: 'center', font: F.grotesk, size: s * 0.045, weight: '700', color: '#F6E3B0' }),
        T(c, 'Date', W * 0.1, H * 0.6, W * 0.8, H * 0.03, th.date, { align: 'center', font: F.grotesk, size: s * 0.032, weight: '700', color: '#FFFFFF' }),
        T(c, 'Place', W * 0.1, H * 0.645, W * 0.8, H * 0.03, th.place, { align: 'center', font: F.sans, size: s * 0.029, color: '#CFC9C2' }),
        R(c, 'Tombol', W * 0.26, H * 0.85, W * 0.48, H * 0.05, '#F6E3B0', { radius: 99 }),
        T(c, 'CTA', W * 0.26, H * 0.862, W * 0.48, H * 0.03, th.cta, { align: 'center', font: F.grotesk, size: s * 0.03, weight: '700', color: '#0F3A2E' }),
        T(c, 'Contact', W * 0.1, H * 0.93, W * 0.8, H * 0.025, th.contact, { align: 'center', font: F.sans, size: s * 0.024, color: '#CFC9C2' }),
      ];
    },
  },
];

/**
 * Layout khusus banner horizontal (spanduk & web banner).
 * Format lebar butuh komposisi sendiri: blok teks di satu sisi,
 * foto besar di sisi lain — bukan versi vertikal yang dipaksa muat.
 */
export function buildWideBanner(c: BuildCtx, th: BannerTheme, art: BannerArtKind): StudioElement[] {
  const { W, H, p } = c;
  const s = H;
  // Spanduk sangat lebar (3:1) selalu pakai komposisi kiri-kanan agar terbaca
  const mode = W / H > 2.6 ? 0 : c.v % 3;

  if (mode === 1) {
    // Foto kiri, teks kanan
    return [
      bgArt(c, art),
      IM(c, 'Foto', th.photo, 0, 0, W * 0.36, H, 'cover'),
      R(c, 'Aksen Vertikal', W * 0.36, 0, W * 0.006, H, p.accent),
      T(c, 'Kicker', W * 0.41, H * 0.1, W * 0.53, H * 0.08, th.kicker, {
        font: F.grotesk, size: s * 0.032, color: p.secondary, ls: 320, weight: '700',
      }),
      T(c, 'Headline', W * 0.41, H * 0.2, W * 0.54, H * 0.32, th.head, {
        font: F.display, size: s * 0.105, weight: '700', color: p.primary, lh: 1.05,
      }),
      T(c, 'Sub', W * 0.41, H * 0.55, W * 0.52, H * 0.14, th.sub, {
        font: F.sans, size: s * 0.036, color: p.muted, lh: 1.5,
      }),
      T(c, 'Date', W * 0.41, H * 0.72, W * 0.4, H * 0.09, th.date, {
        font: F.grotesk, size: s * 0.036, weight: '700', color: p.ink,
      }),
      T(c, 'Place', W * 0.41, H * 0.81, W * 0.4, H * 0.08, th.place, {
        font: F.sans, size: s * 0.03, color: p.muted,
      }),
      R(c, 'Tombol', W * 0.72, H * 0.76, W * 0.16, H * 0.12, p.primary, { radius: s * 0.02 }),
      T(c, 'CTA', W * 0.72, H * 0.79, W * 0.16, H * 0.06, th.cta.toUpperCase(), {
        align: 'center', font: F.grotesk, size: s * 0.026, color: '#FFFFFF', weight: '700', ls: 80,
      }),
      QR(c, 'QR', W * 0.9, H * 0.74, H * 0.16, H * 0.16, undefined, p.primary),
    ];
  }

  if (mode === 2) {
    // Full art + teks tengah
    return [
      bgArt(c, art),
      T(c, 'Kicker', W * 0.1, H * 0.1, W * 0.8, H * 0.08, th.kicker, {
        align: 'center', font: F.grotesk, size: s * 0.042, color: p.accent, ls: 420, weight: '700',
      }),
      T(c, 'Headline', W * 0.05, H * 0.2, W * 0.9, H * 0.34, th.head, {
        align: 'center', font: F.condensed, size: s * 0.2, weight: '700', color: '#FFFFFF', lh: 0.98,
      }),
      T(c, 'Sub', W * 0.16, H * 0.57, W * 0.68, H * 0.12, th.sub, {
        align: 'center', font: F.sans, size: s * 0.045, color: '#EDE7DA', lh: 1.5,
      }),
      R(c, 'Garis', W * 0.42, H * 0.7, W * 0.16, H * 0.006, p.accent),
      T(c, 'Date', W * 0.1, H * 0.74, W * 0.8, H * 0.09, th.date + '  ·  ' + th.place, {
        align: 'center', font: F.grotesk, size: s * 0.04, weight: '600', color: '#FFFFFF',
      }),
      T(c, 'CTA', W * 0.1, H * 0.86, W * 0.8, H * 0.08, th.cta.toUpperCase(), {
        align: 'center', font: F.grotesk, size: s * 0.036, weight: '700', color: p.accent, ls: 200,
      }),
    ];
  }

  // Default: teks kiri, foto kanan
  return [
    bgArt(c, art),
    IM(c, 'Foto', th.photo, W * 0.62, 0, W * 0.38, H, 'cover'),
    R(c, 'Aksen Vertikal', W * 0.615, 0, W * 0.005, H, p.accent),
    T(c, 'Kicker', W * 0.05, H * 0.1, W * 0.52, H * 0.08, th.kicker, {
      font: F.grotesk, size: s * 0.032, color: p.secondary, ls: 320, weight: '700',
    }),
    T(c, 'Headline', W * 0.05, H * 0.2, W * 0.54, H * 0.32, th.head, {
      font: F.display, size: s * 0.105, weight: '700', color: p.primary, lh: 1.05,
    }),
    T(c, 'Sub', W * 0.05, H * 0.55, W * 0.5, H * 0.14, th.sub, {
      font: F.sans, size: s * 0.036, color: p.muted, lh: 1.5,
    }),
    T(c, 'Date', W * 0.05, H * 0.72, W * 0.36, H * 0.09, th.date, {
      font: F.grotesk, size: s * 0.036, weight: '700', color: p.ink,
    }),
    T(c, 'Place', W * 0.05, H * 0.81, W * 0.36, H * 0.08, th.place, {
      font: F.sans, size: s * 0.03, color: p.muted,
    }),
    R(c, 'Tombol', W * 0.38, H * 0.76, W * 0.15, H * 0.12, p.primary, { radius: s * 0.02 }),
    T(c, 'CTA', W * 0.38, H * 0.79, W * 0.15, H * 0.06, th.cta.toUpperCase(), {
      align: 'center', font: F.grotesk, size: s * 0.026, color: '#FFFFFF', weight: '700', ls: 80,
    }),
    QR(c, 'QR', W * 0.55, H * 0.74, H * 0.16, H * 0.16, undefined, p.primary),
  ];
}
