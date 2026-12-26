/**
 * Koleksi Magnific 300 — 300 template sertifikat & piagam penghargaan BARU
 * yang terinspirasi langsung dari 5 tangkapan layar referensi pengguna.
 *
 * Seluruh ID memakai awalan `mag-cert-` sehingga ditambahkan di samping
 * 1.200 template asli dan 800 template PRO tanpa menimpa satu pun.
 */
import { DocumentSpec, StudioElement, TemplateRecord } from '../types/studio';
import { ProPalette } from '../lib/proArt';
import { buildMagnificArt, buildMagnificSeal, MagnificArtKind, MagnificSealKind } from '../lib/magnificArt';
import { BuildCtx, CERT_THEMES, F, IM, LN, metaRow, ProTheme, QR, signatureRow, T } from './proDesigns/shared';

const NOW = '2026-12-25T12:00:00.000Z';

/** 24 palet warna terinspirasi langsung dari kelima screenshot Magnific */
const MAG_PALETTES: ProPalette[] = [
  { id: 'navy-glitter', name: 'Navy Glitter Gold', paper: '#FBFDFC', ink: '#0E1F38', muted: '#4B5D75', primary: '#0B2B4B', secondary: '#134F73', accent: '#D8AB3C', accentDeep: '#9B7114', isDark: false },
  { id: 'cobalt-marble', name: 'Cobalt Marble', paper: '#F9FAFC', ink: '#12214A', muted: '#526280', primary: '#133C8F', secondary: '#2661D1', accent: '#D4A537', accentDeep: '#946C10', isDark: false },
  { id: 'crimson-gold', name: 'Crimson Gold', paper: '#FFFDFB', ink: '#2B0D12', muted: '#6D454B', primary: '#9E111E', secondary: '#C9202D', accent: '#DAA636', accentDeep: '#9E700F', isDark: false },
  { id: 'emerald-luxe', name: 'Emerald Gold', paper: '#FAFCF9', ink: '#0D2A23', muted: '#4D665E', primary: '#0B4639', secondary: '#146E5A', accent: '#D5AC48', accentDeep: '#96721A', isDark: false },
  { id: 'teal-mustard', name: 'Teal & Mustard', paper: '#FDFDFB', ink: '#0B2E36', muted: '#4A686E', primary: '#0A6470', secondary: '#148D9A', accent: '#E4A827', accentDeep: '#AD780A', isDark: false },
  { id: 'merah-putih', name: 'Merah Putih RI', paper: '#FFFFFF', ink: '#2B0C0E', muted: '#6B4649', primary: '#C4161C', secondary: '#961015', accent: '#DDA933', accentDeep: '#9F730E', isDark: false },
  { id: 'violet-prism', name: 'Violet Prism', paper: '#FCF9FF', ink: '#23123E', muted: '#645282', primary: '#5B1A91', secondary: '#9B2299', accent: '#F0A429', accentDeep: '#B57008', isDark: false },
  { id: 'coral-magenta', name: 'Coral Magenta', paper: '#FFFBFC', ink: '#2E1122', muted: '#754C61', primary: '#C72056', secondary: '#ED4B6E', accent: '#F29F3D', accentDeep: '#B96F12', isDark: false },
  { id: 'sky-sport', name: 'Sky Sport', paper: '#F7FBFF', ink: '#0F2540', muted: '#4D6786', primary: '#1777D1', secondary: '#34A4EB', accent: '#F2C12E', accentDeep: '#B38809', isDark: false },
  { id: 'taupe-olive', name: 'Taupe & Olive', paper: '#FBF7F0', ink: '#2F281E', muted: '#6E6354', primary: '#4D6145', secondary: '#7E8762', accent: '#C69D5E', accentDeep: '#8E6A33', isDark: false },
  { id: 'aqua-mint', name: 'Aqua Mint', paper: '#F8FDFC', ink: '#0B2F30', muted: '#4B6C6B', primary: '#0C7C74', secondary: '#1CA69B', accent: '#E1B13E', accentDeep: '#A67A13', isDark: false },
  { id: 'charcoal-swiss', name: 'Charcoal Swiss', paper: '#FFFFFF', ink: '#15171A', muted: '#5F636B', primary: '#1C2026', secondary: '#3A404A', accent: '#CFA13A', accentDeep: '#946C14', isDark: false },
  { id: 'midnight-dark', name: 'Midnight Dark', paper: '#0B172B', ink: '#F5EFE2', muted: '#B8C0CF', primary: '#0B172B', secondary: '#173054', accent: '#E4BA58', accentDeep: '#A87E21', isDark: true },
  { id: 'deep-emerald-dark', name: 'Emerald Dark', paper: '#072A26', ink: '#F4F0E4', muted: '#B7CFC9', primary: '#072A26', secondary: '#0F4B43', accent: '#E2B857', accentDeep: '#A47B1E', isDark: true },
  { id: 'obsidian-dark', name: 'Obsidian Gold', paper: '#111114', ink: '#F7F1E3', muted: '#C8BFA8', primary: '#111114', secondary: '#26262C', accent: '#E5BD59', accentDeep: '#AA8220', isDark: true },
  { id: 'royal-navy-dark', name: 'Indigo Royal Dark', paper: '#0D1E42', ink: '#F5F0E6', muted: '#BAC4D9', primary: '#0D1E42', secondary: '#1A3570', accent: '#E5B749', accentDeep: '#AA7F19', isDark: true },
  { id: 'amber-bronze', name: 'Amber Bronze', paper: '#FFFBF3', ink: '#2B1F0F', muted: '#705D42', primary: '#8F5818', secondary: '#C48129', accent: '#E8B342', accentDeep: '#A77710', isDark: false },
  { id: 'burgundy-wine', name: 'Burgundy Satin', paper: '#FDF8F7', ink: '#2E0E14', muted: '#72464D', primary: '#6E1322', secondary: '#9E2235', accent: '#D8AB48', accentDeep: '#9D7317', isDark: false },
  { id: 'indigo-cyan', name: 'Indigo & Cyan', paper: '#F7FAFE', ink: '#101D3B', muted: '#51607D', primary: '#1D337A', secondary: '#119BB0', accent: '#F2A922', accentDeep: '#B37508', isDark: false },
  { id: 'forest-jade', name: 'Forest Jade', paper: '#F9FCF9', ink: '#12291C', muted: '#4E6B59', primary: '#195434', secondary: '#2C7A50', accent: '#DFB145', accentDeep: '#9E7516', isDark: false },
  { id: 'orange-teal', name: 'Sunset Teal', paper: '#FFFCF7', ink: '#172830', muted: '#576870', primary: '#0E5D6B', secondary: '#E8702A', accent: '#F2B233', accentDeep: '#B4790A', isDark: false },
  { id: 'rose-navy', name: 'Rose & Navy', paper: '#FEF9FA', ink: '#171E38', muted: '#5C6178', primary: '#192655', secondary: '#BE4B6A', accent: '#DAA648', accentDeep: '#9D701C', isDark: false },
  { id: 'emerald-purple', name: 'Jade & Violet', paper: '#F9FCFB', ink: '#1A1C33', muted: '#596073', primary: '#0F6B5D', secondary: '#6C2A8E', accent: '#E4B13C', accentDeep: '#A67812', isDark: false },
  { id: 'slate-gold', name: 'Slate & Gold', paper: '#F6F7F8', ink: '#1E242B', muted: '#5B6470', primary: '#2F3A47', secondary: '#4C5A6B', accent: '#CFA034', accentDeep: '#966C10', isDark: false },
];

