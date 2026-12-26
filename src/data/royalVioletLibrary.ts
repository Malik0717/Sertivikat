/**
 * Koleksi Royal Violet 200 — 200 template sertifikat & piagam bernuansa ungu
 * (violet, plum, lavender, amethyst, mulberry, indigo-ungu, mauve) yang
 * terinspirasi dari 10 model referensi pengguna.
 *
 * Setiap template dijamin memiliki kombinasi unik:
 * (artwork + palet ungu + ukuran/orientasi + segel + font + tema + variasi tata letak).
 * Seluruh ID memakai awalan `violet-cert-` sehingga ditambahkan di samping
 * 2.300 template sebelumnya tanpa mengubah atau menghapus satu pun.
 */
import { DocumentSpec, StudioElement, TemplateRecord } from '../types/studio';
import { ProPalette } from '../lib/proArt';
import {
  buildRoyalVioletArt,
  buildRoyalVioletSeal,
  RoyalVioletArtKind,
  RoyalVioletSealKind,
} from '../lib/royalVioletArt';
import { BuildCtx, F, IM, LN, ProTheme, QR, T } from './proDesigns/shared';

const NOW = '2026-12-25T15:20:00.000Z';

/** 20 palet warna bernuansa ungu — variasi terang, pastel lavender, dan gelap mewah */
export const ROYAL_VIOLET_PALETTES: ProPalette[] = [
  { id: 'imperial-violet-gold', name: 'Imperial Violet Gold', paper: '#FBF9FD', ink: '#201036', muted: '#5F4E78', primary: '#4C1D95', secondary: '#7C3AED', accent: '#CFA13B', accentDeep: '#8E6714', isDark: false },
  { id: 'royal-plum-champagne', name: 'Royal Plum Champagne', paper: '#FCF9FB', ink: '#281124', muted: '#694A63', primary: '#581C4F', secondary: '#862E75', accent: '#D5AE68', accentDeep: '#977234', isDark: false },
  { id: 'lavender-mist-gold', name: 'Lavender Mist Gold', paper: '#F4EFFA', ink: '#24143B', muted: '#5E4D75', primary: '#5B21B6', secondary: '#8B5CF6', accent: '#C8A24A', accentDeep: '#8B6B20', isDark: false },
  { id: 'aubergine-dark-gold', name: 'Aubergine Dark Gold', paper: '#1D0F2E', ink: '#F6F1E7', muted: '#C8B8DA', primary: '#3A1961', secondary: '#6D28D9', accent: '#E2BA5A', accentDeep: '#A57F23', isDark: true },
  { id: 'deep-plum-dark-rose', name: 'Deep Plum Rose Gold', paper: '#241126', ink: '#FAF2F4', muted: '#D4B6C4', primary: '#4A1845', secondary: '#9D346E', accent: '#DFA096', accentDeep: '#A66A61', isDark: true },
  { id: 'amethyst-teal', name: 'Amethyst & Teal', paper: '#F9FCFC', ink: '#1B1633', muted: '#545373', primary: '#5B21B6', secondary: '#0F766E', accent: '#D8AB3E', accentDeep: '#987216', isDark: false },
  { id: 'indigo-violet-silver', name: 'Indigo Violet Silver', paper: '#F7F8FC', ink: '#16163B', muted: '#4F5278', primary: '#312E81', secondary: '#6D28D9', accent: '#9DA5B8', accentDeep: '#656D80', isDark: false },
  { id: 'orchid-navy', name: 'Orchid & Navy', paper: '#FCF9FE', ink: '#181433', muted: '#5A4F75', primary: '#1E2A5E', secondary: '#7E22CE', accent: '#D9AE42', accentDeep: '#9A7418', isDark: false },
  { id: 'mulberry-ivory', name: 'Mulberry Ivory', paper: '#FDF9F6', ink: '#2B1325', muted: '#6D4F63', primary: '#6B1F4C', secondary: '#9B356B', accent: '#CAA14A', accentDeep: '#8F6A20', isDark: false },
  { id: 'wisteria-slate', name: 'Wisteria Slate', paper: '#F6F4FA', ink: '#231B36', muted: '#5D5370', primary: '#43316B', secondary: '#7B61B8', accent: '#C6A35C', accentDeep: '#8B6D2E', isDark: false },
  { id: 'dusty-mauve-rose', name: 'Dusty Mauve Rose', paper: '#FBF7F9', ink: '#301B29', muted: '#705265', primary: '#6B3B6E', secondary: '#A25B84', accent: '#CE9288', accentDeep: '#965D54', isDark: false },
  { id: 'midnight-violet-dark', name: 'Midnight Violet Dark', paper: '#14102E', ink: '#F5F2FB', muted: '#B8B0DC', primary: '#2B1D6B', secondary: '#7C3AED', accent: '#E6BF62', accentDeep: '#A9832A', isDark: true },
  { id: 'wine-plum-gold', name: 'Wine Plum Gold', paper: '#FEFBF9', ink: '#2E0F24', muted: '#724B61', primary: '#5E163B', secondary: '#9B2256', accent: '#D9AD43', accentDeep: '#9C7418', isDark: false },
  { id: 'iris-emerald', name: 'Iris & Emerald', paper: '#F8FCF9', ink: '#1B1836', muted: '#4E576E', primary: '#4E2A84', secondary: '#146B57', accent: '#D4A843', accentDeep: '#957019', isDark: false },
  { id: 'lilac-charcoal', name: 'Lilac & Charcoal', paper: '#FAF9FC', ink: '#1E1B24', muted: '#5D5668', primary: '#2E263D', secondary: '#7E57C2', accent: '#C99E44', accentDeep: '#8C681E', isDark: false },
  { id: 'velvet-iris-dark', name: 'Velvet Iris Dark', paper: '#1B1230', ink: '#F7F3FB', muted: '#C3B6D9', primary: '#3E2270', secondary: '#9333EA', accent: '#E4C06D', accentDeep: '#A58231', isDark: true },
  { id: 'magenta-plum', name: 'Magenta Plum', paper: '#FEF9FC', ink: '#2D0E2B', muted: '#734B70', primary: '#701A75', secondary: '#A21CAF', accent: '#DBAD48', accentDeep: '#9D731A', isDark: false },
  { id: 'amethyst-obsidian-dark', name: 'Amethyst Obsidian', paper: '#15101F', ink: '#F6F2EA', muted: '#C4B8D1', primary: '#3B1D5E', secondary: '#8B5CF6', accent: '#DFB653', accentDeep: '#A17B20', isDark: true },
  { id: 'heather-cream', name: 'Heather & Cream', paper: '#FBF8F3', ink: '#2A1D36', muted: '#695975', primary: '#563B70', secondary: '#8E6AA8', accent: '#C79F56', accentDeep: '#8B682C', isDark: false },
  { id: 'royal-burgundy-violet', name: 'Burgundy Violet', paper: '#FDF8FA', ink: '#290E21', muted: '#6D475E', primary: '#51143E', secondary: '#6D28D9', accent: '#DCB14A', accentDeep: '#9F771B', isDark: false },
];

