/**
 * PRO Art Engine — vector artwork khusus koleksi template PRO.
 *
 * Semua artwork dibuat sebagai SVG data-URL sehingga tetap tajam saat dicetak
 * 300 DPI, tidak butuh file foto, dan tidak menambah berat repo secara berarti.
 *
 * Prinsip desain:
 *  - Ornamen digambar manual (guilloche, laurel, arabesque, art-deco fan, dst.)
 *  - Tidak ada teks di dalam SVG (teks selalu elemen canvas agar bisa diedit user)
 *  - Deterministik: seed tetap => hasil sama setiap render
 */

export interface ProPalette {
  id: string;
  name: string;
  paper: string;
  ink: string;
  muted: string;
  primary: string;
  secondary: string;
  accent: string;
  accentDeep: string;
  isDark: boolean;
}

export const PRO_PALETTES: ProPalette[] = [
  { id: 'ivory-gold', name: 'Ivory & Gold', paper: '#FBF7EC', ink: '#241F17', muted: '#6B6252', primary: '#2A2318', secondary: '#8A6A2F', accent: '#C9A227', accentDeep: '#8E6B18', isDark: false },
  { id: 'navy-gold', name: 'Navy & Gold', paper: '#F7F5EF', ink: '#101B2D', muted: '#5A6472', primary: '#14263F', secondary: '#2B4467', accent: '#C9A24B', accentDeep: '#8A6A2A', isDark: false },
  { id: 'emerald-gold', name: 'Emerald & Gold', paper: '#F6F4EC', ink: '#10231D', muted: '#55635C', primary: '#0F3A2E', secondary: '#1D5A47', accent: '#C1A05A', accentDeep: '#8A6E33', isDark: false },
  { id: 'charcoal-gold', name: 'Charcoal & Gold', paper: '#16181A', ink: '#F5F0E6', muted: '#A79E8E', primary: '#0E1012', secondary: '#26282B', accent: '#D4AF62', accentDeep: '#9C7C36', isDark: true },
  { id: 'terracotta', name: 'Terracotta', paper: '#FBF3EC', ink: '#2A1C15', muted: '#7A6252', primary: '#A34A2E', secondary: '#C4674A', accent: '#D08A5B', accentDeep: '#8C4626', isDark: false },
  { id: 'sage', name: 'Sage Garden', paper: '#F5F6F0', ink: '#222A22', muted: '#66705F', primary: '#4B6244', secondary: '#5C7355', accent: '#A9B58E', accentDeep: '#71805C', isDark: false },
  { id: 'dusty-blue', name: 'Dusty Blue', paper: '#F4F6F8', ink: '#1B2530', muted: '#5E6E7C', primary: '#33566F', secondary: '#4A7189', accent: '#A8C0CE', accentDeep: '#5D7F94', isDark: false },
  { id: 'plum', name: 'Plum Blush', paper: '#F8F4F6', ink: '#241A22', muted: '#6E5C68', primary: '#5A2D46', secondary: '#743B58', accent: '#C08BA4', accentDeep: '#8A5570', isDark: false },
  { id: 'midnight-copper', name: 'Midnight & Copper', paper: '#11151C', ink: '#F2EDE4', muted: '#9C9488', primary: '#0B0E13', secondary: '#1B222C', accent: '#C77E52', accentDeep: '#8E5232', isDark: true },
  { id: 'sand-mono', name: 'Sand Mono', paper: '#F2EEE6', ink: '#23201B', muted: '#6F6A5F', primary: '#3A352C', secondary: '#4C4638', accent: '#8C8576', accentDeep: '#5F5A4E', isDark: false },
  { id: 'burgundy', name: 'Burgundy', paper: '#FAF3F2', ink: '#2A1518', muted: '#74595C', primary: '#6E1F26', secondary: '#87292F', accent: '#C08A63', accentDeep: '#8A4F30', isDark: false },
  { id: 'forest-cream', name: 'Forest Cream', paper: '#F7F6EE', ink: '#1D241C', muted: '#5F6A57', primary: '#2C4A3B', secondary: '#3B5F4C', accent: '#D9C48A', accentDeep: '#9A8342', isDark: false },
  { id: 'royal-cobalt', name: 'Royal Cobalt', paper: '#F5F7FA', ink: '#141C2B', muted: '#5A6577', primary: '#23407F', secondary: '#2F55A3', accent: '#D8B26A', accentDeep: '#96743A', isDark: false },
  { id: 'blush', name: 'Soft Blush', paper: '#FDF6F4', ink: '#2A1E1F', muted: '#7B6567', primary: '#B4707A', secondary: '#C98A92', accent: '#D9AFA8', accentDeep: '#9C626B', isDark: false },
  { id: 'olive', name: 'Olive Press', paper: '#F6F5EC', ink: '#242319', muted: '#6A6851', primary: '#4A4E2C', secondary: '#5E6338', accent: '#B9B26A', accentDeep: '#7F7A42', isDark: false },
  { id: 'slate-mint', name: 'Slate Mint', paper: '#F4F7F6', ink: '#16211F', muted: '#566560', primary: '#2F4F4A', secondary: '#3D635C', accent: '#9DC3B8', accentDeep: '#5D8A7D', isDark: false },
  { id: 'ink-mono', name: 'Ink Mono', paper: '#FFFFFF', ink: '#111111', muted: '#6C6C6C', primary: '#111111', secondary: '#2B2B2B', accent: '#B0B0B0', accentDeep: '#6E6E6E', isDark: false },
  { id: 'mocha', name: 'Mocha', paper: '#F8F2EA', ink: '#241A12', muted: '#75604D', primary: '#6B4A33', secondary: '#836044', accent: '#C39B72', accentDeep: '#8C6543', isDark: false },
  { id: 'sky', name: 'Sky', paper: '#F3F7FB', ink: '#16202B', muted: '#586B7C', primary: '#2B6CB0', secondary: '#3D82C7', accent: '#9CC2E0', accentDeep: '#5C87A8', isDark: false },
  { id: 'obsidian-rose', name: 'Obsidian Rose', paper: '#151416', ink: '#F6EEEC', muted: '#A39694', primary: '#0D0C0E', secondary: '#242024', accent: '#C98A85', accentDeep: '#8E5A56', isDark: true },
  { id: 'electric-sapphire', name: 'Sapphire Foil', paper: '#F7FAFF', ink: '#0E1F40', muted: '#4E6080', primary: '#0D327A', secondary: '#1B52B8', accent: '#E4B13C', accentDeep: '#A67812', isDark: false },
  { id: 'crimson-imperial', name: 'Crimson Imperial', paper: '#FFFBF7', ink: '#2B0D12', muted: '#6E464D', primary: '#8F1529', secondary: '#B8293D', accent: '#DDA83F', accentDeep: '#9B6F15', isDark: false },
  { id: 'peacock-coral', name: 'Peacock & Coral', paper: '#F5FBFA', ink: '#0D2F33', muted: '#4D6E72', primary: '#0A5C66', secondary: '#14828E', accent: '#E46A4D', accentDeep: '#B34329', isDark: false },
  { id: 'violet-gold', name: 'Violet Royal', paper: '#FAF7FD', ink: '#211338', muted: '#61517A', primary: '#3F1C72', secondary: '#5E2FA1', accent: '#D8AB48', accentDeep: '#9C741A', isDark: false },
  { id: 'amber-charcoal', name: 'Amber Prestige', paper: '#FFFDF7', ink: '#1D1A14', muted: '#665F50', primary: '#22211D', secondary: '#3B3930', accent: '#E89B22', accentDeep: '#B26E0C', isDark: false },
];

export type CertArtKind =
  | 'gold-ornate'
  | 'platinum-minimal'
  | 'deco-fan'
  | 'botanical'
  | 'islamic'
  | 'watercolor'
  | 'bauhaus'
  | 'vintage-ticket'
  | 'dark-lux'
  | 'split-panel'
  | 'gradient-mesh'
  | 'academic-crest'
  | 'terrazzo'
  | 'swiss-grid'
  | 'ribbon-sash'
  | 'royal-ribbon'
  | 'wave-modern'
  | 'golden-arch'
  | 'tech-chevron'
  | 'floral-frame'
  | 'photo-band';

export type SealKind = 'laurel' | 'wax' | 'badge' | 'starburst' | 'monogram' | 'rosette-ribbon';

const svgCache = new Map<string, string>();

/** Base64 data-URL (aman untuk Canvas2D, Fabric.js, dan WebView Android) */
export function encodeSvg(svg: string): string {
  const cached = svgCache.get(svg);
  if (cached) return cached;
  const base64 =
    typeof btoa === 'function'
      ? btoa(unescape(encodeURIComponent(svg)))
      : Buffer.from(svg, 'utf8').toString('base64');
  const url = `data:image/svg+xml;base64,${base64}`;
  svgCache.set(svg, url);
  return url;
}