/** Tema tambahan bergaya Piagam Indonesia & Kompetisi dari screenshot */
const MAG_EXTRA_THEMES: ProTheme[] = [
  {
    kicker: 'PIAGAM PENGHARGAAN',
    title: 'PIAGAM HUT RI',
    event: 'Lomba Kemerdekaan Republik Indonesia',
    desc: 'Diberikan dengan penuh rasa bangga kepada pemenang atas prestasi dan partisipasi terbaiknya pada',
    org: 'PANITIA HUT REPUBLIK INDONESIA',
    signers: [{ name: 'Ketua Panitia', role: 'Ketua Pelaksana' }, { name: 'Kepala Desa', role: 'Penanggung Jawab' }],
  },
  {
    kicker: 'SERTIFIKAT KEJUARAAN',
    title: 'SERTIFIKAT JUARA',
    event: 'Kompetisi Karya Tulis Nasional',
    desc: 'Atas dedikasi, kreativitas, dan pencapaian luar biasa sebagai juara dalam penyelenggaraan',
    org: 'PANITIA LOMBA KARYA TULIS',
    signers: [{ name: 'Drs. Ahmad Fauzi', role: 'Ketua Panitia' }, { name: 'Ir. Siti Rahmawati', role: 'Ketua Dewan Juri' }],
  },
  {
    kicker: 'CERTIFICATE OF EXCELLENCE',
    title: 'SERTIFIKAT PRESTASI',
    event: 'Olimpiade Sains & Teknologi',
    desc: 'Diberikan sebagai bentuk penghargaan tinggi atas keberhasilan gemilang pada ajang',
    org: 'LEMBAGA PRESTASI INDONESIA',
    signers: [{ name: 'Prof. Budi Santoso', role: 'Direktur Program' }, { name: 'Rina Wijaya, M.Pd.', role: 'Koordinator' }],
  },
  {
    kicker: 'CERTIFICATE OF SCHOLARSHIP',
    title: 'SERTIFIKAT BEASISWA',
    event: 'Program Beasiswa Unggulan 2027',
    desc: 'Dengan bangga menganugerahkan beasiswa penuh kepada penerima terpilih atas prestasi akademik di',
    org: 'YAYASAN PENDIDIKAN NUSANTARA',
    signers: [{ name: 'H. Hendra Gunawan', role: 'Ketua Yayasan' }, { name: 'Dewi Lestari, S.E.', role: 'Direktur Beasiswa' }],
  },
];