/** 20 tema sertifikat & piagam berbeda agar salinan teks pun beragam */
const VIOLET_THEMES: ProTheme[] = [
  { kicker: 'CERTIFICATE OF APPRECIATION', title: 'SERTIFIKAT APRESIASI', event: 'Penghargaan Dedikasi Tahunan 2027', desc: 'Diberikan dengan penuh rasa hormat atas kontribusi dan kinerja luar biasa pada', org: 'PERKUMPULAN PROFESIONAL INDONESIA', signers: [{ name: 'Dr. Hendra Kusuma', role: 'Direktur Utama' }, { name: 'Rina Marlina, M.M.', role: 'Kepala SDM' }] },
  { kicker: 'CERTIFICATE OF GRADUATION', title: 'SERTIFIKAT WISUDA', event: 'Wisuda Sarjana & Pascasarjana', desc: 'Menganugerahkan tanda kelulusan resmi kepada lulusan terbaik pada program', org: 'UNIVERSITAS NUSANTARA MANDIRI', signers: [{ name: 'Prof. Dr. Suryadi', role: 'Rektor' }, { name: 'Dr. Anisa Putri', role: 'Dekan Fakultas' }] },
  { kicker: 'PIAGAM PENGHARGAAN', title: 'PIAGAM JUARA I', event: 'Olimpiade Sains & Inovasi Nasional', desc: 'Atas keberhasilan meraih peringkat pertama dengan skor tertinggi dalam ajang', org: 'KOMITE SAINS NASIONAL', signers: [{ name: 'Drs. Bagus Wibowo', role: 'Ketua Panitia' }, { name: 'Ir. Dewi Kartika', role: 'Ketua Dewan Juri' }] },
  { kicker: 'CERTIFICATE OF COMPLETION', title: 'SERTIFIKAT PELATIHAN', event: 'Bootcamp Kepemimpinan & Manajemen', desc: 'Telah menyelesaikan seluruh rangkaian materi, tugas, dan evaluasi kompetensi pada', org: 'LEMBAGA DIKLAT PROFESIONAL', signers: [{ name: 'Arif Rahman, S.T.', role: 'Direktur Akademik' }, { name: 'Larasati, M.Psi.', role: 'Instruktur Utama' }] },
  { kicker: 'CERTIFICATE OF ACHIEVEMENT', title: 'EMPLOYEE OF THE YEAR', event: 'Anugerah Pegawai Berprestasi 2027', desc: 'Sebagai pengakuan tertinggi atas integritas, inovasi, dan pencapaian gemilang di', org: 'PT GRAHA KARYA UTAMA', signers: [{ name: 'Budi Hartono', role: 'Presiden Direktur' }, { name: 'Siska Amanda', role: 'VP Human Capital' }] },
  { kicker: 'SERTIFIKAT NARASUMBER', title: 'PEMBICARA UTAMA', event: 'Seminar Nasional Transformasi Digital', desc: 'Disampaikan sebagai ucapan terima kasih atas wawasan dan gagasan inspiratif pada', org: 'FORUM TEKNOLOGI NUSANTARA', signers: [{ name: 'Dr. Fajar Nugroho', role: 'Ketua Pelaksana' }, { name: 'Maya Puspita, M.Kom.', role: 'Sekretaris Jenderal' }] },
  { kicker: 'CERTIFICATE OF EXCELLENCE', title: 'BEASISWA UNGGULAN', event: 'Program Beasiswa Prestasi 2027', desc: 'Dengan bangga menganugerahkan dana pendidikan penuh kepada penerima terpilih', org: 'YAYASAN CENDIKIA MULIA', signers: [{ name: 'H. Rahmat Hidayat', role: 'Ketua Yayasan' }, { name: 'Nadia Safira, M.Ed.', role: 'Direktur Beasiswa' }] },
  { kicker: 'SERTIFIKAT KEIKUTSERTAAN', title: 'PESERTA TERBAIK', event: 'Konferensi Riset & Publikasi Ilmiah', desc: 'Diberikan atas keaktifan diskusi serta kontribusi karya tulis unggulan dalam', org: 'ASOSIASI PENELITI MUDA', signers: [{ name: 'Prof. Sri Handayani', role: 'Ketua Asosiasi' }, { name: 'Dr. Dimas Prasetyo', role: 'Koordinator Sidang' }] },
  { kicker: 'CERTIFICATE OF RECOGNITION', title: 'PENGHARGAAN MITRA', event: 'Kerja Sama Strategis Nasional', desc: 'Atas dukungan berkelanjutan dan sinergi nyata dalam pengembangan program bersama', org: 'KONSORSIUM INDUSTRI KREATIF', signers: [{ name: 'Yoga Pratama', role: 'CEO & Founder' }, { name: 'Tiara Ayu, S.E.', role: 'Direktur Kemitraan' }] },
  { kicker: 'PIAGAM KEJUARAAN', title: 'JUARA FAVORIT DESAIN', event: 'Festival Karya Kreatif & Visual', desc: 'Sebagai penghargaan atas orisinalitas konsep serta keunggulan estetika dalam', org: 'KOMUNITAS DESAINER INDONESIA', signers: [{ name: 'Raka Mahendra', role: 'Kurator Utama' }, { name: 'Vina Octavia', role: 'Ketua Festival' }] },
  { kicker: 'SERTIFIKAT KOMPETENSI', title: 'SERTIFIKASI AHLI', event: 'Uji Kompetensi Standar Nasional', desc: 'Dinyatakan lulus dan memenuhi seluruh kriteria kompetensi profesional bidang', org: 'BADAN SERTIFIKASI PROFESI', signers: [{ name: 'Ir. Gunawan Saputra', role: 'Ketua LSP' }, { name: 'Dra. Endah Lestari', role: 'Asesor Utama' }] },
  { kicker: 'CERTIFICATE OF SERVICE', title: 'RELAWAN INSPIRATIF', event: 'Aksi Peduli Pendidikan Pelosok', desc: 'Sebagai bentuk terima kasih mendalam atas pengabdian dan kerja nyata dalam', org: 'GERAKAN BERBAGI NEGERI', signers: [{ name: 'Ilham Akbar', role: 'Direktur Program' }, { name: 'Citra Kirana', role: 'Koordinator Lapangan' }] },
  { kicker: 'SERTIFIKAT MODERATOR', title: 'MODERATOR ACARA', event: 'Simposium Ekonomi & Bisnis Kreatif', desc: 'Atas keberhasilan memandu diskusi panel dengan profesional dan inspiratif pada', org: 'KAMAR DAGANG PEMUDA', signers: [{ name: 'Farhan Malik', role: 'Ketua Umum' }, { name: 'Gita Savitri', role: 'Ketua Acara' }] },
  { kicker: 'PIAGAM PENGHARGAAN', title: 'DEWAN JURI RESMI', event: 'Kompetisi Debat Bahasa & Sastra', desc: 'Diberikan atas dedikasi penilaian yang objektif, jujur, dan profesional dalam', org: 'BALAI BAHASA & SASTRA', signers: [{ name: 'Dr. Taufik Ismail', role: 'Kepala Balai' }, { name: 'Ratna Sari, M.Hum.', role: 'Ketua Pelaksana' }] },
  { kicker: 'CERTIFICATE OF LEADERSHIP', title: 'PEMIMPIN MUDA', event: 'Forum Kepemimpinan Kampus 2027', desc: 'Menganugerahkan penghargaan atas inisiatif strategis dan kepemimpinan visioner di', org: 'DEWAN MAHASISWA NASIONAL', signers: [{ name: 'Reza Pahlevi', role: 'Presiden Forum' }, { name: 'Dina Mardiana', role: 'Pembina Organisasi' }] },
  { kicker: 'PIAGAM KEHORMATAN', title: 'KARYA ILMIAH TERBAIK', event: 'Lomba Riset Inovasi Berkelanjutan', desc: 'Atas temuan penelitian bermutu tinggi dan solusi aplikatif yang dipresentasikan di', org: 'INSTITUT RISET NUSANTARA', signers: [{ name: 'Prof. Bambang Wijaya', role: 'Ketua LPPM' }, { name: 'Dr. Kartika Dewi', role: 'Sekretaris Ilmiah' }] },
  { kicker: 'SERTIFIKAT PENGABDIAN', title: 'LOYALITAS 10 TAHUN', event: 'Apresiasi Masa Bakti Karyawan', desc: 'Sebagai ungkapan rasa bangga atas kesetiaan, kerja keras, dan kontribusi selama satu dekade di', org: 'GROUP MANDIRI SEJAHTERA', signers: [{ name: 'Antonius Wijaya', role: 'Komisaris Utama' }, { name: 'Helmi Yahya', role: 'Direktur Operasional' }] },
  { kicker: 'CERTIFICATE OF HONOR', title: 'DUTA SOSIAL BUDAYA', event: 'Festival Budaya & Musik Nusantara', desc: 'Diberikan atas peran aktif dalam melestarikan serta mempromosikan seni daerah di', org: 'DINAS KEBUDAYAAN DAERAH', signers: [{ name: 'Drs. Wahyu Setiawan', role: 'Kepala Dinas' }, { name: 'Siti Nurhaliza', role: 'Ketua Pelaksana' }] },
  { kicker: 'SERTIFIKAT WORKSHOP', title: 'KELAS MASTER KREATIF', event: 'Lokakarya Fotografi & Tata Letak', desc: 'Telah aktif mengikuti praktik langsung dan menghasilkan portofolio terbaik dalam', org: 'STUDIO KREATIF NUSANTARA', signers: [{ name: 'Gilang Ramadhan', role: 'Creative Director' }, { name: 'Putri Marino', role: 'Lead Mentor' }] },
  { kicker: 'CERTIFICATE OF ACCREDITATION', title: 'PREDIKAT UNGGUL', event: 'Evaluasi Mutu Lembaga Pendidikan', desc: 'Menetapkan pencapaian standar mutu tertinggi dengan predikat sangat memuaskan bagi', org: 'DEWAN AKREDITASI MANDIRI', signers: [{ name: 'Prof. Ahmad Syafii', role: 'Ketua Dewan' }, { name: 'Dr. Lestari Handayani', role: 'Anggota Penilai' }] },
];