function hash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic 0..1 generator */
function rnd(seed: string, i: number): number {
  const h = hash(`${seed}:${i}`);
  return ((h >>> 8) % 100000) / 100000;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

/** Simpan aspect ratio: lebar kanvas logis 1200 px */
function canvasBox(wMm: number, hMm: number) {
  const W = 1200;
  const H = clamp(Math.round((hMm / Math.max(1, wMm)) * W), 300, 3000);
  return { W, H };
}

/* ══════════════════════════════════════════════════════════════
   ORNAMEN DASAR
   ══════════════════════════════════════════════════════════════ */

/** Guilloche / rosette watermark ala sertifikat resmi */
function guilloche(cx: number, cy: number, r: number, color: string, opacity = 0.1): string {
  const rings: string[] = [];
  const petals = 26;
  for (let i = 0; i < petals; i += 1) {
    const a = (i * Math.PI) / (petals / 2);
    rings.push(
      `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${(r * 0.42).toFixed(1)}" fill="none" stroke="${color}" stroke-width="0.9" opacity="${opacity}" transform="rotate(${((i * 180) / petals).toFixed(2)} ${cx} ${cy})"/>`
    );
  }
  return `<g>${rings.join('')}<circle cx="${cx}" cy="${cy}" r="${r * 0.62}" fill="none" stroke="${color}" stroke-width="0.8" opacity="${opacity}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.3}" fill="none" stroke="${color}" stroke-width="0.8" opacity="${opacity}"/></g>`;
}

/** Satu sudut flourish klasik (dipanggil 4x dengan transform mirror) */
function cornerFlourish(size: number, color: string, sw = 3): string {
  return `
    <g fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round">
      <path d="M0,${size * 0.92} C0,${size * 0.36} ${size * 0.36},0 ${size * 0.92},0"/>
      <path d="M${size * 0.1},${size * 0.82} C${size * 0.1},${size * 0.44} ${size * 0.44},${size * 0.1} ${size * 0.82},${size * 0.1}"/>
      <path d="M${size * 0.24},${size * 0.66} C${size * 0.24},${size * 0.44} ${size * 0.44},${size * 0.24} ${size * 0.66},${size * 0.24}"/>
      <path d="M${size * 0.2},${size * 0.52} q${size * 0.16},${-size * 0.1} ${size * 0.32},0" stroke-width="${sw * 0.5}"/>
      <path d="M${size * 0.52},${size * 0.2} q${-size * 0.1},${size * 0.16} 0,${size * 0.32}" stroke-width="${sw * 0.5}"/>
    </g>
    <g fill="${color}">
      <circle cx="${size * 0.06}" cy="${size * 0.06}" r="${size * 0.045}"/>
      <path d="M${size * 0.2},${size * 0.6} l${size * 0.1},${size * 0.02} l${-size * 0.02},${size * 0.1} z" opacity="0.85"/>
      <path d="M${size * 0.6},${size * 0.2} l${size * 0.02},${size * 0.1} l${size * 0.1},${-size * 0.02} z" opacity="0.85"/>
    </g>`;
}

function fourCorners(size: number, color: string, W: number, H: number, inset = 0, sw = 3): string {
  const i = inset;
  return `
    <g transform="translate(${i},${i})">${cornerFlourish(size, color, sw)}</g>
    <g transform="translate(${W - i},${i}) scale(-1,1)">${cornerFlourish(size, color, sw)}</g>
    <g transform="translate(${i},${H - i}) scale(1,-1)">${cornerFlourish(size, color, sw)}</g>
    <g transform="translate(${W - i},${H - i}) scale(-1,-1)">${cornerFlourish(size, color, sw)}</g>`;
}

/** Ranting daun (eucalyptus) untuk gaya botani */
function leafSpray(x: number, y: number, scale: number, rotate: number, stem: string, leaf: string): string {
  const leaves: string[] = [];
  for (let i = 0; i < 9; i += 1) {
    const t = i / 8;
    const ly = -t * 220;
    const lx = Math.sin(t * 2.4) * 26;
    const s = 1 - t * 0.42;
    leaves.push(
      `<g transform="translate(${lx.toFixed(1)},${ly.toFixed(1)}) rotate(${(t * 26 - 12).toFixed(1)})">
         <ellipse cx="0" cy="-16" rx="${(17 * s).toFixed(1)}" ry="${(26 * s).toFixed(1)}" fill="${leaf}" opacity="${(0.9 - t * 0.25).toFixed(2)}"/>
         <line x1="0" y1="6" x2="0" y2="-38" stroke="${stem}" stroke-width="1.6" opacity="0.55"/>
       </g>`
    );
    if (i < 7) {
      leaves.push(
        `<g transform="translate(${(lx + 26).toFixed(1)},${(ly - 12).toFixed(1)}) rotate(${(34 + t * 18).toFixed(1)})">
           <ellipse cx="0" cy="-14" rx="${(12 * s).toFixed(1)}" ry="${(20 * s).toFixed(1)}" fill="${leaf}" opacity="${(0.72 - t * 0.2).toFixed(2)}"/>
         </g>`
      );
    }
  }
  return `<g transform="translate(${x},${y}) rotate(${rotate}) scale(${scale})">
    <path d="M0,0 C${-14},-70 ${18},-150 0,-215" fill="none" stroke="${stem}" stroke-width="3.4" stroke-linecap="round"/>
    ${leaves.join('')}
  </g>`;
}

/** Bintang 8 sudut (geometri Islam) */
function star8(cx: number, cy: number, r: number, fill: string, opacity = 1): string {
  const pts: string[] = [];
  for (let i = 0; i < 16; i += 1) {
    const rad = i % 2 === 0 ? r : r * 0.46;
    const a = (i * Math.PI) / 8 - Math.PI / 2;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}" opacity="${opacity}"/>`;
}

/** Pola geometri Islam periodik */
function islamicPattern(id: string, color: string, opacity = 0.16, cell = 90): string {
  return `
  <pattern id="${id}" width="${cell}" height="${cell}" patternUnits="userSpaceOnUse">
    <g stroke="${color}" stroke-width="1.4" fill="none" opacity="${opacity}">
      <path d="M${cell / 2},6 L${cell - 6},${cell / 2} L${cell / 2},${cell - 6} L6,${cell / 2} Z"/>
      <path d="M${cell / 2 - 18},6 L${cell - 6},${cell / 2 - 18} L${cell / 2 + 18},${cell - 6} L6,${cell / 2 + 18} Z"/>
      <circle cx="${cell / 2}" cy="${cell / 2}" r="8"/>
      <path d="M0,0 L${cell},${cell} M${cell},0 L0,${cell}" opacity="0.35"/>
    </g>
  </pattern>`;
}

/** Kipas art-deco (sinar radial) */
function decoFan(cx: number, cy: number, r: number, color: string, from: number, to: number, rays = 11, opacity = 0.55): string {
  const parts: string[] = [];
  for (let i = 0; i < rays; i += 1) {
    const a1 = from + ((to - from) * i) / rays;
    const a2 = from + ((to - from) * (i + 0.55)) / rays;
    const x1 = cx + r * Math.cos((a1 * Math.PI) / 180);
    const y1 = cy + r * Math.sin((a1 * Math.PI) / 180);
    const x2 = cx + r * Math.cos((a2 * Math.PI) / 180);
    const y2 = cy + r * Math.sin((a2 * Math.PI) / 180);
    parts.push(`<path d="M${cx},${cy} L${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 0 1 ${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="${color}" opacity="${opacity}"/>`);
  }
  for (let i = 0; i <= rays; i += 2) {
    const a = from + ((to - from) * i) / rays;
    const x = cx + r * 1.02 * Math.cos((a * Math.PI) / 180);
    const y = cy + r * 1.02 * Math.sin((a * Math.PI) / 180);
    parts.push(`<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${color}" stroke-width="2" opacity="${opacity * 0.9}"/>`);
  }
  return `<g>${parts.join('')}</g>`;
}

/** Garis ganda elegan dengan diamond tengah */
function doubleRule(x1: number, x2: number, y: number, color: string, sw = 2, diamond = true): string {
  const mid = (x1 + x2) / 2;
  return `
    <line x1="${x1}" y1="${y - 4}" x2="${x2}" y2="${y - 4}" stroke="${color}" stroke-width="${sw}" opacity="0.85"/>
    <line x1="${x1}" y1="${y + 4}" x2="${x2}" y2="${y + 4}" stroke="${color}" stroke-width="${sw * 0.5}" opacity="0.55"/>
    ${diamond ? `<path d="M${mid - 9},${y} l9,-7 l9,7 l-9,7 z" fill="${color}"/><path d="M${mid - 22},${y} l5,-4 l5,4 l-5,4 z" fill="${color}" opacity="0.7"/><path d="M${mid + 12},${y} l5,-4 l5,4 l-5,4 z" fill="${color}" opacity="0.7"/>` : ''}`;
}

/** Tekstur kertas halus + noise */
function paperTexture(color: string, opacity = 0.35): string {
  return `
  <filter id="grain">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" result="n"/>
    <feColorMatrix in="n" type="saturate" values="0"/>
  </filter>
  <rect width="100%" height="100%" fill="${color}"/>
  <rect width="100%" height="100%" filter="url(#grain)" opacity="${opacity * 0.16}" style="mix-blend-mode:multiply"/>`;
}

function vignette(W: number, H: number, color = '#000000', opacity = 0.16): string {
  return `<radialGradient id="vig" cx="50%" cy="42%" r="72%">
      <stop offset="55%" stop-color="${color}" stop-opacity="0"/>
      <stop offset="100%" stop-color="${color}" stop-opacity="${opacity}"/>
    </radialGradient>
    <rect width="${W}" height="${H}" fill="url(#vig)"/>`;
}

/* ══════════════════════════════════════════════════════════════
   BACKGROUND SERTIFIKAT
   ══════════════════════════════════════════════════════════════ */

export function buildCertArt(kind: CertArtKind, p: ProPalette, wMm: number, hMm: number, seed = ''): string {
  const { W, H } = canvasBox(wMm, hMm);
  const short = Math.min(W, H);
  const m = Math.round(short * 0.045);
  const gold = p.accent;
  const ink = p.primary;
  let inner = '';

  switch (kind) {
    case 'gold-ornate': {
      inner = `
        ${paperTexture(p.paper, 1)}
        <rect x="${m}" y="${m}" width="${W - m * 2}" height="${H - m * 2}" fill="none" stroke="${gold}" stroke-width="${short * 0.007}"/>
        <rect x="${m + 12}" y="${m + 12}" width="${W - (m + 12) * 2}" height="${H - (m + 12) * 2}" fill="none" stroke="${gold}" stroke-width="1.4" opacity="0.7"/>
        <rect x="${m * 0.55}" y="${m * 0.55}" width="${W - m * 1.1}" height="${H - m * 1.1}" fill="none" stroke="${p.secondary}" stroke-width="1" opacity="0.35"/>
        ${fourCorners(short * 0.19, gold, W, H, m * 0.55, 3.2)}
        ${guilloche(W * 0.5, H * 0.44, short * 0.3, p.secondary, 0.09)}
        ${doubleRule(W * 0.5 - short * 0.09, W * 0.5 + short * 0.09, H - m * 1.5, gold, 2)}
        <path d="M${W * 0.5 - short * 0.06},${m * 0.95} l${short * 0.06},${-short * 0.028} l${short * 0.06},${short * 0.028} l${-short * 0.06},${short * 0.028} z" fill="${gold}" opacity="0.9"/>
        ${vignette(W, H, p.secondary, 0.1)}
      `;
      break;
    }
    case 'platinum-minimal': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect x="${m * 1.4}" y="${m * 1.4}" width="${W - m * 2.8}" height="${H - m * 2.8}" fill="none" stroke="${p.ink}" stroke-width="1" opacity="0.22"/>
        <g stroke="${p.ink}" stroke-width="2.2" opacity="0.55">
          <path d="M${m * 1.4},${m * 1.4 + short * 0.06} L${m * 1.4},${m * 1.4} L${m * 1.4 + short * 0.06},${m * 1.4}"/>
          <path d="M${W - m * 1.4},${m * 1.4 + short * 0.06} L${W - m * 1.4},${m * 1.4} L${W - m * 1.4 - short * 0.06},${m * 1.4}"/>
          <path d="M${m * 1.4},${H - m * 1.4 - short * 0.06} L${m * 1.4},${H - m * 1.4} L${m * 1.4 + short * 0.06},${H - m * 1.4}"/>
          <path d="M${W - m * 1.4},${H - m * 1.4 - short * 0.06} L${W - m * 1.4},${H - m * 1.4} L${W - m * 1.4 - short * 0.06},${H - m * 1.4}"/>
        </g>
        <g opacity="0.13">
          <rect x="${W - m * 1.4 - 90}" y="${H - m * 1.4 - 90}" width="90" height="90" fill="none" stroke="${p.ink}" stroke-width="0.7"/>
          ${Array.from({ length: 6 }, (_, i) => `<line x1="${W - m * 1.4 - 90}" y1="${H - m * 1.4 - 90 + i * 18}" x2="${W - m * 1.4}" y2="${H - m * 1.4 - 90 + i * 18}" stroke="${p.ink}" stroke-width="0.5"/>`).join('')}
        </g>
      `;
      break;
    }
    case 'deco-fan': {
      const bg = p.primary;
      inner = `
        <rect width="${W}" height="${H}" fill="${bg}"/>
        <defs>
          <radialGradient id="decoGlow" cx="50%" cy="45%" r="65%">
            <stop offset="0%" stop-color="${gold}" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="${bg}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="${W}" height="${H}" fill="url(#decoGlow)"/>
        ${decoFan(0, 0, short * 0.42, gold, 0, 90, 11, 0.24)}
        ${decoFan(W, 0, short * 0.42, gold, 90, 180, 11, 0.24)}
        ${decoFan(0, H, short * 0.36, gold, 270, 360, 9, 0.18)}
        ${decoFan(W, H, short * 0.36, gold, 180, 270, 9, 0.18)}
        <rect x="${m}" y="${m}" width="${W - m * 2}" height="${H - m * 2}" fill="none" stroke="${gold}" stroke-width="3" opacity="0.95"/>
        <rect x="${m + 14}" y="${m + 14}" width="${W - (m + 14) * 2}" height="${H - (m + 14) * 2}" fill="none" stroke="${gold}" stroke-width="1.1" opacity="0.65"/>
        <g fill="none" stroke="${gold}" stroke-width="3" opacity="0.95">
          <path d="M${W * 0.5 - short * 0.18},${m} l0,18 l${short * 0.36},0 l0,-18"/>
          <path d="M${W * 0.5 - short * 0.18},${H - m} l0,-18 l${short * 0.36},0 l0,18"/>
        </g>
        <path d="M${W * 0.5 - 12},${m + 18} l12,-10 l12,10 l-12,10 z" fill="${gold}"/>
      `;
      break;
    }
    case 'botanical': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect x="${m}" y="${m}" width="${W - m * 2}" height="${H - m * 2}" fill="none" stroke="${p.secondary}" stroke-width="1.1" opacity="0.5"/>
        ${leafSpray(m * 0.75, H * 0.985, short / 430, -4, p.secondary, p.primary)}
        ${leafSpray(W - m * 0.75, H * 0.015, short / 430, 176, p.secondary, p.primary)}
        <g opacity="0.5">
          <line x1="${W * 0.5 - short * 0.07}" y1="${m * 1.6}" x2="${W * 0.5 + short * 0.07}" y2="${m * 1.6}" stroke="${p.secondary}" stroke-width="1"/>
        </g>
        ${vignette(W, H, p.primary, 0.06)}
      `;
      break;
    }
    case 'islamic': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.primary}"/>
        <defs>${islamicPattern('ip', gold, 0.14, 86)}</defs>
        <rect width="${W}" height="${H}" fill="url(#ip)" opacity="0.5"/>
        <rect x="${m}" y="${m}" width="${W - m * 2}" height="${H - m * 2}" fill="${p.isDark ? 'rgba(0,0,0,0.25)' : 'rgba(255,255,255,0.06)'}" stroke="${gold}" stroke-width="2"/>
        <rect x="${m + 12}" y="${m + 12}" width="${W - (m + 12) * 2}" height="${H - (m + 12) * 2}" fill="none" stroke="${gold}" stroke-width="0.8" opacity="0.6"/>
        ${[0, 1, 2, 3].map((i) => {
          const cx = i % 2 === 0 ? m + 30 : W - m - 30;
          const cy = i < 2 ? m + 30 : H - m - 30;
          return star8(cx, cy, short * 0.042, gold, 0.9);
        }).join('')}
        <rect x="${m * 2.2}" y="${H * 0.5 - 1}" width="${W - m * 4.4}" height="1.5" fill="${gold}" opacity="0.35"/>
      `;
      break;
    }
    case 'watercolor': {
      const s1 = p.accent;
      const s2 = p.secondary;
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <defs>
          <filter id="wc" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="${short * 0.05}"/>
          </filter>
        </defs>
        <g filter="url(#wc)" opacity="0.5">
          <ellipse cx="${W * 0.06}" cy="${H * 0.06}" rx="${short * 0.34}" ry="${short * 0.24}" fill="${s1}"/>
          <ellipse cx="${W * 0.98}" cy="${H * 0.06}" rx="${short * 0.26}" ry="${short * 0.2}" fill="${s2}"/>
          <ellipse cx="${W * 0.96}" cy="${H * 0.98}" rx="${short * 0.3}" ry="${short * 0.22}" fill="${s1}"/>
          <ellipse cx="${W * 0.04}" cy="${H * 0.99}" rx="${short * 0.24}" ry="${short * 0.18}" fill="${s2}"/>
        </g>
        <rect x="${m * 1.2}" y="${m * 1.2}" width="${W - m * 2.4}" height="${H - m * 2.4}" fill="none" stroke="${p.primary}" stroke-width="0.9" opacity="0.28"/>
      `;
      break;
    }
    case 'bauhaus': {
      const leftW = W * 0.3;
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect x="0" y="0" width="${leftW}" height="${H}" fill="${p.primary}"/>
        <circle cx="${leftW * 0.55}" cy="${H * 0.2}" r="${short * 0.11}" fill="${p.accent}"/>
        <rect x="${leftW * 0.2}" y="${H * 0.62}" width="${leftW * 0.5}" height="${leftW * 0.5}" fill="none" stroke="${p.accent}" stroke-width="3"/>
        <rect x="${W * 0.78}" y="${H * 0.08}" width="${W * 0.14}" height="${short * 0.02}" fill="${p.secondary}" opacity="0.85"/>
        <rect x="${W * 0.78}" y="${H * 0.13}" width="${W * 0.09}" height="${short * 0.02}" fill="${p.accent}" opacity="0.85"/>
        <path d="M${W * 0.78},${H * 0.85} l${W * 0.14},0" stroke="${p.primary}" stroke-width="2"/>
        <circle cx="${W * 0.86}" cy="${H * 0.2}" r="${short * 0.028}" fill="${p.primary}" opacity="0.75"/>
      `;
      break;
    }
    case 'vintage-ticket': {
      inner = `
        ${paperTexture(p.paper, 1)}
        <rect x="${m * 0.8}" y="${m * 0.8}" width="${W - m * 1.6}" height="${H - m * 1.6}" fill="none" stroke="${p.secondary}" stroke-width="3" opacity="0.85"/>
        <rect x="${m * 0.8 + 9}" y="${m * 0.8 + 9}" width="${W - m * 1.6 - 18}" height="${H - m * 1.6 - 18}" fill="none" stroke="${p.secondary}" stroke-width="1" stroke-dasharray="4 3" opacity="0.7"/>
        ${[0, 1, 2, 3].map((i) => {
          const cx = i % 2 === 0 ? m * 0.8 + 24 : W - m * 0.8 - 24;
          const cy = i < 2 ? m * 0.8 + 24 : H - m * 0.8 - 24;
          return `<g><circle cx="${cx}" cy="${cy}" r="${short * 0.026}" fill="${p.accent}"/><circle cx="${cx}" cy="${cy}" r="${short * 0.016}" fill="${p.paper}"/></g>`;
        }).join('')}
        ${doubleRule(W * 0.5 - short * 0.1, W * 0.5 + short * 0.1, m * 1.9, p.secondary, 1.6)}
        ${guilloche(W * 0.5, H * 0.5, short * 0.26, p.secondary, 0.06)}
      `;
      break;
    }
    case 'dark-lux': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.primary}"/>
        <defs>
          <radialGradient id="glow" cx="50%" cy="30%" r="70%">
            <stop offset="0%" stop-color="${gold}" stop-opacity="0.22"/>
            <stop offset="60%" stop-color="${gold}" stop-opacity="0.05"/>
            <stop offset="100%" stop-color="${gold}" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="foil" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${gold}" stop-opacity="0.5"/>
            <stop offset="45%" stop-color="${gold}"/>
            <stop offset="55%" stop-color="#FFFFFF" stop-opacity="0.75"/>
            <stop offset="100%" stop-color="${p.accentDeep}"/>
          </linearGradient>
        </defs>
        <rect width="${W}" height="${H}" fill="url(#glow)"/>
        <rect x="${m}" y="${m}" width="${W - m * 2}" height="${H - m * 2}" fill="none" stroke="url(#foil)" stroke-width="${short * 0.006}"/>
        <rect x="${m + 15}" y="${m + 15}" width="${W - (m + 15) * 2}" height="${H - (m + 15) * 2}" fill="none" stroke="${gold}" stroke-width="0.9" opacity="0.5"/>
        ${fourCorners(short * 0.15, gold, W, H, m + 22, 2)}
        <g opacity="0.10"><rect width="${W}" height="${H}" fill="url(#grain2)"/></g>
        <defs><filter id="grain2"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="4"/><feColorMatrix type="saturate" values="0"/></filter></defs>
        <path d="M${W * 0.5 - 26},${m * 1.7} l26,-18 l26,18 l-26,18 z" fill="none" stroke="${gold}" stroke-width="2"/>
      `;
      break;
    }
    case 'split-panel': {
      const panelW = W * (hMm > wMm ? 0.42 : 0.32);
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect x="0" y="0" width="${panelW}" height="${H}" fill="${p.primary}"/>
        <rect x="${panelW}" y="0" width="7" height="${H}" fill="${p.accent}"/>
        <g opacity="0.16">${decoFan(0, H, short * 0.7, '#FFFFFF', -90, 0, 12, 0.5)}</g>
        <circle cx="${panelW * 0.5}" cy="${H * 0.14}" r="${short * 0.055}" fill="none" stroke="${p.accent}" stroke-width="2.4"/>
        <rect x="${panelW * 0.22}" y="${H * 0.78}" width="${panelW * 0.56}" height="1.6" fill="${p.accent}" opacity="0.8"/>
        <rect x="${W * 0.94}" y="${H * 0.08}" width="${W * 0.02}" height="${H * 0.16}" fill="${p.primary}" opacity="0.12"/>
      `;
      break;
    }
    case 'gradient-mesh': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <defs>
          <radialGradient id="m1" cx="12%" cy="8%" r="60%"><stop offset="0%" stop-color="${p.accent}" stop-opacity="0.55"/><stop offset="100%" stop-color="${p.accent}" stop-opacity="0"/></radialGradient>
          <radialGradient id="m2" cx="92%" cy="92%" r="55%"><stop offset="0%" stop-color="${p.secondary}" stop-opacity="0.4"/><stop offset="100%" stop-color="${p.secondary}" stop-opacity="0"/></radialGradient>
          <radialGradient id="m3" cx="80%" cy="10%" r="45%"><stop offset="0%" stop-color="${p.primary}" stop-opacity="0.16"/><stop offset="100%" stop-color="${p.primary}" stop-opacity="0"/></radialGradient>
          <filter id="cardShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="${short * 0.008}" stdDeviation="${short * 0.012}" flood-color="${p.primary}" flood-opacity="0.18"/>
          </filter>
        </defs>
        <rect width="${W}" height="${H}" fill="url(#m1)"/>
        <rect width="${W}" height="${H}" fill="url(#m2)"/>
        <rect width="${W}" height="${H}" fill="url(#m3)"/>
        <rect x="${m * 1.5}" y="${m * 1.6}" width="${W - m * 3}" height="${H - m * 3.2}" rx="${short * 0.012}" fill="${p.isDark ? '#191A1D' : '#FFFFFF'}" opacity="0.9" filter="url(#cardShadow)"/>
        <rect x="${m * 1.5}" y="${m * 1.6}" width="${W - m * 3}" height="${H - m * 3.2}" rx="${short * 0.012}" fill="none" stroke="${p.isDark ? p.accent : '#FFFFFF'}" stroke-width="1.2" opacity="0.6"/>
      `;
      break;
    }
    case 'academic-crest': {
      inner = `
        ${paperTexture(p.paper, 1)}
        <rect x="${m * 0.9}" y="${m * 0.9}" width="${W - m * 1.8}" height="${H - m * 1.8}" fill="none" stroke="${p.primary}" stroke-width="${short * 0.005}"/>
        <rect x="${m * 0.9 + 11}" y="${m * 0.9 + 11}" width="${W - m * 1.8 - 22}" height="${H - m * 1.8 - 22}" fill="none" stroke="${p.accent}" stroke-width="1.2"/>
        <g transform="translate(${W * 0.5},${H * 0.035})">
          <path d="M-${short * 0.09},0 q${short * 0.09},${short * 0.05} ${short * 0.18},0" fill="none" stroke="${p.accent}" stroke-width="3"/>
          ${star8(0, short * 0.012, short * 0.018, p.accent)}
        </g>
        ${guilloche(W * 0.5, H * 0.46, short * 0.34, p.primary, 0.05)}
        <g opacity="0.9">
          <path d="M${W * 0.5 - short * 0.2},${H - m * 1.3} q${short * 0.2},${-short * 0.07} ${short * 0.4},0" fill="none" stroke="${p.accent}" stroke-width="2.4"/>
        </g>
      `;
      break;
    }
    case 'terrazzo': {
      const chips: string[] = [];
      const colors = [p.primary, p.accent, p.secondary, p.muted];
      for (let i = 0; i < 70; i += 1) {
        const cx = rnd(seed + kind, i * 3) * W;
        const cy = rnd(seed + kind, i * 3 + 1) * H;
        const r = 3 + rnd(seed + kind, i * 3 + 2) * 9;
        const c = colors[i % colors.length];
        if (cx > W * 0.16 && cx < W * 0.84 && cy > H * 0.16 && cy < H * 0.84) continue;
        chips.push(`<path d="M${cx},${cy} l${r},${r * 0.5} l${-r * 0.4},${r} z" fill="${c}" opacity="${(0.18 + r / 40).toFixed(2)}"/>`);
      }
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        ${chips.join('')}
        <rect x="${m * 1.1}" y="${m * 1.1}" width="${W - m * 2.2}" height="${H - m * 2.2}" fill="none" stroke="${p.primary}" stroke-width="1.4" opacity="0.45"/>
      `;
      break;
    }
    case 'swiss-grid': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <g stroke="${p.ink}" stroke-width="0.8" opacity="0.12">
          ${Array.from({ length: 7 }, (_, i) => `<line x1="${(W / 7) * (i + 1)}" y1="0" x2="${(W / 7) * (i + 1)}" y2="${H}"/>`).join('')}
        </g>
        <rect x="0" y="0" width="${W * 0.045}" height="${H}" fill="${p.primary}"/>
        <rect x="${W - W * 0.03}" y="${H * 0.06}" width="${W * 0.03}" height="${H * 0.1}" fill="${p.accent}"/>
        <rect x="${W - W * 0.012}" y="${H * 0.86}" width="${W * 0.012}" height="${H * 0.1}" fill="${p.primary}" opacity="0.5"/>
      `;
      break;
    }
    case 'ribbon-sash': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect x="${m}" y="${m}" width="${W - m * 2}" height="${H - m * 2}" fill="none" stroke="${p.primary}" stroke-width="2" opacity="0.5"/>
        <rect x="${m + 10}" y="${m + 10}" width="${W - (m + 10) * 2}" height="${H - (m + 10) * 2}" fill="none" stroke="${p.accent}" stroke-width="1.2" opacity="0.7"/>
        <polygon points="${W * 0.58},0 ${W},0 ${W},${H * 0.34}" fill="${p.primary}"/>
        <polygon points="${W * 0.52},0 ${W * 0.58},0 ${W},${H * 0.34} ${W},${H * 0.4}" fill="${p.accent}"/>
        <polygon points="0,${H * 0.66} 0,${H} ${W * 0.42},${H}" fill="${p.primary}"/>
        <polygon points="0,${H * 0.6} 0,${H * 0.66} ${W * 0.42},${H} ${W * 0.48},${H}" fill="${p.accent}"/>
        ${guilloche(W * 0.5, H * 0.5, short * 0.28, p.secondary, 0.08)}
        ${doubleRule(W * 0.5 - short * 0.14, W * 0.5 + short * 0.14, H * 0.53, p.accent, 2)}
      `;
      break;
    }
    case 'royal-ribbon': {
      inner = `
        ${paperTexture(p.paper, 1)}
        <defs>
          <linearGradient id="rrGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${p.accentDeep}"/>
            <stop offset="40%" stop-color="${gold}"/>
            <stop offset="55%" stop-color="#FFF2CC"/>
            <stop offset="100%" stop-color="${p.accentDeep}"/>
          </linearGradient>
          <linearGradient id="rrDeep" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${p.primary}"/>
            <stop offset="100%" stop-color="${p.secondary}"/>
          </linearGradient>
        </defs>
        ${guilloche(W * 0.5, H * 0.48, short * 0.34, p.primary, 0.08)}
        <rect x="${m * 0.9}" y="${m * 0.9}" width="${W - m * 1.8}" height="${H - m * 1.8}" fill="none" stroke="url(#rrGold)" stroke-width="${short * 0.008}"/>
        <rect x="${m * 0.9 + 12}" y="${m * 0.9 + 12}" width="${W - (m * 0.9 + 12) * 2}" height="${H - (m * 0.9 + 12) * 2}" fill="none" stroke="${p.primary}" stroke-width="1.4" opacity="0.45"/>
        <!-- Top-left sweeping multi-layer ribbon -->
        <path d="M0,0 L${W * 0.38},0 C${W * 0.24},${H * 0.11} ${W * 0.13},${H * 0.22} 0,${H * 0.54} Z" fill="url(#rrDeep)"/>
        <path d="M${W * 0.38},0 C${W * 0.24},${H * 0.11} ${W * 0.13},${H * 0.22} 0,${H * 0.54} L0,${H * 0.6} C${W * 0.16},${H * 0.28} ${W * 0.27},${H * 0.15} ${W * 0.43},0 Z" fill="url(#rrGold)"/>
        <path d="M0,0 L${W * 0.21},0 C${W * 0.12},${H * 0.08} ${W * 0.06},${H * 0.18} 0,${H * 0.34} Z" fill="${p.secondary}" opacity="0.65"/>
        <!-- Bottom-right sweeping multi-layer ribbon -->
        <path d="M${W},${H} L${W * 0.62},${H} C${W * 0.76},${H * 0.89} ${W * 0.87},${H * 0.78} ${W},${H * 0.46} Z" fill="url(#rrDeep)"/>
        <path d="M${W * 0.62},${H} C${W * 0.76},${H * 0.89} ${W * 0.87},${H * 0.78} ${W},${H * 0.46} L${W},${H * 0.4} C${W * 0.84},${H * 0.72} ${W * 0.73},${H * 0.85} ${W * 0.57},${H} Z" fill="url(#rrGold)"/>
        ${fourCorners(short * 0.11, gold, W, H, m * 0.9 + 14, 2.2)}
        ${vignette(W, H, p.primary, 0.08)}
      `;
      break;
    }
    case 'wave-modern': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <defs>
          <linearGradient id="wmTop" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="${p.primary}"/>
            <stop offset="65%" stop-color="${p.secondary}"/>
            <stop offset="100%" stop-color="${p.accent}"/>
          </linearGradient>
          <linearGradient id="wmGold" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="${p.accent}"/>
            <stop offset="50%" stop-color="#FFEBB5"/>
            <stop offset="100%" stop-color="${p.accentDeep}"/>
          </linearGradient>
        </defs>
        <!-- Flowing top organic wave -->
        <path d="M0,0 L${W},0 L${W},${H * 0.15} C${W * 0.75},${H * 0.28} ${W * 0.35},${H * 0.03} 0,${H * 0.21} Z" fill="url(#wmTop)"/>
        <path d="M0,${H * 0.21} C${W * 0.35},${H * 0.03} ${W * 0.75},${H * 0.28} ${W},${H * 0.15} L${W},${H * 0.185} C${W * 0.74},${H * 0.32} ${W * 0.34},${H * 0.065} 0,${H * 0.24} Z" fill="url(#wmGold)"/>
        <!-- Flowing bottom organic wave -->
        <path d="M0,${H * 0.87} C${W * 0.3},${H * 0.75} ${W * 0.68},${H * 0.96} ${W},${H * 0.82} L${W},${H} L0,${H} Z" fill="${p.primary}"/>
        <path d="M0,${H * 0.845} C${W * 0.3},${H * 0.725} ${W * 0.68},${H * 0.935} ${W},${H * 0.795} L${W},${H * 0.82} C${W * 0.68},${H * 0.96} ${W * 0.3},${H * 0.75} 0,${H * 0.87} Z" fill="${p.accent}"/>
        <circle cx="${W * 0.91}" cy="${H * 0.34}" r="${short * 0.025}" fill="${p.accent}" opacity="0.25"/>
        <circle cx="${W * 0.86}" cy="${H * 0.4}" r="${short * 0.012}" fill="${p.secondary}" opacity="0.3"/>
        <circle cx="${W * 0.09}" cy="${H * 0.68}" r="${short * 0.03}" fill="${p.accent}" opacity="0.2"/>
      `;
      break;
    }
    case 'golden-arch': {
      const archX = m * 1.1;
      const archW = W - archX * 2;
      const archTop = m * 1.1;
      const archBot = H - m * 1.1;
      inner = `
        <rect width="${W}" height="${H}" fill="${p.primary}"/>
        <defs>
          <linearGradient id="gaFoil" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${p.accentDeep}"/>
            <stop offset="35%" stop-color="${gold}"/>
            <stop offset="55%" stop-color="#FFF2CC"/>
            <stop offset="100%" stop-color="${p.accentDeep}"/>
          </linearGradient>
        </defs>
        <rect x="${archX}" y="${archTop}" width="${archW}" height="${archBot - archTop}" rx="${short * 0.02}" fill="${p.isDark ? '#1A1B1F' : p.paper}"/>
        <path d="M${archX + 20},${archBot - 20} L${archX + 20},${archTop + short * 0.12} Q${W * 0.5},${archTop - short * 0.03} ${archX + archW - 20},${archTop + short * 0.12} L${archX + archW - 20},${archBot - 20} Z" fill="none" stroke="url(#gaFoil)" stroke-width="4.5"/>
        <path d="M${archX + 32},${archBot - 32} L${archX + 32},${archTop + short * 0.14} Q${W * 0.5},${archTop + short * 0.01} ${archX + archW - 32},${archTop + short * 0.14} L${archX + archW - 32},${archBot - 32} Z" fill="none" stroke="${gold}" stroke-width="1.2" opacity="0.7"/>
        ${guilloche(W * 0.5, H * 0.5, short * 0.28, gold, 0.09)}
        <circle cx="${W * 0.5}" cy="${archTop + short * 0.055}" r="${short * 0.028}" fill="url(#gaFoil)"/>
        ${star8(W * 0.5, archTop + short * 0.055, short * 0.018, p.primary)}
      `;
      break;
    }
    case 'tech-chevron': {
      const dots: string[] = [];
      for (let gx = 0; gx < 6; gx += 1) {
        for (let gy = 0; gy < 6; gy += 1) {
          dots.push(`<circle cx="${W - m * 1.4 - gx * 16}" cy="${m * 1.2 + gy * 16}" r="2.2" fill="${p.accent}" opacity="0.45"/>`);
        }
      }
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <!-- Bold layered angular chevrons on left -->
        <polygon points="0,0 ${W * 0.13},0 ${W * 0.22},${H * 0.5} ${W * 0.13},${H} 0,${H}" fill="${p.primary}"/>
        <polygon points="${W * 0.13},0 ${W * 0.165},0 ${W * 0.255},${H * 0.5} ${W * 0.165},${H} ${W * 0.13},${H} ${W * 0.22},${H * 0.5}" fill="${p.accent}"/>
        <polygon points="0,${H * 0.18} ${W * 0.07},0 ${W * 0.13},0 0,${H * 0.34}" fill="${p.secondary}" opacity="0.5"/>
        <!-- Corner tech dot matrix -->
        ${dots.join('')}
        <!-- Sleek bottom accent stripe -->
        <rect x="${W * 0.24}" y="${H - m * 0.85}" width="${W * 0.68}" height="5" fill="${p.primary}"/>
        <rect x="${W * 0.72}" y="${H - m * 0.85}" width="${W * 0.2}" height="5" fill="${p.accent}"/>
      `;
      break;
    }
    case 'floral-frame': {
      inner = `
        ${paperTexture(p.paper, 1)}
        <rect x="${m}" y="${m}" width="${W - m * 2}" height="${H - m * 2}" fill="none" stroke="${gold}" stroke-width="2.6" opacity="0.8"/>
        <rect x="${m + 14}" y="${m + 14}" width="${W - (m + 14) * 2}" height="${H - (m + 14) * 2}" fill="none" stroke="${p.secondary}" stroke-width="1" opacity="0.55"/>
        <ellipse cx="${W * 0.5}" cy="${H * 0.5}" rx="${W * 0.41}" ry="${H * 0.39}" fill="none" stroke="${gold}" stroke-width="1" stroke-dasharray="6 4" opacity="0.4"/>
        ${leafSpray(m * 0.65, H * 0.96, short / 390, -12, p.secondary, p.primary)}
        ${leafSpray(W - m * 0.65, H * 0.04, short / 390, 168, p.secondary, p.primary)}
        ${leafSpray(m * 0.65, H * 0.04, short / 460, 88, p.secondary, gold)}
        ${leafSpray(W - m * 0.65, H * 0.96, short / 460, -92, p.secondary, gold)}
        ${vignette(W, H, p.primary, 0.06)}
      `;
      break;
    }
    case 'photo-band':
    default: {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect x="0" y="0" width="${W}" height="${H * 0.34}" fill="${p.primary}" opacity="0.12"/>
        <line x1="0" y1="${H * 0.34}" x2="${W}" y2="${H * 0.34}" stroke="${p.accent}" stroke-width="4"/>
        <rect x="${m}" y="${H * 0.38}" width="${W - m * 2}" height="${H * 0.58}" fill="none" stroke="${p.primary}" stroke-width="1.2" opacity="0.3"/>
        <g opacity="0.55">${guilloche(W * 0.5, H * 0.64, short * 0.22, p.secondary, 0.09)}</g>
      `;
      break;
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${inner}</svg>`;
  return encodeSvg(svg);
}

/* ══════════════════════════════════════════════════════════════
   SEAL / MEDALI
   ══════════════════════════════════════════════════════════════ */

export function buildSealArt(kind: SealKind, p: ProPalette, seed = ''): string {
  const S = 400;
  const c = S / 2;
  const gold = p.accent;
  const goldDeep = p.accentDeep;
  let inner = '';

  const laurel = (rotate: number) => `
    <g transform="translate(${c},${c}) rotate(${rotate})">
      ${Array.from({ length: 7 }, (_, i) => {
        const a = -60 + i * 13;
        const r = S * 0.33;
        const x = r * Math.cos((a * Math.PI) / 180);
        const y = r * Math.sin((a * Math.PI) / 180);
        return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${a + 90})"><ellipse cx="0" cy="0" rx="${S * 0.032}" ry="${S * 0.058}" fill="${gold}" opacity="${0.95 - i * 0.04}"/></g>`;
      }).join('')}
      <path d="M${S * 0.33 * Math.cos(-1.05)},${S * 0.33 * Math.sin(-1.05)} A${S * 0.33},${S * 0.33} 0 0 1 ${S * 0.33 * Math.cos(0.35)},${S * 0.33 * Math.sin(0.35)}" fill="none" stroke="${gold}" stroke-width="3"/>
    </g>`;

  switch (kind) {
    case 'wax': {
      inner = `
        <circle cx="${c}" cy="${c}" r="${S * 0.44}" fill="${goldDeep}" opacity="0.9"/>
        <circle cx="${c}" cy="${c}" r="${S * 0.44}" fill="none" stroke="${gold}" stroke-width="3"/>
        <circle cx="${c}" cy="${c}" r="${S * 0.36}" fill="none" stroke="${p.paper}" stroke-width="1.4" stroke-dasharray="5 4" opacity="0.7"/>
        ${star8(c, c, S * 0.16, p.paper, 0.9)}
        <circle cx="${c}" cy="${c}" r="${S * 0.2}" fill="none" stroke="${p.paper}" stroke-width="1.6" opacity="0.8"/>
      `;
      break;
    }
    case 'badge': {
      inner = `
        <polygon points="${Array.from({ length: 6 }, (_, i) => {
          const a = (i * Math.PI) / 3 - Math.PI / 2;
          return `${(c + S * 0.44 * Math.cos(a)).toFixed(1)},${(c + S * 0.44 * Math.sin(a)).toFixed(1)}`;
        }).join(' ')}" fill="${p.primary}" stroke="${gold}" stroke-width="5"/>
        <circle cx="${c}" cy="${c}" r="${S * 0.3}" fill="none" stroke="${gold}" stroke-width="2"/>
        ${star8(c, c, S * 0.15, gold)}
      `;
      break;
    }
    case 'starburst': {
      const pts: string[] = [];
      for (let i = 0; i < 48; i += 1) {
        const r = i % 2 === 0 ? S * 0.46 : S * 0.38;
        const a = (i * Math.PI) / 24 - Math.PI / 2;
        pts.push(`${(c + r * Math.cos(a)).toFixed(1)},${(c + r * Math.sin(a)).toFixed(1)}`);
      }
      inner = `
        <polygon points="${pts.join(' ')}" fill="${gold}"/>
        <circle cx="${c}" cy="${c}" r="${S * 0.34}" fill="${p.paper}"/>
        <circle cx="${c}" cy="${c}" r="${S * 0.31}" fill="none" stroke="${goldDeep}" stroke-width="2"/>
        ${star8(c, c, S * 0.14, goldDeep)}
      `;
      break;
    }
    case 'rosette-ribbon': {
      const pts: string[] = [];
      for (let i = 0; i < 40; i += 1) {
        const r = i % 2 === 0 ? S * 0.36 : S * 0.31;
        const a = (i * Math.PI) / 20 - Math.PI / 2;
        pts.push(`${(c + r * Math.cos(a)).toFixed(1)},${(S * 0.4 + r * Math.sin(a)).toFixed(1)}`);
      }
      inner = `
        <defs>
          <linearGradient id="rosFoil" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${goldDeep}"/>
            <stop offset="40%" stop-color="${gold}"/>
            <stop offset="58%" stop-color="#FFF2C2"/>
            <stop offset="100%" stop-color="${goldDeep}"/>
          </linearGradient>
        </defs>
        <!-- Twin hanging notched ribbon tails -->
        <polygon points="${c - 54},${S * 0.52} ${c - 10},${S * 0.52} ${c - 22},${S * 0.96} ${c - 44},${S * 0.85} ${c - 72},${S * 0.96}" fill="${p.primary}" stroke="${gold}" stroke-width="3"/>
        <polygon points="${c + 10},${S * 0.52} ${c + 54},${S * 0.52} ${c + 72},${S * 0.96} ${c + 44},${S * 0.85} ${c + 22},${S * 0.96}" fill="${p.secondary}" stroke="${gold}" stroke-width="3"/>
        <!-- Scalloped metallic gold rosette -->
        <polygon points="${pts.join(' ')}" fill="url(#rosFoil)" stroke="${goldDeep}" stroke-width="2"/>
        <circle cx="${c}" cy="${S * 0.4}" r="${S * 0.25}" fill="${p.primary}" stroke="#FFF2C2" stroke-width="2.5"/>
        <circle cx="${c}" cy="${S * 0.4}" r="${S * 0.21}" fill="none" stroke="${gold}" stroke-width="1.5" stroke-dasharray="4 3"/>
        ${star8(c, S * 0.4, S * 0.12, '#FFF2C2')}
      `;
      break;
    }
    case 'monogram':
    default: {
      inner = `
        <circle cx="${c}" cy="${c}" r="${S * 0.45}" fill="none" stroke="${gold}" stroke-width="6"/>
        <circle cx="${c}" cy="${c}" r="${S * 0.41}" fill="none" stroke="${gold}" stroke-width="1.4" opacity="0.7"/>
        <circle cx="${c}" cy="${c}" r="${S * 0.33}" fill="${p.paper}" stroke="${gold}" stroke-width="1.2"/>
        ${laurel(0)}
        ${star8(c, c, S * 0.11, gold)}
        <circle cx="${c}" cy="${c}" r="${S * 0.16}" fill="none" stroke="${goldDeep}" stroke-width="1" stroke-dasharray="3 3"/>
      `;
      break;
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">${inner}</svg>`;
  return encodeSvg(svg);
}

