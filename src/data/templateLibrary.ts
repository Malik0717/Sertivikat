import { CalendarVariant, DocCategory, StudioElement, TemplateRecord } from '../types/studio';
import {
  ARTWORK_STYLE_LABELS,
  ArtworkStyle,
  ArtPalette,
  buildArtworkBackgroundUrl,
  buildBackSideBackgroundUrl,
  buildCalendarHeaderArtUrl,
  buildMedalSealUrl,
  RICH_PALETTES,
} from '../lib/artworkLibrary';

function getTitleColor(p: ArtPalette): string {
  if (p.darkCanvas) return p.gold;
  return p.primary.toLowerCase() === p.paper.toLowerCase() ? p.gold : p.primary;
}

function getBackSideElements(
  category: DocCategory,
  p: ArtPalette,
  W: number,
  H: number,
  idPrefix: string,
  title: string,
  orgLine: string,
  year = 2027
): StudioElement[] {
  const s = Math.min(W, H) / (category === 'banner' ? 1000 : category === 'flyer' ? 148 : 210);
  const bgUrl = buildBackSideBackgroundUrl(p, W, H);
  const headInk = '#FFFFFF';
  const bodyInk = p.darkCanvas ? '#FAF8F4' : '#1B1B18';
  const mutedInk = p.darkCanvas ? '#C7C2B7' : '#5C5A54';
  const bandH = Math.max(8, H * 0.095);

  if (category === 'sertifikat') {
    const isPort = H > W;
    return [
      { id: `${idPrefix}-b-art`, type: 'image', name: 'Latar Belakang', x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, src: bgUrl, fit: 'cover' },
      { id: `${idPrefix}-b-ttl`, type: 'text', name: 'Judul Halaman Belakang', x: 18 * s, y: bandH * 0.25, width: W - 36 * s, height: bandH * 0.6, rotation: 0, opacity: 1, visible: true, locked: false, text: `TRANSKRIP / DAFTAR MATERI — ${title}`, fontFamily: '"Cinzel", Georgia, serif', fontSize: 12 * s, fontWeight: '700', letterSpacing: 90, lineHeight: 1.2, textAlign: 'center', color: headInk },
      { id: `${idPrefix}-b-no`, type: 'text', name: 'Nomor & Nama', x: 20 * s, y: bandH + 9 * s, width: W - 40 * s, height: 11 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: 'Peserta: {{nama}}   |   Nomor: {{nomor}}   |   Instansi: {{instansi}}', fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 8.8 * s, fontWeight: '600', lineHeight: 1.3, textAlign: 'center', color: bodyInk },
      { id: `${idPrefix}-b-box`, type: 'shape', name: 'Kotak Daftar Materi', x: 18 * s, y: bandH + 22 * s, width: W - 36 * s, height: H - bandH - (isPort ? 76 : 62) * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.darkCanvas ? '#242C2A' : '#FFFFFF', stroke: p.gold, strokeWidth: 0.45 * s },
      { id: `${idPrefix}-b-lst`, type: 'text', name: 'Rincian Materi / JP', x: 26 * s, y: bandH + 30 * s, width: W - 52 * s, height: H - bandH - (isPort ? 92 : 76) * s, rotation: 0, opacity: 1, visible: true, locked: false, text: '1. Pengantar & Fondasi Program ............................ 4 JP   (Sangat Baik)\n2. Praktik Terapan & Studi Kasus .......................... 8 JP   (Sangat Baik)\n3. Lokakarya Kolaborasi & Evaluasi .................... 6 JP   (Baik)\n4. Ujian Kompetensi / Proyek Akhir ...................... 6 JP   (Lulus)\n\nTotal Beban Belajar: 24 Jam Pelajaran (JP)\nCatatan: Klik dua kali teks ini untuk mengedit mata pelajaran, nilai, atau kurikulum.', fontFamily: '"Times New Roman", Times, serif', fontSize: (isPort ? 10.2 : 11.2) * s, lineHeight: 1.9, textAlign: 'left', color: bodyInk },
      { id: `${idPrefix}-b-qr`, type: 'qr', name: 'QR Verifikasi Belakang', x: 20 * s, y: H - 36 * s, width: 20 * s, height: 20 * s, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/verify/{{kode}}', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: '{{kode}}' },
      { id: `${idPrefix}-b-sg`, type: 'text', name: 'Pengesahan Belakang', x: W - 92 * s, y: H - 31 * s, width: 70 * s, height: 18 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: `Ditetapkan, {{tanggal}}\nKoordinator Program\n\n_________________________`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.8 * s, lineHeight: 1.5, textAlign: 'center', color: mutedInk },
    ];
  }

  if (category === 'flyer') {
    return [
      { id: `${idPrefix}-b-art`, type: 'image', name: 'Latar Belakang Flyer', x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, src: bgUrl, fit: 'cover' },
      { id: `${idPrefix}-b-ttl`, type: 'text', name: 'Judul Sisi Belakang', x: 12 * s, y: bandH * 0.25, width: W - 24 * s, height: bandH * 0.6, rotation: 0, opacity: 1, visible: true, locked: false, text: 'INFORMASI & AGENDA LENGKAP', fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 8.5 * s, fontWeight: '700', letterSpacing: 110, lineHeight: 1.2, textAlign: 'center', color: headInk },
      { id: `${idPrefix}-b-body`, type: 'text', name: 'Jadwal & Keunggulan', x: 14 * s, y: bandH + 14 * s, width: W - 28 * s, height: H * 0.48, rotation: 0, opacity: 1, visible: true, locked: false, text: `Tentang ${title}\n\n• 08.30 – 09.00  Registrasi & Coffee Break\n• 09.00 – 12.00  Sesi Utama & Praktik Langsung\n• 13.00 – 15.30  Workshop & Diskusi Panel\n• 15.30 – 16.00  Penyerahan Sertifikat & Penutup\n\nFasilitas:\nModul cetak, kit peserta, konsumsi, dan e-sertifikat resmi.`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 8.2 * s, lineHeight: 1.7, textAlign: 'left', color: bodyInk },
      { id: `${idPrefix}-b-ct`, type: 'text', name: 'Kontak & Lokasi', x: 14 * s, y: H - 38 * s, width: W - 48 * s, height: 24 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: `${orgLine}\nTelepon / WA: 0812-0000-2027\nEmail: halo@cetakstudio.id`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.4 * s, fontWeight: '600', lineHeight: 1.55, textAlign: 'left', color: mutedInk },
      { id: `${idPrefix}-b-qr`, type: 'qr', name: 'QR Lokasi', x: W - 34 * s, y: H - 38 * s, width: 22 * s, height: 22 * s, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/daftar', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: 'Peta / Daftar' },
    ];
  }

  if (category === 'banner') {
    const isLand = W >= H;
    return [
      { id: `${idPrefix}-b-art`, type: 'image', name: 'Latar Belakang Banner', x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, src: bgUrl, fit: 'cover' },
      { id: `${idPrefix}-b-ttl`, type: 'text', name: 'Judul Sisi Belakang', x: W * 0.08, y: isLand ? H * 0.24 : H * 0.26, width: W * 0.84, height: H * 0.26, rotation: 0, opacity: 1, visible: true, locked: false, text: title.replace('\n', ' '), fontFamily: '"Oswald", system-ui, sans-serif', fontSize: isLand ? H * 0.14 : W * 0.1, fontWeight: '700', lineHeight: 1.15, textAlign: 'center', color: getTitleColor(p) },
      { id: `${idPrefix}-b-ct`, type: 'text', name: 'Info Kontak Belakang', x: W * 0.08, y: isLand ? H * 0.56 : H * 0.54, width: W * 0.84, height: H * 0.16, rotation: 0, opacity: 1, visible: true, locked: false, text: `${orgLine}   ·   Telp: 0812-0000-2027`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: isLand ? H * 0.055 : W * 0.04, fontWeight: '600', lineHeight: 1.35, textAlign: 'center', color: bodyInk },
      { id: `${idPrefix}-b-qr`, type: 'qr', name: 'QR Sisi Belakang', x: W / 2 - Math.min(W, H) * 0.12, y: H * 0.72, width: Math.min(W, H) * 0.24, height: Math.min(W, H) * 0.24, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/info', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: 'Info Lengkap' },
    ];
  }

  // Kalender back side: clean yearly notes & important dates
  return [
    { id: `${idPrefix}-b-art`, type: 'image', name: 'Latar Belakang Kalender', x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, src: bgUrl, fit: 'cover' },
    { id: `${idPrefix}-b-ttl`, type: 'text', name: 'Judul Sisi Belakang', x: W * 0.06, y: bandH * 0.22, width: W * 0.88, height: bandH * 0.6, rotation: 0, opacity: 1, visible: true, locked: false, text: `CATATAN & TARGET TAHUN ${year}`, fontFamily: '"Cinzel", Georgia, serif', fontSize: Math.max(6, Math.min(W, H) * 0.055), fontWeight: '700', letterSpacing: 90, lineHeight: 1.2, textAlign: 'center', color: headInk },
    { id: `${idPrefix}-b-nt`, type: 'text', name: 'Area Catatan', x: W * 0.07, y: bandH + H * 0.08, width: W * 0.86, height: H * 0.64, rotation: 0, opacity: 1, visible: true, locked: false, text: `Agenda Penting:\n\n• ____________________________________\n• ____________________________________\n• ____________________________________\n• ____________________________________\n\nKontak: ${orgLine}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: Math.max(5, Math.min(W, H) * 0.048), lineHeight: 1.8, textAlign: 'left', color: bodyInk },
  ];
}

const NOW = '2026-12-25T00:00:00.000Z';

export const FLYER_WORKSHOP_IMG = '/src/assets/images/flyer_workshop_photo_1798176975790.jpg';
export const CALENDAR_NUSANTARA_IMG = '/src/assets/images/calendar_nusantara_photo_1798176979006.jpg';
export const BANNER_EXHIBITION_IMG = '/src/assets/images/banner_exhibition_photo_1798176978714.jpg';
export const CAMPUS_UNI_IMG = '/src/assets/images/campus_university_architecture_1798183242188.jpg';
export const PRODUCT_SKINCARE_IMG = '/src/assets/images/product_skincare_editorial_1798183240261.jpg';
export const COFFEE_CAFE_IMG = '/src/assets/images/coffee_artisan_cafe_1798183241634.jpg';
export const CONFERENCE_HALL_IMG = '/src/assets/images/business_conference_hall_1798183241949.jpg';
export const INDONESIA_NATURE_IMG = '/src/assets/images/indonesia_nature_landscape_1798183242761.jpg';
export const MODERN_OFFICE_IMG = '/src/assets/images/modern_office_workspace_1798183242667.jpg';

const ALL_EDITORIAL_PHOTOS = [
  CAMPUS_UNI_IMG,
  CONFERENCE_HALL_IMG,
  COFFEE_CAFE_IMG,
  PRODUCT_SKINCARE_IMG,
  INDONESIA_NATURE_IMG,
  MODERN_OFFICE_IMG,
  FLYER_WORKSHOP_IMG,
  BANNER_EXHIBITION_IMG,
  CALENDAR_NUSANTARA_IMG,
];

function pickDomainPhoto(text: string, seedIdx: number): string {
  const t = text.toLowerCase();
  if (/universitas|institut|fakultas|politeknik|akademi|sekolah|kampus|beasiswa|wisuda|ppdb|bimbel|pendidikan|ptn|sains/.test(t)) {
    return seedIdx % 4 === 0 ? CONFERENCE_HALL_IMG : CAMPUS_UNI_IMG;
  }
  if (/kopi|kafe|kuliner|roti|memasak|pastry|katering|barista/.test(t)) {
    return COFFEE_CAFE_IMG;
  }
  if (/skincare|butik|bazar|produk|promo|laundri|jahit|tenun|klinik|apotek|gigi|kesehatan|kecantikan/.test(t)) {
    return seedIdx % 3 === 0 ? FLYER_WORKSHOP_IMG : PRODUCT_SKINCARE_IMG;
  }
  if (/seminar|konferensi|forum|rakerda|bisnis|webinar|job fair|koperasi|musyawarah|ekspedisi|rekrutmen/.test(t)) {
    return seedIdx % 3 === 0 ? MODERN_OFFICE_IMG : CONFERENCE_HALL_IMG;
  }
  if (/wisata|alam|nusantara|lingkungan|ramadhan|halal|dirgahayu|donor|olahraga|khitan/.test(t)) {
    return seedIdx % 2 === 0 ? INDONESIA_NATURE_IMG : CALENDAR_NUSANTARA_IMG;
  }
  if (/percetakan|cetak|kantor|arsitektur|properti|desain|fotografi|buku|literasi|offset|bengkel|servis|bangunan|komputer/.test(t)) {
    return seedIdx % 3 === 0 ? BANNER_EXHIBITION_IMG : MODERN_OFFICE_IMG;
  }
  return ALL_EDITORIAL_PHOTOS[(seedIdx * 5) % ALL_EDITORIAL_PHOTOS.length];
}

const ALL_STYLES: ArtworkStyle[] = [
  'diagonal-gold',
  'wave-sweep',
  'ribbon-wedges',
  'botanical-leaf',
  'scallop-frame',
  'art-deco-lattice',
  'abstract-shapes',
  'stripe-corner',
  'diamond-facet',
  'classic-scroll',
  'royal-frame',
  'minimal-swiss',
  'arch-editorial',
  'chevron-crest',
  'mosaic-band',
  'laurel-halo',
  'editorial-split',
  'horizon-layers',
];

const SERIF_TITLES = [
  '"Cinzel", Georgia, serif',
  '"Playfair Display", Georgia, serif',
  '"Merriweather", Georgia, serif',
  '"Times New Roman", Times, serif',
  'Georgia, "Times New Roman", serif',
];

const SCRIPT_FONTS = [
  '"Great Vibes", Georgia, cursive',
  '"Playfair Display", Georgia, serif',
  '"Great Vibes", Georgia, cursive',
  '"Cinzel", Georgia, serif',
  '"Playfair Display", Georgia, serif',
];

const SANS_TITLES = [
  '"Oswald", system-ui, sans-serif',
  '"Montserrat", system-ui, sans-serif',
  '"Playfair Display", Georgia, serif',
  '"Plus Jakarta Sans", system-ui, sans-serif',
  '"Oswald", system-ui, sans-serif',
];

const CERT_THEMES = [
  { name: 'Apresiasi', main: 'SERTIFIKAT', sub: 'APRESIASI & PENGHARGAAN', body: 'Atas partisipasi aktif dan dedikasi sebagai {{peran}} dari {{instansi}} dalam Seminar Nasional Profesional 2026.', leftRole: 'Ketua Panitia', leftName: 'Drs. Hendra Wijaya', rightRole: 'Direktur Program', rightName: 'Siti Rahmawati, M.T.' },
  { name: 'Prestasi', main: 'PIAGAM', sub: 'PRESTASI TERBAIK', body: 'Diberikan atas capaian gemilang sebagai {{peran}} mewakili {{instansi}} pada ajang kompetisi tingkat nasional.', leftRole: 'Ketua Dewan Juri', leftName: 'Prof. Bambang Hadi', rightRole: 'Koordinator Acara', rightName: 'Rina Kusuma, S.Pd.' },
  { name: 'Kompetensi', main: 'SERTIFIKAT', sub: 'UJI KOMPETENSI PROFESI', body: 'Dinyatakan lulus dan kompeten sebagai {{peran}} dari {{instansi}} dalam pelatihan intensif bersertifikasi.', leftRole: 'Kepala Lembaga', leftName: 'Ir. Aditya Pratama', rightRole: 'Instruktur Utama', rightName: 'Dewi Lestari, M.Kom.' },
  { name: 'Kelulusan', main: 'KELULUSAN', sub: 'PROGRAM PELATIHAN RESMI', body: 'Telah menyelesaikan seluruh kurikulum pelatihan sebagai {{peran}} dari {{instansi}} dengan predikat sangat baik.', leftRole: 'Dekan Akademik', leftName: 'Dr. Suryadi Putra', rightRole: 'Pembimbing Utama', rightName: 'Nadia Safitri, M.Si.' },
  { name: 'Partisipasi', main: 'SERTIFIKAT', sub: 'PARTISIPASI PESERTA', body: 'Terima kasih atas keterlibatan aktif sebagai {{peran}} dari {{instansi}} pada Lokakarya Desain & Percetakan.', leftRole: 'Penanggung Jawab', leftName: 'Rizky Mahendra', rightRole: 'Sekretaris', rightName: 'Putri Anjani, S.Sn.' },
  { name: 'Narasumber', main: 'PENGHARGAAN', sub: 'NARASUMBER & PEMBICARA', body: 'Atas kontribusi keilmuan dan wawasan berharga sebagai {{peran}} dari {{instansi}} dalam forum diskusi nasional.', leftRole: 'Ketua Forum', leftName: 'Dr. Agus Santoso', rightRole: 'Moderator Utama', rightName: 'Tania Permata, M.A.' },
  { name: 'Karyawan Teladan', main: 'PENGHARGAAN', sub: 'KINERJA UNGGUL 2026', body: 'Diberikan atas integritas, loyalitas, dan kinerja luar biasa sebagai {{peran}} di lingkungan {{instansi}}.', leftRole: 'Direktur Utama', leftName: 'H. Arifin Hakim', rightRole: 'Kepala HRD', rightName: 'Maya Anggraini' },
  { name: 'Juara Lomba', main: 'PIAGAM JUARA', sub: 'KOMPETISI SAINS & KARYA', body: 'Meraih penghargaan tertinggi sebagai {{peran}} utusan {{instansi}} dalam babak final kejuaraan tahunan.', leftRole: 'Ketua Komite', leftName: 'Wahyu Nugroho, M.Sc.', rightRole: 'Pengawas Lomba', rightName: 'Siska Wulandari' },
  { name: 'Magang Industri', main: 'SERTIFIKAT', sub: 'PRAKTIK KERJA LAPANGAN', body: 'Telah menuntaskan program magang industri sebagai {{peran}} dari {{instansi}} dengan hasil sangat memuaskan.', leftRole: 'Manajer Operasional', leftName: 'Fajar Setiawan', rightRole: 'Mentor Lapangan', rightName: 'Indah Puspita' },
  { name: 'Pengabdian', main: 'PIAGAM BAKTI', sub: 'PENGABDIAN MASYARAKAT', body: 'Atas dedikasi tulus sebagai {{peran}} bersama {{instansi}} dalam program sosial dan pemberdayaan masyarakat.', leftRole: 'Ketua Yayasan', leftName: 'Drs. Eko Prasetyo', rightRole: 'Koordinator Relawan', rightName: 'Larasati Dewi' },
  { name: 'Webinar Nasional', main: 'SERTIFIKAT', sub: 'WEBINAR NASIONAL 2027', body: 'Diberikan atas kehadiran aktif sebagai {{peran}} dari {{instansi}} dalam sesi daring berskala nasional.', leftRole: 'Ketua Pelaksana', leftName: 'Rama Saputra, M.Kom.', rightRole: 'Direktur Acara', rightName: 'Fitri Handayani' },
  { name: 'Bootcamp Digital', main: 'SERTIFIKAT', sub: 'LULUSAN BOOTCAMP INTENSIF', body: 'Menyelesaikan seluruh proyek praktik sebagai {{peran}} dari {{instansi}} dengan standar kompetensi industri.', leftRole: 'Lead Instructor', leftName: 'Bagas Prakoso', rightRole: 'Head of Academy', rightName: 'Nadia Kurniawan' },
  { name: 'Kejuaraan Olahraga', main: 'PIAGAM', sub: 'KEJUARAAN OLAHRAGA RESMI', body: 'Atas sportivitas dan prestasi sebagai {{peran}} kontingen {{instansi}} dalam turnamen tingkat daerah.', leftRole: 'Ketua KONI Daerah', leftName: 'H. Gunawan Wibowo', rightRole: 'Wasit Utama', rightName: 'Deni Kurnia' },
  { name: 'Kursus Bahasa', main: 'SERTIFIKAT', sub: 'KEMAHIRAN BAHASA ASING', body: 'Dinyatakan lulus evaluasi komunikasi lisan dan tulisan sebagai {{peran}} dari {{instansi}}.', leftRole: 'Direktur Lembaga', leftName: 'Dra. Ratna Sari', rightRole: 'Penguji Senior', rightName: 'Andi Wijaya, M.Hum.' },
  { name: 'Tahfidz & Kajian', main: 'SYAHADAH', sub: 'PENGHARGAAN TAHFIDZ & KAJIAN', body: 'Atas ketekunan dan capaian hafalan sebagai {{peran}} binaan {{instansi}} dengan predikat Mumtaz.', leftRole: 'Mudir Pondok', leftName: 'KH. Ahmad Syauqi', rightRole: 'Pembimbing Halaqah', rightName: 'Ust. Ridwan Kamil' },
  { name: 'Workshop Guru', main: 'SERTIFIKAT', sub: 'PENGEMBANGAN PROFESI GURU', body: 'Telah mengikuti pelatihan kurikulum merdeka selama 32 JP sebagai {{peran}} dari {{instansi}}.', leftRole: 'Kepala Dinas', leftName: 'Dr. Slamet Riyadi', rightRole: 'Fasilitator Nasional', rightName: 'Yuni Kartika, M.Pd.' },
  { name: 'Akreditasi Mutu', main: 'PIAGAM', sub: 'STANDAR MUTU LAYANAN', body: 'Diberikan atas komitmen peningkatan kualitas operasional sebagai {{peran}} di lingkungan {{instansi}}.', leftRole: 'Ketua Komite Mutu', leftName: 'Ir. Hermawan Susilo', rightRole: 'Auditor Utama', rightName: 'Citra Melati' },
  { name: 'Kepemimpinan', main: 'SERTIFIKAT', sub: 'LATIHAN DASAR KEPEMIMPINAN', body: 'Menyelesaikan pendidikan karakter dan manajemen organisasi sebagai {{peran}} utusan {{instansi}}.', leftRole: 'Pembina Organisasi', leftName: 'Drs. Taufik Hidayat', rightRole: 'Ketua Panitia', rightName: 'Gilang Ramadhan' },
  { name: 'Inovasi Riset', main: 'PENGHARGAAN', sub: 'KARYA RISET & INOVASI', body: 'Atas gagasan orisinal dan kontribusi riset terapan sebagai {{peran}} mewakili {{instansi}}.', leftRole: 'Ketua LPPM', leftName: 'Prof. Sri Mulyani', rightRole: 'Reviewer Utama', rightName: 'Dr. Bayu Prasetyo' },
  { name: 'Desain & Kreatif', main: 'SERTIFIKAT', sub: 'FESTIVAL KARYA KREATIF', body: 'Diberikan atas karya desain pilihan sebagai {{peran}} dari {{instansi}} pada pameran seni dan desain.', leftRole: 'Kurator Utama', leftName: 'Danang Suryo, M.Sn.', rightRole: 'Ketua Asosiasi', rightName: 'Vina Larasati' },
  { name: 'Kewirausahaan', main: 'SERTIFIKAT', sub: 'INKUBASI BISNIS & UMKM', body: 'Telah menuntaskan kelas manajemen usaha dan pemasaran sebagai {{peran}} dari {{instansi}}.', leftRole: 'Kepala Inkubator', leftName: 'Hendra Gunawan', rightRole: 'Mentor Bisnis', rightName: 'Ayu Lestari' },
  { name: 'Keselamatan K3', main: 'SERTIFIKAT', sub: 'PELATIHAN KESELAMATAN KERJA', body: 'Dinyatakan memahami prosedur keselamatan dan kesehatan kerja sebagai {{peran}} dari {{instansi}}.', leftRole: 'Direktur K3', leftName: 'Ir. Wahid Hasyim', rightRole: 'Instruktur Bersertifikat', rightName: 'Riko Pratama' },
  { name: 'Pelayanan Prima', main: 'PENGHARGAAN', sub: 'DEDIKASI PELAYANAN PRIMA', body: 'Atas konsistensi keramahan, ketepatan, dan kualitas layanan sebagai {{peran}} di {{instansi}}.', leftRole: 'Kepala Cabang', leftName: 'Lina Marlina', rightRole: 'Supervisor Layanan', rightName: 'Yoga Pratama' },
  { name: 'Simposium Medis', main: 'SERTIFIKAT', sub: 'SIMPOSIUM KESEHATAN NASIONAL', body: 'Telah berpartisipasi aktif dalam pembaruan klinis dan edukasi kesehatan sebagai {{peran}} dari {{instansi}}.', leftRole: 'Ketua Komite Medis', leftName: 'dr. Hartono, Sp.PD', rightRole: 'Sekretaris Ilmiah', rightName: 'dr. Melisa Putri' },
  { name: 'Kuliner & Barista', main: 'SERTIFIKAT', sub: 'SERTIFIKASI KULINER & KOPI', body: 'Telah lulus ujian praktik penyajian dan standar higienitas sebagai {{peran}} dari {{instansi}}.', leftRole: 'Head Trainer', leftName: 'Chef Antonius', rightRole: 'Pemilik Akademi', rightName: 'Sinta Dewi' },
  { name: 'Musik & Paduan Suara', main: 'PIAGAM', sub: 'APRESIASI SENI & MUSIK', body: 'Atas penampilan terbaik dan harmoni panggung sebagai {{peran}} bersama tim {{instansi}}.', leftRole: 'Konduktor Utama', leftName: 'Maestra Kartika', rightRole: 'Ketua Panitia', rightName: 'Dimas Adi' },
  { name: 'Hukum & Paralegal', main: 'SERTIFIKAT', sub: 'PENDIDIKAN PARALEGAL RESMI', body: 'Telah menyelesaikan pelatihan dasar advokasi dan literasi hukum sebagai {{peran}} dari {{instansi}}.', leftRole: 'Ketua Lembaga', leftName: 'Surya Dharma, S.H.', rightRole: 'Koordinator Kurikulum', rightName: 'Niken Ayuningtyas' },
  { name: 'Lingkungan Hijau', main: 'PIAGAM', sub: 'GERAKAN PEDULI LINGKUNGAN', body: 'Atas peran aktif menjaga kelestarian alam dan daur ulang bersama {{peran}} dari {{instansi}}.', leftRole: 'Ketua Komunitas', leftName: 'Purnomo Jati', rightRole: 'Duta Lingkungan', rightName: 'Tiara Andini' },
  { name: 'Wisuda Tahunan', main: 'SERTIFIKAT', sub: 'KELULUSAN & PELEPASAN', body: 'Atas keberhasilan menempuh masa belajar dengan prestasi membanggakan sebagai {{peran}} di {{instansi}}.', leftRole: 'Kepala Sekolah', leftName: 'Drs. Suhartono', rightRole: 'Wali Angkatan', rightName: 'Endah Pratiwi, S.Pd.' },
  { name: 'Sponsor & Mitra', main: 'PENGHARGAAN', sub: 'MITRA & DUKUNGAN ACARA', body: 'Terima kasih atas sinergi dan dukungan penuh sebagai {{peran}} dari {{instansi}} demi terselenggaranya acara.', leftRole: 'Ketua Umum', leftName: 'Aditya Nugraha', rightRole: 'Wakil Ketua', rightName: 'Farah Diba' },
];

const CERT_PRESETS = [
  { presetId: 'cert-a4-land', presetName: 'A4 Landscape', widthMm: 297, heightMm: 210, orientation: 'landscape' as const },
  { presetId: 'cert-f4-land', presetName: 'F4 / Folio Landscape', widthMm: 330, heightMm: 215, orientation: 'landscape' as const },
  { presetId: 'cert-letter-land', presetName: 'Letter Landscape', widthMm: 279.4, heightMm: 215.9, orientation: 'landscape' as const },
  { presetId: 'cert-a4-port', presetName: 'A4 Portrait', widthMm: 210, heightMm: 297, orientation: 'portrait' as const },
];

const FLYER_THEMES = [
  { name: 'Lokakarya Tipografi', kicker: 'WORKSHOP PRAKTIS', title: 'Lokakarya\nTipografi & Cetak', desc: 'Pelajari tata letak editorial, persiapan file pracetak, kertas lokal, dan produksi cetak massal.', info: 'Ruang Cetak Timur · Yogyakarta\n09.00 – 16.00 WIB · Kuota Terbatas', date: '16–17 JAN 2027' },
  { name: 'Pameran Seni', kicker: 'UNDANGAN TERBUKA', title: 'Pameran Seni\n& Publikasi', desc: 'Menghadirkan 40 penerbit mandiri, studio risograf, serta diskusi produksi cetak berkualitas.', info: 'Galeri Kerta · Bandung\n10.00 – 20.00 WIB · Masuk Gratis', date: '24–26 DES 2026' },
  { name: 'Seminar Bisnis', kicker: 'FORUM EKSEKUTIF', title: 'Strategi Bisnis\n& Inovasi 2027', desc: 'Perencanaan operasional, efisiensi produksi, dan perluasan pasar bersama praktisi industri.', info: 'Graha Utama · Jakarta Pusat\n08.30 – 15.00 WIB · E-Sertifikat', date: '28 JAN 2027' },
  { name: 'Festival Kopi', kicker: 'ACARA KOMUNITAS', title: 'Festival Kopi\nNusantara', desc: 'Seduhan biji kopi terbaik dari 18 daerah, sesi cupping terbuka, dan bazar alat seduh.', info: 'Taman Budaya · Semarang\n13.00 – 21.00 WIB · Terbuka Umum', date: '6–7 FEB 2027' },
  { name: 'Bazar UMKM', kicker: 'PASAR KREATIF', title: 'Bazar Produk\nLokal & Kriya', desc: 'Produk kulit, keramik, tekstil tenun, dan kuliner unggulan langsung dari perajin daerah.', info: 'Balai Pemuda · Surabaya\n09.00 – 19.00 WIB · Gratis Masuk', date: '13–14 FEB 2027' },
  { name: 'Kelas Fotografi', kicker: 'PELATIHAN INTENSIF', title: 'Fotografi Produk\n& Pencahayaan', desc: 'Praktik langsung memotret katalog dengan pencahayaan alami dan lampu studio sederhana.', info: 'Studio Cahaya · Malang\n10.00 – 16.00 WIB · Sertifikat Resmi', date: '20 FEB 2027' },
  { name: 'Bedah Buku', kicker: 'DISKUSI LITERASI', title: 'Peluncuran Buku\nArsitektur Tropis', desc: 'Bincang santai bersama penulis dan kurator seputar pelestarian bangunan tropis Nusantara.', info: 'Perpustakaan Kota · Solo\n15.30 – 18.00 WIB · Daftar Online', date: '27 FEB 2027' },
  { name: 'Konser Akustik', kicker: 'MALAM MUSIK', title: 'Konser Akustik\n& Ruang Senja', desc: 'Sajian musik kamar dan orkestra akustik ringan di ruang terbuka yang hangat dan intim.', info: 'Pendopo Selatan · Bali\n18.30 – 21.30 WIB · Tempat Terbatas', date: '5 MAR 2027' },
  { name: 'Info Beasiswa', kicker: 'PENDAFTARAN DIBUKA', title: 'Beasiswa Karya\nIndonesia 2027', desc: 'Terbuka bagi mahasiswa aktif bidang desain, pendidikan, dan teknologi di seluruh Indonesia.', info: 'portal.cetakstudio.id\nBatas Akhir: 31 Maret 2027', date: 'MARET 2027' },
  { name: 'Promo Percetakan', kicker: 'PENAWARAN CETAK', title: 'Cetak Katalog &\nBrosur Presisi', desc: 'Kertas Art Carton, Linen, dan Bookpaper dengan standar warna konsisten dan kirim cepat.', info: 'Hubungi 0812-0000-2027\nGratis Proofing Desain Pertama', date: 'PROMO 2027' },
  { name: 'Grand Opening Kafe', kicker: 'PEMBUKAAN PERDANA', title: 'Ruang Seduh &\nPastry Hangat', desc: 'Nikmati promo beli 1 gratis 1 sepanjang pekan pembukaan serta sudut kerja tenang dengan Wi-Fi cepat.', info: 'Jl. Melati No. 14 · Yogyakarta\n08.00 – 22.00 WIB · Setiap Hari', date: '10–16 JAN 2027' },
  { name: 'Klinik Kesehatan', kicker: 'LAYANAN KELUARGA', title: 'Pemeriksaan &\nKonsultasi Umum', desc: 'Cek tekanan darah, gula darah, kolesterol, dan konsultasi gizi bersama tenaga medis berpengalaman.', info: 'Klinik Sehat Mandiri · Bekasi\n08.00 – 20.00 WIB · BPJS & Umum', date: 'SENIN–SABTU' },
  { name: 'Les Privat & Bimbel', kicker: 'KELAS BARU 2027', title: 'Bimbingan Belajar\nMasuk PTN', desc: 'Kelas kecil maksimal 10 siswa dengan modul terstruktur, tryout rutin, dan laporan perkembangan.', info: 'Gedung Pendidikan · Depok\nDaftar via WA: 0812-2200-3344', date: 'GELOMBANG 1' },
  { name: 'Paket Wisata', kicker: 'LIBURAN BERKUALITAS', title: 'Jelajah Budaya\n& Alam Nusantara', desc: 'Paket tur 3 hari 2 malam termasuk penginapan pilihan, transportasi nyaman, dan pemandu lokal.', info: 'Nusantara Travel · Denpasar\nKeberangkatan Setiap Akhir Pekan', date: 'EDISI 2027' },
  { name: 'Open Recruitment', kicker: 'KARIR PROFESIONAL', title: 'Bergabung Bersama\nTim Kreatif Kami', desc: 'Membuka posisi Desainer Grafis, Operator Cetak, dan Admin Layanan Pelanggan penuh waktu.', info: 'Kirim CV: karir@cetakstudio.id\nPenempatan: Jakarta & Bandung', date: 'TERBUKA 2027' },
  { name: 'Donor Darah', kicker: 'AKSI KEMANUSIAAN', title: 'Setetes Darah\nUntuk Sesama', desc: 'Ayo berpartisipasi dalam kegiatan donor darah rutin bersama PMI untuk membantu pasien yang membutuhkan.', info: 'Aula Balai Kota · Semarang\n08.30 – 13.00 WIB · Cek Kesehatan', date: '22 FEB 2027' },
  { name: 'Kajian Akbar', kicker: 'UNDANGAN UMUM', title: 'Kajian Keluarga\n& Literasi Hati', desc: 'Majelis ilmu terbuka untuk umum menghadirkan narasumber nasional dan sesi tanya jawab interaktif.', info: 'Masjid Agung · Surakarta\n09.00 – 11.30 WIB · Gratis', date: 'AHAD, 14 MAR' },
  { name: 'Lomba Mewarnai', kicker: 'KEGIATAN ANAK', title: 'Festival Ceria &\nLomba Mewarnai', desc: 'Kategori PAUD, TK, dan SD kelas 1–3 dengan piala, piagam resmi, serta paket peralatan gambar.', info: 'Taman Kota · Tangerang\n08.00 – 12.00 WIB · Kuota 150', date: '21 MAR 2027' },
  { name: 'Kelas Memasak', kicker: 'WORKSHOP DAPUR', title: 'Kelas Roti Artisan\n& Kue Kering', desc: 'Belajar teknik adonan, fermentasi, dan pengemasan produk rumahan agar siap jual.', info: 'Dapur Studio · Surabaya\n09.00 – 14.00 WIB · Bawa Hasil', date: '28 MAR 2027' },
  { name: 'Servis Kendaraan', kicker: 'PROMO PERAWATAN', title: 'Paket Servis &\nTune-Up Lengkap', desc: 'Pengecekan 24 titik keselamatan, ganti oli resmi, serta cuci bersih untuk perjalanan mudik aman.', info: 'Bengkel Karya Motor · Bogor\nBuka 08.00 – 17.00 WIB', date: 'HEMAT 25%' },
  { name: 'Properti Residensial', kicker: 'HUNIAN ASRI', title: 'Klaster Taman\nAsri Tahap II', desc: 'Rumah minimalis tropis dekat stasiun dan sekolah favorit dengan skema cicilan ringan tanpa ribet.', info: 'Marketing Gallery · Cibubur\nKunjungi Unit Contoh Setiap Hari', date: 'TIPE 45/72' },
  { name: 'Pekan Diskon Buku', kicker: 'FESTIVAL LITERASI', title: 'Pesta Buku &\nAlat Tulis 2027', desc: 'Potongan harga hingga 60% untuk koleksi novel, referensi akademik, kamus, dan buku anak.', info: 'Gedung Pameran · Yogyakarta\n10.00 – 21.00 WIB · Gratis Masuk', date: '4–12 APR 2027' },
  { name: 'Gym & Kebugaran', kicker: 'GAYA HIDUP SEHAT', title: 'Program Latihan\n& Yoga Mingguan', desc: 'Fasilitas lengkap, instruktur bersertifikat, kelas pagi dan sore untuk pemula maupun atlet.', info: 'Bugar Club · Jakarta Selatan\nUji Coba Gratis 1 Hari', date: 'MEMBER BARU' },
  { name: 'Jasa Jahit & Butik', kicker: 'KOLEKSI BARU', title: 'Busana Tenun &\nJahit Eksklusif', desc: 'Koleksi seragam kantor, busana keluarga, dan kebaya modern dengan ukuran presisi sesuai pesanan.', info: 'Atelier Seraya · Pekalongan\nPemesanan via WA: 0813-4400-5500', date: 'KOLEKSI 2027' },
  { name: 'Kursus Komputer', kicker: 'SKILL MASA DEPAN', title: 'Kelas Desain &\nOlah Data Praktis', desc: 'Kuasai spreadsheet, presentasi bisnis, dan layout publikasi dalam 8 pertemuan intensif.', info: 'LKP Digital · Medan\nJadwal Pagi / Malam / Akhir Pekan', date: 'BATCH 12' },
  { name: 'Undangan Khitan', kicker: 'WALIMATUL KHITAN', title: 'Tasyakuran &\nDoa Bersama', desc: 'Dengan penuh rasa syukur kami mengundang Bapak/Ibu/Saudara untuk hadir memberikan doa terbaik.', info: 'Kediaman Keluarga · Bandung\n10.00 – 14.00 WIB', date: '18 APR 2027' },
  { name: 'Laundri Ekspres', kicker: 'LAYANAN CEPAT', title: 'Cuci Setrika Rapi\nAntar Jemput', desc: 'Deterjen ramah serat, wangi lembut tahan lama, proses cepat 6 jam selesai untuk area kota.', info: 'Bersih Wangi Laundry · Makassar\nGratis Jemput Minimal 3 Kg', date: 'DISKON 20%' },
  { name: 'Ekspedisi Paket', kicker: 'KIRIM AMAN', title: 'Pengiriman Cepat\nSeluruh Indonesia', desc: 'Layanan reguler, kargo cetak berat, dan asuransi penuh dengan pelacakan paket akurat.', info: 'Agen Kirim Nusantara\nBuka 08.00 – 20.00 WIB', date: 'TARIF HEMAT' },
];

const FLYER_PRESETS = [
  { presetId: 'flyer-a5', presetName: 'Flyer A5', widthMm: 148, heightMm: 210, unit: 'mm' as const, dpi: 300 as const, bleedMm: 3 },
  { presetId: 'flyer-a4', presetName: 'Flyer A4', widthMm: 210, heightMm: 297, unit: 'mm' as const, dpi: 300 as const, bleedMm: 3 },
  { presetId: 'flyer-dl', presetName: 'DL Brosur', widthMm: 99, heightMm: 210, unit: 'mm' as const, dpi: 300 as const, bleedMm: 3 },
  { presetId: 'flyer-ig', presetName: 'Feed Instagram', widthMm: 182.88, heightMm: 228.6, unit: 'px' as const, dpi: 150 as const, bleedMm: 0 },
];

const BANNER_THEMES = [
  { name: 'Pameran Arsitektur', kicker: 'PAMERAN TAHUNAN', title: 'RUANG &\nKERTAS 2026', lineTitle: 'PAMERAN ARSITEKTUR & PUBLIKASI 2026', sub: 'Temu karya desainer grafis, penerbit mandiri, dan percetakan.', venue: 'Gedung Kesenian · Jakarta' },
  { name: 'Seminar Nasional', kicker: 'FORUM ILMIAH', title: 'SEMINAR\nNASIONAL', lineTitle: 'SEMINAR NASIONAL INOVASI 2027', sub: 'Aula Utama Graha Nusantara · 24 Des 2026 · Bandung', venue: 'Graha Nusantara · Bandung' },
  { name: 'Wisuda Sarjana', kicker: 'UPACARA RESMI', title: 'WISUDA\nANGKATAN 42', lineTitle: 'SELAMAT & SUKSES WISUDA 2027', sub: 'Mencetak generasi profesional yang berintegritas.', venue: 'Balai Sidang · Yogyakarta' },
  { name: 'Bazar Kreatif', kicker: 'FESTIVAL UMKM', title: 'PASAR\nKREATIF', lineTitle: 'BAZAR PRODUK LOKAL NUSANTARA', sub: 'Ratusan karya pengrajin dan kuliner daerah.', venue: 'Alun-Alun Kota · Surabaya' },
  { name: 'Grand Opening', kicker: 'PEMBUKAAN RESMI', title: 'GRAND\nOPENING', lineTitle: 'GRAND OPENING STUDIO CETAK MODERN', sub: 'Diskon perdana sertifikat, buku, brosur & kalender.', venue: 'Jl. Diponegoro 18 · Semarang' },
  { name: 'Konferensi Tech', kicker: 'AGENDA TAHUNAN', title: 'TEMU\nTEKNOLOGI', lineTitle: 'KONFERENSI TEKNOLOGI TERAPAN 2027', sub: 'Menghubungkan peneliti, praktisi & industri.', venue: 'Convention Hall · Medan' },
  { name: 'Rakerda 2027', kicker: 'KONGRES RESMI', title: 'RAKERDA\nTAHUNAN', lineTitle: 'RAPAT KERJA DAERAH 2027', sub: 'Sinergi layanan publik akurat dan tepat sasaran.', venue: 'Hotel Sari · Makassar' },
  { name: 'Pekan Olahraga', kicker: 'KOMPETISI RESMI', title: 'PEKAN\nOLAHRAGA', lineTitle: 'SELAMAT BERTANDING PORDA 2027', sub: 'Junjung tinggi sportivitas dan persaudaraan.', venue: 'Gelora Utama · Palembang' },
  { name: 'Kampanye Sehat', kicker: 'LAYANAN PUBLIK', title: 'GERAKAN\nSEHAT', lineTitle: 'PEMERIKSAAN KESEHATAN GRATIS 2027', sub: 'Konsultasi umum dan edukasi gizi keluarga.', venue: 'Puskesmas Terpadu · Bogor' },
  { name: 'PPDB 2027', kicker: 'INFO PENDAFTARAN', title: 'PPDB\n2027/2028', lineTitle: 'PENERIMAAN PESERTA DIDIK BARU 2027', sub: 'Pendidikan berkarakter dengan fasilitas lengkap.', venue: 'Kampus Terpadu · Solo' },
  { name: 'Expo Properti', kicker: 'PAMERAN HUNIAN', title: 'EXPO\nPROPERTI', lineTitle: 'PAMERAN HUNIAN & INVESTASI 2027', sub: 'Pilihan rumah tropis dan ruko strategis seluruh kota.', venue: 'Convention Hall · Jakarta' },
  { name: 'Promo Ramadhan', kicker: 'SPESIAL RAMADHAN', title: 'BERKAH\nRAMADHAN', lineTitle: 'PROMO SPESIAL BULAN RAMADHAN 2027', sub: 'Bingkisan, katering buka bersama & paket hemat keluarga.', venue: 'Seluruh Cabang Resmi' },
  { name: 'Halal Bihalal', kicker: 'SILATURAHMI AKBAR', title: 'HALAL\nBIHALAL', lineTitle: 'SELAMAT IDUL FITRI & HALAL BIHALAL', sub: 'Mohon maaf lahir dan batin, pererat persaudaraan.', venue: 'Aula Utama · Surabaya' },
  { name: 'Dirgahayu RI', kicker: '17 AGUSTUS', title: 'DIRGAHAYU\nINDONESIA', lineTitle: 'DIRGAHAYU REPUBLIK INDONESIA', sub: 'Bersatu berkarya menuju masa depan yang tangguh.', venue: 'Seluruh Indonesia' },
  { name: 'Job Fair 2027', kicker: 'BURSA KERJA', title: 'JOB FAIR\nNASIONAL', lineTitle: 'BURSA KERJA & KARIR TERPADU 2027', sub: 'Lebih dari 60 perusahaan membuka lowongan aktif.', venue: 'Gedung Serbaguna · Bandung' },
  { name: 'Kuliner Nusantara', kicker: 'FESTIVAL RASA', title: 'FESTIVAL\nKULINER', lineTitle: 'PEKAN KULINER NUSANTARA 2027', sub: 'Ragam hidangan tradisional dan jajanan kekinian.', venue: 'Plaza Kota · Yogyakarta' },
  { name: 'Lomba Sains', kicker: 'OLIMPIADE PELAJAR', title: 'OLIMPIADE\nSAINS 2027', lineTitle: 'KOMPETISI SAINS & LITERASI 2027', sub: 'Mendorong generasi kritis, jujur, dan berprestasi.', venue: 'Kampus Sains · Semarang' },
  { name: 'Konser Amal', kicker: 'PEDULI SESAMA', title: 'MALAM\nPEDULI', lineTitle: 'KONSER AMAL & PENGGALANGAN DANA', sub: 'Seluruh hasil donasi disalurkan untuk pendidikan.', venue: 'Gedung Kesenian · Malang' },
  { name: 'Pekan Buku', kicker: 'LITERASI KOTA', title: 'PEKAN\nBUKU 2027', lineTitle: 'PAMERAN BUKU & LITERASI KOTA 2027', sub: 'Diskon koleksi penerbit lokal dan bincang penulis.', venue: 'Perpustakaan Daerah · Denpasar' },
  { name: 'Service Motor', kicker: 'BENGKEL RESMI', title: 'SERVIS &\nSPAREPART', lineTitle: 'BENGKEL RESMI & SUKU CADANG ASLI', sub: 'Pengerjaan cepat oleh mekanik berpengalaman.', venue: 'Jl. Ahmad Yani 45 · Bekasi' },
  { name: 'Toko Bangunan', kicker: 'MATERIAL LENGKAP', title: 'GROSIR\nBANGUNAN', lineTitle: 'PUSAT MATERIAL & CAT BERKUALITAS', sub: 'Stok lengkap proyek rumah hingga gedung bertingkat.', venue: 'Jl. Sudirman 112 · Tangerang' },
  { name: 'Klinik Gigi', kicker: 'SENYUM SEHAT', title: 'PERAWATAN\nGIGI', lineTitle: 'KLINIK GIGI & ESTETIKA KELUARGA', sub: 'Konsultasi ramah anak dengan alat steril modern.', venue: 'Ruko Graha · Depok' },
  { name: 'Apotek 24 Jam', kicker: 'SIAGA KESEHATAN', title: 'APOTEK\n24 JAM', lineTitle: 'APOTEK LENGKAP & KONSULTASI OBAT', sub: 'Layanan resep dokter, vitamin & alat kesehatan.', venue: 'Jl. Pahlawan 8 · Medan' },
  { name: 'Katering Harian', kicker: 'SEGAR & HALAL', title: 'KATERING\nNUSANTARA', lineTitle: 'TERIMA PESANAN KATERING & NASI BOX', sub: 'Cocok untuk rapat kantor, seminar, dan syukuran.', venue: 'WA: 0812-0000-2027' },
  { name: 'Agen Tour', kicker: 'PERJALANAN AMAN', title: 'WISATA &\nUMROH', lineTitle: 'BIRO PERJALANAN WISATA & UMROH', sub: 'Jadwal pasti, akomodasi nyaman, pendamping ahli.', venue: 'Kantor Cabang · Makassar' },
  { name: 'Percetakan Offset', kicker: 'KUALITAS PRACETAK', title: 'OFFSET &\nDIGITAL', lineTitle: 'PERCETAKAN OFFSET, BUKU & KEMASAN', sub: 'Hasil tajam, tepat waktu, harga grosir bersaing.', venue: 'Workshop CetakStudio' },
  { name: 'Koperasi Simpan', kicker: 'EKONOMI BERSAMA', title: 'KOPERASI\nSEJAHTERA', lineTitle: 'RAT & PROGRAM KOPERASI MANDIRI', sub: 'Tumbuh bersama anggota secara transparan.', venue: 'Gedung Koperasi · Palembang' },
  { name: 'Hari Guru', kicker: 'APRESIASI PENDIDIK', title: 'SELAMAT\nHARI GURU', lineTitle: 'SELAMAT HARI GURU NASIONAL 2027', sub: 'Terima kasih atas dedikasi mencerdaskan bangsa.', venue: 'Keluarga Besar Sekolah' },
  { name: 'Musyawarah Warga', kicker: 'FORUM RT/RW', title: 'RAPAT\nWARGA', lineTitle: 'MUSYAWARAH & KERJA BAKTI WARGA', sub: 'Wujudkan lingkungan bersih, aman, dan guyub.', venue: 'Balai Pertemuan RW 04' },
  { name: 'Workshop Desain', kicker: 'KELAS TERBUKA', title: 'BELAJAR\nDESAIN', lineTitle: 'PELATIHAN DESAIN & CETAK MASSAL', sub: 'Dari konsep hingga hasil cetak profesional.', venue: 'Ruang Kreatif · Jakarta' },
];

const BANNER_PRESETS = [
  { presetId: 'banner-rollup', presetName: 'Roll-Up Banner 80×200', widthMm: 800, heightMm: 2000, unit: 'cm' as const, dpi: 150 as const, bleedMm: 10, orientation: 'portrait' as const },
  { presetId: 'banner-x', presetName: 'X-Banner 60×160', widthMm: 600, heightMm: 1600, unit: 'cm' as const, dpi: 150 as const, bleedMm: 10, orientation: 'portrait' as const },
  { presetId: 'banner-outdoor', presetName: 'Spanduk Outdoor 300×100', widthMm: 3000, heightMm: 1000, unit: 'cm' as const, dpi: 150 as const, bleedMm: 20, orientation: 'landscape' as const },
  { presetId: 'banner-web', presetName: 'Banner Web 1200×400', widthMm: 203.2, heightMm: 67.73, unit: 'px' as const, dpi: 150 as const, bleedMm: 0, orientation: 'landscape' as const },
];

const CALENDAR_ORGS = [
  'UNIVERSITAS NUSANTARA',
  'INSTITUT TEKNOLOGI HARAPAN',
  'FAKULTAS TEKNIK & SAINS',
  'UNIVERSITAS CITRA BANGSA',
  'POLITEKNIK NEGERI KARYA',
  'AKADEMI DESAIN & ARSITEKTUR',
  'FAKULTAS KEDOKTERAN MEDIKA',
  'SEKOLAH TINGGI EKONOMI',
  'BANK KARYA DAERAH',
  'KOPERASI MANDIRI SEJAHTERA',
  'RS HARAPAN SEHAT',
  'DINAS PARIWISATA & BUDAYA',
  'PT GRAHA ARSITEKTUR',
  'YAYASAN PENDIDIKAN MULIA',
  'ASOSIASI DESAINER INDONESIA',
  'KOMUNITAS ALAM LESTARI',
  'BANK SYARIAH HARAPAN',
  'KEMENTERIAN PENDIDIKAN',
  'UNIVERSITAS PENDIDIKAN RAYA',
  'KLINIK MEDIKA SENTOSA',
  'HOTEL PURI NUSANTARA',
  'PT SINAR LOGISTIK',
  'STUDIO ARSITEKTUR RUPA',
  'PENERBIT AKSARA TIMUR',
  'FAKULTAS HUKUM NASIONAL',
  'INSTITUT SENI RUPA KOTA',
  'TOKO BUKU CAKRAWALA',
  'GERAKAN LITERASI MUDA',
  'AKADEMI BAHASA DUNIA',
  'LEMBAGA RISET PANGAN',
];

const CAL_GRID_STYLES: Array<'academic' | 'editorial' | 'minimal' | 'bordered' | 'pill'> = [
  'academic',
  'editorial',
  'minimal',
  'bordered',
  'pill',
];

const CALENDAR_VARIANTS: Array<{
  variant: CalendarVariant;
  presetId: string;
  presetName: string;
  widthMm: number;
  heightMm: number;
  orientation: 'landscape' | 'portrait';
  label: string;
}> = [
  { variant: 'desk', presetId: 'cal-desk', presetName: 'Kalender Duduk / Meja (Landscape)', widthMm: 210, heightMm: 148, orientation: 'landscape', label: 'Duduk Landscape' },
  { variant: 'desk-tent-port', presetId: 'cal-desk-port', presetName: 'Kalender Duduk Segitiga (Portrait)', widthMm: 150, heightMm: 210, orientation: 'portrait', label: 'Duduk Segitiga' },
  { variant: 'wall-12', presetId: 'cal-wall-12', presetName: 'Kalender Dinding 12 Lembar (A3)', widthMm: 297, heightMm: 420, orientation: 'portrait', label: 'Dinding 12 Lembar' },
  { variant: 'wall-6', presetId: 'cal-wall-6', presetName: 'Kalender Dinding 6 Lembar (2 Bln)', widthMm: 320, heightMm: 480, orientation: 'portrait', label: 'Dinding 6 Lembar' },
  { variant: 'wall-4', presetId: 'cal-wall-4', presetName: 'Kalender Dinding 4 Lembar (3 Bln)', widthMm: 320, heightMm: 480, orientation: 'portrait', label: 'Dinding 4 Lembar' },
  { variant: 'wall-3', presetId: 'cal-wall-3', presetName: 'Kalender Dinding 3 Lembar (4 Bln)', widthMm: 320, heightMm: 480, orientation: 'portrait', label: 'Dinding 3 Lembar' },
  { variant: 'wall-1', presetId: 'cal-wall-1', presetName: 'Kalender Dinding 1 Lembar (Poster)', widthMm: 420, heightMm: 594, orientation: 'portrait', label: 'Poster 1 Lembar' },
  { variant: 'pocket', presetId: 'cal-pocket', presetName: 'Kalender Saku (Kartu Bolak-Balik)', widthMm: 85, heightMm: 55, orientation: 'landscape', label: 'Kalender Saku' },
  { variant: 'magnet', presetId: 'cal-magnet', presetName: 'Kalender Magnet Kulkas', widthMm: 100, heightMm: 140, orientation: 'portrait', label: 'Magnet Kulkas' },
  { variant: 'planner', presetId: 'cal-planner', presetName: 'Kalender Planner Bulanan', widthMm: 297, heightMm: 210, orientation: 'landscape', label: 'Planner Bulanan' },
];

const CERT_LAYOUT_LABELS = [
  'Klasik Terpusat',
  'Sidebar Eksekutif',
  'Header Pita Atas',
  'Swiss Asimetris',
  'Bingkai Medali Atas',
  'Diagonal Korporat',
  'Gala Gelap Mewah',
  'Atelier Minimalis',
];

const FLYER_LAYOUT_LABELS = [
  'Hero Foto',
  'Poster Tipografi',
  'Split Diagonal',
  'Majalah Editorial',
  'Undangan Bingkai',
  'Kartu Promo',
];

const BANNER_LAYOUT_LABELS = [
  'Klasik Foto',
  'Poster Tegas Gelap',
  'Split Editorial',
  'Blok Warna Modern',
  'Bingkai Formal',
];

const CAL_LAYOUT_LABELS = [
  'Header Atas Klasik',
  'Sidebar Kiri Split',
  'Tipografi Minimalis',
  'Footer Aksen Bawah',
  'Kartu Dual Editorial',
];

function buildCertificateTemplates(): TemplateRecord[] {
  const list: TemplateRecord[] = [];
  for (let i = 0; i < 300; i++) {
    const num = String(i + 1).padStart(3, '0');
    const layoutIdx = (i * 3) % 8;
    const style = ALL_STYLES[(i * 7 + 1 + Math.floor(i / 8) * 5) % ALL_STYLES.length];
    const basePalette = RICH_PALETTES[(i * 11 + 3 + Math.floor(i / 5) * 4) % RICH_PALETTES.length];
    // Layout 6 guarantees authentic dark-prestige certificates with gold accents
    const p: ArtPalette =
      layoutIdx === 6
        ? {
            ...basePalette,
            paper: i % 16 < 8 ? '#151B1E' : basePalette.primary,
            secondary: '#263136',
            ink: '#FAF8F4',
            muted: '#D5CFC3',
            onPrimary: '#151B1E',
            darkCanvas: true,
          }
        : basePalette;
    const theme = CERT_THEMES[(i * 7 + Math.floor(i / 30) * 3) % CERT_THEMES.length];
    const preset = CERT_PRESETS[(i * 3 + Math.floor(i / 8)) % CERT_PRESETS.length];
    const displayFont = SERIF_TITLES[(i * 2 + Math.floor(i / 6)) % SERIF_TITLES.length];
    const nameFont =
      layoutIdx === 3 || layoutIdx === 5
        ? SANS_TITLES[(i * 3) % SANS_TITLES.length]
        : SCRIPT_FONTS[(i * 2 + Math.floor(i / 5)) % SCRIPT_FONTS.length];
    const W = preset.widthMm;
    const H = preset.heightMm;
    const s = Math.min(W, H) / 210;
    const idPrefix = `vc${num}`;
    const isPortrait = preset.orientation === 'portrait';
    const isDoubleSided = i % 3 === 0;
    const bgUrl = buildArtworkBackgroundUrl(style, p, W, H);
    const medalUrl = buildMedalSealUrl(p.darkCanvas ? p.gold : p.primary, p.gold);
    const mainTitleColor = p.darkCanvas ? p.gold : getTitleColor(p);
    const sigLineColor = p.darkCanvas ? p.gold : p.ink;
    const accentText = p.darkCanvas ? '#E8CA80' : p.accent;

    let elements: StudioElement[] = [];

    if (layoutIdx === 1) {
      // Layout 1: Left-Aligned Modern Executive with Bold Vertical Color Sidebar
      const sideW = W * (isPortrait ? 0.28 : 0.3);
      const bodyX = sideW + 14 * s;
      const bodyW = W - bodyX - 18 * s;
      elements = [
        { id: `${idPrefix}-bg`, type: 'shape', name: 'Latar Kertas', x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.paper, stroke: 'transparent', strokeWidth: 0 },
        { id: `${idPrefix}-sb`, type: 'shape', name: 'Panel Samping Utama', x: 0, y: 0, width: sideW, height: H, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.primary, stroke: 'transparent', strokeWidth: 0 },
        { id: `${idPrefix}-sbl`, type: 'shape', name: 'Garis Emas Vertikal', x: sideW, y: 0, width: 2.2 * s, height: H, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.gold, stroke: 'transparent', strokeWidth: 0 },
        { id: `${idPrefix}-mdl`, type: 'image', name: 'Medali Penghargaan', x: (sideW - 30 * s) / 2, y: 22 * s, width: 30 * s, height: 33 * s, rotation: 0, opacity: 1, visible: true, locked: false, src: medalUrl, fit: 'contain' },
        { id: `${idPrefix}-slb`, type: 'text', name: 'Label Panel', x: 6 * s, y: 64 * s, width: sideW - 12 * s, height: 22 * s, rotation: 0, opacity: 0.92, visible: true, locked: false, text: `${theme.sub}\n\n2026 / 2027`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.5 * s, fontWeight: '700', letterSpacing: 110, lineHeight: 1.5, textAlign: 'center', color: p.gold },
        { id: `${idPrefix}-qr`, type: 'qr', name: 'QR Verifikasi', x: (sideW - 22 * s) / 2, y: H - 46 * s, width: 22 * s, height: 24 * s, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/verify/{{kode}}', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: '{{kode}}' },
        { id: `${idPrefix}-no`, type: 'text', name: 'Nomor Sertifikat', x: bodyX, y: 24 * s, width: bodyW, height: 8 * s, rotation: 0, opacity: 0.85, visible: true, locked: false, text: 'NO. {{nomor}}', variableKey: 'nomor', fontFamily: '"JetBrains Mono", monospace', fontSize: 8.2 * s, lineHeight: 1.2, textAlign: 'left', color: p.muted },
        { id: `${idPrefix}-ttl`, type: 'text', name: 'Judul Sertifikat', x: bodyX, y: 36 * s, width: bodyW, height: 22 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.main, fontFamily: displayFont, fontSize: (isPortrait ? 26 : 33) * s, fontWeight: '700', letterSpacing: 90, lineHeight: 1.08, textAlign: 'left', color: mainTitleColor },
        { id: `${idPrefix}-gv`, type: 'text', name: 'Label Penerima', x: bodyX, y: 68 * s, width: bodyW, height: 8 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: 'Dengan bangga diberikan kepada:', fontFamily: '"Lora", Georgia, serif', fontSize: 10 * s, fontStyle: 'italic', lineHeight: 1.2, textAlign: 'left', color: p.muted },
        { id: `${idPrefix}-nm`, type: 'text', name: 'Nama Penerima ({{nama}})', x: bodyX, y: 80 * s, width: bodyW, height: 24 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: '{{nama}}', variableKey: 'nama', fontFamily: nameFont, fontSize: (nameFont.includes('Great Vibes') ? 38 : 27) * s, fontWeight: nameFont.includes('Great Vibes') ? 'normal' : '700', lineHeight: 1.15, textAlign: 'left', color: p.ink, autoShrink: true, minFontSize: 14 },
        { id: `${idPrefix}-ln`, type: 'shape', name: 'Garis Bawah Nama', x: bodyX, y: 108 * s, width: bodyW * 0.72, height: 1.2 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'line', fill: p.gold, stroke: p.gold, strokeWidth: 0.9 * s },
        { id: `${idPrefix}-ds`, type: 'text', name: 'Deskripsi & Peran', x: bodyX, y: 116 * s, width: bodyW, height: 30 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.body, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 10.2 * s, lineHeight: 1.55, textAlign: 'left', color: p.ink, autoShrink: true, minFontSize: 8 },
        { id: `${idPrefix}-s1l`, type: 'shape', name: 'Garis TTD', x: bodyX, y: H - 36 * s, width: 64 * s, height: 0.8 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'line', fill: sigLineColor, stroke: sigLineColor, strokeWidth: 0.5 * s },
        { id: `${idPrefix}-s1t`, type: 'text', name: 'Penandatangan', x: bodyX, y: H - 33 * s, width: 70 * s, height: 16 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: `${theme.leftName}\n${theme.leftRole}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 8 * s, fontWeight: '600', lineHeight: 1.4, textAlign: 'left', color: p.ink },
      ];
      if (!isPortrait) {
        elements.push(
          { id: `${idPrefix}-s2l`, type: 'shape', name: 'Garis TTD Kanan', x: W - 82 * s, y: H - 36 * s, width: 60 * s, height: 0.8 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'line', fill: sigLineColor, stroke: sigLineColor, strokeWidth: 0.5 * s },
          { id: `${idPrefix}-s2t`, type: 'text', name: 'Penandatangan Kanan', x: W - 82 * s, y: H - 33 * s, width: 64 * s, height: 16 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: `${theme.rightName}\n${theme.rightRole}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 8 * s, fontWeight: '600', lineHeight: 1.4, textAlign: 'left', color: p.ink }
        );
      }
    } else if (layoutIdx === 2) {
      // Layout 2: Bold Solid Top Hero Band + Gold Accent Strip
      const bandH = H * (isPortrait ? 0.24 : 0.29);
      elements = [
        { id: `${idPrefix}-bg`, type: 'shape', name: 'Latar Kertas', x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.paper, stroke: 'transparent', strokeWidth: 0 },
        { id: `${idPrefix}-bd`, type: 'shape', name: 'Blok Header Atas', x: 0, y: 0, width: W, height: bandH, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.primary, stroke: 'transparent', strokeWidth: 0 },
        { id: `${idPrefix}-gl`, type: 'shape', name: 'Pita Emas', x: 0, y: bandH, width: W, height: 2.6 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.gold, stroke: 'transparent', strokeWidth: 0 },
        { id: `${idPrefix}-frm`, type: 'frame', name: 'Bingkai Tipis', x: 10 * s, y: bandH + 10 * s, width: W - 20 * s, height: H - bandH - 20 * s, rotation: 0, opacity: 0.55, visible: true, locked: false, frameStyle: 'minimal-double', stroke: p.gold, strokeWidth: 0.45 * s, fill: 'transparent' },
        { id: `${idPrefix}-ttl`, type: 'text', name: 'Judul Header', x: 24 * s, y: bandH * 0.22, width: W - 48 * s, height: bandH * 0.42, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.main, fontFamily: displayFont, fontSize: (isPortrait ? 28 : 34) * s, fontWeight: '700', letterSpacing: 140, lineHeight: 1.05, textAlign: 'center', color: '#FFFFFF' },
        { id: `${idPrefix}-sub`, type: 'text', name: 'Subjudul Header', x: 24 * s, y: bandH * 0.66, width: W - 48 * s, height: 10 * s, rotation: 0, opacity: 0.94, visible: true, locked: false, text: `${theme.sub}   ·   NO. {{nomor}}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 8.6 * s, fontWeight: '600', letterSpacing: 140, lineHeight: 1.2, textAlign: 'center', color: p.gold },
        { id: `${idPrefix}-gv`, type: 'text', name: 'Pengantar', x: 28 * s, y: bandH + 22 * s, width: W - 56 * s, height: 8 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: 'Sertifikat ini diberikan dengan penuh penghargaan kepada:', fontFamily: '"Lora", Georgia, serif', fontSize: 10 * s, fontStyle: 'italic', lineHeight: 1.2, textAlign: 'center', color: p.muted },
        { id: `${idPrefix}-bx`, type: 'shape', name: 'Kotak Nama Highlight', x: 26 * s, y: bandH + 34 * s, width: W - 52 * s, height: 26 * s, rotation: 0, opacity: 0.11, visible: true, locked: false, shapeKind: 'rect', fill: p.secondary, stroke: p.gold, strokeWidth: 0.4 * s, borderRadius: 2 },
        { id: `${idPrefix}-nm`, type: 'text', name: 'Nama Penerima ({{nama}})', x: 28 * s, y: bandH + 36 * s, width: W - 56 * s, height: 22 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: '{{nama}}', variableKey: 'nama', fontFamily: nameFont, fontSize: (nameFont.includes('Great Vibes') ? 38 : 27) * s, fontWeight: nameFont.includes('Great Vibes') ? 'normal' : '700', lineHeight: 1.15, textAlign: 'center', color: p.ink, autoShrink: true, minFontSize: 14 },
        { id: `${idPrefix}-ds`, type: 'text', name: 'Deskripsi', x: 34 * s, y: bandH + 66 * s, width: W - 68 * s, height: 26 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.body, fontFamily: '"Times New Roman", Times, serif', fontSize: 10.6 * s, lineHeight: 1.5, textAlign: 'center', color: p.ink, autoShrink: true, minFontSize: 8.5 },
        { id: `${idPrefix}-qr`, type: 'qr', name: 'QR Verifikasi', x: 22 * s, y: H - 44 * s, width: 20 * s, height: 22 * s, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/verify/{{kode}}', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: '{{kode}}' },
        { id: `${idPrefix}-s1l`, type: 'shape', name: 'Garis TTD Kiri', x: W - 144 * s, y: H - 35 * s, width: 52 * s, height: 0.8 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'line', fill: sigLineColor, stroke: sigLineColor, strokeWidth: 0.5 * s },
        { id: `${idPrefix}-s1t`, type: 'text', name: 'Penandatangan Kiri', x: W - 148 * s, y: H - 32 * s, width: 60 * s, height: 14 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: `${theme.leftName}\n${theme.leftRole}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.4 * s, fontWeight: '600', lineHeight: 1.35, textAlign: 'center', color: p.ink },
        { id: `${idPrefix}-s2l`, type: 'shape', name: 'Garis TTD Kanan', x: W - 78 * s, y: H - 35 * s, width: 52 * s, height: 0.8 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'line', fill: sigLineColor, stroke: sigLineColor, strokeWidth: 0.5 * s },
        { id: `${idPrefix}-s2t`, type: 'text', name: 'Penandatangan Kanan', x: W - 82 * s, y: H - 32 * s, width: 60 * s, height: 14 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: `${theme.rightName}\n${theme.rightRole}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.4 * s, fontWeight: '600', lineHeight: 1.35, textAlign: 'center', color: p.ink },
      ];
    } else if (layoutIdx === 3) {
      // Layout 3: Minimal Swiss Editorial Asymmetric Grid
      const m = 18 * s;
      elements = [
        { id: `${idPrefix}-bg`, type: 'shape', name: 'Latar Kertas', x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: '#FFFFFF', stroke: 'transparent', strokeWidth: 0 },
        { id: `${idPrefix}-bar`, type: 'shape', name: 'Aksen Bar Atas', x: m, y: m, width: 32 * s, height: 3.6 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.primary, stroke: 'transparent', strokeWidth: 0 },
        { id: `${idPrefix}-no`, type: 'text', name: 'Nomor Indeks', x: W - 98 * s, y: m - 1 * s, width: 80 * s, height: 8 * s, rotation: 0, opacity: 0.85, visible: true, locked: false, text: 'NO. {{nomor}}', variableKey: 'nomor', fontFamily: '"JetBrains Mono", monospace', fontSize: 8 * s, fontWeight: '600', lineHeight: 1.2, textAlign: 'right', color: p.primary },
        { id: `${idPrefix}-ttl`, type: 'text', name: 'Judul Editorial', x: m, y: m + 12 * s, width: W - m * 2, height: 22 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: `${theme.main}\n${theme.sub}`, fontFamily: '"Oswald", system-ui, sans-serif', fontSize: (isPortrait ? 20 : 23) * s, fontWeight: '700', letterSpacing: 90, lineHeight: 1.15, textAlign: 'left', color: p.primary },
        { id: `${idPrefix}-hr1`, type: 'shape', name: 'Garis Pemisah Atas', x: m, y: m + 44 * s, width: W - m * 2, height: 1 * s, rotation: 0, opacity: 0.45, visible: true, locked: false, shapeKind: 'line', fill: p.primary, stroke: p.primary, strokeWidth: 0.6 * s },
        { id: `${idPrefix}-nm`, type: 'text', name: 'Nama Penerima ({{nama}})', x: m, y: m + 54 * s, width: W - m * 2, height: 26 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: '{{nama}}', variableKey: 'nama', fontFamily: '"Playfair Display", Georgia, serif', fontSize: (isPortrait ? 27 : 34) * s, fontWeight: '700', lineHeight: 1.12, textAlign: 'left', color: '#1B1B18', autoShrink: true, minFontSize: 15 },
        { id: `${idPrefix}-ds`, type: 'text', name: 'Deskripsi', x: m, y: m + 86 * s, width: (W - m * 2) * 0.78, height: 24 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.body, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 9.8 * s, lineHeight: 1.55, textAlign: 'left', color: '#45433E', autoShrink: true, minFontSize: 8 },
        { id: `${idPrefix}-hr2`, type: 'shape', name: 'Garis Pemisah Bawah', x: m, y: H - 56 * s, width: W - m * 2, height: 0.8 * s, rotation: 0, opacity: 0.3, visible: true, locked: false, shapeKind: 'line', fill: '#1B1B18', stroke: '#1B1B18', strokeWidth: 0.4 * s },
        { id: `${idPrefix}-m1`, type: 'text', name: 'Meta Peran', x: m, y: H - 48 * s, width: (W - m * 2) * 0.25, height: 18 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: `PERAN\n{{peran}}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.5 * s, fontWeight: '600', lineHeight: 1.5, textAlign: 'left', color: '#1B1B18' },
        { id: `${idPrefix}-m2`, type: 'text', name: 'Meta Instansi', x: m + (W - m * 2) * 0.27, y: H - 48 * s, width: (W - m * 2) * 0.3, height: 18 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: `INSTANSI\n{{instansi}}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.5 * s, fontWeight: '600', lineHeight: 1.5, textAlign: 'left', color: '#1B1B18' },
        { id: `${idPrefix}-s1t`, type: 'text', name: 'Pengesahan', x: m + (W - m * 2) * 0.59, y: H - 48 * s, width: (W - m * 2) * 0.24, height: 22 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: `PENGESAHAN\n${theme.leftName}\n${theme.leftRole}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.2 * s, fontWeight: '600', lineHeight: 1.45, textAlign: 'left', color: '#1B1B18' },
        { id: `${idPrefix}-qr`, type: 'qr', name: 'QR Verifikasi', x: W - m - 22 * s, y: H - 49 * s, width: 22 * s, height: 24 * s, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/verify/{{kode}}', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: '{{kode}}' },
      ];
    } else if (layoutIdx === 4) {
      // Layout 4: Central Crest Diploma with Primary Tinted Name Banner
      elements = [
        { id: `${idPrefix}-art`, type: 'image', name: `Ornamen ${ARTWORK_STYLE_LABELS[style]}`, x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, src: bgUrl, fit: 'cover' },
        { id: `${idPrefix}-mdl`, type: 'image', name: 'Lencana Utama', x: W / 2 - 15 * s, y: (isPortrait ? 26 : 18) * s, width: 30 * s, height: 33 * s, rotation: 0, opacity: 1, visible: true, locked: false, src: medalUrl, fit: 'contain' },
        { id: `${idPrefix}-ttl`, type: 'text', name: 'Judul Diploma', x: 24 * s, y: (isPortrait ? 64 : 53) * s, width: W - 48 * s, height: 14 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: `${theme.main} ${theme.name.toUpperCase()}`, fontFamily: displayFont, fontSize: (isPortrait ? 19 : 22) * s, fontWeight: '700', letterSpacing: 130, lineHeight: 1.15, textAlign: 'center', color: mainTitleColor },
        { id: `${idPrefix}-no`, type: 'text', name: 'Nomor', x: 32 * s, y: (isPortrait ? 80 : 69) * s, width: W - 64 * s, height: 7 * s, rotation: 0, opacity: 0.9, visible: true, locked: false, text: 'Nomor: {{nomor}}  ·  {{tanggal}}', fontFamily: '"JetBrains Mono", monospace', fontSize: 7.8 * s, lineHeight: 1.2, textAlign: 'center', color: p.muted },
        { id: `${idPrefix}-ban`, type: 'shape', name: 'Pita Nama Penerima', x: 28 * s, y: (isPortrait ? 98 : 83) * s, width: W - 56 * s, height: 24 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.primary, stroke: p.gold, strokeWidth: 0.65 * s },
        { id: `${idPrefix}-nm`, type: 'text', name: 'Nama Penerima ({{nama}})', x: 32 * s, y: (isPortrait ? 102 : 86.5) * s, width: W - 64 * s, height: 18 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: '{{nama}}', variableKey: 'nama', fontFamily: nameFont, fontSize: (nameFont.includes('Great Vibes') ? 32 : 23) * s, fontWeight: nameFont.includes('Great Vibes') ? 'normal' : '700', lineHeight: 1.15, textAlign: 'center', color: '#FFFFFF', autoShrink: true, minFontSize: 13 },
        { id: `${idPrefix}-ds`, type: 'text', name: 'Deskripsi', x: 36 * s, y: (isPortrait ? 132 : 114) * s, width: W - 72 * s, height: 28 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.body, fontFamily: '"Lora", Georgia, serif', fontSize: 10.4 * s, lineHeight: 1.55, textAlign: 'center', color: p.ink, autoShrink: true, minFontSize: 8.5 },
        { id: `${idPrefix}-s1l`, type: 'shape', name: 'Garis TTD Kiri', x: 34 * s, y: H - 38 * s, width: 56 * s, height: 0.8 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'line', fill: sigLineColor, stroke: sigLineColor, strokeWidth: 0.45 * s },
        { id: `${idPrefix}-s1t`, type: 'text', name: 'Penandatangan Kiri', x: 26 * s, y: H - 35 * s, width: 72 * s, height: 14 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: `${theme.leftName}\n${theme.leftRole}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.8 * s, fontWeight: '600', lineHeight: 1.4, textAlign: 'center', color: p.ink },
        { id: `${idPrefix}-qr`, type: 'qr', name: 'QR Verifikasi', x: W / 2 - 10 * s, y: H - 46 * s, width: 20 * s, height: 22 * s, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/verify/{{kode}}', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: '{{kode}}' },
        { id: `${idPrefix}-s2l`, type: 'shape', name: 'Garis TTD Kanan', x: W - 90 * s, y: H - 38 * s, width: 56 * s, height: 0.8 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'line', fill: sigLineColor, stroke: sigLineColor, strokeWidth: 0.45 * s },
        { id: `${idPrefix}-s2t`, type: 'text', name: 'Penandatangan Kanan', x: W - 98 * s, y: H - 35 * s, width: 72 * s, height: 14 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: `${theme.rightName}\n${theme.rightRole}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.8 * s, fontWeight: '600', lineHeight: 1.4, textAlign: 'center', color: p.ink },
      ];
    } else if (layoutIdx === 5) {
      // Layout 5: Modern Corporate Diagonal with Left Accent Bar & Right QR
      elements = [
        { id: `${idPrefix}-art`, type: 'image', name: `Ornamen ${ARTWORK_STYLE_LABELS[style]}`, x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, src: bgUrl, fit: 'cover' },
        { id: `${idPrefix}-pl`, type: 'shape', name: 'Pita Kategori', x: 24 * s, y: 28 * s, width: 84 * s, height: 10 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.primary, stroke: 'transparent', strokeWidth: 0, borderRadius: 1 },
        { id: `${idPrefix}-sub`, type: 'text', name: 'Subjudul', x: 26 * s, y: 30 * s, width: 80 * s, height: 6 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.sub, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 6.5 * s, fontWeight: '700', letterSpacing: 90, lineHeight: 1.2, textAlign: 'center', color: '#FFFFFF' },
        { id: `${idPrefix}-ttl`, type: 'text', name: 'Judul Modern', x: 24 * s, y: 44 * s, width: W - 82 * s, height: 22 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: `${theme.main} ${theme.name.toUpperCase()}`, fontFamily: '"Montserrat", system-ui, sans-serif', fontSize: (isPortrait ? 20 : 25) * s, fontWeight: '700', letterSpacing: 40, lineHeight: 1.12, textAlign: 'left', color: mainTitleColor },
        { id: `${idPrefix}-mdl`, type: 'image', name: 'Medali Kanan', x: W - 54 * s, y: 24 * s, width: 28 * s, height: 31 * s, rotation: 0, opacity: 1, visible: true, locked: false, src: medalUrl, fit: 'contain' },
        { id: `${idPrefix}-no`, type: 'text', name: 'Nomor', x: 24 * s, y: 69 * s, width: W - 48 * s, height: 7 * s, rotation: 0, opacity: 0.85, visible: true, locked: false, text: 'Nomor Registrasi: {{nomor}}', variableKey: 'nomor', fontFamily: '"JetBrains Mono", monospace', fontSize: 8 * s, lineHeight: 1.2, textAlign: 'left', color: p.muted },
        { id: `${idPrefix}-nm`, type: 'text', name: 'Nama Penerima ({{nama}})', x: 24 * s, y: 84 * s, width: W - 48 * s, height: 22 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: '{{nama}}', variableKey: 'nama', fontFamily: nameFont, fontSize: (isPortrait ? 26 : 31) * s, fontWeight: '700', lineHeight: 1.15, textAlign: 'left', color: p.ink, autoShrink: true, minFontSize: 14 },
        { id: `${idPrefix}-vb`, type: 'shape', name: 'Garis Samping Deskripsi', x: 24 * s, y: 112 * s, width: 2.2 * s, height: 22 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.gold, stroke: 'transparent', strokeWidth: 0 },
        { id: `${idPrefix}-ds`, type: 'text', name: 'Deskripsi', x: 31 * s, y: 112 * s, width: W - 66 * s, height: 24 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.body, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 9.8 * s, lineHeight: 1.5, textAlign: 'left', color: p.ink, autoShrink: true, minFontSize: 8 },
        { id: `${idPrefix}-s1l`, type: 'shape', name: 'Garis TTD Kiri', x: 24 * s, y: H - 35 * s, width: 56 * s, height: 0.8 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'line', fill: sigLineColor, stroke: sigLineColor, strokeWidth: 0.45 * s },
        { id: `${idPrefix}-s1t`, type: 'text', name: 'Penandatangan Kiri', x: 24 * s, y: H - 32 * s, width: 64 * s, height: 14 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: `${theme.leftName}\n${theme.leftRole}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.8 * s, fontWeight: '600', lineHeight: 1.4, textAlign: 'left', color: p.ink },
        { id: `${idPrefix}-s2l`, type: 'shape', name: 'Garis TTD Kanan', x: 100 * s, y: H - 35 * s, width: 56 * s, height: 0.8 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'line', fill: sigLineColor, stroke: sigLineColor, strokeWidth: 0.45 * s },
        { id: `${idPrefix}-s2t`, type: 'text', name: 'Penandatangan Kanan', x: 100 * s, y: H - 32 * s, width: 64 * s, height: 14 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: `${theme.rightName}\n${theme.rightRole}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.8 * s, fontWeight: '600', lineHeight: 1.4, textAlign: 'left', color: p.ink },
        { id: `${idPrefix}-qr`, type: 'qr', name: 'QR Verifikasi', x: W - 46 * s, y: H - 46 * s, width: 22 * s, height: 24 * s, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/verify/{{kode}}', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: '{{kode}}' },
      ];
    } else if (layoutIdx === 6) {
      // Layout 6: Dark Prestige Gala Certificate (Gold Foil Aesthetic)
      elements = [
        { id: `${idPrefix}-bg`, type: 'shape', name: 'Kanvas Gelap Mewah', x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.paper, stroke: 'transparent', strokeWidth: 0 },
        { id: `${idPrefix}-f1`, type: 'frame', name: 'Bingkai Emas Luar', x: 10 * s, y: 10 * s, width: W - 20 * s, height: H - 20 * s, rotation: 0, opacity: 0.95, visible: true, locked: false, frameStyle: 'classic-ornament', stroke: p.gold, strokeWidth: 0.7 * s, fill: 'transparent' },
        { id: `${idPrefix}-mdl`, type: 'image', name: 'Medali Emas Gala', x: W / 2 - 13 * s, y: (isPortrait ? 30 : 20) * s, width: 26 * s, height: 29 * s, rotation: 0, opacity: 1, visible: true, locked: false, src: medalUrl, fit: 'contain' },
        { id: `${idPrefix}-ttl`, type: 'text', name: 'Judul Emas', x: 24 * s, y: (isPortrait ? 64 : 52) * s, width: W - 48 * s, height: 18 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.main, fontFamily: '"Cinzel", Georgia, serif', fontSize: (isPortrait ? 27 : 31) * s, fontWeight: '700', letterSpacing: 160, lineHeight: 1.08, textAlign: 'center', color: p.gold },
        { id: `${idPrefix}-sub`, type: 'text', name: 'Subjudul Emas', x: 28 * s, y: (isPortrait ? 83 : 69) * s, width: W - 56 * s, height: 8 * s, rotation: 0, opacity: 0.92, visible: true, locked: false, text: theme.sub, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 8.6 * s, fontWeight: '600', letterSpacing: 190, lineHeight: 1.2, textAlign: 'center', color: accentText },
        { id: `${idPrefix}-nm`, type: 'text', name: 'Nama Penerima ({{nama}})', x: 28 * s, y: (isPortrait ? 108 : 88) * s, width: W - 56 * s, height: 24 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: '{{nama}}', variableKey: 'nama', fontFamily: '"Great Vibes", Georgia, cursive', fontSize: (isPortrait ? 38 : 42) * s, fontWeight: 'normal', lineHeight: 1.15, textAlign: 'center', color: '#FFFFFF', autoShrink: true, minFontSize: 16 },
        { id: `${idPrefix}-ln`, type: 'shape', name: 'Garis Emas', x: W / 2 - 54 * s, y: (isPortrait ? 136 : 114) * s, width: 108 * s, height: 0.9 * s, rotation: 0, opacity: 0.95, visible: true, locked: false, shapeKind: 'line', fill: p.gold, stroke: p.gold, strokeWidth: 0.65 * s },
        { id: `${idPrefix}-ds`, type: 'text', name: 'Deskripsi', x: 34 * s, y: (isPortrait ? 146 : 120) * s, width: W - 68 * s, height: 26 * s, rotation: 0, opacity: 0.92, visible: true, locked: false, text: theme.body, fontFamily: '"Times New Roman", Times, serif', fontSize: 10.6 * s, lineHeight: 1.5, textAlign: 'center', color: '#EAE5DA', autoShrink: true, minFontSize: 8.5 },
        { id: `${idPrefix}-s1l`, type: 'shape', name: 'Garis TTD Kiri', x: 34 * s, y: H - 38 * s, width: 54 * s, height: 0.8 * s, rotation: 0, opacity: 0.9, visible: true, locked: false, shapeKind: 'line', fill: p.gold, stroke: p.gold, strokeWidth: 0.45 * s },
        { id: `${idPrefix}-s1t`, type: 'text', name: 'Penandatangan Kiri', x: 26 * s, y: H - 35 * s, width: 70 * s, height: 14 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: `${theme.leftName}\n${theme.leftRole}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.8 * s, fontWeight: '600', lineHeight: 1.4, textAlign: 'center', color: '#FAF8F4' },
        { id: `${idPrefix}-qr`, type: 'qr', name: 'QR Verifikasi', x: W / 2 - 10 * s, y: H - 46 * s, width: 20 * s, height: 22 * s, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/verify/{{kode}}', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: '{{kode}}' },
        { id: `${idPrefix}-s2l`, type: 'shape', name: 'Garis TTD Kanan', x: W - 88 * s, y: H - 38 * s, width: 54 * s, height: 0.8 * s, rotation: 0, opacity: 0.9, visible: true, locked: false, shapeKind: 'line', fill: p.gold, stroke: p.gold, strokeWidth: 0.45 * s },
        { id: `${idPrefix}-s2t`, type: 'text', name: 'Penandatangan Kanan', x: W - 96 * s, y: H - 35 * s, width: 70 * s, height: 14 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: `${theme.rightName}\n${theme.rightRole}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.8 * s, fontWeight: '600', lineHeight: 1.4, textAlign: 'center', color: '#FAF8F4' },
      ];
    } else if (layoutIdx === 7) {
      // Layout 7: Botanical / Atelier Refined Single-Signature Card
      const botUrl = buildArtworkBackgroundUrl('botanical-leaf', p, W, H);
      elements = [
        { id: `${idPrefix}-art`, type: 'image', name: 'Latar Botani Atelier', x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, src: botUrl, fit: 'cover' },
        { id: `${idPrefix}-sub`, type: 'text', name: 'Judul Kecil', x: 36 * s, y: (isPortrait ? 48 : 34) * s, width: W - 72 * s, height: 8 * s, rotation: 0, opacity: 0.9, visible: true, locked: false, text: `${theme.main} · ${theme.sub}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 8.6 * s, fontWeight: '700', letterSpacing: 160, lineHeight: 1.2, textAlign: 'center', color: p.primary },
        { id: `${idPrefix}-no`, type: 'text', name: 'Nomor', x: 40 * s, y: (isPortrait ? 60 : 45) * s, width: W - 80 * s, height: 7 * s, rotation: 0, opacity: 0.85, visible: true, locked: false, text: 'No. {{nomor}}', variableKey: 'nomor', fontFamily: '"JetBrains Mono", monospace', fontSize: 7.8 * s, lineHeight: 1.2, textAlign: 'center', color: p.muted },
        { id: `${idPrefix}-gv`, type: 'text', name: 'Pengantar', x: 40 * s, y: (isPortrait ? 86 : 66) * s, width: W - 80 * s, height: 8 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: 'Atas nama segenap panitia, diberikan kepada', fontFamily: '"Lora", Georgia, serif', fontSize: 10.5 * s, fontStyle: 'italic', lineHeight: 1.2, textAlign: 'center', color: p.muted },
        { id: `${idPrefix}-nm`, type: 'text', name: 'Nama Penerima ({{nama}})', x: 28 * s, y: (isPortrait ? 102 : 79) * s, width: W - 56 * s, height: 28 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: '{{nama}}', variableKey: 'nama', fontFamily: '"Great Vibes", Georgia, cursive', fontSize: (isPortrait ? 40 : 44) * s, fontWeight: 'normal', lineHeight: 1.15, textAlign: 'center', color: p.primary, autoShrink: true, minFontSize: 16 },
        { id: `${idPrefix}-ds`, type: 'text', name: 'Deskripsi', x: 42 * s, y: (isPortrait ? 136 : 112) * s, width: W - 84 * s, height: 26 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.body, fontFamily: '"Lora", Georgia, serif', fontSize: 10.4 * s, lineHeight: 1.55, textAlign: 'center', color: p.ink, autoShrink: true, minFontSize: 8.5 },
        { id: `${idPrefix}-s1l`, type: 'shape', name: 'Garis TTD Tengah', x: W / 2 - 34 * s, y: H - 40 * s, width: 68 * s, height: 0.8 * s, rotation: 0, opacity: 0.8, visible: true, locked: false, shapeKind: 'line', fill: p.primary, stroke: p.primary, strokeWidth: 0.5 * s },
        { id: `${idPrefix}-s1t`, type: 'text', name: 'Penandatangan', x: W / 2 - 44 * s, y: H - 36 * s, width: 88 * s, height: 14 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: `${theme.leftName}\n${theme.leftRole}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 8 * s, fontWeight: '600', lineHeight: 1.4, textAlign: 'center', color: p.ink },
        { id: `${idPrefix}-qr`, type: 'qr', name: 'QR Verifikasi', x: 26 * s, y: H - 48 * s, width: 20 * s, height: 22 * s, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/verify/{{kode}}', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: '{{kode}}' },
      ];
    } else {
      // Layout 0: Classic Centered Royal with Optional Corner Medal
      const medalRight = i % 16 === 8;
      elements = [
        { id: `${idPrefix}-art`, type: 'image', name: `Ornamen ${ARTWORK_STYLE_LABELS[style]}`, x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, src: bgUrl, fit: 'cover' },
        { id: `${idPrefix}-ttl`, type: 'text', name: 'Judul Sertifikat', x: 26 * s, y: (isPortrait ? 44 : 28) * s, width: W - 52 * s, height: 18 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.main, fontFamily: displayFont, fontSize: (isPortrait ? 31 : 34) * s, fontWeight: '700', letterSpacing: 130, lineHeight: 1.08, textAlign: 'center', color: mainTitleColor },
        { id: `${idPrefix}-sub`, type: 'text', name: 'Subjudul Penghargaan', x: 32 * s, y: (isPortrait ? 66 : 48) * s, width: W - 64 * s, height: 8 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.sub, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 9.5 * s, fontWeight: '600', letterSpacing: 160, lineHeight: 1.2, textAlign: 'center', color: accentText },
        { id: `${idPrefix}-no`, type: 'text', name: 'Nomor Sertifikat', x: 40 * s, y: (isPortrait ? 78 : 58) * s, width: W - 80 * s, height: 7 * s, rotation: 0, opacity: 0.92, visible: true, locked: false, text: 'Nomor: {{nomor}}', variableKey: 'nomor', fontFamily: '"JetBrains Mono", monospace', fontSize: 8.2 * s, lineHeight: 1.2, textAlign: 'center', color: p.muted },
        { id: `${idPrefix}-gv`, type: 'text', name: 'Label Diberikan', x: 40 * s, y: (isPortrait ? 100 : 73) * s, width: W - 80 * s, height: 7 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: 'Diberikan dengan hormat kepada:', fontFamily: '"Lora", Georgia, serif', fontSize: 10.5 * s, fontStyle: 'italic', lineHeight: 1.2, textAlign: 'center', color: p.muted },
        { id: `${idPrefix}-nm`, type: 'text', name: 'Nama Penerima ({{nama}})', x: 28 * s, y: (isPortrait ? 114 : 84) * s, width: W - 56 * s, height: 24 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: '{{nama}}', variableKey: 'nama', fontFamily: nameFont, fontSize: (nameFont.includes('Great Vibes') ? 40 : 28) * s, fontWeight: nameFont.includes('Great Vibes') ? 'normal' : '700', lineHeight: 1.15, textAlign: 'center', color: p.ink, autoShrink: true, minFontSize: 15 },
        { id: `${idPrefix}-ln`, type: 'shape', name: 'Garis Bawah Nama', x: W / 2 - 58 * s, y: (isPortrait ? 142 : 110) * s, width: 116 * s, height: 1 * s, rotation: 0, opacity: 0.9, visible: true, locked: false, shapeKind: 'line', fill: p.gold, stroke: p.gold, strokeWidth: 0.65 * s },
        { id: `${idPrefix}-ds`, type: 'text', name: 'Deskripsi & Peran', x: 34 * s, y: (isPortrait ? 152 : 116) * s, width: W - 68 * s, height: 26 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.body, fontFamily: '"Times New Roman", Times, serif', fontSize: 11 * s, lineHeight: 1.5, textAlign: 'center', color: p.ink, autoShrink: true, minFontSize: 8.5 },
        { id: `${idPrefix}-s1l`, type: 'shape', name: 'Garis TTD Kiri', x: 34 * s, y: H - 38 * s, width: 56 * s, height: 0.8 * s, rotation: 0, opacity: 0.9, visible: true, locked: false, shapeKind: 'line', fill: sigLineColor, stroke: sigLineColor, strokeWidth: 0.45 * s },
        { id: `${idPrefix}-s1t`, type: 'text', name: 'Penandatangan Kiri', x: 26 * s, y: H - 35 * s, width: 72 * s, height: 14 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: `${theme.leftName}\n${theme.leftRole}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 8 * s, fontWeight: '600', lineHeight: 1.4, textAlign: 'center', color: p.ink },
        { id: `${idPrefix}-s2l`, type: 'shape', name: 'Garis TTD Kanan', x: W - 90 * s, y: H - 38 * s, width: 56 * s, height: 0.8 * s, rotation: 0, opacity: 0.9, visible: true, locked: false, shapeKind: 'line', fill: sigLineColor, stroke: sigLineColor, strokeWidth: 0.45 * s },
        { id: `${idPrefix}-s2t`, type: 'text', name: 'Penandatangan Kanan', x: W - 98 * s, y: H - 35 * s, width: 72 * s, height: 14 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: `${theme.rightName}\n${theme.rightRole}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 8 * s, fontWeight: '600', lineHeight: 1.4, textAlign: 'center', color: p.ink },
        { id: `${idPrefix}-qr`, type: 'qr', name: 'QR Code Verifikasi', x: W / 2 - 10 * s, y: H - 48 * s, width: 20 * s, height: 22 * s, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/verify/{{kode}}', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: '{{kode}}' },
        { id: `${idPrefix}-mdl`, type: 'image', name: 'Medali Emas Penghargaan', x: isPortrait ? W / 2 - 15 * s : medalRight ? W - 56 * s : 28 * s, y: isPortrait ? 196 * s : 26 * s, width: isPortrait ? 30 * s : 26 * s, height: isPortrait ? 33 * s : 29 * s, rotation: 0, opacity: 1, visible: true, locked: false, src: medalUrl, fit: 'contain' },
      ];
    }

    const backElements = isDoubleSided
      ? getBackSideElements('sertifikat', p, W, H, idPrefix, theme.name, `${theme.leftName} · ${theme.rightName}`, 2026)
      : undefined;

    list.push({
      id: `tpl-cert-${num}`,
      name: `${theme.name} (${CERT_LAYOUT_LABELS[layoutIdx]}) — ${p.label} #${num}`,
      category: 'sertifikat',
      description: `Layout: ${CERT_LAYOUT_LABELS[layoutIdx]} · Gaya: ${ARTWORK_STYLE_LABELS[style]} · ${preset.presetName} · Palet ${p.label}${isDoubleSided ? ' · Bolak-Balik (2 Sisi)' : ''}.`,
      isSystem: true,
      createdAt: NOW,
      updatedAt: NOW,
      doc: {
        spec: {
          presetId: preset.presetId,
          presetName: preset.presetName,
          category: 'sertifikat',
          widthMm: preset.widthMm,
          heightMm: preset.heightMm,
          unit: 'mm',
          dpi: 300,
          backgroundColor: layoutIdx === 3 ? '#FFFFFF' : p.paper,
          bleedMm: 3,
          orientation: preset.orientation,
        },
        elements,
        doubleSided: isDoubleSided,
        backElements,
        backBackgroundColor: p.darkCanvas ? '#1B2120' : p.paper,
      },
    });
  }
  return list;
}

const FLYER_SLIDE_COUNTS = [10, 6, 8, 5, 10, 4, 6, 8, 3, 10, 5, 6];

function buildFlyerInnerSlide(
  slideNo: number,
  totalSlides: number,
  idPrefix: string,
  theme: (typeof FLYER_THEMES)[number],
  p: ArtPalette,
  photoSrc: string,
  W: number,
  H: number,
  s: number
): { id: string; name: string; backgroundColor: string; elements: StudioElement[] } {
  const sid = `${idPrefix}-sl${slideNo}`;
  const isClosing = slideNo === totalSlides;
  const pageNumEl: StudioElement = {
    id: `${sid}-pg`,
    type: 'text',
    name: 'Nomor Halaman',
    x: W - 30 * s,
    y: H - 10 * s,
    width: 22 * s,
    height: 6 * s,
    rotation: 0,
    opacity: 0.72,
    visible: true,
    locked: false,
    text: `${String(slideNo).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`,
    fontFamily: '"JetBrains Mono", monospace',
    fontSize: 6.4 * s,
    fontWeight: '600',
    lineHeight: 1.2,
    textAlign: 'right',
    color: isClosing ? '#E8E4DC' : '#5C5A54',
  };

  if (isClosing) {
    return {
      id: `${idPrefix}-sld-${slideNo}`,
      name: `Slide ${slideNo}`,
      backgroundColor: p.primary,
      elements: [
        { id: `${sid}-bg`, type: 'shape', name: 'Latar Penutup', x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.primary, stroke: 'transparent', strokeWidth: 0 },
        { id: `${sid}-gl`, type: 'shape', name: 'Garis Aksen Emas', x: 0, y: 0, width: W, height: 5 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.gold, stroke: 'transparent', strokeWidth: 0 },
        { id: `${sid}-kk`, type: 'text', name: 'Kicker Penutup', x: 14 * s, y: 22 * s, width: W - 28 * s, height: 8 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: 'KONTAK & PENDAFTARAN', fontFamily: '"JetBrains Mono", monospace', fontSize: 6.8 * s, fontWeight: '700', letterSpacing: 130, lineHeight: 1.2, textAlign: 'center', color: p.gold },
        { id: `${sid}-tt`, type: 'text', name: 'Judul Penutup', x: 14 * s, y: 36 * s, width: W - 28 * s, height: 28 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.title, fontFamily: '"Playfair Display", Georgia, serif', fontSize: 20 * s, fontWeight: '700', lineHeight: 1.12, textAlign: 'center', color: '#FFFFFF' },
        { id: `${sid}-qr`, type: 'qr', name: 'QR Pendaftaran', x: W / 2 - 22 * s, y: H * 0.42, width: 44 * s, height: 48 * s, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/daftar', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: 'Pindai Info / Daftar' },
        { id: `${sid}-ct`, type: 'text', name: 'Info Kontak', x: 14 * s, y: H * 0.72, width: W - 28 * s, height: 26 * s, rotation: 0, opacity: 0.95, visible: true, locked: false, text: `${theme.info}\n\nWhatsApp: 0812-0000-2027 · halo@cetakstudio.id`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.8 * s, fontWeight: '600', lineHeight: 1.6, textAlign: 'center', color: '#FAF8F4' },
        pageNumEl,
      ],
    };
  }

  // Deterministic varied inner layouts for Slides 2..9
  const kind = slideNo % 8;
  const headerBar: StudioElement[] = [
    { id: `${sid}-hb`, type: 'shape', name: 'Pita Atas', x: 0, y: 0, width: W, height: 4 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.primary, stroke: 'transparent', strokeWidth: 0 },
    { id: `${sid}-tg`, type: 'text', name: 'Rubrik Slide', x: 12 * s, y: 11 * s, width: W - 24 * s, height: 6 * s, rotation: 0, opacity: 0.9, visible: true, locked: false, text: `${theme.name.toUpperCase()}  ·  ${theme.date}`, fontFamily: '"JetBrains Mono", monospace', fontSize: 5.8 * s, fontWeight: '600', letterSpacing: 90, lineHeight: 1.2, textAlign: 'left', color: p.accent },
  ];

  if (kind === 2) {
    // Slide 2: Profil & Gambaran Umum (Photo + Editorial Copy)
    return {
      id: `${idPrefix}-sld-${slideNo}`,
      name: `Slide ${slideNo}`,
      backgroundColor: '#FAF8F4',
      elements: [
        ...headerBar,
        { id: `${sid}-tt`, type: 'text', name: 'Judul Profil', x: 12 * s, y: 21 * s, width: W - 24 * s, height: 18 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: 'Tentang Program & Tujuan', fontFamily: '"Playfair Display", Georgia, serif', fontSize: 16 * s, fontWeight: '700', lineHeight: 1.15, textAlign: 'left', color: p.primary },
        { id: `${sid}-ph`, type: 'image', name: 'Foto Profil', x: 12 * s, y: 42 * s, width: W - 24 * s, height: H * 0.34, rotation: 0, opacity: 1, visible: true, locked: false, src: photoSrc, fit: 'cover' },
        { id: `${sid}-bd`, type: 'text', name: 'Deskripsi Lengkap', x: 12 * s, y: 46 * s + H * 0.34, width: W - 24 * s, height: 36 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: `${theme.desc}\n\nDirancang khusus untuk peserta, instansi, dan masyarakat umum agar mendapatkan informasi yang jelas, terstruktur, dan langsung dapat ditindaklanjuti.`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 8.2 * s, lineHeight: 1.55, textAlign: 'left', color: '#1B1B18' },
        { id: `${sid}-ln`, type: 'shape', name: 'Garis Pembatas', x: 12 * s, y: H - 22 * s, width: W - 24 * s, height: 0.7 * s, rotation: 0, opacity: 0.8, visible: true, locked: false, shapeKind: 'rect', fill: p.gold, stroke: 'transparent', strokeWidth: 0 },
        { id: `${sid}-ft`, type: 'text', name: 'Catatan Bawah', x: 12 * s, y: H - 17 * s, width: W - 46 * s, height: 8 * s, rotation: 0, opacity: 0.8, visible: true, locked: false, text: 'Geser ke slide berikutnya untuk rincian lengkap.', fontFamily: '"Lora", Georgia, serif', fontSize: 6.8 * s, fontStyle: 'italic', lineHeight: 1.2, textAlign: 'left', color: '#5C5A54' },
        pageNumEl,
      ],
    };
  }

  if (kind === 3) {
    // Slide 3: 3 Kotak Kolom Keunggulan (real editable tableConfig mode: 'columns')
    return {
      id: `${idPrefix}-sld-${slideNo}`,
      name: `Slide ${slideNo}`,
      backgroundColor: '#FFFFFF',
      elements: [
        ...headerBar,
        { id: `${sid}-tt`, type: 'text', name: 'Judul Keunggulan', x: 12 * s, y: 21 * s, width: W - 24 * s, height: 18 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: 'Keunggulan & Nilai Utama', fontFamily: '"Oswald", system-ui, sans-serif', fontSize: 17 * s, fontWeight: '700', letterSpacing: 40, lineHeight: 1.12, textAlign: 'left', color: p.primary },
        {
          id: `${sid}-col`,
          type: 'table',
          name: '3 Kotak Kolom Keunggulan',
          x: 12 * s,
          y: 44 * s,
          width: W - 24 * s,
          height: H * 0.36,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          tableConfig: {
            mode: 'columns',
            headers: [],
            rows: [],
            columnTitles: ['01 Terukur', '02 Praktis', '03 Resmi'],
            columnBodies: [
              'Seluruh materi dan layanan disusun sistematis agar mudah dipahami.',
              'Pendampingan langsung serta panduan langkah demi langkah siap pakai.',
              'Dilengkapi dokumentasi lengkap dan verifikasi kode QR unik.',
            ],
            columnAccent: p.primary,
            headerBgColor: p.primary,
            headerTextColor: '#FAF8F4',
            borderColor: '#D8D2C7',
            stripedBgColor: p.accent,
            bodyBgColor: '#FAF8F4',
            bodyTextColor: '#1B1B18',
            fontSize: 8.6 * s,
            fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
            textAlign: 'left',
            gapMm: 3,
            borderRadiusMm: 1.2,
          },
        },
        { id: `${sid}-nt`, type: 'text', name: 'Keterangan Tambahan', x: 12 * s, y: H * 0.65, width: W - 24 * s, height: 26 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: `Seluruh poin di atas dapat disesuaikan langsung melalui panel Properti — ubah jumlah kolom (2 / 3 / 4), warna header, maupun teks setiap kotak.`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.4 * s, lineHeight: 1.55, textAlign: 'left', color: '#5C5A54' },
        pageNumEl,
      ],
    };
  }

  if (kind === 4) {
    // Slide 4: Tabel Jadwal / Rundown / Kurikulum (real editable tableConfig mode: 'grid')
    return {
      id: `${idPrefix}-sld-${slideNo}`,
      name: `Slide ${slideNo}`,
      backgroundColor: '#FAF8F4',
      elements: [
        ...headerBar,
        { id: `${sid}-tt`, type: 'text', name: 'Judul Jadwal', x: 12 * s, y: 21 * s, width: W - 24 * s, height: 15 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: 'Susunan Jadwal & Agenda', fontFamily: '"Playfair Display", Georgia, serif', fontSize: 15.5 * s, fontWeight: '700', lineHeight: 1.15, textAlign: 'left', color: p.primary },
        {
          id: `${sid}-tbl`,
          type: 'table',
          name: 'Tabel Jadwal Acara',
          x: 12 * s,
          y: 41 * s,
          width: W - 24 * s,
          height: H * 0.44,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          tableConfig: {
            mode: 'grid',
            headers: ['Waktu', 'Sesi / Kegiatan', 'Keterangan'],
            rows: [
              ['08.30', 'Registrasi & Penyambutan', 'Verifikasi peserta'],
              ['09.15', 'Pembukaan & Paparan Utama', 'Ruang Utama'],
              ['11.00', 'Praktik & Diskusi Panel', 'Kelompok kerja'],
              ['13.30', 'Evaluasi & Tanya Jawab', 'Sesi terbuka'],
              ['15.00', 'Penutupan & Sertifikat', 'QR Verifikasi'],
            ],
            headerBgColor: p.primary,
            headerTextColor: '#FAF8F4',
            borderColor: '#D8D2C7',
            stripedBgColor: '#F1ECE2',
            bodyBgColor: '#FFFFFF',
            bodyTextColor: '#1B1B18',
            fontSize: 8.2 * s,
            fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
            textAlign: 'left',
            showHeader: true,
          },
        },
        { id: `${sid}-ft`, type: 'text', name: 'Info Lokasi', x: 12 * s, y: H * 0.72, width: W - 24 * s, height: 18 * s, rotation: 0, opacity: 0.9, visible: true, locked: false, text: theme.info, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.4 * s, fontWeight: '600', lineHeight: 1.5, textAlign: 'left', color: p.ink },
        pageNumEl,
      ],
    };
  }

  if (kind === 5) {
    // Slide 5: Tabel Harga / Paket Biaya (real editable grid table)
    return {
      id: `${idPrefix}-sld-${slideNo}`,
      name: `Slide ${slideNo}`,
      backgroundColor: '#FFFFFF',
      elements: [
        ...headerBar,
        { id: `${sid}-tt`, type: 'text', name: 'Judul Paket', x: 12 * s, y: 21 * s, width: W - 24 * s, height: 15 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: 'Daftar Paket & Investasi', fontFamily: '"Oswald", system-ui, sans-serif', fontSize: 16.5 * s, fontWeight: '700', letterSpacing: 40, lineHeight: 1.15, textAlign: 'left', color: p.primary },
        {
          id: `${sid}-tbl`,
          type: 'table',
          name: 'Tabel Daftar Paket',
          x: 12 * s,
          y: 41 * s,
          width: W - 24 * s,
          height: H * 0.36,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          tableConfig: {
            mode: 'grid',
            headers: ['Paket', 'Cakupan Layanan', 'Biaya'],
            rows: [
              ['Reguler', 'Akses penuh & materi digital', 'Rp 150.000'],
              ['Profesional', 'Modul cetak & sesi praktik', 'Rp 275.000'],
              ['Instansi', 'Grup 5 orang + sertifikat', 'Rp 650.000'],
              ['Eksklusif', 'Konsultasi privat & prioritas', 'Rp 950.000'],
            ],
            headerBgColor: p.accent,
            headerTextColor: '#FFFFFF',
            borderColor: '#D8D2C7',
            stripedBgColor: '#FAF8F4',
            bodyBgColor: '#FFFFFF',
            bodyTextColor: '#1B1B18',
            fontSize: 8.4 * s,
            fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
            textAlign: 'left',
            showHeader: true,
          },
        },
        { id: `${sid}-bx`, type: 'shape', name: 'Kotak Promo', x: 12 * s, y: H * 0.65, width: W - 24 * s, height: 22 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.paper, stroke: p.gold, strokeWidth: 0.6 * s },
        { id: `${sid}-pt`, type: 'text', name: 'Catatan Promo', x: 16 * s, y: H * 0.67, width: W - 32 * s, height: 16 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: 'Pendaftaran dini tersedia potongan 15% untuk 30 pendaftar pertama.\nHubungi panitia untuk penawaran khusus rombongan.', fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.2 * s, fontWeight: '600', lineHeight: 1.5, textAlign: 'center', color: p.primary },
        pageNumEl,
      ],
    };
  }

  if (kind === 6) {
    // Slide 6: 4 Kotak Kolom Fasilitas (2x2? No, crisp 4-col bar or 2-col stacked)
    return {
      id: `${idPrefix}-sld-${slideNo}`,
      name: `Slide ${slideNo}`,
      backgroundColor: p.paper,
      elements: [
        ...headerBar,
        { id: `${sid}-tt`, type: 'text', name: 'Judul Fasilitas', x: 12 * s, y: 21 * s, width: W - 24 * s, height: 15 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: 'Fasilitas Yang Diperoleh', fontFamily: '"Playfair Display", Georgia, serif', fontSize: 15.5 * s, fontWeight: '700', lineHeight: 1.15, textAlign: 'left', color: p.primary },
        {
          id: `${sid}-c1`,
          type: 'table',
          name: 'Kotak Kolom Atas',
          x: 12 * s,
          y: 42 * s,
          width: W - 24 * s,
          height: H * 0.24,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          tableConfig: {
            mode: 'columns',
            headers: [],
            rows: [],
            columnTitles: ['Modul Cetak', 'E-Sertifikat QR'],
            columnBodies: [
              'Buku panduan rapi siap pakai beserta lembar kerja praktis.',
              'Sertifikat resmi terverifikasi kode QR atas nama peserta.',
            ],
            columnAccent: p.primary,
            headerBgColor: p.primary,
            headerTextColor: '#FAF8F4',
            borderColor: '#D8D2C7',
            stripedBgColor: p.secondary,
            bodyBgColor: '#FFFFFF',
            bodyTextColor: '#1B1B18',
            fontSize: 8.6 * s,
            fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
            textAlign: 'left',
            gapMm: 4,
            borderRadiusMm: 1.2,
          },
        },
        {
          id: `${sid}-c2`,
          type: 'table',
          name: 'Kotak Kolom Bawah',
          x: 12 * s,
          y: 48 * s + H * 0.24,
          width: W - 24 * s,
          height: H * 0.24,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          tableConfig: {
            mode: 'columns',
            headers: [],
            rows: [],
            columnTitles: ['Akses Komunitas', 'Konsultasi Langsung'],
            columnBodies: [
              'Tergabung dalam jejaring alumni dan pembaruan berkala.',
              'Sesi tanya jawab dan evaluasi langsung bersama mentor.',
            ],
            columnAccent: p.accent,
            headerBgColor: p.primary,
            headerTextColor: '#FAF8F4',
            borderColor: '#D8D2C7',
            stripedBgColor: p.accent,
            bodyBgColor: '#FFFFFF',
            bodyTextColor: '#1B1B18',
            fontSize: 8.6 * s,
            fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
            textAlign: 'left',
            gapMm: 4,
            borderRadiusMm: 1.2,
          },
        },
        pageNumEl,
      ],
    };
  }

  if (kind === 7) {
    // Slide 7: Tim / Narasumber Utama
    return {
      id: `${idPrefix}-sld-${slideNo}`,
      name: `Slide ${slideNo}`,
      backgroundColor: '#FAF8F4',
      elements: [
        { id: `${sid}-hb`, type: 'shape', name: 'Blok Header', x: 0, y: 0, width: W, height: H * 0.22, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.primary, stroke: 'transparent', strokeWidth: 0 },
        { id: `${sid}-tt`, type: 'text', name: 'Judul Tim', x: 12 * s, y: 16 * s, width: W - 24 * s, height: 18 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: 'Narasumber & Tim Ahli', fontFamily: '"Playfair Display", Georgia, serif', fontSize: 16.5 * s, fontWeight: '700', lineHeight: 1.15, textAlign: 'left', color: '#FFFFFF' },
        {
          id: `${sid}-tm`,
          type: 'table',
          name: 'Tabel Tim & Pembicara',
          x: 12 * s,
          y: H * 0.27,
          width: W - 24 * s,
          height: H * 0.42,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          tableConfig: {
            mode: 'grid',
            headers: ['Nama', 'Peran / Keahlian', 'Instansi'],
            rows: [
              ['Fathian Raffasaya', 'Pembicara Utama', 'Praktisi Industri'],
              ['Dr. Suryadi Putra', 'Moderator & Kurator', 'Akademisi'],
              ['Rina Kusuma, M.T.', 'Fasilitator Praktik', 'Studio Kreatif'],
              ['Ir. Aditya Pratama', 'Penjamin Mutu', 'Asosiasi Profesi'],
            ],
            headerBgColor: p.secondary,
            headerTextColor: '#FAF8F4',
            borderColor: '#D8D2C7',
            stripedBgColor: '#F3EFE8',
            bodyBgColor: '#FFFFFF',
            bodyTextColor: '#1B1B18',
            fontSize: 8.2 * s,
            fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
            textAlign: 'left',
            showHeader: true,
          },
        },
        pageNumEl,
      ],
    };
  }

  if (kind === 0) {
    // Slide 8: Galeri Foto & Ringkasan Angka (3 columns)
    return {
      id: `${idPrefix}-sld-${slideNo}`,
      name: `Slide ${slideNo}`,
      backgroundColor: '#FFFFFF',
      elements: [
        ...headerBar,
        { id: `${sid}-tt`, type: 'text', name: 'Judul Portofolio', x: 12 * s, y: 21 * s, width: W - 24 * s, height: 15 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: 'Sorotan & Pencapaian', fontFamily: '"Oswald", system-ui, sans-serif', fontSize: 16.5 * s, fontWeight: '700', letterSpacing: 40, lineHeight: 1.15, textAlign: 'left', color: p.primary },
        { id: `${sid}-ph`, type: 'image', name: 'Foto Sorotan', x: 12 * s, y: 40 * s, width: W - 24 * s, height: H * 0.34, rotation: 0, opacity: 1, visible: true, locked: false, src: photoSrc, fit: 'cover' },
        {
          id: `${sid}-st`,
          type: 'table',
          name: 'Statistik 3 Kolom',
          x: 12 * s,
          y: 44 * s + H * 0.34,
          width: W - 24 * s,
          height: H * 0.22,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          tableConfig: {
            mode: 'columns',
            headers: [],
            rows: [],
            columnTitles: ['1.200+', '98%', '24 Jam'],
            columnBodies: ['Peserta & mitra aktif.', 'Tingkat kepuasan.', 'Dukungan layanan.'],
            columnAccent: p.gold,
            headerBgColor: p.primary,
            headerTextColor: '#FAF8F4',
            borderColor: '#D8D2C7',
            stripedBgColor: p.accent,
            bodyBgColor: '#FAF8F4',
            bodyTextColor: '#5C5A54',
            fontSize: 9.2 * s,
            fontFamily: '"Oswald", system-ui, sans-serif',
            textAlign: 'center',
            gapMm: 3,
            borderRadiusMm: 1,
          },
        },
        pageNumEl,
      ],
    };
  }

  // Slide 9: Syarat & Alur Pendaftaran
  return {
    id: `${idPrefix}-sld-${slideNo}`,
    name: `Slide ${slideNo}`,
    backgroundColor: '#FAF8F4',
    elements: [
      ...headerBar,
      { id: `${sid}-tt`, type: 'text', name: 'Judul Alur', x: 12 * s, y: 21 * s, width: W - 24 * s, height: 15 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: 'Syarat & Alur Pendaftaran', fontFamily: '"Playfair Display", Georgia, serif', fontSize: 15.5 * s, fontWeight: '700', lineHeight: 1.15, textAlign: 'left', color: p.primary },
      {
        id: `${sid}-st`,
        type: 'table',
        name: 'Tabel Langkah Daftar',
        x: 12 * s,
        y: 41 * s,
        width: W - 24 * s,
        height: H * 0.4,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        tableConfig: {
          mode: 'grid',
          headers: ['Tahap', 'Aktivitas', 'Dokumen'],
          rows: [
            ['Langkah 1', 'Isi formulir online', 'Data diri lengkap'],
            ['Langkah 2', 'Pilih paket & jadwal', 'Kode referensi'],
            ['Langkah 3', 'Konfirmasi pembayaran', 'Bukti transfer'],
            ['Langkah 4', 'Terima tiket & e-ID', 'QR verifikasi'],
          ],
          headerBgColor: p.primary,
          headerTextColor: '#FAF8F4',
          borderColor: '#D8D2C7',
          stripedBgColor: '#F3EFE8',
          bodyBgColor: '#FFFFFF',
          bodyTextColor: '#1B1B18',
          fontSize: 8.2 * s,
          fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
          textAlign: 'left',
          showHeader: true,
        },
      },
      { id: `${sid}-nt`, type: 'text', name: 'Catatan Akhir', x: 12 * s, y: H * 0.68, width: W - 24 * s, height: 22 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: 'Pendaftaran ditutup H-2 sebelum jadwal pelaksanaan.\nGeser ke slide terakhir untuk memindai QR pendaftaran langsung.', fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.5 * s, lineHeight: 1.55, textAlign: 'left', color: '#5C5A54' },
      pageNumEl,
    ],
  };
}

function buildFlyerTemplates(): TemplateRecord[] {
  const list: TemplateRecord[] = [];
  for (let i = 0; i < 300; i++) {
    const num = String(i + 1).padStart(3, '0');
    const layoutIdx = (i * 5) % 6;
    const style = ALL_STYLES[(i * 7 + 3 + Math.floor(i / 6) * 2) % ALL_STYLES.length];
    const p = RICH_PALETTES[(i * 11 + 1 + Math.floor(i / 5) * 3) % RICH_PALETTES.length];
    const theme = FLYER_THEMES[(i * 5 + Math.floor(i / 28) * 3) % FLYER_THEMES.length];
    const preset = FLYER_PRESETS[(i * 3 + Math.floor(i / 10)) % FLYER_PRESETS.length];
    const displayFont = SANS_TITLES[(i * 2 + Math.floor(i / 7)) % SANS_TITLES.length];
    const W = preset.widthMm;
    const H = preset.heightMm;
    const s = Math.min(W, H) / 148;
    const idPrefix = `vf${num}`;
    const photoSrc = pickDomainPhoto(`${theme.name} ${theme.kicker} ${theme.desc}`, i);
    const totalSlides = FLYER_SLIDE_COUNTS[i % FLYER_SLIDE_COUNTS.length];
    const bgColor = layoutIdx === 1 ? p.primary : layoutIdx === 5 ? '#FFFFFF' : p.paper;
    const needsSvgBg = layoutIdx === 0 || layoutIdx === 4;
    const bgUrl = needsSvgBg ? buildArtworkBackgroundUrl(style, p, W, H) : '';
    let elements: StudioElement[] = [];

    if (layoutIdx === 0) {
      // Layout 0: Hero Photo + Overlapping Date Ribbon + Clean Body
      const photoH = H * 0.38;
      elements = [
        { id: `${idPrefix}-art`, type: 'image', name: `Latar ${ARTWORK_STYLE_LABELS[style]}`, x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, src: bgUrl, fit: 'cover' },
        { id: `${idPrefix}-ph`, type: 'image', name: 'Foto Utama', x: 8 * s, y: 8 * s, width: W - 16 * s, height: photoH, rotation: 0, opacity: 1, visible: true, locked: false, src: photoSrc, fit: 'cover' },
        { id: `${idPrefix}-bd`, type: 'shape', name: 'Pita Tanggal', x: 8 * s, y: 8 * s + photoH - 6 * s, width: 64 * s, height: 10 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.primary, stroke: p.gold, strokeWidth: 0.4 * s },
        { id: `${idPrefix}-dt`, type: 'text', name: 'Teks Tanggal', x: 10 * s, y: 8 * s + photoH - 3.2 * s, width: 60 * s, height: 5 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.date, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7 * s, fontWeight: '700', letterSpacing: 70, lineHeight: 1.1, textAlign: 'center', color: '#FFFFFF' },
        { id: `${idPrefix}-ttl`, type: 'text', name: 'Judul Flyer', x: 12 * s, y: 8 * s + photoH + 12 * s, width: W - 24 * s, height: 30 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.title, fontFamily: displayFont, fontSize: 21 * s, fontWeight: '700', lineHeight: 1.08, textAlign: 'left', color: p.ink },
        { id: `${idPrefix}-ds`, type: 'text', name: 'Deskripsi', x: 12 * s, y: 8 * s + photoH + 44 * s, width: W - 24 * s, height: 24 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.desc, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 8.5 * s, lineHeight: 1.48, textAlign: 'left', color: p.muted },
        { id: `${idPrefix}-in`, type: 'text', name: 'Info Lokasi', x: 12 * s, y: H - 34 * s, width: W - 50 * s, height: 20 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.info, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.5 * s, fontWeight: '600', lineHeight: 1.45, textAlign: 'left', color: p.ink },
        { id: `${idPrefix}-qr`, type: 'qr', name: 'QR Daftar', x: W - 34 * s, y: H - 36 * s, width: 22 * s, height: 22 * s, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/daftar', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: 'Daftar' },
      ];
    } else if (layoutIdx === 1) {
      // Layout 1: Full-Bleed Solid Primary Poster Typography + White Info Card
      elements = [
        { id: `${idPrefix}-bg`, type: 'shape', name: 'Kanvas Poster', x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.primary, stroke: 'transparent', strokeWidth: 0 },
        { id: `${idPrefix}-ac`, type: 'shape', name: 'Pita Emas Atas', x: 0, y: 0, width: W, height: 6 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.gold, stroke: 'transparent', strokeWidth: 0 },
        { id: `${idPrefix}-kk`, type: 'text', name: 'Kicker Poster', x: 14 * s, y: 20 * s, width: W - 28 * s, height: 8 * s, rotation: 0, opacity: 0.95, visible: true, locked: false, text: `${theme.kicker}  ·  ${theme.date}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.5 * s, fontWeight: '700', letterSpacing: 140, lineHeight: 1.2, textAlign: 'left', color: p.gold },
        { id: `${idPrefix}-ttl`, type: 'text', name: 'Judul Besar', x: 14 * s, y: 34 * s, width: W - 28 * s, height: H * 0.34, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.title.toUpperCase(), fontFamily: '"Oswald", system-ui, sans-serif', fontSize: 28 * s, fontWeight: '700', lineHeight: 1.02, textAlign: 'left', color: '#FFFFFF' },
        { id: `${idPrefix}-ln`, type: 'shape', name: 'Garis Emas', x: 14 * s, y: H * 0.56, width: 38 * s, height: 1.8 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.gold, stroke: 'transparent', strokeWidth: 0 },
        { id: `${idPrefix}-cd`, type: 'shape', name: 'Kartu Info Putih', x: 10 * s, y: H * 0.62, width: W - 20 * s, height: H * 0.33, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: '#FFFFFF', stroke: p.gold, strokeWidth: 0.45 * s, borderRadius: 2 },
        { id: `${idPrefix}-ds`, type: 'text', name: 'Isi Kartu', x: 16 * s, y: H * 0.66, width: W - 32 * s, height: H * 0.14, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.desc, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 8.4 * s, lineHeight: 1.48, textAlign: 'left', color: '#1B1B18' },
        { id: `${idPrefix}-in`, type: 'text', name: 'Lokasi & Kontak', x: 16 * s, y: H * 0.83, width: W - 60 * s, height: 18 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.info, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.4 * s, fontWeight: '700', lineHeight: 1.4, textAlign: 'left', color: p.primary },
        { id: `${idPrefix}-qr`, type: 'qr', name: 'QR Daftar', x: W - 36 * s, y: H * 0.81, width: 20 * s, height: 22 * s, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/daftar', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: 'Info' },
      ];
    } else if (layoutIdx === 2) {
      // Layout 2: Split Editorial — Left Colored Block + Right Framed Photo + Bottom Copy
      const splitH = H * 0.46;
      elements = [
        { id: `${idPrefix}-bg`, type: 'shape', name: 'Latar Kertas', x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.paper, stroke: 'transparent', strokeWidth: 0 },
        { id: `${idPrefix}-lk`, type: 'shape', name: 'Blok Kiri Atas', x: 0, y: 0, width: W * 0.46, height: splitH, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.primary, stroke: 'transparent', strokeWidth: 0 },
        { id: `${idPrefix}-ph`, type: 'image', name: 'Foto Kanan', x: W * 0.46, y: 0, width: W * 0.54, height: splitH, rotation: 0, opacity: 1, visible: true, locked: false, src: photoSrc, fit: 'cover' },
        { id: `${idPrefix}-kk`, type: 'text', name: 'Kicker', x: 10 * s, y: 18 * s, width: W * 0.46 - 18 * s, height: 10 * s, rotation: 0, opacity: 0.95, visible: true, locked: false, text: theme.kicker, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 6.5 * s, fontWeight: '700', letterSpacing: 110, lineHeight: 1.2, textAlign: 'left', color: p.gold },
        { id: `${idPrefix}-dt`, type: 'text', name: 'Tanggal', x: 10 * s, y: splitH - 26 * s, width: W * 0.46 - 18 * s, height: 18 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.date, fontFamily: '"Oswald", system-ui, sans-serif', fontSize: 13 * s, fontWeight: '700', lineHeight: 1.15, textAlign: 'left', color: '#FFFFFF' },
        { id: `${idPrefix}-ttl`, type: 'text', name: 'Judul Split', x: 12 * s, y: splitH + 14 * s, width: W - 24 * s, height: 30 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.title, fontFamily: '"Playfair Display", Georgia, serif', fontSize: 22 * s, fontWeight: '700', lineHeight: 1.08, textAlign: 'left', color: p.primary },
        { id: `${idPrefix}-ds`, type: 'text', name: 'Deskripsi', x: 12 * s, y: splitH + 46 * s, width: W - 24 * s, height: 24 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.desc, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 8.6 * s, lineHeight: 1.5, textAlign: 'left', color: p.ink },
        { id: `${idPrefix}-ft`, type: 'shape', name: 'Footer Bar', x: 0, y: H - 30 * s, width: W, height: 30 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.secondary, stroke: 'transparent', strokeWidth: 0 },
        { id: `${idPrefix}-in`, type: 'text', name: 'Info Footer', x: 12 * s, y: H - 22 * s, width: W - 52 * s, height: 16 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.info, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.2 * s, fontWeight: '600', lineHeight: 1.4, textAlign: 'left', color: '#FFFFFF' },
        { id: `${idPrefix}-qr`, type: 'qr', name: 'QR Footer', x: W - 31 * s, y: H - 25 * s, width: 19 * s, height: 20 * s, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/daftar', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: 'Scan' },
      ];
    } else if (layoutIdx === 3) {
      // Layout 3: Modern Magazine Grid with Left Accent Stripe & Oversized Badge
      elements = [
        { id: `${idPrefix}-bg`, type: 'shape', name: 'Latar Putih Bersih', x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: '#FAF8F4', stroke: 'transparent', strokeWidth: 0 },
        { id: `${idPrefix}-st`, type: 'shape', name: 'Garis Samping Tebal', x: 0, y: 0, width: 7 * s, height: H, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.primary, stroke: 'transparent', strokeWidth: 0 },
        { id: `${idPrefix}-bd`, type: 'shape', name: 'Lingkaran Tanggal', x: W - 46 * s, y: 12 * s, width: 34 * s, height: 34 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'circle', fill: p.accent, stroke: 'transparent', strokeWidth: 0 },
        { id: `${idPrefix}-dt`, type: 'text', name: 'Teks Badge', x: W - 46 * s, y: 21 * s, width: 34 * s, height: 18 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.date, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 6.2 * s, fontWeight: '700', lineHeight: 1.25, textAlign: 'center', color: '#FFFFFF' },
        { id: `${idPrefix}-kk`, type: 'text', name: 'Rubrik', x: 16 * s, y: 16 * s, width: W - 66 * s, height: 8 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.kicker, fontFamily: '"JetBrains Mono", monospace', fontSize: 7 * s, fontWeight: '700', letterSpacing: 120, lineHeight: 1.2, textAlign: 'left', color: p.primary },
        { id: `${idPrefix}-ttl`, type: 'text', name: 'Judul Majalah', x: 16 * s, y: 26 * s, width: W - 64 * s, height: 34 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.title, fontFamily: '"Montserrat", system-ui, sans-serif', fontSize: 19 * s, fontWeight: '700', lineHeight: 1.08, textAlign: 'left', color: '#1B1B18' },
        { id: `${idPrefix}-ph`, type: 'image', name: 'Foto Editorial', x: 16 * s, y: 66 * s, width: W - 28 * s, height: H * 0.34, rotation: 0, opacity: 1, visible: true, locked: false, src: photoSrc, fit: 'cover' },
        { id: `${idPrefix}-ds`, type: 'text', name: 'Paragraf Utama', x: 16 * s, y: 66 * s + H * 0.38, width: W - 28 * s, height: 26 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.desc, fontFamily: '"Lora", Georgia, serif', fontSize: 8.6 * s, lineHeight: 1.55, textAlign: 'left', color: '#2B2B26' },
        { id: `${idPrefix}-in`, type: 'text', name: 'Info Lokasi', x: 16 * s, y: H - 30 * s, width: W - 54 * s, height: 18 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.info, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.4 * s, fontWeight: '700', lineHeight: 1.4, textAlign: 'left', color: p.primary },
        { id: `${idPrefix}-qr`, type: 'qr', name: 'QR Detail', x: W - 34 * s, y: H - 34 * s, width: 21 * s, height: 22 * s, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/daftar', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: 'Scan' },
      ];
    } else if (layoutIdx === 4) {
      // Layout 4: Minimal Formal Framed Invitation Flyer
      elements = [
        { id: `${idPrefix}-art`, type: 'image', name: `Ornamen ${ARTWORK_STYLE_LABELS[style]}`, x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, src: bgUrl, fit: 'cover' },
        { id: `${idPrefix}-kk`, type: 'text', name: 'Label Undangan', x: 20 * s, y: 34 * s, width: W - 40 * s, height: 8 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.kicker, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.5 * s, fontWeight: '700', letterSpacing: 170, lineHeight: 1.2, textAlign: 'center', color: p.accent },
        { id: `${idPrefix}-ttl`, type: 'text', name: 'Judul Undangan', x: 18 * s, y: 48 * s, width: W - 36 * s, height: 38 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.title, fontFamily: '"Playfair Display", Georgia, serif', fontSize: 23 * s, fontWeight: '700', lineHeight: 1.12, textAlign: 'center', color: getTitleColor(p) },
        { id: `${idPrefix}-ln`, type: 'shape', name: 'Garis Ornamen', x: W / 2 - 22 * s, y: 92 * s, width: 44 * s, height: 1.2 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'line', fill: p.gold, stroke: p.gold, strokeWidth: 0.8 * s },
        { id: `${idPrefix}-dt`, type: 'text', name: 'Tanggal Utama', x: 20 * s, y: 100 * s, width: W - 40 * s, height: 12 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.date, fontFamily: '"Cinzel", Georgia, serif', fontSize: 12 * s, fontWeight: '700', letterSpacing: 90, lineHeight: 1.2, textAlign: 'center', color: p.primary },
        { id: `${idPrefix}-ds`, type: 'text', name: 'Isi Undangan', x: 22 * s, y: 118 * s, width: W - 44 * s, height: 30 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.desc, fontFamily: '"Lora", Georgia, serif', fontSize: 8.8 * s, fontStyle: 'italic', lineHeight: 1.55, textAlign: 'center', color: p.ink },
        { id: `${idPrefix}-in`, type: 'text', name: 'Lokasi', x: 20 * s, y: H - 56 * s, width: W - 40 * s, height: 18 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.info, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.4 * s, fontWeight: '600', lineHeight: 1.45, textAlign: 'center', color: p.muted },
        { id: `${idPrefix}-qr`, type: 'qr', name: 'QR RSVP', x: W / 2 - 10 * s, y: H - 35 * s, width: 20 * s, height: 22 * s, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/daftar', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: 'RSVP' },
      ];
    } else {
      // Layout 5: High-Impact Promo Card with real 2-Column Info Box
      const boxY = H * 0.56;
      elements = [
        { id: `${idPrefix}-bg`, type: 'shape', name: 'Latar Terang', x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: '#FFFFFF', stroke: 'transparent', strokeWidth: 0 },
        { id: `${idPrefix}-hd`, type: 'shape', name: 'Header Promo', x: 0, y: 0, width: W, height: H * 0.34, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.primary, stroke: 'transparent', strokeWidth: 0 },
        { id: `${idPrefix}-kk`, type: 'text', name: 'Tag Promo', x: 14 * s, y: 12 * s, width: W - 28 * s, height: 8 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.kicker, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.5 * s, fontWeight: '700', letterSpacing: 130, lineHeight: 1.2, textAlign: 'center', color: p.gold },
        { id: `${idPrefix}-ttl`, type: 'text', name: 'Judul Promo', x: 12 * s, y: 24 * s, width: W - 24 * s, height: H * 0.2, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.title.toUpperCase(), fontFamily: '"Oswald", system-ui, sans-serif', fontSize: 22 * s, fontWeight: '700', lineHeight: 1.05, textAlign: 'center', color: '#FFFFFF' },
        { id: `${idPrefix}-ds`, type: 'text', name: 'Ringkasan', x: 14 * s, y: H * 0.39, width: W - 28 * s, height: 22 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.desc, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 8.6 * s, lineHeight: 1.5, textAlign: 'center', color: '#1B1B18' },
        {
          id: `${idPrefix}-cols`,
          type: 'table',
          name: '2 Kotak Info Promo',
          x: 12 * s,
          y: boxY,
          width: W - 24 * s,
          height: 36 * s,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          tableConfig: {
            mode: 'columns',
            headers: [],
            rows: [],
            columnTitles: ['Jadwal / Edisi', 'Akses Cepat'],
            columnBodies: [theme.date, 'Resmi · Terbuka untuk umum'],
            columnAccent: p.primary,
            headerBgColor: p.primary,
            headerTextColor: '#FAF8F4',
            borderColor: p.gold,
            stripedBgColor: p.accent,
            bodyBgColor: p.paper,
            bodyTextColor: '#1B1B18',
            fontSize: 8.8 * s,
            fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
            textAlign: 'center',
            gapMm: 3.5,
            borderRadiusMm: 1.5,
          },
        },
        { id: `${idPrefix}-ft`, type: 'shape', name: 'Footer Kontak', x: 0, y: H - 30 * s, width: W, height: 30 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.primary, stroke: 'transparent', strokeWidth: 0 },
        { id: `${idPrefix}-in`, type: 'text', name: 'Kontak', x: 12 * s, y: H - 22 * s, width: W - 50 * s, height: 16 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.info, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.2 * s, fontWeight: '600', lineHeight: 1.4, textAlign: 'left', color: '#FFFFFF' },
        { id: `${idPrefix}-qr`, type: 'qr', name: 'QR Promo', x: W - 32 * s, y: H - 26 * s, width: 20 * s, height: 21 * s, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/daftar', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: 'Scan' },
      ];
    }

    const slides = [
      {
        id: `${idPrefix}-sld-1`,
        name: 'Slide 1',
        backgroundColor: bgColor,
        elements,
      },
      ...Array.from({ length: totalSlides - 1 }, (_, k) =>
        buildFlyerInnerSlide(k + 2, totalSlides, idPrefix, theme, p, photoSrc, W, H, s)
      ),
    ];

    list.push({
      id: `tpl-flyer-${num}`,
      name: `${theme.name} (${totalSlides} Slide · ${FLYER_LAYOUT_LABELS[layoutIdx]}) #${num}`,
      category: 'flyer',
      description: `Deck ${totalSlides} Slide · Layout: ${FLYER_LAYOUT_LABELS[layoutIdx]} · Gaya: ${ARTWORK_STYLE_LABELS[style]} · ${preset.presetName} · Palet ${p.label} · Lengkap Tabel & Kotak Kolom.`,
      isSystem: true,
      createdAt: NOW,
      updatedAt: NOW,
      doc: {
        spec: {
          presetId: preset.presetId,
          presetName: preset.presetName,
          category: 'flyer',
          widthMm: preset.widthMm,
          heightMm: preset.heightMm,
          unit: preset.unit,
          dpi: preset.dpi,
          backgroundColor: bgColor,
          bleedMm: preset.bleedMm,
          orientation: 'portrait',
        },
        elements,
        slides,
        doubleSided: false,
        backBackgroundColor: p.paper,
      },
    });
  }
  return list;
}

function buildBannerTemplates(): TemplateRecord[] {
  const list: TemplateRecord[] = [];
  for (let i = 0; i < 300; i++) {
    const num = String(i + 1).padStart(3, '0');
    const layoutIdx = (i * 3) % 5;
    const style = ALL_STYLES[(i * 7 + 4 + Math.floor(i / 5) * 3) % ALL_STYLES.length];
    const p = RICH_PALETTES[(i * 11 + 2 + Math.floor(i / 4) * 3) % RICH_PALETTES.length];
    const theme = BANNER_THEMES[(i * 7 + Math.floor(i / 30) * 5) % BANNER_THEMES.length];
    const preset = BANNER_PRESETS[(i * 3 + Math.floor(i / 8)) % BANNER_PRESETS.length];
    const displayFont = SANS_TITLES[(i * 2 + Math.floor(i / 6)) % SANS_TITLES.length];
    const W = preset.widthMm;
    const H = preset.heightMm;
    const idPrefix = `vb${num}`;
    const bgUrl = buildArtworkBackgroundUrl(style, p, W, H);
    const photoSrc = pickDomainPhoto(`${theme.name} ${theme.lineTitle} ${theme.sub}`, i);
    let elements: StudioElement[] = [];

    if (preset.orientation === 'portrait') {
      const s = W / 800;
      if (layoutIdx === 1) {
        // Bold Full-Dark Statement Roll-Up
        elements = [
          { id: `${idPrefix}-bg`, type: 'shape', name: 'Latar Gelap', x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.primary, stroke: 'transparent', strokeWidth: 0 },
          { id: `${idPrefix}-gl`, type: 'shape', name: 'Garis Emas Atas', x: 64 * s, y: 120 * s, width: W - 128 * s, height: 10 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.gold, stroke: 'transparent', strokeWidth: 0 },
          { id: `${idPrefix}-kk`, type: 'text', name: 'Kicker', x: 64 * s, y: 190 * s, width: W - 128 * s, height: 60 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.kicker, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 40 * s, fontWeight: '700', letterSpacing: 150, lineHeight: 1.2, textAlign: 'left', color: p.gold },
          { id: `${idPrefix}-ttl`, type: 'text', name: 'Judul Besar', x: 64 * s, y: 310 * s, width: W - 128 * s, height: 520 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.title, fontFamily: '"Oswald", system-ui, sans-serif', fontSize: 165 * s, fontWeight: '700', lineHeight: 1.02, textAlign: 'left', color: '#FFFFFF' },
          { id: `${idPrefix}-sb`, type: 'text', name: 'Subjudul', x: 64 * s, y: 920 * s, width: W - 128 * s, height: 220 * s, rotation: 0, opacity: 0.92, visible: true, locked: false, text: theme.sub, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 46 * s, lineHeight: 1.45, textAlign: 'left', color: '#EAE5DA' },
          { id: `${idPrefix}-ft`, type: 'shape', name: 'Panel Bawah', x: 0, y: H - 460 * s, width: W, height: 460 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: '#FFFFFF', stroke: 'transparent', strokeWidth: 0 },
          { id: `${idPrefix}-vt`, type: 'text', name: 'Lokasi', x: 64 * s, y: H - 360 * s, width: W - 300 * s, height: 180 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.venue, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 42 * s, fontWeight: '700', lineHeight: 1.35, textAlign: 'left', color: p.primary },
          { id: `${idPrefix}-qr`, type: 'qr', name: 'QR Info', x: W - 240 * s, y: H - 330 * s, width: 175 * s, height: 185 * s, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/info', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: 'Scan' },
        ];
      } else if (layoutIdx === 2) {
        // Editorial Split: Bold Headline Top + Large Photo Bottom
        elements = [
          { id: `${idPrefix}-bg`, type: 'shape', name: 'Latar Kertas', x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.paper, stroke: 'transparent', strokeWidth: 0 },
          { id: `${idPrefix}-kk`, type: 'text', name: 'Kicker', x: 60 * s, y: 120 * s, width: W - 120 * s, height: 54 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.kicker, fontFamily: '"JetBrains Mono", monospace', fontSize: 36 * s, fontWeight: '700', letterSpacing: 140, lineHeight: 1.2, textAlign: 'left', color: p.accent },
          { id: `${idPrefix}-ttl`, type: 'text', name: 'Judul Editorial', x: 60 * s, y: 210 * s, width: W - 120 * s, height: 420 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.title, fontFamily: '"Playfair Display", Georgia, serif', fontSize: 138 * s, fontWeight: '700', lineHeight: 1.05, textAlign: 'left', color: p.primary },
          { id: `${idPrefix}-sb`, type: 'text', name: 'Subjudul', x: 60 * s, y: 650 * s, width: W - 120 * s, height: 150 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: `${theme.sub}\n${theme.venue}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 40 * s, lineHeight: 1.45, textAlign: 'left', color: p.ink },
          { id: `${idPrefix}-ph`, type: 'image', name: 'Foto Bawah', x: 0, y: H - 1020 * s, width: W, height: 760 * s, rotation: 0, opacity: 1, visible: true, locked: false, src: photoSrc, fit: 'cover' },
          { id: `${idPrefix}-bar`, type: 'shape', name: 'Footer Warna', x: 0, y: H - 260 * s, width: W, height: 260 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.primary, stroke: 'transparent', strokeWidth: 0 },
          { id: `${idPrefix}-vt`, type: 'text', name: 'Teks Footer', x: 60 * s, y: H - 170 * s, width: W - 300 * s, height: 90 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.venue, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 38 * s, fontWeight: '700', lineHeight: 1.3, textAlign: 'left', color: '#FFFFFF' },
          { id: `${idPrefix}-qr`, type: 'qr', name: 'QR Footer', x: W - 220 * s, y: H - 215 * s, width: 160 * s, height: 170 * s, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/info', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: 'Info' },
        ];
      } else if (layoutIdx === 3) {
        // Color-Block Modern Vertical
        elements = [
          { id: `${idPrefix}-art`, type: 'image', name: `Latar ${ARTWORK_STYLE_LABELS[style]}`, x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, src: bgUrl, fit: 'cover' },
          { id: `${idPrefix}-bk`, type: 'shape', name: 'Blok Judul', x: 48 * s, y: 340 * s, width: W - 96 * s, height: 680 * s, rotation: 0, opacity: 0.96, visible: true, locked: false, shapeKind: 'rect', fill: p.primary, stroke: p.gold, strokeWidth: 6 * s },
          { id: `${idPrefix}-kk`, type: 'text', name: 'Kicker', x: 84 * s, y: 420 * s, width: W - 168 * s, height: 50 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.kicker, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 34 * s, fontWeight: '700', letterSpacing: 150, lineHeight: 1.2, textAlign: 'center', color: p.gold },
          { id: `${idPrefix}-ttl`, type: 'text', name: 'Judul Blok', x: 80 * s, y: 500 * s, width: W - 160 * s, height: 340 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.title, fontFamily: displayFont, fontSize: 138 * s, fontWeight: '700', lineHeight: 1.06, textAlign: 'center', color: '#FFFFFF' },
          { id: `${idPrefix}-sb`, type: 'text', name: 'Subjudul', x: 84 * s, y: 1120 * s, width: W - 168 * s, height: 180 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.sub, fontFamily: '"Lora", Georgia, serif', fontSize: 44 * s, fontStyle: 'italic', lineHeight: 1.45, textAlign: 'center', color: p.ink },
          { id: `${idPrefix}-vt`, type: 'text', name: 'Lokasi', x: 64 * s, y: H - 420 * s, width: W - 128 * s, height: 90 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.venue, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 40 * s, fontWeight: '700', lineHeight: 1.3, textAlign: 'center', color: p.primary },
          { id: `${idPrefix}-qr`, type: 'qr', name: 'QR Lokasi', x: W / 2 - 90 * s, y: H - 300 * s, width: 180 * s, height: 180 * s, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/info', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: 'Pindai Info' },
        ];
      } else if (layoutIdx === 4) {
        // Framed Formal Minimal Banner
        elements = [
          { id: `${idPrefix}-art`, type: 'image', name: `Latar ${ARTWORK_STYLE_LABELS[style]}`, x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, src: bgUrl, fit: 'cover' },
          { id: `${idPrefix}-kk`, type: 'text', name: 'Kicker', x: 70 * s, y: 240 * s, width: W - 140 * s, height: 54 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.kicker, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 36 * s, fontWeight: '700', letterSpacing: 180, lineHeight: 1.2, textAlign: 'center', color: p.accent },
          { id: `${idPrefix}-ttl`, type: 'text', name: 'Judul Banner', x: 64 * s, y: 360 * s, width: W - 128 * s, height: 420 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.title, fontFamily: '"Cinzel", Georgia, serif', fontSize: 132 * s, fontWeight: '700', lineHeight: 1.12, textAlign: 'center', color: getTitleColor(p) },
          { id: `${idPrefix}-ln`, type: 'shape', name: 'Garis Emas', x: W / 2 - 140 * s, y: 840 * s, width: 280 * s, height: 6 * s, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.gold, stroke: 'transparent', strokeWidth: 0 },
          { id: `${idPrefix}-sb`, type: 'text', name: 'Subjudul', x: 80 * s, y: 920 * s, width: W - 160 * s, height: 180 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.sub, fontFamily: '"Lora", Georgia, serif', fontSize: 44 * s, fontStyle: 'italic', lineHeight: 1.45, textAlign: 'center', color: p.ink },
          { id: `${idPrefix}-vt`, type: 'text', name: 'Lokasi', x: 70 * s, y: H - 460 * s, width: W - 140 * s, height: 100 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.venue, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 38 * s, fontWeight: '700', lineHeight: 1.35, textAlign: 'center', color: p.ink },
          { id: `${idPrefix}-qr`, type: 'qr', name: 'QR Lokasi', x: W / 2 - 90 * s, y: H - 310 * s, width: 180 * s, height: 180 * s, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/info', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: 'Pindai Info' },
        ];
      } else {
        // Classic Photo-Top Roll-Up
        elements = [
          { id: `${idPrefix}-art`, type: 'image', name: `Latar ${ARTWORK_STYLE_LABELS[style]}`, x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, src: bgUrl, fit: 'cover' },
          { id: `${idPrefix}-ph`, type: 'image', name: 'Foto Acara', x: 56 * s, y: 120 * s, width: W - 112 * s, height: 540 * s, rotation: 0, opacity: 1, visible: true, locked: false, src: photoSrc, fit: 'cover' },
          { id: `${idPrefix}-kk`, type: 'text', name: 'Kicker', x: 64 * s, y: 740 * s, width: W - 128 * s, height: 52 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.kicker, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 38 * s, fontWeight: '700', letterSpacing: 150, lineHeight: 1.2, textAlign: 'center', color: p.accent },
          { id: `${idPrefix}-ttl`, type: 'text', name: 'Judul Banner', x: 56 * s, y: 822 * s, width: W - 112 * s, height: 340 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.title, fontFamily: displayFont, fontSize: 145 * s, fontWeight: '700', lineHeight: 1.05, textAlign: 'center', color: getTitleColor(p) },
          { id: `${idPrefix}-sb`, type: 'text', name: 'Subjudul', x: 68 * s, y: 1180 * s, width: W - 136 * s, height: 150 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.sub, fontFamily: '"Lora", Georgia, serif', fontSize: 44 * s, fontStyle: 'italic', lineHeight: 1.4, textAlign: 'center', color: p.ink },
          { id: `${idPrefix}-vt`, type: 'text', name: 'Lokasi', x: 64 * s, y: H - 410 * s, width: W - 128 * s, height: 90 * s, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.venue, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 38 * s, fontWeight: '700', lineHeight: 1.3, textAlign: 'center', color: p.ink },
          { id: `${idPrefix}-qr`, type: 'qr', name: 'QR Lokasi', x: W / 2 - 90 * s, y: H - 300 * s, width: 180 * s, height: 180 * s, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/info', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: 'Pindai Info' },
        ];
      }
    } else {
      // Landscape Spanduk / Web Banner (5 distinct layouts)
      const s = W / 3000;
      if (layoutIdx === 1) {
        // Full-Dark Bold Landscape Banner
        elements = [
          { id: `${idPrefix}-bg`, type: 'shape', name: 'Latar Gelap', x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.primary, stroke: 'transparent', strokeWidth: 0 },
          { id: `${idPrefix}-gl`, type: 'shape', name: 'Garis Emas Bawah', x: 0, y: H - H * 0.08, width: W, height: H * 0.08, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.gold, stroke: 'transparent', strokeWidth: 0 },
          { id: `${idPrefix}-kk`, type: 'text', name: 'Kicker', x: 160 * s, y: H * 0.14, width: W * 0.65, height: H * 0.11, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.kicker, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 70 * s, fontWeight: '700', letterSpacing: 150, lineHeight: 1.2, textAlign: 'left', color: p.gold },
          { id: `${idPrefix}-ttl`, type: 'text', name: 'Judul Spanduk', x: 160 * s, y: H * 0.28, width: W * 0.68, height: H * 0.36, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.lineTitle, fontFamily: displayFont, fontSize: 205 * s, fontWeight: '700', lineHeight: 1.08, textAlign: 'left', color: '#FFFFFF' },
          { id: `${idPrefix}-sb`, type: 'text', name: 'Info Acara', x: 160 * s, y: H * 0.68, width: W * 0.66, height: H * 0.14, rotation: 0, opacity: 0.92, visible: true, locked: false, text: `${theme.sub} · ${theme.venue}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 80 * s, fontWeight: '600', lineHeight: 1.25, textAlign: 'left', color: '#EAE5DA' },
          { id: `${idPrefix}-qr`, type: 'qr', name: 'QR Registrasi', x: W - H * 0.68 - 170 * s, y: H * 0.16, width: H * 0.56, height: H * 0.56, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/daftar', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: 'Scan' },
        ];
      } else if (layoutIdx === 2) {
        // Left Photo Block + Center Headline + Right QR
        elements = [
          { id: `${idPrefix}-bg`, type: 'shape', name: 'Latar Terang', x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.paper, stroke: 'transparent', strokeWidth: 0 },
          { id: `${idPrefix}-ph`, type: 'image', name: 'Foto Kiri', x: 0, y: 0, width: W * 0.28, height: H, rotation: 0, opacity: 1, visible: true, locked: false, src: photoSrc, fit: 'cover' },
          { id: `${idPrefix}-kk`, type: 'text', name: 'Kicker', x: W * 0.31, y: H * 0.15, width: W * 0.44, height: H * 0.1, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.kicker, fontFamily: '"JetBrains Mono", monospace', fontSize: 64 * s, fontWeight: '700', letterSpacing: 130, lineHeight: 1.2, textAlign: 'left', color: p.accent },
          { id: `${idPrefix}-ttl`, type: 'text', name: 'Judul Spanduk', x: W * 0.31, y: H * 0.28, width: W * 0.45, height: H * 0.36, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.lineTitle, fontFamily: '"Oswald", system-ui, sans-serif', fontSize: 185 * s, fontWeight: '700', lineHeight: 1.08, textAlign: 'left', color: p.primary },
          { id: `${idPrefix}-sb`, type: 'text', name: 'Info Acara', x: W * 0.31, y: H * 0.72, width: W * 0.45, height: H * 0.12, rotation: 0, opacity: 1, visible: true, locked: false, text: `${theme.sub} · ${theme.venue}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 72 * s, fontWeight: '600', lineHeight: 1.25, textAlign: 'left', color: p.ink },
          { id: `${idPrefix}-qr`, type: 'qr', name: 'QR Registrasi', x: W - H * 0.68 - 140 * s, y: H * 0.18, width: H * 0.56, height: H * 0.56, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/daftar', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: 'Info' },
        ];
      } else if (layoutIdx === 3) {
        // 3-Column Color Block Promo Strip
        elements = [
          { id: `${idPrefix}-b1`, type: 'shape', name: 'Kolom Kiri', x: 0, y: 0, width: W * 0.22, height: H, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.primary, stroke: 'transparent', strokeWidth: 0 },
          { id: `${idPrefix}-b2`, type: 'shape', name: 'Kolom Tengah', x: W * 0.22, y: 0, width: W * 0.58, height: H, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.paper, stroke: 'transparent', strokeWidth: 0 },
          { id: `${idPrefix}-b3`, type: 'shape', name: 'Kolom Kanan', x: W * 0.8, y: 0, width: W * 0.2, height: H, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.secondary, stroke: 'transparent', strokeWidth: 0 },
          { id: `${idPrefix}-kk`, type: 'text', name: 'Tag Kiri', x: 80 * s, y: H * 0.34, width: W * 0.17, height: H * 0.34, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.kicker, fontFamily: '"Oswald", system-ui, sans-serif', fontSize: 105 * s, fontWeight: '700', lineHeight: 1.15, textAlign: 'center', color: p.gold },
          { id: `${idPrefix}-ttl`, type: 'text', name: 'Judul Tengah', x: W * 0.25, y: H * 0.22, width: W * 0.52, height: H * 0.36, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.lineTitle, fontFamily: displayFont, fontSize: 185 * s, fontWeight: '700', lineHeight: 1.1, textAlign: 'left', color: p.primary },
          { id: `${idPrefix}-sb`, type: 'text', name: 'Lokasi Tengah', x: W * 0.25, y: H * 0.66, width: W * 0.52, height: H * 0.16, rotation: 0, opacity: 1, visible: true, locked: false, text: `${theme.sub} · ${theme.venue}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 78 * s, fontWeight: '600', lineHeight: 1.25, textAlign: 'left', color: p.ink },
          { id: `${idPrefix}-qr`, type: 'qr', name: 'QR Kanan', x: W * 0.8 + (W * 0.2 - H * 0.52) / 2, y: H * 0.24, width: H * 0.52, height: H * 0.52, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/daftar', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: 'Scan' },
        ];
      } else {
        // Classic & Centered Framed Spanduk
        const isCentered = layoutIdx === 4;
        elements = [
          { id: `${idPrefix}-art`, type: 'image', name: `Latar ${ARTWORK_STYLE_LABELS[style]}`, x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, src: bgUrl, fit: 'cover' },
          { id: `${idPrefix}-kk`, type: 'text', name: 'Kicker', x: isCentered ? W * 0.1 : 160 * s, y: H * 0.16, width: isCentered ? W * 0.8 : W * 0.65, height: H * 0.1, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.kicker, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 72 * s, fontWeight: '700', letterSpacing: 150, lineHeight: 1.2, textAlign: isCentered ? 'center' : 'left', color: p.darkCanvas ? '#E4C476' : p.accent },
          { id: `${idPrefix}-ttl`, type: 'text', name: 'Judul Spanduk', x: isCentered ? W * 0.1 : 160 * s, y: H * 0.3, width: isCentered ? W * 0.8 : W * 0.66, height: H * 0.34, rotation: 0, opacity: 1, visible: true, locked: false, text: theme.lineTitle, fontFamily: isCentered ? '"Cinzel", Georgia, serif' : displayFont, fontSize: (isCentered ? 185 : 210) * s, fontWeight: '700', lineHeight: 1.12, textAlign: isCentered ? 'center' : 'left', color: getTitleColor(p) },
          { id: `${idPrefix}-sb`, type: 'text', name: 'Info Acara', x: isCentered ? W * 0.12 : 160 * s, y: H * 0.72, width: isCentered ? W * 0.76 : W * 0.66, height: H * 0.12, rotation: 0, opacity: 1, visible: true, locked: false, text: `${theme.sub} · ${theme.venue}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 82 * s, fontWeight: '600', lineHeight: 1.25, textAlign: isCentered ? 'center' : 'left', color: p.ink },
        ];
        if (!isCentered) {
          elements.push({ id: `${idPrefix}-qr`, type: 'qr', name: 'QR Registrasi', x: W - H * 0.68 - 170 * s, y: H * 0.18, width: H * 0.56, height: H * 0.56, rotation: 0, opacity: 1, visible: true, locked: false, qrValue: 'https://cetakstudio.local/daftar', qrColor: '#1B1B18', qrBgColor: '#FFFFFF', qrCaption: 'Pindai Info' });
        }
      }
    }

    const isDoubleSided = i % 4 === 0;
    list.push({
      id: `tpl-banner-${num}`,
      name: `${theme.name} (${BANNER_LAYOUT_LABELS[layoutIdx]}) — ${p.label} #${num}`,
      category: 'banner',
      description: `Layout: ${BANNER_LAYOUT_LABELS[layoutIdx]} · Gaya: ${ARTWORK_STYLE_LABELS[style]} · ${preset.presetName} · Palet ${p.label}${isDoubleSided ? ' · Bolak-Balik (2 Sisi)' : ''}.`,
      isSystem: true,
      createdAt: NOW,
      updatedAt: NOW,
      doc: {
        spec: {
          presetId: preset.presetId,
          presetName: preset.presetName,
          category: 'banner',
          widthMm: preset.widthMm,
          heightMm: preset.heightMm,
          unit: preset.unit,
          dpi: preset.dpi,
          backgroundColor: layoutIdx === 1 ? p.primary : p.paper,
          bleedMm: preset.bleedMm,
          orientation: preset.orientation,
        },
        elements,
        doubleSided: isDoubleSided,
        backElements: isDoubleSided
          ? getBackSideElements('banner', p, W, H, idPrefix, theme.title, theme.venue)
          : undefined,
        backBackgroundColor: p.darkCanvas ? '#1B2120' : p.paper,
      },
    });
  }
  return list;
}

function buildCalendarTemplates(): TemplateRecord[] {
  const list: TemplateRecord[] = [];
  for (let i = 0; i < 300; i++) {
    const num = String(i + 1).padStart(3, '0');
    const cv = CALENDAR_VARIANTS[(i * 3 + Math.floor(i / 10)) % CALENDAR_VARIANTS.length];
    const layoutIdx = (i * 2 + Math.floor(i / 5)) % 5;
    const style = ALL_STYLES[(i * 7 + 6 + layoutIdx * 3) % ALL_STYLES.length];
    const p = RICH_PALETTES[(i * 13 + 5 + layoutIdx * 2) % RICH_PALETTES.length];
    const org = CALENDAR_ORGS[(i * 7 + Math.floor(i / 30) * 3) % CALENDAR_ORGS.length];
    const isAcademic = /UNIVERSITAS|INSTITUT|FAKULTAS|POLITEKNIK|AKADEMI|SEKOLAH TINGGI|PENDIDIKAN/i.test(org);
    const gridStyle = isAcademic ? 'academic' : CAL_GRID_STYLES[layoutIdx];
    const contactLine = isAcademic
      ? `Kalender Akademik ${2026 + (i % 3)}  ·  www.${org.toLowerCase().replace(/[^a-z]+/g, '').slice(0, 14)}.ac.id`
      : `Edisi Resmi ${2026 + (i % 3)}  ·  www.${org.toLowerCase().replace(/[^a-z]+/g, '').slice(0, 14)}.co.id`;
    const year = 2026 + (i % 3);
    // Semua kalender selalu dimulai dari Januari (month: 1) dan otomatis 1 tahun penuh s/d Desember!
    const month = 1;
    const weekStartsOn: 0 | 1 = i % 3 === 0 ? 0 : 1;
    const showPasaran = i % 4 !== 3 && cv.variant !== 'pocket' && cv.variant !== 'magnet';
    const W = cv.widthMm;
    const H = cv.heightMm;
    const idPrefix = `vk${num}`;
    const headerBg = p.darkCanvas ? '#1F3A36' : p.primary;
    const holidayCol = p.darkCanvas ? '#B84A39' : p.accent;
    const font = i % 2 === 0 ? '"Plus Jakarta Sans", system-ui, sans-serif' : '"Montserrat", system-ui, sans-serif';
    const headerArtUrl = buildCalendarHeaderArtUrl(style, p, year);
    const usePhoto = layoutIdx === 0 || layoutIdx === 1 || layoutIdx === 4;
    const photoSrc = isAcademic
      ? i % 3 === 0 ? CONFERENCE_HALL_IMG : CAMPUS_UNI_IMG
      : pickDomainPhoto(org, i);
    const slideTotal =
      cv.variant === 'wall-1' || cv.variant === 'pocket'
        ? 1
        : cv.variant === 'wall-3'
          ? 3
          : cv.variant === 'wall-4'
            ? 4
            : cv.variant === 'wall-6'
              ? 6
              : 12;

    const elements: StudioElement[] = [];
    let backElements: StudioElement[] | undefined;
    let isDoubleSided = false;

    if (cv.variant === 'pocket') {
      isDoubleSided = true;
      const bgUrl = buildArtworkBackgroundUrl(style, p, W, H);
      if (layoutIdx % 2 === 0) {
        elements.push(
          { id: `${idPrefix}-hd`, type: 'image', name: 'Sampul Kalender Saku', x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, src: bgUrl, fit: 'cover' },
          { id: `${idPrefix}-or`, type: 'text', name: 'Nama Instansi', x: 6, y: 15, width: W - 12, height: 11, rotation: 0, opacity: 1, visible: true, locked: false, text: org, fontFamily: '"Cinzel", Georgia, serif', fontSize: 8.5, fontWeight: '700', letterSpacing: 90, lineHeight: 1.2, textAlign: 'center', color: getTitleColor(p) },
          { id: `${idPrefix}-sb`, type: 'text', name: 'Tahun Kalender', x: 6, y: 28, width: W - 12, height: 9, rotation: 0, opacity: 0.95, visible: true, locked: false, text: `KALENDER SAKU ${year}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 6.2, fontWeight: '700', letterSpacing: 120, lineHeight: 1.2, textAlign: 'center', color: p.ink },
          { id: `${idPrefix}-ft`, type: 'text', name: 'Kontak', x: 6, y: 42, width: W - 12, height: 7, rotation: 0, opacity: 0.85, visible: true, locked: false, text: 'Januari – Desember Lengkap', fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 5.2, lineHeight: 1.2, textAlign: 'center', color: p.muted }
        );
      } else {
        elements.push(
          { id: `${idPrefix}-hd`, type: 'shape', name: 'Sampul Warna Solid', x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.primary, stroke: 'transparent', strokeWidth: 0 },
          { id: `${idPrefix}-gl`, type: 'shape', name: 'Garis Emas', x: 6, y: 6, width: W - 12, height: H - 12, rotation: 0, opacity: 0.8, visible: true, locked: false, shapeKind: 'rect', fill: 'transparent', stroke: p.gold, strokeWidth: 0.5 },
          { id: `${idPrefix}-yr`, type: 'text', name: 'Tahun Besar', x: 8, y: 12, width: W - 16, height: 18, rotation: 0, opacity: 1, visible: true, locked: false, text: String(year), fontFamily: '"Oswald", system-ui, sans-serif', fontSize: 22, fontWeight: '700', lineHeight: 1, textAlign: 'center', color: p.gold },
          { id: `${idPrefix}-or`, type: 'text', name: 'Nama Brand', x: 8, y: 33, width: W - 16, height: 12, rotation: 0, opacity: 1, visible: true, locked: false, text: org, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 6.2, fontWeight: '700', letterSpacing: 90, lineHeight: 1.3, textAlign: 'center', color: '#FFFFFF' }
        );
      }
      backElements = [
        { id: `${idPrefix}-gr`, type: 'calendar', name: 'Grid 12 Bulan Saku', x: 2, y: 2, width: W - 4, height: H - 4, rotation: 0, opacity: 1, visible: true, locked: false, calendarConfig: { variant: 'pocket', year, month: 1, weekStartsOn, showPasaran: false, showHolidayNotes: false, accentColor: headerBg, holidayColor: holidayCol, headerBgColor: headerBg, headerTextColor: '#FAF8F4', bodyTextColor: '#1B1B18', gridBorderColor: '#D8D2C7', fontFamily: font, gridStyle } },
      ];
    } else if (cv.variant === 'desk' || cv.variant === 'planner') {
      isDoubleSided = i % 2 === 0;
      if (layoutIdx === 1) {
        // Left Vertical Sidebar Split (distinct horizontal desk layout!)
        const sideW = W * 0.31;
        elements.push(
          { id: `${idPrefix}-sb`, type: 'shape', name: 'Panel Kiri', x: 0, y: 0, width: sideW, height: H, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: headerBg, stroke: 'transparent', strokeWidth: 0 },
          { id: `${idPrefix}-gl`, type: 'shape', name: 'Aksen Emas', x: sideW - 1.5, y: 0, width: 1.5, height: H, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.gold, stroke: 'transparent', strokeWidth: 0 },
          { id: `${idPrefix}-ph`, type: 'image', name: 'Foto Panel', x: 5, y: 6, width: sideW - 11, height: H * 0.42, rotation: 0, opacity: 1, visible: true, locked: false, src: photoSrc, fit: 'cover' },
          { id: `${idPrefix}-yr`, type: 'text', name: 'Tahun Besar', x: 6, y: H * 0.52, width: sideW - 12, height: 18, rotation: 0, opacity: 1, visible: true, locked: false, text: String(year), fontFamily: '"Oswald", system-ui, sans-serif', fontSize: 23, fontWeight: '700', lineHeight: 1, textAlign: 'center', color: p.gold },
          { id: `${idPrefix}-or`, type: 'text', name: 'Nama Instansi', x: 5, y: H * 0.69, width: sideW - 10, height: 22, rotation: 0, opacity: 0.96, visible: true, locked: false, text: org, fontFamily: '"Cinzel", Georgia, serif', fontSize: 6.4, fontWeight: '700', letterSpacing: 55, lineHeight: 1.35, textAlign: 'center', color: '#FFFFFF' },
          { id: `${idPrefix}-ft`, type: 'text', name: 'Label Edisi', x: 5, y: H * 0.87, width: sideW - 10, height: 10, rotation: 0, opacity: 0.78, visible: true, locked: false, text: isAcademic ? 'KALENDER AKADEMIK' : 'EDISI RESMI', fontFamily: '"JetBrains Mono", monospace', fontSize: 4.5, letterSpacing: 50, lineHeight: 1.2, textAlign: 'center', color: p.gold },
          { id: `${idPrefix}-gr`, type: 'calendar', name: `Grid ${cv.label}`, x: sideW + 6, y: 6, width: W - sideW - 12, height: H - 18, rotation: 0, opacity: 1, visible: true, locked: false, calendarConfig: { variant: cv.variant, year, month, weekStartsOn, showPasaran, showHolidayNotes: cv.variant === 'desk', accentColor: headerBg, holidayColor: holidayCol, headerBgColor: headerBg, headerTextColor: '#FAF8F4', bodyTextColor: '#1B1B18', gridBorderColor: '#DDD7CC', fontFamily: font, gridStyle } },
          { id: `${idPrefix}-ct`, type: 'text', name: 'Kontak Footer', x: sideW + 6, y: H - 9, width: W - sideW - 12, height: 6, rotation: 0, opacity: 0.75, visible: true, locked: false, text: contactLine, fontFamily: '"JetBrains Mono", monospace', fontSize: 4.5, lineHeight: 1.2, textAlign: 'right', color: '#5C5A54' }
        );
      } else if (layoutIdx === 2) {
        // Minimal Editorial Typography Header
        elements.push(
          { id: `${idPrefix}-tp`, type: 'shape', name: 'Pita Atas Tipis', x: 0, y: 0, width: W, height: 3, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: headerBg, stroke: 'transparent', strokeWidth: 0 },
          { id: `${idPrefix}-or`, type: 'text', name: 'Nama Instansi', x: 10, y: 8, width: W * 0.68, height: 10, rotation: 0, opacity: 1, visible: true, locked: false, text: org, fontFamily: '"Cinzel", Georgia, serif', fontSize: 10.5, fontWeight: '700', letterSpacing: 100, lineHeight: 1.2, textAlign: 'left', color: headerBg },
          { id: `${idPrefix}-sb`, type: 'text', name: 'Subjudul Kampus', x: 10, y: 17, width: W * 0.68, height: 6, rotation: 0, opacity: 0.8, visible: true, locked: false, text: contactLine, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 5.5, lineHeight: 1.2, textAlign: 'left', color: '#5C5A54' },
          { id: `${idPrefix}-yr`, type: 'text', name: 'Tahun Editorial', x: W - 54, y: 7, width: 44, height: 15, rotation: 0, opacity: 1, visible: true, locked: false, text: String(year), fontFamily: '"Oswald", system-ui, sans-serif', fontSize: 19, fontWeight: '700', lineHeight: 1, textAlign: 'right', color: p.gold },
          { id: `${idPrefix}-ln`, type: 'shape', name: 'Garis Tipis', x: 10, y: 24, width: W - 20, height: 0.8, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: headerBg, stroke: 'transparent', strokeWidth: 0 },
          { id: `${idPrefix}-gr`, type: 'calendar', name: `Grid ${cv.label}`, x: 10, y: 28, width: W - 20, height: H - 35, rotation: 0, opacity: 1, visible: true, locked: false, calendarConfig: { variant: cv.variant, year, month, weekStartsOn, showPasaran, showHolidayNotes: cv.variant === 'desk', accentColor: headerBg, holidayColor: holidayCol, headerBgColor: headerBg, headerTextColor: '#FAF8F4', bodyTextColor: '#1B1B18', gridBorderColor: '#DDD7CC', fontFamily: font, gridStyle } }
        );
      } else if (layoutIdx === 3) {
        // Bottom Accent Banner Footer (Grid on Top!)
        elements.push(
          { id: `${idPrefix}-gr`, type: 'calendar', name: `Grid ${cv.label}`, x: 8, y: 8, width: W - 16, height: H - 34, rotation: 0, opacity: 1, visible: true, locked: false, calendarConfig: { variant: cv.variant, year, month, weekStartsOn, showPasaran, showHolidayNotes: cv.variant === 'desk', accentColor: headerBg, holidayColor: holidayCol, headerBgColor: headerBg, headerTextColor: '#FAF8F4', bodyTextColor: '#1B1B18', gridBorderColor: '#DDD7CC', fontFamily: font, gridStyle } },
          { id: `${idPrefix}-ft`, type: 'shape', name: 'Banner Footer', x: 0, y: H - 22, width: W, height: 22, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: headerBg, stroke: 'transparent', strokeWidth: 0 },
          { id: `${idPrefix}-fg`, type: 'shape', name: 'Garis Emas Footer', x: 0, y: H - 22, width: W, height: 1.5, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.gold, stroke: 'transparent', strokeWidth: 0 },
          { id: `${idPrefix}-or`, type: 'text', name: 'Nama Brand Footer', x: 10, y: H - 15, width: W - 20, height: 10, rotation: 0, opacity: 1, visible: true, locked: false, text: `${org}  ·  ${contactLine}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 6.5, fontWeight: '700', letterSpacing: 65, lineHeight: 1.2, textAlign: 'center', color: '#FFFFFF' }
        );
      } else {
        // Classic Top Hero / Dual-Card with crisp academic header
        const topH = cv.variant === 'planner' ? 30 : 46;
        elements.push(
          { id: `${idPrefix}-hd`, type: 'image', name: 'Header Grafis', x: 0, y: 0, width: W, height: topH, rotation: 0, opacity: 1, visible: true, locked: false, src: usePhoto && i % 4 === 0 ? photoSrc : headerArtUrl, fit: 'cover' },
          { id: `${idPrefix}-or`, type: 'text', name: 'Nama Instansi', x: 10, y: topH * 0.26, width: W - 62, height: 11, rotation: 0, opacity: 1, visible: true, locked: false, text: org, fontFamily: '"Cinzel", Georgia, serif', fontSize: cv.variant === 'planner' ? 10.5 : 9.8, fontWeight: '700', letterSpacing: 95, lineHeight: 1.2, textAlign: 'left', color: '#FFFFFF' },
          { id: `${idPrefix}-sb`, type: 'text', name: 'Edisi Tahun', x: 10, y: topH * 0.56, width: W - 62, height: 7, rotation: 0, opacity: 0.92, visible: true, locked: false, text: isAcademic ? `Kalender Akademik ${year} · ${slideTotal} Lembar Lengkap (Jan–Des)` : `${cv.label} ${year} · ${slideTotal} Lembar (Jan–Des)`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 6.2, letterSpacing: 30, lineHeight: 1.2, textAlign: 'left', color: '#FAF8F4' },
          { id: `${idPrefix}-gr`, type: 'calendar', name: `Grid ${cv.label}`, x: 8, y: topH + 5, width: W - 16, height: H - topH - 16, rotation: 0, opacity: 1, visible: true, locked: false, calendarConfig: { variant: cv.variant, year, month, weekStartsOn, showPasaran, showHolidayNotes: cv.variant === 'desk', accentColor: headerBg, holidayColor: holidayCol, headerBgColor: headerBg, headerTextColor: '#FAF8F4', bodyTextColor: '#1B1B18', gridBorderColor: '#DDD7CC', fontFamily: font, gridStyle } },
          { id: `${idPrefix}-ct`, type: 'text', name: 'Kontak Bawah', x: 8, y: H - 8.5, width: W - 16, height: 5.5, rotation: 0, opacity: 0.72, visible: true, locked: false, text: contactLine, fontFamily: '"JetBrains Mono", monospace', fontSize: 4.5, lineHeight: 1.2, textAlign: 'center', color: '#5C5A54' }
        );
      }
      if (isDoubleSided) {
        backElements = getBackSideElements('kalender', p, W, H, idPrefix, `${cv.label} ${year}`, org, year);
      }
    } else if (cv.variant === 'desk-tent-port') {
      isDoubleSided = true;
      if (layoutIdx === 2 || layoutIdx === 3) {
        elements.push(
          { id: `${idPrefix}-tp`, type: 'shape', name: 'Pita Atas', x: 0, y: 0, width: W, height: 4, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: headerBg, stroke: 'transparent', strokeWidth: 0 },
          { id: `${idPrefix}-or`, type: 'text', name: 'Nama Instansi', x: 10, y: 12, width: W - 20, height: 10, rotation: 0, opacity: 1, visible: true, locked: false, text: org, fontFamily: '"Cinzel", Georgia, serif', fontSize: 8.6, fontWeight: '700', letterSpacing: 85, lineHeight: 1.2, textAlign: 'center', color: headerBg },
          { id: `${idPrefix}-sb`, type: 'text', name: 'Tahun', x: 10, y: 24, width: W - 20, height: 7, rotation: 0, opacity: 0.9, visible: true, locked: false, text: isAcademic ? `KALENDER AKADEMIK ${year}` : `EDISI ${year}  ·  ${slideTotal} LEMBAR`, fontFamily: '"JetBrains Mono", monospace', fontSize: 5.6, fontWeight: '700', lineHeight: 1.2, textAlign: 'center', color: p.accent },
          { id: `${idPrefix}-gr`, type: 'calendar', name: 'Grid Duduk & Catatan', x: 8, y: 35, width: W - 16, height: H - 46, rotation: 0, opacity: 1, visible: true, locked: false, calendarConfig: { variant: 'desk-tent-port', year, month, weekStartsOn, showPasaran, showHolidayNotes: true, accentColor: headerBg, holidayColor: holidayCol, headerBgColor: headerBg, headerTextColor: '#FAF8F4', bodyTextColor: '#1B1B18', gridBorderColor: '#DDD7CC', fontFamily: font, gridStyle } },
          { id: `${idPrefix}-ct`, type: 'text', name: 'Kontak', x: 8, y: H - 8.5, width: W - 16, height: 5.5, rotation: 0, opacity: 0.72, visible: true, locked: false, text: contactLine, fontFamily: '"JetBrains Mono", monospace', fontSize: 4.4, lineHeight: 1.2, textAlign: 'center', color: '#5C5A54' }
        );
      } else {
        elements.push(
          { id: `${idPrefix}-hd`, type: 'image', name: 'Header Kalender Duduk', x: 8, y: 8, width: W - 16, height: 50, rotation: 0, opacity: 1, visible: true, locked: false, src: usePhoto && i % 2 === 0 ? photoSrc : headerArtUrl, fit: 'cover' },
          { id: `${idPrefix}-or`, type: 'text', name: 'Nama Instansi', x: 12, y: 20, width: W - 24, height: 10, rotation: 0, opacity: 1, visible: true, locked: false, text: org, fontFamily: '"Cinzel", Georgia, serif', fontSize: 8.6, fontWeight: '700', letterSpacing: 85, lineHeight: 1.2, textAlign: 'center', color: '#FFFFFF' },
          { id: `${idPrefix}-sb`, type: 'text', name: 'Label Edisi', x: 12, y: 34, width: W - 24, height: 7, rotation: 0, opacity: 0.92, visible: true, locked: false, text: isAcademic ? `Kalender Akademik ${year}` : `Kalender Duduk Segitiga ${year}`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 6.2, letterSpacing: 35, lineHeight: 1.2, textAlign: 'center', color: '#FAF8F4' },
          { id: `${idPrefix}-gr`, type: 'calendar', name: 'Grid Duduk & Catatan', x: 8, y: 62, width: W - 16, height: H - 74, rotation: 0, opacity: 1, visible: true, locked: false, calendarConfig: { variant: 'desk-tent-port', year, month, weekStartsOn, showPasaran, showHolidayNotes: true, accentColor: headerBg, holidayColor: holidayCol, headerBgColor: headerBg, headerTextColor: '#FAF8F4', bodyTextColor: '#1B1B18', gridBorderColor: '#DDD7CC', fontFamily: font, gridStyle } },
          { id: `${idPrefix}-ct`, type: 'text', name: 'Kontak', x: 8, y: H - 8.5, width: W - 16, height: 5.5, rotation: 0, opacity: 0.72, visible: true, locked: false, text: contactLine, fontFamily: '"JetBrains Mono", monospace', fontSize: 4.4, lineHeight: 1.2, textAlign: 'center', color: '#5C5A54' }
        );
      }
      backElements = getBackSideElements('kalender', p, W, H, idPrefix, `Kalender Duduk ${year}`, org, year);
    } else if (cv.variant === 'magnet') {
      elements.push(
        { id: `${idPrefix}-hd`, type: 'image', name: 'Header Magnet', x: 5, y: 5, width: W - 10, height: 42, rotation: 0, opacity: 1, visible: true, locked: false, src: layoutIdx % 2 === 0 ? photoSrc : headerArtUrl, fit: 'cover' },
        { id: `${idPrefix}-or`, type: 'text', name: 'Nama Brand', x: 8, y: 15, width: W - 16, height: 10, rotation: 0, opacity: 1, visible: true, locked: false, text: org, fontFamily: '"Cinzel", Georgia, serif', fontSize: 7.2, fontWeight: '700', letterSpacing: 55, lineHeight: 1.2, textAlign: 'center', color: '#FFFFFF' },
        { id: `${idPrefix}-sb`, type: 'text', name: 'Tahun', x: 8, y: 28, width: W - 16, height: 6, rotation: 0, opacity: 0.9, visible: true, locked: false, text: `Edisi ${year} · Magnet Kulkas`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 5.4, lineHeight: 1.2, textAlign: 'center', color: '#FAF8F4' },
        { id: `${idPrefix}-gr`, type: 'calendar', name: 'Grid Magnet', x: 5, y: 51, width: W - 10, height: H - 56, rotation: 0, opacity: 1, visible: true, locked: false, calendarConfig: { variant: 'magnet', year, month, weekStartsOn, showPasaran: false, showHolidayNotes: false, accentColor: headerBg, holidayColor: holidayCol, headerBgColor: headerBg, headerTextColor: '#FAF8F4', bodyTextColor: '#1B1B18', gridBorderColor: '#DDD7CC', fontFamily: font, gridStyle } }
      );
    } else if (cv.variant === 'wall-1') {
      const topH = layoutIdx === 2 ? 44 : 68;
      if (layoutIdx === 2) {
        elements.push(
          { id: `${idPrefix}-tp`, type: 'shape', name: 'Aksen Atas', x: 0, y: 0, width: W, height: 6, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: headerBg, stroke: 'transparent', strokeWidth: 0 },
          { id: `${idPrefix}-or`, type: 'text', name: 'Judul Instansi', x: 20, y: 14, width: W * 0.65, height: 16, rotation: 0, opacity: 1, visible: true, locked: false, text: org, fontFamily: '"Cinzel", Georgia, serif', fontSize: 19, fontWeight: '700', letterSpacing: 110, lineHeight: 1.15, textAlign: 'left', color: headerBg },
          { id: `${idPrefix}-yr`, type: 'text', name: 'Tahun Besar', x: W - 110, y: 11, width: 90, height: 22, rotation: 0, opacity: 1, visible: true, locked: false, text: String(year), fontFamily: '"Oswald", system-ui, sans-serif', fontSize: 30, fontWeight: '700', lineHeight: 1, textAlign: 'right', color: p.gold },
          { id: `${idPrefix}-ln`, type: 'shape', name: 'Garis Emas', x: 18, y: 37, width: W - 36, height: 2, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: headerBg, stroke: 'transparent', strokeWidth: 0 }
        );
      } else {
        elements.push(
          { id: `${idPrefix}-hd`, type: 'image', name: 'Header Poster', x: 14, y: 14, width: W - 28, height: topH, rotation: 0, opacity: 1, visible: true, locked: false, src: layoutIdx === 0 ? photoSrc : headerArtUrl, fit: 'cover' },
          { id: `${idPrefix}-or`, type: 'text', name: 'Judul Instansi', x: 24, y: 30, width: W - 48, height: 14, rotation: 0, opacity: 1, visible: true, locked: false, text: org, fontFamily: '"Cinzel", Georgia, serif', fontSize: 18.5, fontWeight: '700', letterSpacing: 110, lineHeight: 1.2, textAlign: 'center', color: '#FFFFFF' },
          { id: `${idPrefix}-sb`, type: 'text', name: 'Subjudul', x: 24, y: 48, width: W - 48, height: 10, rotation: 0, opacity: 0.92, visible: true, locked: false, text: isAcademic ? `Kalender Akademik ${year} · Januari – Desember` : `Kalender Tahunan ${year} · Januari – Desember`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 10.2, letterSpacing: 40, lineHeight: 1.2, textAlign: 'center', color: '#FAF8F4' }
        );
      }
      elements.push(
        { id: `${idPrefix}-gr`, type: 'calendar', name: 'Grid 12 Bulan', x: 14, y: topH + 20, width: W - 28, height: H - topH - 42, rotation: 0, opacity: 1, visible: true, locked: false, calendarConfig: { variant: 'wall-1', year, month: 1, weekStartsOn, showPasaran, showHolidayNotes: false, accentColor: headerBg, holidayColor: holidayCol, headerBgColor: headerBg, headerTextColor: '#FAF8F4', bodyTextColor: '#1B1B18', gridBorderColor: '#DDD7CC', fontFamily: font, gridStyle } },
        { id: `${idPrefix}-ct`, type: 'text', name: 'Footer Info', x: 14, y: H - 16, width: W - 28, height: 9, rotation: 0, opacity: 0.78, visible: true, locked: false, text: `${org}  ·  ${contactLine}`, fontFamily: '"JetBrains Mono", monospace', fontSize: 7.2, lineHeight: 1.2, textAlign: 'center', color: '#5C5A54' }
      );
    } else {
      // Wall 12 / 6 / 4 / 3 with varied header & footer compositions
      if (layoutIdx === 3) {
        elements.push(
          { id: `${idPrefix}-gr`, type: 'calendar', name: `Grid ${cv.label}`, x: 14, y: 14, width: W - 28, height: H - 84, rotation: 0, opacity: 1, visible: true, locked: false, calendarConfig: { variant: cv.variant, year, month, weekStartsOn, showPasaran, showHolidayNotes: true, accentColor: headerBg, holidayColor: holidayCol, headerBgColor: headerBg, headerTextColor: '#FAF8F4', bodyTextColor: '#1B1B18', gridBorderColor: '#DDD7CC', fontFamily: font, gridStyle } },
          { id: `${idPrefix}-ft`, type: 'shape', name: 'Footer Dinding', x: 14, y: H - 62, width: W - 28, height: 48, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: headerBg, stroke: 'transparent', strokeWidth: 0 },
          { id: `${idPrefix}-fg`, type: 'shape', name: 'Garis Emas Footer', x: 14, y: H - 62, width: W - 28, height: 2.5, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: p.gold, stroke: 'transparent', strokeWidth: 0 },
          { id: `${idPrefix}-or`, type: 'text', name: 'Nama Brand Footer', x: 24, y: H - 46, width: W - 48, height: 14, rotation: 0, opacity: 1, visible: true, locked: false, text: `${org}  ·  ${contactLine}`, fontFamily: '"Cinzel", Georgia, serif', fontSize: 10.5, fontWeight: '700', letterSpacing: 95, lineHeight: 1.2, textAlign: 'center', color: '#FFFFFF' }
        );
      } else if (layoutIdx === 2) {
        elements.push(
          { id: `${idPrefix}-tp`, type: 'shape', name: 'Aksen Atas', x: 0, y: 0, width: W, height: 5, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: headerBg, stroke: 'transparent', strokeWidth: 0 },
          { id: `${idPrefix}-or`, type: 'text', name: 'Nama Instansi', x: 18, y: 17, width: W * 0.66, height: 14, rotation: 0, opacity: 1, visible: true, locked: false, text: org, fontFamily: '"Cinzel", Georgia, serif', fontSize: 14.5, fontWeight: '700', letterSpacing: 95, lineHeight: 1.2, textAlign: 'left', color: headerBg },
          { id: `${idPrefix}-sb`, type: 'text', name: 'Subjudul', x: 18, y: 31, width: W * 0.66, height: 8, rotation: 0, opacity: 0.8, visible: true, locked: false, text: contactLine, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 7.5, lineHeight: 1.2, textAlign: 'left', color: '#5C5A54' },
          { id: `${idPrefix}-yr`, type: 'text', name: 'Tahun Besar', x: W - 88, y: 13, width: 70, height: 24, rotation: 0, opacity: 1, visible: true, locked: false, text: String(year), fontFamily: '"Oswald", system-ui, sans-serif', fontSize: 28, fontWeight: '700', lineHeight: 1, textAlign: 'right', color: p.gold },
          { id: `${idPrefix}-ln`, type: 'shape', name: 'Garis Atas', x: 18, y: 43, width: W - 36, height: 1.5, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: headerBg, stroke: 'transparent', strokeWidth: 0 },
          { id: `${idPrefix}-gr`, type: 'calendar', name: `Grid ${cv.label}`, x: 14, y: 52, width: W - 28, height: H - 66, rotation: 0, opacity: 1, visible: true, locked: false, calendarConfig: { variant: cv.variant, year, month, weekStartsOn, showPasaran, showHolidayNotes: true, accentColor: headerBg, holidayColor: holidayCol, headerBgColor: headerBg, headerTextColor: '#FAF8F4', bodyTextColor: '#1B1B18', gridBorderColor: '#DDD7CC', fontFamily: font, gridStyle } }
        );
      } else if (layoutIdx === 4) {
        const topH = H * 0.26;
        elements.push(
          { id: `${idPrefix}-ph`, type: 'image', name: 'Foto Kiri', x: 14, y: 14, width: (W - 36) * 0.58, height: topH, rotation: 0, opacity: 1, visible: true, locked: false, src: photoSrc, fit: 'cover' },
          { id: `${idPrefix}-bx`, type: 'shape', name: 'Blok Kanan', x: 22 + (W - 36) * 0.58, y: 14, width: (W - 36) * 0.42, height: topH, rotation: 0, opacity: 1, visible: true, locked: false, shapeKind: 'rect', fill: headerBg, stroke: p.gold, strokeWidth: 0.8 },
          { id: `${idPrefix}-yr`, type: 'text', name: 'Tahun', x: 26 + (W - 36) * 0.58, y: 14 + topH * 0.22, width: (W - 36) * 0.42 - 8, height: 22, rotation: 0, opacity: 1, visible: true, locked: false, text: String(year), fontFamily: '"Oswald", system-ui, sans-serif', fontSize: 28, fontWeight: '700', lineHeight: 1, textAlign: 'center', color: p.gold },
          { id: `${idPrefix}-or`, type: 'text', name: 'Nama Brand', x: 26 + (W - 36) * 0.58, y: 14 + topH * 0.52, width: (W - 36) * 0.42 - 8, height: 22, rotation: 0, opacity: 1, visible: true, locked: false, text: org, fontFamily: '"Cinzel", Georgia, serif', fontSize: 9, fontWeight: '700', letterSpacing: 60, lineHeight: 1.35, textAlign: 'center', color: '#FFFFFF' },
          { id: `${idPrefix}-gr`, type: 'calendar', name: `Grid ${cv.label}`, x: 14, y: topH + 22, width: W - 28, height: H - topH - 44, rotation: 0, opacity: 1, visible: true, locked: false, calendarConfig: { variant: cv.variant, year, month, weekStartsOn, showPasaran, showHolidayNotes: true, accentColor: headerBg, holidayColor: holidayCol, headerBgColor: headerBg, headerTextColor: '#FAF8F4', bodyTextColor: '#1B1B18', gridBorderColor: '#DDD7CC', fontFamily: font, gridStyle } },
          { id: `${idPrefix}-ct`, type: 'text', name: 'Kontak Footer', x: 14, y: H - 15, width: W - 28, height: 8, rotation: 0, opacity: 0.78, visible: true, locked: false, text: contactLine, fontFamily: '"JetBrains Mono", monospace', fontSize: 6.5, lineHeight: 1.2, textAlign: 'center', color: '#5C5A54' }
        );
      } else {
        const topH = H * 0.27;
        elements.push(
          { id: `${idPrefix}-hd`, type: 'image', name: 'Header Grafis Dinding', x: 14, y: 14, width: W - 28, height: topH, rotation: 0, opacity: 1, visible: true, locked: false, src: layoutIdx === 0 && i % 2 === 0 ? photoSrc : headerArtUrl, fit: 'cover' },
          { id: `${idPrefix}-or`, type: 'text', name: 'Nama Instansi', x: 24, y: topH * 0.34, width: W - 48, height: 14, rotation: 0, opacity: 1, visible: true, locked: false, text: org, fontFamily: '"Cinzel", Georgia, serif', fontSize: 14, fontWeight: '700', letterSpacing: 105, lineHeight: 1.2, textAlign: 'center', color: '#FFFFFF' },
          { id: `${idPrefix}-sb`, type: 'text', name: 'Label Tahun', x: 24, y: topH * 0.56, width: W - 48, height: 9, rotation: 0, opacity: 0.92, visible: true, locked: false, text: isAcademic ? `Kalender Akademik ${year} · ${slideTotal} Lembar (Jan–Des)` : `${cv.label} ${year} · ${slideTotal} Lembar Lengkap (Jan–Des)`, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSize: 8.8, letterSpacing: 45, lineHeight: 1.2, textAlign: 'center', color: '#FAF8F4' },
          { id: `${idPrefix}-gr`, type: 'calendar', name: `Grid ${cv.label}`, x: 14, y: topH + 22, width: W - 28, height: H - topH - 44, rotation: 0, opacity: 1, visible: true, locked: false, calendarConfig: { variant: cv.variant, year, month, weekStartsOn, showPasaran, showHolidayNotes: true, accentColor: headerBg, holidayColor: holidayCol, headerBgColor: headerBg, headerTextColor: '#FAF8F4', bodyTextColor: '#1B1B18', gridBorderColor: '#DDD7CC', fontFamily: font, gridStyle } },
          { id: `${idPrefix}-ct`, type: 'text', name: 'Kontak Footer', x: 14, y: H - 15, width: W - 28, height: 8, rotation: 0, opacity: 0.78, visible: true, locked: false, text: contactLine, fontFamily: '"JetBrains Mono", monospace', fontSize: 6.5, lineHeight: 1.2, textAlign: 'center', color: '#5C5A54' }
        );
      }
    }

    list.push({
      id: `tpl-cal-${num}`,
      name: `${isAcademic ? 'Kampus — ' : ''}${cv.label.startsWith('Kalender') ? cv.label : `Kalender ${cv.label}`} ${year} (${CAL_LAYOUT_LABELS[layoutIdx]}) #${num}`,
      category: 'kalender',
      description: `Layout: ${CAL_LAYOUT_LABELS[layoutIdx]} · ${isAcademic ? 'Tema Perguruan Tinggi · ' : ''}Gaya: ${ARTWORK_STYLE_LABELS[style]} · ${cv.presetName} (${year}) · ${slideTotal} Lembar Jan–Des · ${p.label}${isDoubleSided ? ' · Bolak-Balik (2 Sisi)' : ''}.`,
      isSystem: true,
      createdAt: NOW,
      updatedAt: NOW,
      doc: {
        spec: {
          presetId: cv.presetId,
          presetName: cv.presetName,
          category: 'kalender',
          widthMm: cv.widthMm,
          heightMm: cv.heightMm,
          unit: 'mm',
          dpi: 300,
          backgroundColor: '#FAF8F4',
          bleedMm: cv.variant === 'pocket' || cv.variant === 'magnet' ? 2 : 3,
          orientation: cv.orientation,
        },
        elements,
        doubleSided: isDoubleSided,
        backElements,
        backBackgroundColor: '#FAF8F4',
      },
    });
  }
  return list;
}

export { getBackSideElements };

export const GENERATED_1200_TEMPLATES: TemplateRecord[] = [
  ...buildCertificateTemplates(),
  ...buildFlyerTemplates(),
  ...buildBannerTemplates(),
  ...buildCalendarTemplates(),
];

export const GENERATED_400_TEMPLATES: TemplateRecord[] = GENERATED_1200_TEMPLATES;

export const TEMPLATE_COUNTS_BY_CATEGORY: Record<DocCategory, number> = {
  sertifikat: 300,
  flyer: 300,
  banner: 300,
  kalender: 300,
};