interface ArtSpec {
  id: string;
  label: string;
  art: RoyalVioletArtKind;
  layout: 'center' | 'right' | 'left' | 'vertical-left';
  sealPos: 'top-right' | 'bottom-center' | 'top-left' | 'bottom-right' | 'top-center';
  darkPreferred?: boolean;
  lightPreferred?: boolean;
  allowPortrait?: boolean;
}

const ART_SPECS: ArtSpec[] = [
  { id: 'vintage-ukir', label: 'Bingkai Ukir Klasik', art: 'rv-ornate-vintage-border', layout: 'center', sealPos: 'bottom-center', lightPreferred: true, allowPortrait: true },
  { id: 'art-deco', label: 'Art Deco Garis Emas', art: 'rv-deco-corner-frame', layout: 'center', sealPos: 'bottom-center', darkPreferred: true },
  { id: 'diamond-3d', label: 'Panel Diamond 3D', art: 'rv-diamond-3d-flanks', layout: 'center', sealPos: 'top-center', darkPreferred: true },
  { id: 'kubus-iso', label: 'Kubus Isometrik 3D', art: 'rv-isometric-cube-band', layout: 'right', sealPos: 'bottom-right', darkPreferred: true },
  { id: 'kubah-royal', label: 'Kubah Royal Ungu', art: 'rv-royal-dome-arch', layout: 'center', sealPos: 'bottom-center', lightPreferred: true, allowPortrait: true },
  { id: 'mandala-arch', label: 'Kubah Mandala Emas', art: 'rv-mandala-corner-arch', layout: 'center', sealPos: 'top-center', darkPreferred: true, allowPortrait: true },
  { id: 'zigzag-3d', label: 'Pita Zigzag 3D', art: 'rv-zigzag-3d-ribbon', layout: 'right', sealPos: 'bottom-right', darkPreferred: true },
  { id: 'pita-vertikal', label: 'Pita Vertikal Segel', art: 'rv-vertical-badge-stripe', layout: 'right', sealPos: 'top-left', lightPreferred: true, allowPortrait: true },
  { id: 'faset-akademik', label: 'Faset Akademik Wisuda', art: 'rv-academic-faceted-frame', layout: 'center', sealPos: 'top-center', lightPreferred: true },
  { id: 'guilloche-wave', label: 'Guilloche Gelombang', art: 'rv-guilloche-wave-frame', layout: 'center', sealPos: 'top-right', lightPreferred: true, allowPortrait: true },
  { id: 'sutra-diagonal', label: 'Kurva Sutra Diagonal', art: 'rv-diagonal-silk-waves', layout: 'center', sealPos: 'top-right', lightPreferred: true },
  { id: 'lattice-gelap', label: 'Lattice Islami Gelap', art: 'rv-dark-lattice-grid', layout: 'center', sealPos: 'bottom-center', darkPreferred: true },
  { id: 'editorial-bar', label: 'Tipografi Vertikal Kiri', art: 'rv-editorial-split-bar', layout: 'vertical-left', sealPos: 'bottom-right', lightPreferred: true, allowPortrait: true },
  { id: 'botanical-daun', label: 'Botanical Eucalyptus', art: 'rv-botanical-eucalyptus', layout: 'center', sealPos: 'bottom-center', lightPreferred: true, allowPortrait: true },
  { id: 'cat-air', label: 'Cat Air Lavender', art: 'rv-watercolor-bloom', layout: 'center', sealPos: 'top-right', lightPreferred: true, allowPortrait: true },
  { id: 'pita-metalik', label: 'Lengkung Metalik', art: 'rv-metallic-ribbon-cut', layout: 'center', sealPos: 'bottom-right', lightPreferred: true },
  { id: 'chevron-border', label: 'Bingkai Chevron', art: 'rv-chevron-border-frame', layout: 'center', sealPos: 'bottom-center', lightPreferred: true, allowPortrait: true },
  { id: 'starburst', label: 'Starburst Sudut', art: 'rv-starburst-corners', layout: 'center', sealPos: 'top-right', lightPreferred: true },
  { id: 'potongan-sudut', label: 'Potongan Diagonal QR', art: 'rv-diagonal-corner-cut', layout: 'left', sealPos: 'top-right', lightPreferred: true, allowPortrait: true },
  { id: 'prisma-obsidian', label: 'Prisma Sudut Gelap', art: 'rv-prism-obsidian-corner', layout: 'center', sealPos: 'bottom-center', darkPreferred: true },
];