const ALL_THEMES: ProTheme[] = [...CERT_THEMES, ...MAG_EXTRA_THEMES];

interface MagArchetype {
  id: string;
  name: string;
  art: MagnificArtKind;
  seal: MagnificSealKind;
  /** 'center' | 'right' (for left ribbon) | 'left' (for right badge) */
  layout: 'center' | 'right' | 'left';
  sealPos: 'top-right' | 'bottom-center' | 'top-left' | 'bottom-right' | 'dual-top';
  darkOnly?: boolean;
  lightOnly?: boolean;
  forcePaletteId?: string;
}

const MAG_ARCHETYPES: MagArchetype[] = [
  { id: 'glitter-wave', name: 'Gelombang Glitter Emas', art: 'mag-glitter-wave', seal: 'ribbon-gold', layout: 'center', sealPos: 'top-right', lightOnly: true },
  { id: 'merah-putih', name: 'Piagam Merah Putih RI', art: 'mag-merah-putih', seal: 'crimson-rosette', layout: 'center', sealPos: 'top-right', forcePaletteId: 'merah-putih' },
  { id: 'dark-deco-gold', name: 'Art Deco Gelap Emas', art: 'mag-dark-deco-gold', seal: 'black-gold-star', layout: 'center', sealPos: 'bottom-center', darkOnly: true },
  { id: 'marble-ribbon', name: 'Pita Marmer Biru Emas', art: 'mag-marble-ribbon', seal: 'blue-first', layout: 'right', sealPos: 'bottom-right', lightOnly: true },
  { id: 'origami-slash', name: 'Lipatan Origami Tajam', art: 'mag-origami-slash', seal: 'black-gold-star', layout: 'center', sealPos: 'top-left', lightOnly: true },
  { id: 'dark-mosaic', name: 'Mosaik Gelap Neon', art: 'mag-dark-mosaic', seal: 'ribbon-gold', layout: 'center', sealPos: 'bottom-center', darkOnly: true },
  { id: 'emerald-sweep', name: 'Lengkung Zamrud Emas', art: 'mag-emerald-sweep', seal: 'black-gold-star', layout: 'center', sealPos: 'top-right', lightOnly: true },
  { id: 'bauhaus-blocks', name: 'Blok Bauhaus Ceria', art: 'mag-bauhaus-blocks', seal: 'hex-crest', layout: 'center', sealPos: 'bottom-center', lightOnly: true },
  { id: 'diag-blocks', name: 'Balok Diagonal Modern', art: 'mag-diag-blocks', seal: 'ribbon-gold', layout: 'center', sealPos: 'bottom-right', lightOnly: true },
  { id: 'satin-slash', name: 'Selempang Satin Emas', art: 'mag-satin-slash', seal: 'crimson-rosette', layout: 'center', sealPos: 'top-right', lightOnly: true },
  { id: 'bevel-triangle', name: 'Sudut Segitiga Royal', art: 'mag-bevel-triangle', seal: 'blue-first', layout: 'center', sealPos: 'bottom-center', lightOnly: true },
  { id: 'baroque-filigree', name: 'Filigree Barok Mewah', art: 'mag-baroque-filigree', seal: 'ribbon-gold', layout: 'center', sealPos: 'bottom-center' },
  { id: 'chevron-wedge', name: 'Chevron Sudut Bertingkat', art: 'mag-chevron-wedge', seal: 'hex-crest', layout: 'center', sealPos: 'bottom-center', lightOnly: true },
  { id: 'prism-shards', name: 'Prisma Elektrik', art: 'mag-prism-shards', seal: 'blue-first', layout: 'center', sealPos: 'top-right', lightOnly: true },
  { id: 'aqua-double-wave', name: 'Gelombang Ganda Aqua', art: 'mag-aqua-double-wave', seal: 'ribbon-gold', layout: 'center', sealPos: 'top-left', lightOnly: true },
  { id: 'halftone-swiss', name: 'Editorial Titik Swiss', art: 'mag-halftone-swiss', seal: 'black-gold-star', layout: 'left', sealPos: 'top-right', lightOnly: true },
  { id: 'crimson-header', name: 'Header Lengkung Klasik', art: 'mag-crimson-header', seal: 'hex-crest', layout: 'center', sealPos: 'bottom-center', lightOnly: true },
  { id: 'mosaic-corners', name: 'Mosaik Kaca Patri', art: 'mag-mosaic-corners', seal: 'ribbon-gold', layout: 'center', sealPos: 'bottom-center', lightOnly: true },
  { id: 'gold-silk-wave', name: 'Sutra Emas 3D', art: 'mag-gold-silk-wave', seal: 'black-gold-star', layout: 'right', sealPos: 'bottom-right', lightOnly: true },
  { id: 'concentric-arcs', name: 'Cincin Lengkung Minimal', art: 'mag-concentric-arcs', seal: 'hex-crest', layout: 'center', sealPos: 'top-right', lightOnly: true },
  { id: 'coral-shards', name: 'Pecahan Coral Dinamis', art: 'mag-coral-shards', seal: 'crimson-rosette', layout: 'center', sealPos: 'bottom-right', lightOnly: true },
  { id: 'moroccan-fan', name: 'Kipas Maroko Emas', art: 'mag-moroccan-fan', seal: 'ribbon-gold', layout: 'right', sealPos: 'top-right', lightOnly: true },
  { id: 'diamond-mesh', name: 'Jaring Berlian Elegan', art: 'mag-diamond-mesh', seal: 'black-gold-star', layout: 'center', sealPos: 'dual-top', lightOnly: true },
  { id: 'lowpoly-crystal', name: 'Kristal Low-Poly', art: 'mag-lowpoly-crystal', seal: 'hex-crest', layout: 'center', sealPos: 'bottom-center', lightOnly: true },
  { id: 'memphis-confetti', name: 'Konfeti Memphis', art: 'mag-memphis-confetti', seal: 'blue-first', layout: 'center', sealPos: 'bottom-center', lightOnly: true },
  { id: 'sport-capsule', name: 'Kapsul Beasiswa', art: 'mag-sport-capsule', seal: 'blue-first', layout: 'center', sealPos: 'bottom-center', lightOnly: true },
  { id: 'botanical-wave', name: 'Daun Emas & Ombak', art: 'mag-botanical-wave', seal: 'black-gold-star', layout: 'center', sealPos: 'top-right', lightOnly: true },
  { id: 'tech-blueprint', name: 'Blueprint Teknologi', art: 'mag-tech-blueprint', seal: 'hex-crest', layout: 'center', sealPos: 'top-right', lightOnly: true },
  { id: 'diamond-flaps', name: 'Sayap Berlian Simetris', art: 'mag-diamond-flaps', seal: 'ribbon-gold', layout: 'center', sealPos: 'bottom-center', lightOnly: true },
  { id: 'taupe-palm', name: 'Palem Tropis Klasik', art: 'mag-taupe-palm', seal: 'ribbon-gold', layout: 'center', sealPos: 'bottom-center', lightOnly: true },
];