/* ══════════════════════════════════════════════════════════════
   ARTWORK FLYER / POSTER
   ══════════════════════════════════════════════════════════════ */

export type FlyerArtKind =
  | 'photo-hero'
  | 'type-poster'
  | 'swiss-minimal'
  | 'gradient-glow'
  | 'riso'
  | 'neon-night'
  | 'menu'
  | 'sale-burst'
  | 'corporate-band'
  | 'education'
  | 'beauty'
  | 'property'
  | 'concert'
  | 'bazaar';

export function buildFlyerArt(kind: FlyerArtKind, p: ProPalette, wMm: number, hMm: number, seed = ''): string {
  const { W, H } = canvasBox(wMm, hMm);
  const short = Math.min(W, H);
  let inner = '';

  switch (kind) {
    case 'type-poster': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.primary}"/>
        ${decoFan(W * 0.5, H * 0.92, short * 0.8, p.accent, 200, 340, 14, 0.12)}
        <rect x="${W * 0.08}" y="${H * 0.08}" width="${W * 0.84}" height="2" fill="${p.accent}" opacity="0.7"/>
        <rect x="${W * 0.08}" y="${H * 0.08}" width="2" height="${H * 0.1}" fill="${p.accent}" opacity="0.7"/>
        <g opacity="0.14">${guilloche(W * 0.5, H * 0.55, short * 0.42, '#FFFFFF', 0.5)}</g>
      `;
      break;
    }
    case 'swiss-minimal': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <g stroke="${p.ink}" stroke-width="1" opacity="0.1">
          ${Array.from({ length: 4 }, (_, i) => `<line x1="${(W / 4) * (i + 1)}" y1="0" x2="${(W / 4) * (i + 1)}" y2="${H}"/>`).join('')}
        </g>
        <rect x="0" y="0" width="${W}" height="${H * 0.03}" fill="${p.primary}"/>
        <circle cx="${W * 0.82}" cy="${H * 0.2}" r="${short * 0.1}" fill="${p.accent}" opacity="0.9"/>
        <rect x="${W * 0.08}" y="${H * 0.9}" width="${W * 0.3}" height="3" fill="${p.ink}"/>
      `;
      break;
    }
    case 'gradient-glow': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <defs>
          <radialGradient id="fg1" cx="20%" cy="10%" r="70%"><stop offset="0%" stop-color="${p.accent}" stop-opacity="0.85"/><stop offset="100%" stop-color="${p.accent}" stop-opacity="0"/></radialGradient>
          <radialGradient id="fg2" cx="90%" cy="60%" r="60%"><stop offset="0%" stop-color="${p.secondary}" stop-opacity="0.7"/><stop offset="100%" stop-color="${p.secondary}" stop-opacity="0"/></radialGradient>
          <radialGradient id="fg3" cx="40%" cy="95%" r="55%"><stop offset="0%" stop-color="${p.primary}" stop-opacity="0.55"/><stop offset="100%" stop-color="${p.primary}" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="${W}" height="${H}" fill="url(#fg1)"/>
        <rect width="${W}" height="${H}" fill="url(#fg2)"/>
        <rect width="${W}" height="${H}" fill="url(#fg3)"/>
        <circle cx="${W * 0.5}" cy="${H * 0.42}" r="${short * 0.36}" fill="none" stroke="#FFFFFF" stroke-width="1.4" opacity="0.4"/>
      `;
      break;
    }
    case 'riso': {
      const dots: string[] = [];
      for (let i = 0; i < 400; i += 1) {
        const x = rnd(seed, i * 2) * W;
        const y = rnd(seed, i * 2 + 1) * H;
        const r = 1 + rnd(seed, i + 999) * 2.6;
        dots.push(`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="${p.secondary}" opacity="${(0.08 + rnd(seed, i + 77) * 0.12).toFixed(2)}"/>`);
      }
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        ${dots.join('')}
        <circle cx="${W * 0.3}" cy="${H * 0.25}" r="${short * 0.24}" fill="${p.accent}" opacity="0.55" style="mix-blend-mode:multiply"/>
        <circle cx="${W * 0.62}" cy="${H * 0.3}" r="${short * 0.2}" fill="${p.primary}" opacity="0.35" style="mix-blend-mode:multiply"/>
        <rect x="${W * 0.06}" y="${H * 0.06}" width="${W * 0.88}" height="${H * 0.88}" fill="none" stroke="${p.primary}" stroke-width="2" opacity="0.5"/>
      `;
      break;
    }
    case 'neon-night': {
      inner = `
        <rect width="${W}" height="${H}" fill="#0A0B10"/>
        <defs>
          <radialGradient id="ng" cx="50%" cy="30%" r="65%"><stop offset="0%" stop-color="${p.accent}" stop-opacity="0.42"/><stop offset="100%" stop-color="${p.accent}" stop-opacity="0"/></radialGradient>
          <filter id="blur2"><feGaussianBlur stdDeviation="18"/></filter>
        </defs>
        <rect width="${W}" height="${H}" fill="url(#ng)"/>
        <g filter="url(#blur2)" opacity="0.55">
          <circle cx="${W * 0.2}" cy="${H * 0.72}" r="${short * 0.16}" fill="${p.secondary}"/>
          <circle cx="${W * 0.82}" cy="${H * 0.82}" r="${short * 0.12}" fill="${p.accent}"/>
        </g>
        <g stroke="#FFFFFF" stroke-width="0.7" opacity="0.18">
          ${Array.from({ length: 5 }, (_, i) => `<line x1="0" y1="${H * (0.55 + i * 0.02)}" x2="${W}" y2="${H * (0.55 + i * 0.02)}"/>`).join('')}
        </g>
      `;
      break;
    }
    case 'menu': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect x="${W * 0.05}" y="${H * 0.03}" width="${W * 0.9}" height="${H * 0.94}" fill="none" stroke="${p.secondary}" stroke-width="1.5" opacity="0.5"/>
        <circle cx="${W * 0.5}" cy="${H * 0.2}" r="${short * 0.22}" fill="${p.primary}" opacity="0.08"/>
        <g opacity="0.5">${leafSpray(W * 0.08, H * 0.55, short / 420, -14, p.secondary, p.accent)}</g>
        <g opacity="0.5">${leafSpray(W * 0.92, H * 0.5, short / 420, 194, p.secondary, p.accent)}</g>
      `;
      break;
    }
    case 'sale-burst': {
      const pts: string[] = [];
      for (let i = 0; i < 40; i += 1) {
        const r = i % 2 === 0 ? short * 0.3 : short * 0.22;
        const a = (i * Math.PI) / 20 - Math.PI / 2;
        pts.push(`${(W * 0.78 + r * Math.cos(a)).toFixed(1)},${(H * 0.16 + r * Math.sin(a)).toFixed(1)}`);
      }
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect x="0" y="0" width="${W}" height="${H}" fill="none"/>
        <polygon points="0,0 ${W * 0.66},0 ${W * 0.3},${H * 0.42} 0,${H * 0.62}" fill="${p.primary}" opacity="0.95"/>
        <polygon points="${W},${H} ${W * 0.34},${H} ${W * 0.7},${H * 0.58} ${W},${H * 0.38}" fill="${p.secondary}" opacity="0.9"/>
        <polygon points="${pts.join(' ')}" fill="${p.accent}" opacity="0.95"/>
        <rect x="${W * 0.06}" y="${H * 0.06}" width="${W * 0.88}" height="${H * 0.88}" fill="none" stroke="${p.primary}" stroke-width="2" stroke-dasharray="10 8" opacity="0.4"/>
      `;
      break;
    }
    case 'corporate-band': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect x="0" y="0" width="${W}" height="${H * 0.42}" fill="${p.primary}"/>
        ${decoFan(W * 0.5, H * 0.42, short * 0.5, p.accent, 200, 340, 12, 0.18)}
        <rect x="0" y="${H * 0.42}" width="${W}" height="8" fill="${p.accent}"/>
        <g stroke="${p.primary}" stroke-width="0.8" opacity="0.14">
          ${Array.from({ length: 6 }, (_, i) => `<line x1="${W * 0.08}" y1="${H * (0.55 + i * 0.06)}" x2="${W * 0.92}" y2="${H * (0.55 + i * 0.06)}"/>`).join('')}
        </g>
      `;
      break;
    }
    case 'education': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect x="0" y="0" width="${W}" height="${H * 0.06}" fill="${p.primary}"/>
        <circle cx="${W * 0.86}" cy="${H * 0.12}" r="${short * 0.12}" fill="${p.accent}" opacity="0.35"/>
        <path d="M0,${H * 0.72} Q${W * 0.3},${H * 0.62} ${W * 0.55},${H * 0.74} T${W},${H * 0.68} L${W},${H} L0,${H} Z" fill="${p.secondary}" opacity="0.12"/>
        <rect x="${W * 0.08}" y="${H * 0.9}" width="${W * 0.84}" height="1.6" fill="${p.primary}" opacity="0.3"/>
      `;
      break;
    }
    case 'beauty': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <defs>
          <radialGradient id="bg1" cx="70%" cy="18%" r="60%"><stop offset="0%" stop-color="${p.accent}" stop-opacity="0.55"/><stop offset="100%" stop-color="${p.accent}" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="${W}" height="${H}" fill="url(#bg1)"/>
        <circle cx="${W * 0.5}" cy="${H * 0.34}" r="${short * 0.34}" fill="${p.secondary}" opacity="0.12"/>
        <circle cx="${W * 0.5}" cy="${H * 0.34}" r="${short * 0.27}" fill="none" stroke="${p.primary}" stroke-width="1" opacity="0.3"/>
        <path d="M${W * 0.1},${H * 0.86} q${W * 0.4},${-H * 0.06} ${W * 0.8},0" fill="none" stroke="${p.primary}" stroke-width="1.2" opacity="0.25"/>
      `;
      break;
    }
    case 'property': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect x="0" y="0" width="${W}" height="${H}" fill="${p.primary}" opacity="0.06"/>
        <g opacity="0.16">
          ${Array.from({ length: 9 }, (_, i) => `<rect x="${W * 0.1 + (i % 3) * W * 0.27}" y="${H * 0.1 + Math.floor(i / 3) * H * 0.09}" width="${W * 0.2}" height="${H * 0.06}" fill="${p.primary}"/>`).join('')}
        </g>
        <rect x="0" y="${H * 0.58}" width="${W}" height="${H * 0.42}" fill="${p.secondary}" opacity="0.12"/>
        <line x1="${W * 0.08}" y1="${H * 0.58}" x2="${W * 0.92}" y2="${H * 0.58}" stroke="${p.accent}" stroke-width="3"/>
      `;
      break;
    }
    case 'concert': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.primary}"/>
        <defs>
          <linearGradient id="cg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${p.accent}" stop-opacity="0.55"/>
            <stop offset="100%" stop-color="${p.secondary}" stop-opacity="0.1"/>
          </linearGradient>
        </defs>
        <rect width="${W}" height="${H}" fill="url(#cg)"/>
        ${decoFan(W * 0.5, H * 0.1, short * 0.9, '#FFFFFF', 40, 140, 16, 0.06)}
        <g stroke="${p.accent}" stroke-width="2" opacity="0.5">
          <path d="M${W * 0.08},${H * 0.86} l${W * 0.84},0"/>
        </g>
      `;
      break;
    }
    case 'bazaar':
    case 'photo-hero':
    default: {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect x="0" y="0" width="${W}" height="${H * 0.5}" fill="${p.primary}" opacity="0.12"/>
        <g opacity="0.9">
          <rect x="0" y="${H * 0.5}" width="${W}" height="6" fill="${p.accent}"/>
        </g>
        <g opacity="0.3">${guilloche(W * 0.5, H * 0.78, short * 0.18, p.secondary, 0.07)}</g>
      `;
      break;
    }
  }

  return encodeSvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${inner}</svg>`);
}

/* ══════════════════════════════════════════════════════════════
   ARTWORK BANNER
   ══════════════════════════════════════════════════════════════ */

export type BannerArtKind =
  | 'hero-photo'
  | 'diagonal'
  | 'big-type'
  | 'mosaic'
  | 'mesh'
  | 'retail'
  | 'stage'
  | 'corporate'
  | 'nature'
  | 'ramadhan';

export function buildBannerArt(kind: BannerArtKind, p: ProPalette, wMm: number, hMm: number, seed = ''): string {
  const { W, H } = canvasBox(wMm, hMm);
  const short = Math.min(W, H);
  let inner = '';

  switch (kind) {
    case 'diagonal': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <polygon points="0,0 ${W},0 ${W},${H * 0.62} 0,${H * 0.42}" fill="${p.primary}"/>
        <polygon points="0,${H * 0.62} ${W},${H * 0.42} ${W},${H * 0.5} 0,${H * 0.7}" fill="${p.accent}" opacity="0.9"/>
        <g opacity="0.12">${decoFan(W * 0.5, 0, short * 0.6, '#FFFFFF', 20, 160, 12, 0.5)}</g>
      `;
      break;
    }
    case 'big-type': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.primary}"/>
        <g opacity="0.14">${guilloche(W * 0.5, H * 0.3, short * 0.5, gold2(p), 0.5)}</g>
        <rect x="${W * 0.06}" y="${H * 0.06}" width="${W * 0.88}" height="${H * 0.88}" fill="none" stroke="${p.accent}" stroke-width="2" opacity="0.6"/>
        <rect x="${W * 0.06}" y="${H * 0.78}" width="${W * 0.3}" height="${H * 0.012}" fill="${p.accent}"/>
      `;
      break;
    }
    case 'mosaic': {
      const tiles: string[] = [];
      for (let i = 0; i < 12; i += 1) {
        const x = rnd(seed + kind, i) * 0.8 * W;
        const y = rnd(seed + kind, i + 40) * 0.86 * H;
        const s = short * (0.08 + rnd(seed + kind, i + 80) * 0.16);
        tiles.push(`<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${s.toFixed(0)}" height="${s.toFixed(0)}" fill="${i % 3 === 0 ? p.accent : p.secondary}" opacity="${(0.12 + rnd(seed, i) * 0.2).toFixed(2)}"/>`);
      }
      inner = `<rect width="${W}" height="${H}" fill="${p.paper}"/>${tiles.join('')}
        <rect x="${W * 0.04}" y="${H * 0.04}" width="${W * 0.92}" height="${H * 0.92}" fill="none" stroke="${p.primary}" stroke-width="1.4" opacity="0.35"/>`;
      break;
    }
    case 'mesh': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <defs>
          <radialGradient id="b1" cx="15%" cy="10%" r="70%"><stop offset="0%" stop-color="${p.accent}" stop-opacity="0.8"/><stop offset="100%" stop-color="${p.accent}" stop-opacity="0"/></radialGradient>
          <radialGradient id="b2" cx="85%" cy="80%" r="70%"><stop offset="0%" stop-color="${p.primary}" stop-opacity="0.6"/><stop offset="100%" stop-color="${p.primary}" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="${W}" height="${H}" fill="url(#b1)"/>
        <rect width="${W}" height="${H}" fill="url(#b2)"/>
      `;
      break;
    }
    case 'retail': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect x="0" y="0" width="${W * 0.34}" height="${H}" fill="${p.primary}"/>
        <polygon points="${W * 0.34},0 ${W * 0.44},0 ${W * 0.34},${H * 0.16}" fill="${p.accent}"/>
        <circle cx="${W * 0.72}" cy="${H * 0.34}" r="${short * 0.18}" fill="${p.accent}" opacity="0.85"/>
        <path d="M${W * 0.55},${H * 0.7} l${W * 0.38},0" stroke="${p.primary}" stroke-width="4"/>
      `;
      break;
    }
    case 'stage': {
      inner = `
        <rect width="${W}" height="${H}" fill="#0C0D11"/>
        <defs>
          <linearGradient id="stg" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="${p.accent}" stop-opacity="0.55"/>
            <stop offset="70%" stop-color="${p.accent}" stop-opacity="0.05"/>
            <stop offset="100%" stop-color="#000000" stop-opacity="0.6"/>
          </linearGradient>
        </defs>
        <rect width="${W}" height="${H}" fill="url(#stg)"/>
        ${decoFan(W * 0.5, -H * 0.05, short * 1.2, '#FFFFFF', 35, 145, 18, 0.045)}
      `;
      break;
    }
    case 'corporate': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect x="0" y="0" width="${W}" height="${H * 0.22}" fill="${p.primary}"/>
        <rect x="0" y="${H * 0.22}" width="${W}" height="${H * 0.01}" fill="${p.accent}"/>
        <g opacity="0.15">${islamicPatternInline(p.primary)}</g>
        <rect x="0" y="${H * 0.86}" width="${W}" height="${H * 0.14}" fill="${p.primary}" opacity="0.08"/>
      `;
      break;
    }
    case 'nature': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect x="0" y="0" width="${W}" height="${H * 0.55}" fill="${p.secondary}" opacity="0.16"/>
        <path d="M0,${H * 0.55} q${W * 0.22},${-H * 0.1} ${W * 0.48},${H * 0.02} t${W * 0.52},${-H * 0.01} L${W},${H} L0,${H} Z" fill="${p.primary}" opacity="0.14"/>
        <g opacity="0.5">${leafSpray(W * 0.06, H * 0.5, short / 500, 12, p.primary, p.secondary)}</g>
        <g opacity="0.4">${leafSpray(W * 0.95, H * 0.55, short / 520, 190, p.primary, p.secondary)}</g>
      `;
      break;
    }
    case 'ramadhan': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.primary}"/>
        <defs>${islamicPattern('rp', p.accent, 0.2, 70)}</defs>
        <rect width="${W}" height="${H}" fill="url(#rp)" opacity="0.7"/>
        <path d="M${W * 0.78},${H * 0.14} a${short * 0.09},${short * 0.09} 0 1 0 ${short * 0.03},${short * 0.18} a${short * 0.08},${short * 0.08} 0 1 1 ${-short * 0.03},${-short * 0.18}" fill="${p.accent}" opacity="0.9"/>
        <rect x="${W * 0.05}" y="${H * 0.05}" width="${W * 0.9}" height="${H * 0.9}" fill="none" stroke="${p.accent}" stroke-width="2" opacity="0.5"/>
      `;
      break;
    }
    case 'hero-photo':
    default: {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect x="0" y="0" width="${W}" height="${H * 0.62}" fill="${p.primary}" opacity="0.1"/>
        <rect x="0" y="${H * 0.86}" width="${W}" height="${H * 0.14}" fill="${p.primary}"/>
      `;
      break;
    }
  }

  return encodeSvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${inner}</svg>`);
}

function gold2(p: ProPalette): string {
  return p.accent;
}

function islamicPatternInline(color: string): string {
  const cell = 80;
  return `<pattern id="ipi" width="${cell}" height="${cell}" patternUnits="userSpaceOnUse">
    <g stroke="${color}" stroke-width="1" fill="none" opacity="0.5">
      <path d="M${cell / 2},4 L${cell - 4},${cell / 2} L${cell / 2},${cell - 4} L4,${cell / 2} Z"/>
    </g>
  </pattern><rect width="100%" height="100%" fill="url(#ipi)"/>`;
}

/* ══════════════════════════════════════════════════════════════
   ARTWORK KALENDER
   ══════════════════════════════════════════════════════════════ */

export type CalendarArtKind =
  | 'hero-top'
  | 'hero-bottom'
  | 'side-panel'
  | 'minimal-mono'
  | 'editorial'
  | 'botanical'
  | 'deco'
  | 'grid-clean'
  | 'photo-full'
  | 'classic';

export function buildCalendarArt(
  kind: CalendarArtKind,
  p: ProPalette,
  wMm: number,
  hMm: number,
  year: number,
  seed = ''
): string {
  const { W, H } = canvasBox(wMm, hMm);
  const short = Math.min(W, H);
  let inner = '';

  switch (kind) {
    case 'hero-top': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect x="0" y="0" width="${W}" height="${H * 0.46}" fill="${p.primary}"/>
        ${decoFan(W * 0.5, H * 0.46, short * 0.42, p.accent, 200, 340, 12, 0.07)}
        <rect x="0" y="${H * 0.46}" width="${W}" height="7" fill="${p.accent}"/>
        <rect x="${W * 0.06}" y="${H * 0.5}" width="${W * 0.88}" height="${H * 0.44}" fill="none" stroke="${p.primary}" stroke-width="1" opacity="0.2"/>
      `;
      break;
    }
    case 'hero-bottom': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect x="0" y="${H * 0.62}" width="${W}" height="${H * 0.38}" fill="${p.primary}"/>
        <rect x="0" y="${H * 0.615}" width="${W}" height="6" fill="${p.accent}"/>
      `;
      break;
    }
    case 'side-panel': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect x="0" y="0" width="${W * 0.3}" height="${H}" fill="${p.primary}"/>
        <rect x="${W * 0.3}" y="0" width="6" height="${H}" fill="${p.accent}"/>
        <circle cx="${W * 0.15}" cy="${H * 0.16}" r="${short * 0.06}" fill="none" stroke="${p.accent}" stroke-width="2"/>
      `;
      break;
    }
    case 'minimal-mono': {
      inner = `
        <rect width="${W}" height="${H}" fill="#FFFFFF"/>
        <g stroke="${p.ink}" stroke-width="0.9" opacity="0.14">
          ${Array.from({ length: 6 }, (_, i) => `<line x1="0" y1="${(H / 6) * (i + 1)}" x2="${W}" y2="${(H / 6) * (i + 1)}"/>`).join('')}
        </g>
        <rect x="${W * 0.07}" y="${H * 0.06}" width="${W * 0.008}" height="${H * 0.2}" fill="${p.ink}"/>
      `;
      break;
    }
    case 'editorial': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect x="${W * 0.62}" y="0" width="${W * 0.38}" height="${H}" fill="${p.secondary}" opacity="0.12"/>
        <rect x="${W * 0.06}" y="${H * 0.06}" width="${W * 0.88}" height="1.5" fill="${p.ink}" opacity="0.35"/>
        <rect x="${W * 0.06}" y="${H * 0.94}" width="${W * 0.88}" height="1.5" fill="${p.ink}" opacity="0.35"/>
      `;
      break;
    }
    case 'botanical': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect x="${W * 0.04}" y="${H * 0.03}" width="${W * 0.92}" height="${H * 0.94}" fill="none" stroke="${p.secondary}" stroke-width="1.2" opacity="0.45"/>
        ${leafSpray(W * 0.07, H * 0.4, short / 400, 8, p.secondary, p.primary)}
        ${leafSpray(W * 0.93, H * 0.6, short / 400, 188, p.secondary, p.primary)}
      `;
      break;
    }
    case 'deco': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.primary}"/>
        <rect x="${W * 0.04}" y="${H * 0.03}" width="${W * 0.92}" height="${H * 0.94}" fill="${p.paper}"/>
        ${decoFan(W * 0.5, H * 0.03, short * 0.3, p.accent, 30, 150, 10, 0.5)}
        <g stroke="${p.accent}" stroke-width="2">
          <line x1="${W * 0.08}" y1="${H * 0.1}" x2="${W * 0.92}" y2="${H * 0.1}"/>
        </g>
      `;
      break;
    }
    case 'grid-clean': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect x="0" y="0" width="${W}" height="${H * 0.2}" fill="${p.primary}" opacity="0.07"/>
        <rect x="${W * 0.06}" y="${H * 0.03}" width="${W * 0.2}" height="${H * 0.008}" fill="${p.accent}"/>
      `;
      break;
    }
    case 'photo-full': {
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect width="${W}" height="${H}" fill="${p.primary}" opacity="0.06"/>
        <rect x="0" y="0" width="${W}" height="10" fill="${p.accent}"/>
        <rect x="0" y="${H - 10}" width="${W}" height="10" fill="${p.accent}"/>
      `;
      break;
    }
    case 'classic':
    default: {
      inner = `
        ${paperTexture(p.paper, 1)}
        <rect x="${W * 0.03}" y="${H * 0.02}" width="${W * 0.94}" height="${H * 0.96}" fill="none" stroke="${p.accent}" stroke-width="3"/>
        <rect x="${W * 0.037}" y="${H * 0.026}" width="${W * 0.926}" height="${H * 0.948}" fill="none" stroke="${p.secondary}" stroke-width="1"/>
        <rect x="0" y="0" width="${W}" height="${H * 0.24}" fill="${p.primary}"/>
        <rect x="0" y="${H * 0.24}" width="${W}" height="5" fill="${p.accent}"/>
      `;
      break;
    }
  }

  return encodeSvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${inner}</svg>`);
}

export { rnd as proRnd, hash as proHash, star8 as proStar8 };