const SEALS: RoyalVioletSealKind[] = [
  'rv-seal-ribbon',
  'rv-seal-rosette',
  'rv-seal-star',
  'rv-seal-crest',
  'rv-seal-laurel',
];

const PAPER_SIZES: Array<{
  presetId: string;
  presetName: string;
  widthMm: number;
  heightMm: number;
  orientation: 'landscape' | 'portrait';
}> = [
  { presetId: 'cert-a4-land', presetName: 'A4 Landscape', widthMm: 297, heightMm: 210, orientation: 'landscape' },
  { presetId: 'cert-f4-land', presetName: 'F4 / Folio Landscape', widthMm: 330, heightMm: 215, orientation: 'landscape' },
  { presetId: 'cert-letter-land', presetName: 'Letter Landscape', widthMm: 279, heightMm: 216, orientation: 'landscape' },
  { presetId: 'cert-a4-port', presetName: 'A4 Portrait', widthMm: 210, heightMm: 297, orientation: 'portrait' },
];

const TITLE_FONT_PAIRS: Array<{ title: string; name: string; body: string; isScriptName: boolean }> = [
  { title: F.cinzel, name: F.script, body: F.sans, isScriptName: true },
  { title: F.display, name: F.display, body: F.sans, isScriptName: false },
  { title: F.merri, name: F.script, body: F.serif, isScriptName: true },
  { title: F.condensed, name: F.grotesk, body: F.sans, isScriptName: false },
  { title: F.serif, name: F.display, body: F.sans, isScriptName: false },
];