const DARK_PALETTES = MAG_PALETTES.filter((p) => p.isDark);
const LIGHT_PALETTES = MAG_PALETTES.filter((p) => !p.isDark);

const SIZES = [
  { id: 'cert-a4-land', name: 'A4 Landscape', w: 297, h: 210 },
  { id: 'cert-f4-land', name: 'F4 / Folio Landscape', w: 330, h: 215 },
];

function buildElements(ctx: BuildCtx, arch: MagArchetype): StudioElement[] {
  const { W, H, p, th, seed } = ctx;
  const darkBg = Boolean(arch.darkOnly || p.isDark);
  const titleColor = darkBg ? '#F8E39A' : p.primary;
  const nameColor = darkBg ? '#FFFFFF' : p.primary;
  const bodyColor = darkBg ? '#EAE4D5' : p.ink;
  const mutedColor = darkBg ? '#CFC7B6' : p.muted;
  const accentColor = darkBg ? '#F2CE6B' : p.accentDeep;
  const headerLightText = arch.art === 'mag-crimson-header';

  const shiftX = arch.layout === 'right' ? W * 0.08 : arch.layout === 'left' ? -W * 0.05 : 0;
  const align: 'left' | 'center' = arch.layout === 'left' ? 'left' : 'center';
  const boxX = align === 'left' ? W * 0.1 : W * 0.14 + shiftX;
  const boxW = align === 'left' ? W * 0.62 : W * 0.72;
  const sealSize = Math.min(W, H) * 0.15;
  const sealUrl = buildMagnificSeal(arch.seal, p);
  const bgUrl = buildMagnificArt(arch.art, p, W, H, seed);

  const seals: StudioElement[] = [];
  if (arch.sealPos === 'top-right') {
    seals.push(IM(ctx, 'Medali', sealUrl, W * 0.805, H * 0.11, sealSize, sealSize * 1.03, 'contain'));
  } else if (arch.sealPos === 'top-left') {
    seals.push(IM(ctx, 'Medali', sealUrl, W * 0.065, H * 0.11, sealSize, sealSize * 1.03, 'contain'));
  } else if (arch.sealPos === 'bottom-right') {
    seals.push(IM(ctx, 'Medali', sealUrl, W * 0.79, H * 0.69, sealSize, sealSize * 1.03, 'contain'));
  } else if (arch.sealPos === 'dual-top') {
    seals.push(IM(ctx, 'Medali Kiri', sealUrl, W * 0.075, H * 0.12, sealSize * 0.86, sealSize * 0.89, 'contain'));
    seals.push(IM(ctx, 'Medali Kanan', sealUrl, W * 0.815, H * 0.12, sealSize * 0.86, sealSize * 0.89, 'contain'));
  } else {
    seals.push(IM(ctx, 'Medali Tengah', sealUrl, W * 0.5 - sealSize / 2 + shiftX, H * 0.665, sealSize, sealSize * 1.03, 'contain'));
  }

  return [
    IM(ctx, 'Latar Magnific', bgUrl, 0, 0, W, H, 'cover'),
    T(ctx, 'Instansi', boxX, H * 0.105, boxW, H * 0.032, th.org, {
      align,
      font: F.grotesk,
      size: Math.min(W, H) * 0.038,
      color: headerLightText ? '#FBE9A6' : mutedColor,
      ls: 190,
      weight: '600',
    }),
    T(ctx, 'Kicker', boxX, H * 0.16, boxW, H * 0.028, th.kicker, {
      align,
      font: F.grotesk,
      size: Math.min(W, H) * 0.036,
      color: headerLightText ? '#FFFFFF' : accentColor,
      ls: 260,
      weight: '700',
    }),
    T(ctx, 'Judul', boxX, H * 0.21, boxW, H * 0.095, th.title, {
      align,
      font: arch.art === 'mag-halftone-swiss' || arch.art === 'mag-bauhaus-blocks' ? F.condensed : F.cinzel,
      size: Math.min(W, H) * 0.096,
      color: headerLightText ? '#FFFFFF' : titleColor,
      weight: '700',
      lh: 1.12,
    }),
    LN(ctx, 'Garis Judul', align === 'left' ? boxX : boxX + boxW * 0.36, H * 0.325, boxW * 0.28, headerLightText ? '#FBE9A6' : p.accent, 0.7),
    T(ctx, 'Label Nama', boxX, H * 0.352, boxW, H * 0.026, 'Diberikan dengan bangga kepada', {
      align,
      font: F.serif,
      size: Math.min(W, H) * 0.036,
      style: 'italic',
      color: mutedColor,
    }),
    T(ctx, 'Nama Penerima', boxX, H * 0.388, boxW, H * 0.1, '{{nama}}', {
      align,
      font: arch.art === 'mag-tech-blueprint' || arch.art === 'mag-sport-capsule' ? F.display : F.script,
      size: Math.min(W, H) * 0.19,
      color: nameColor,
      variableKey: 'nama',
      autoShrink: true,
      minSize: Math.min(W, H) * 0.085,
      lh: 1.05,
    }),
    LN(ctx, 'Garis Nama', align === 'left' ? boxX : boxX + boxW * 0.22, H * 0.505, boxW * 0.56, p.accent, 0.45),
    T(ctx, 'Keterangan', align === 'left' ? boxX : boxX + boxW * 0.05, H * 0.528, align === 'left' ? boxW : boxW * 0.9, H * 0.072, th.desc, {
      align,
      font: F.serif,
      size: Math.min(W, H) * 0.04,
      color: bodyColor,
      lh: 1.5,
    }),
    T(ctx, 'Nama Kegiatan', boxX, H * 0.606, boxW, H * 0.048, th.event, {
      align,
      font: F.display,
      size: Math.min(W, H) * 0.054,
      weight: '700',
      color: darkBg ? '#F8E39A' : p.secondary,
    }),
    ...seals,
    ...signatureRow(ctx, H * 0.725, {
      widthRatio: 0.22,
      count: 2,
      ink: darkBg ? '#F8E39A' : p.primary,
      roleColor: mutedColor,
    }),
    QR(ctx, 'QR Verifikasi', W * 0.875, H * 0.76, Math.min(W, H) * 0.088, Math.min(W, H) * 0.108, '{{kode}}', darkBg ? '#F8E39A' : p.primary),
    ...metaRow(ctx, H * 0.925, { ink: mutedColor, size: Math.min(W, H) * 0.029 }),
  ];
}