function buildVioletCert(index: number): TemplateRecord {
  const artIdx = Math.floor(index / 10); // 0..19
  const variant = index % 10; // 0..9 — unik untuk setiap model art
  const specDef = ART_SPECS[artIdx];

  // Langkah +1 dengan offset artIdx*7 menjamin 10 palet BERBEDA di setiap model art
  // karena panjang pool minimal 15 (lightPalettes) atau 20 (semua palet).
  const darkPalettes = ROYAL_VIOLET_PALETTES.filter((pl) => pl.isDark);
  const lightPalettes = ROYAL_VIOLET_PALETTES.filter((pl) => !pl.isDark);
  const pool = specDef.darkPreferred
    ? [...darkPalettes, ...lightPalettes]
    : specDef.lightPreferred
      ? lightPalettes
      : ROYAL_VIOLET_PALETTES;
  const palette = pool[(artIdx * 7 + variant) % pool.length];

  const isPortrait = Boolean(specDef.allowPortrait && (variant === 3 || variant === 7 || variant === 9));
  const size = isPortrait
    ? PAPER_SIZES[3]
    : PAPER_SIZES[(artIdx + variant) % 3];

  const seal = SEALS[(artIdx + variant * 2) % SEALS.length];
  const fonts = TITLE_FONT_PAIRS[(artIdx + variant) % TITLE_FONT_PAIRS.length];
  const theme = VIOLET_THEMES[(artIdx * 2 + variant) % VIOLET_THEMES.length];

  const wMm = size.widthMm;
  const hMm = size.heightMm;
  const svgW = isPortrait ? 840 : 1188;
  const svgH = isPortrait ? 1188 : 840;
  const num = String(index + 1).padStart(3, '0');
  const id = `violet-cert-${num}-${specDef.id}-${palette.id}`;
  const seed = `rv-${num}-${specDef.id}-${palette.id}`;

  const bgUrl = buildRoyalVioletArt(specDef.art, svgW, svgH, palette, seed);
  const sealUrl = buildRoyalVioletSeal(seal, palette);

  const spec: DocumentSpec = {
    presetId: size.presetId,
    presetName: size.presetName,
    category: 'sertifikat',
    widthMm: wMm,
    heightMm: hMm,
    unit: 'mm',
    dpi: 300,
    backgroundColor: palette.paper,
    bleedMm: 3,
    orientation: size.orientation,
  };

  const ctx: BuildCtx = {
    W: wMm,
    H: hMm,
    p: palette,
    th: theme,
    id,
    v: variant,
    seed,
    year: 2027,
  };

  // Ruang aman untuk tiap layout (menghindari pita kiri, bingkai, & QR/segel)
  const leftPad =
    specDef.layout === 'right'
      ? Math.round(wMm * 0.25)
      : specDef.layout === 'vertical-left'
        ? Math.round(wMm * 0.23)
        : Math.round(wMm * 0.11);
  const rightPad = specDef.layout === 'left' ? Math.round(wMm * 0.15) : Math.round(wMm * 0.11);
  const contentW = wMm - leftPad - rightPad;
  const cx = leftPad + contentW / 2;
  const align: 'center' | 'left' =
    specDef.layout === 'vertical-left' || specDef.layout === 'left' ? 'left' : 'center';
  const textX = leftPad;

  const titleColor = palette.isDark ? palette.accent : palette.primary;
  const nameColor = palette.isDark ? '#FAF8F4' : palette.ink;
  const subColor = palette.muted;
  const accentLine = palette.accent;

  const bgEl = IM(ctx, 'bg-ungu', bgUrl, 0, 0, wMm, hMm, 'cover');
  bgEl.name = 'Latar Ungu Royal';
  bgEl.locked = true;

  const els: StudioElement[] = [bgEl];

  // Judul vertikal tepat di tengah pita kiri untuk model editorial-split-bar
  if (specDef.layout === 'vertical-left') {
    const vertW = hMm * 0.56;
    const vertH = 10;
    els.push(
      T(
        ctx,
        'judul-vertikal',
        wMm * 0.085 - vertW / 2,
        hMm * 0.57 - vertH / 2,
        vertW,
        vertH,
        'SERTIFIKAT RESMI',
        {
          name: 'Judul Vertikal',
          font: F.cinzel,
          size: isPortrait ? 8.2 : 8.6,
          weight: '700',
          ls: 0.34,
          color: '#F6E5B2',
          align: 'center',
          rotation: -90,
        }
      )
    );
  }

  // Posisi segel penghargaan yang bebas tabrakan
  const sealSize = isPortrait ? 27 : 24;
  const sealCoords = (() => {
    if (specDef.art === 'rv-vertical-badge-stripe') {
      return { x: wMm * 0.105 - sealSize / 2, y: isPortrait ? 22 : 16 };
    }
    switch (specDef.sealPos) {
      case 'top-right':
        return { x: wMm - sealSize - 17, y: isPortrait ? 18 : 14 };
      case 'top-left':
        return { x: 16, y: isPortrait ? 18 : 14 };
      case 'top-center':
        return { x: cx - sealSize / 2, y: isPortrait ? 18 : 12 };
      case 'bottom-right':
        return { x: wMm - sealSize - 16, y: hMm - sealSize - 14 };
      case 'bottom-center':
      default:
        return { x: cx - sealSize / 2, y: hMm - sealSize - (isPortrait ? 30 : 15) };
    }
  })();

  const sealEl = IM(
    ctx,
    'segel',
    sealUrl,
    sealCoords.x,
    sealCoords.y,
    sealSize,
    sealSize,
    'contain'
  );
  sealEl.name = 'Segel Penghargaan';
  els.push(sealEl);

  // Ritme vertikal seimbang untuk landscape & portrait
  const topStart =
    specDef.sealPos === 'top-center'
      ? isPortrait
        ? 53
        : 40
      : isPortrait
        ? 34
        : 24;
  const gap = isPortrait ? 1.24 : 0.96;

  els.push(
    T(ctx, 'instansi', textX, topStart, contentW, 7, theme.org, {
      name: 'Instansi',
      font: F.sans,
      size: isPortrait ? 5.2 : 5.4,
      weight: '700',
      ls: 0.2,
      color: accentLine,
      align,
    }),
    T(ctx, 'kicker', textX, topStart + 8.5 * gap, contentW, 7.5, theme.kicker, {
      name: 'Label Judul',
      font: F.sans,
      size: isPortrait ? 5.4 : 5.6,
      weight: '600',
      ls: 0.26,
      color: subColor,
      align,
    }),
    T(ctx, 'judul', textX, topStart + 17 * gap, contentW, isPortrait ? 19 : 17, theme.title, {
      name: 'Judul Utama',
      font: fonts.title,
      size: isPortrait ? 16.5 : 18.5,
      weight: '700',
      ls: fonts.title === F.cinzel ? 0.08 : 0.03,
      color: titleColor,
      align,
      autoShrink: true,
      minSize: 10,
    }),
    LN(
      ctx,
      'garis-judul',
      align === 'left' ? textX : cx - 36,
      topStart + 37 * gap,
      align === 'left' ? Math.min(82, contentW * 0.56) : 72,
      accentLine,
      variant % 2 === 0 ? 0.85 : 0.5
    ),
    T(ctx, 'pengantar', textX, topStart + 42 * gap, contentW, 7, 'Diberikan dengan bangga kepada:', {
      name: 'Pengantar',
      font: fonts.body,
      size: isPortrait ? 6.4 : 6.7,
      style: 'italic',
      color: subColor,
      align,
    }),
    T(ctx, 'nama', textX, topStart + 51 * gap, contentW, isPortrait ? 24 : 22, '{{nama}}', {
      name: 'Nama Penerima',
      variableKey: 'nama',
      font: fonts.name,
      size: fonts.isScriptName ? (isPortrait ? 25 : 28) : isPortrait ? 17 : 19,
      weight: fonts.isScriptName ? 'normal' : '700',
      color: nameColor,
      align,
      autoShrink: true,
      minSize: 10,
    }),
    LN(
      ctx,
      'garis-nama',
      align === 'left' ? textX : cx - 60,
      topStart + 75 * gap,
      align === 'left' ? Math.min(120, contentW * 0.86) : 120,
      palette.secondary,
      0.5
    ),
    T(ctx, 'deskripsi', textX, topStart + 80 * gap, contentW, isPortrait ? 15 : 12, theme.desc, {
      name: 'Deskripsi',
      font: fonts.body,
      size: isPortrait ? 6.1 : 6.2,
      lh: 1.45,
      color: subColor,
      align,
    }),
    T(ctx, 'kegiatan', textX, topStart + 95 * gap, contentW, 11, theme.event, {
      name: 'Nama Kegiatan',
      font: fonts.title,
      size: isPortrait ? 8.3 : 8.8,
      weight: '700',
      color: titleColor,
      align,
      autoShrink: true,
      minSize: 5.5,
    })
  );

  // Baris nomor & tanggal terpusat / rata kiri mengikuti layout
  const metaY = topStart + 109 * gap;
  const metaW = Math.min(contentW, 148);
  const metaX = align === 'left' ? leftPad : cx - metaW / 2;
  els.push(
    T(
      ctx,
      'meta',
      metaX,
      metaY,
      metaW,
      7,
      variant % 2 === 0 ? '{{tanggal}}   ·   No. {{kode}}' : 'No. {{kode}}   ·   {{tanggal}}',
      {
        name: 'Tanggal & Nomor',
        font: F.mono,
        size: isPortrait ? 5.6 : 5.8,
        color: subColor,
        align,
        ls: 0.08,
      }
    )
  );

  // Area QR code & tanda tangan agar tidak pernah saling menimpa
  const qrSize = isPortrait ? 18 : 16;
  const qrOnLeft = specDef.sealPos === 'bottom-right';
  const qrX = qrOnLeft ? (specDef.layout === 'right' || specDef.layout === 'vertical-left' ? leftPad - 2 : 16) : wMm - qrSize - 16;
  const qrY = isPortrait ? hMm - qrSize - 18 : hMm - qrSize - 14;

  const sigInsetL = qrOnLeft ? qrSize + 8 : 6;
  const sigInsetR = !qrOnLeft ? qrSize + 8 : specDef.sealPos === 'bottom-right' ? sealSize + 8 : 6;
  const sigAreaX = leftPad + (specDef.layout === 'right' || specDef.layout === 'vertical-left' ? sigInsetL : 0);
  const sigAreaW = Math.max(90, contentW - (specDef.layout === 'right' || specDef.layout === 'vertical-left' ? sigInsetL : 0) - sigInsetR);
  const sigBlockW = Math.min(isPortrait ? 56 : 64, sigAreaW * (specDef.sealPos === 'bottom-center' ? 0.38 : 0.42));
  const sigY = isPortrait ? hMm - 58 : hMm - 36;
  const sigLineColor = palette.isDark ? '#F5F0E6' : palette.ink;

  const leftSigX = specDef.sealPos === 'bottom-center' ? Math.max(leftPad, cx - sigAreaW / 2) : sigAreaX;
  const rightSigX =
    specDef.sealPos === 'bottom-center'
      ? Math.min(wMm - rightPad - sigBlockW - (qrOnLeft ? 0 : qrSize * 0.4), cx + sigAreaW / 2 - sigBlockW)
      : sigAreaX + sigAreaW - sigBlockW;

  const pushSigner = (sx: number, person: { name: string; role: string }, tag: string) => {
    els.push(
      LN(ctx, `${tag}-line`, sx + sigBlockW * 0.06, sigY, sigBlockW * 0.88, accentLine, 0.35, 0.85),
      T(ctx, `${tag}-name`, sx, sigY + 2.2, sigBlockW, 7, person.name, {
        name: `Penanda Tangan (${person.role})`,
        font: fonts.title,
        size: isPortrait ? 6.2 : 6.6,
        weight: '700',
        color: sigLineColor,
        align: 'center',
        autoShrink: true,
        minSize: 4.5,
      }),
      T(ctx, `${tag}-role`, sx, sigY + 9.2, sigBlockW, 5.5, person.role, {
        name: 'Jabatan',
        font: F.sans,
        size: isPortrait ? 4.8 : 5.0,
        color: subColor,
        align: 'center',
      })
    );
  };

  pushSigner(leftSigX, theme.signers[0], 'sig-l');
  pushSigner(rightSigX, theme.signers[1] || theme.signers[0], 'sig-r');

  els.push(
    QR(ctx, 'qr-verifikasi', qrX, qrY, qrSize, qrSize, 'Verifikasi', palette.isDark ? '#3B1D5E' : palette.primary)
  );

  const orientTag = isPortrait ? 'Portrait' : 'Landscape';
  const name = `Ungu ${specDef.label} · ${palette.name} (${orientTag}) #${num}`;
  const description = `Koleksi Royal Violet — ${theme.title} (${specDef.label}) · ${size.presetName} · Palet ${palette.name}.`;

  return {
    id,
    name,
    category: 'sertifikat',
    description,
    isSystem: true,
    doc: {
      spec,
      elements: els,
    },
    createdAt: NOW,
    updatedAt: NOW,
  };
}

export const ROYAL_VIOLET_200_TEMPLATES: TemplateRecord[] = Array.from(
  { length: 200 },
  (_, i) => buildVioletCert(i)
);