function buildMagnific300(): TemplateRecord[] {
  const out: TemplateRecord[] = [];
  for (let i = 0; i < 300; i += 1) {
    const num = String(i + 1).padStart(3, '0');
    const arch = MAG_ARCHETYPES[i % MAG_ARCHETYPES.length];
    let pal: ProPalette;
    if (arch.forcePaletteId) {
      pal = MAG_PALETTES.find((x) => x.id === arch.forcePaletteId) || MAG_PALETTES[0];
    } else if (arch.darkOnly) {
      pal = DARK_PALETTES[(i * 3 + Math.floor(i / MAG_ARCHETYPES.length)) % DARK_PALETTES.length];
    } else if (arch.lightOnly) {
      pal = LIGHT_PALETTES[(i * 7 + Math.floor(i / MAG_ARCHETYPES.length) * 3) % LIGHT_PALETTES.length];
    } else {
      pal = MAG_PALETTES[(i * 5 + Math.floor(i / 6)) % MAG_PALETTES.length];
    }
    const theme = ALL_THEMES[(i * 3 + Math.floor(i / 5)) % ALL_THEMES.length];
    const sz = SIZES[(i + Math.floor(i / 10)) % SIZES.length];
    const id = `mag-cert-${num}-${arch.id}`;
    const ctx: BuildCtx = {
      W: sz.w,
      H: sz.h,
      p: pal,
      th: theme,
      id,
      v: i,
      seed: `mag-${i}-${arch.id}-${pal.id}`,
      year: 2027,
      boost: 1,
    };
    const spec: DocumentSpec = {
      category: 'sertifikat',
      presetId: sz.id,
      presetName: sz.name,
      widthMm: sz.w,
      heightMm: sz.h,
      unit: 'mm',
      dpi: 300,
      bleedMm: 3,
      orientation: 'landscape',
      backgroundColor: arch.darkOnly || pal.isDark ? pal.primary : pal.paper,
    };
    out.push({
      id,
      name: `MAG ${arch.name} · ${pal.name} #${num}`,
      category: 'sertifikat',
      description: `Koleksi Magnific — ${theme.title} (${arch.name}) · ${sz.name} · Palet ${pal.name}.`,
      isSystem: true,
      createdAt: NOW,
      updatedAt: NOW,
      doc: {
        spec,
        elements: buildElements(ctx, arch),
        doubleSided: false,
      },
    });
  }
  return out;
}

export const MAGNIFIC_300_TEMPLATES: TemplateRecord[] = buildMagnific300();
