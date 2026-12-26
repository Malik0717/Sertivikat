/**
 * Royal Violet Collection Art Engine — 20 distinct vector certificate backgrounds
 * & 5 award seals inspired by the 10 reference styles supplied by the user,
 * rendered in refined purple/plum/lavender/amethyst palettes paired with gold,
 * rose-gold, champagne, and silver accents.
 *
 * Pure crisp SVG data-URLs (infinite DPI for 300 DPI print) with zero embedded text.
 */
import { encodeSvg, ProPalette } from './proArt';

export type RoyalVioletArtKind =
  | 'rv-ornate-vintage-border'
  | 'rv-deco-corner-frame'
  | 'rv-diamond-3d-flanks'
  | 'rv-isometric-cube-band'
  | 'rv-royal-dome-arch'
  | 'rv-mandala-corner-arch'
  | 'rv-zigzag-3d-ribbon'
  | 'rv-vertical-badge-stripe'
  | 'rv-academic-faceted-frame'
  | 'rv-guilloche-wave-frame'
  | 'rv-diagonal-silk-waves'
  | 'rv-dark-lattice-grid'
  | 'rv-editorial-split-bar'
  | 'rv-botanical-eucalyptus'
  | 'rv-watercolor-bloom'
  | 'rv-metallic-ribbon-cut'
  | 'rv-chevron-border-frame'
  | 'rv-starburst-corners'
  | 'rv-diagonal-corner-cut'
  | 'rv-prism-obsidian-corner';

export type RoyalVioletSealKind =
  | 'rv-seal-ribbon'
  | 'rv-seal-rosette'
  | 'rv-seal-star'
  | 'rv-seal-crest'
  | 'rv-seal-laurel';

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rnd(seed: string, i: number): number {
  return ((hash(`${seed}:${i}`) >>> 8) % 100000) / 100000;
}

function defs(p: ProPalette, w: number, h: number): string {
  return `
  <defs>
    <linearGradient id="rvG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${p.accentDeep}"/>
      <stop offset="32%" stop-color="${p.accent}"/>
      <stop offset="52%" stop-color="#F6E5B2"/>
      <stop offset="76%" stop-color="${p.accent}"/>
      <stop offset="100%" stop-color="${p.accentDeep}"/>
    </linearGradient>
    <linearGradient id="rvGV" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#F6E5B2"/>
      <stop offset="50%" stop-color="${p.accent}"/>
      <stop offset="100%" stop-color="${p.accentDeep}"/>
    </linearGradient>
    <linearGradient id="rvP" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${p.primary}"/>
      <stop offset="55%" stop-color="${p.secondary}"/>
      <stop offset="100%" stop-color="${p.primary}"/>
    </linearGradient>
    <linearGradient id="rvS" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0%" stop-color="${p.secondary}"/>
      <stop offset="100%" stop-color="${p.primary}"/>
    </linearGradient>
    <radialGradient id="rvGlow" cx="50%" cy="46%" r="58%">
      <stop offset="0%" stop-color="${p.secondary}" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="${p.paper}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="rvClip"><rect x="0" y="0" width="${w}" height="${h}"/></clipPath>
  </defs>`;
}

function cornerScroll(cx: number, cy: number, sx: number, sy: number, color: string): string {
  return `<g transform="translate(${cx},${cy}) scale(${sx},${sy})" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round">
    <path d="M0,0 L74,0 M0,0 L0,74"/>
    <path d="M12,12 L54,12 M12,12 L12,54" stroke-width="1.4" opacity="0.8"/>
    <path d="M18,18 Q40,6 48,26 Q26,34 18,18 Z" fill="${color}" fill-opacity="0.16" stroke-width="1.5"/>
    <path d="M4,26 C22,26 26,4 46,4" stroke-width="1.8"/>
    <path d="M26,4 C26,22 4,26 4,46" stroke-width="1.8"/>
    <circle cx="14" cy="14" r="3.5" fill="${color}"/>
  </g>`;
}

function leafCluster(cx: number, cy: number, rot: number, scale: number, p: ProPalette): string {
  const leaves: string[] = [];
  for (let i = 0; i < 6; i++) {
    const a = -65 + i * 24;
    const len = 36 + (i % 2) * 16;
    const col = i % 2 === 0 ? p.primary : p.secondary;
    leaves.push(
      `<g transform="rotate(${a})">
        <path d="M0,0 Q${len * 0.45},-12 ${len},0 Q${len * 0.45},12 0,0 Z" fill="${col}" fill-opacity="0.72"/>
        <path d="M0,0 L${len * 0.85},0" stroke="${p.accent}" stroke-width="0.9" opacity="0.55"/>
      </g>`
    );
  }
  return `<g transform="translate(${cx},${cy}) rotate(${rot}) scale(${scale})">${leaves.join('')}</g>`;
}

function starPolygon(cx: number, cy: number, outerR: number, innerR: number, points: number): string {
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / points - Math.PI / 2;
    pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
  }
  return pts.join(' ');
}

function mandalaRing(cx: number, cy: number, radius: number, petals: number, color: string): string {
  const items: string[] = [];
  for (let i = 0; i < petals; i++) {
    const ang = (360 / petals) * i;
    items.push(
      `<g transform="translate(${cx},${cy}) rotate(${ang})">
        <path d="M0,${-radius * 0.35} Q${radius * 0.16},${-radius * 0.72} 0,${-radius} Q${-radius * 0.16},${-radius * 0.72} 0,${-radius * 0.35} Z"
          fill="${color}" fill-opacity="0.24" stroke="${color}" stroke-width="1.2"/>
      </g>`
    );
  }
  items.push(`<circle cx="${cx}" cy="${cy}" r="${radius * 0.34}" fill="none" stroke="${color}" stroke-width="1.5"/>`);
  items.push(`<circle cx="${cx}" cy="${cy}" r="${radius * 0.16}" fill="${color}" fill-opacity="0.5"/>`);
  return items.join('');
}

export function buildRoyalVioletArt(
  kind: RoyalVioletArtKind,
  w: number,
  h: number,
  p: ProPalette,
  seed: string
): string {
  const m = Math.round(Math.min(w, h) * 0.045);
  let body = `<rect width="${w}" height="${h}" fill="${p.paper}"/>`;

  if (p.isDark) {
    body += `<rect width="${w}" height="${h}" fill="url(#rvGlow)"/>`;
  }

  switch (kind) {
    case 'rv-ornate-vintage-border': {
      const step = 36;
      const topDots: string[] = [];
      for (let x = m + 42; x < w - m - 42; x += step) {
        topDots.push(`<polygon points="${x},${m - 2} ${x + 12},${m + 10} ${x},${m + 22} ${x - 12},${m + 10}" fill="none" stroke="${p.primary}" stroke-width="1.5"/>`);
        topDots.push(`<polygon points="${x},${h - m - 22} ${x + 12},${h - m - 10} ${x},${h - m + 2} ${x - 12},${h - m - 10}" fill="none" stroke="${p.primary}" stroke-width="1.5"/>`);
      }
      for (let y = m + 42; y < h - m - 42; y += step) {
        topDots.push(`<polygon points="${m - 2},${y} ${m + 10},${y - 12} ${m + 22},${y} ${m + 10},${y + 12}" fill="none" stroke="${p.primary}" stroke-width="1.5"/>`);
        topDots.push(`<polygon points="${w - m - 22},${y} ${w - m - 10},${y - 12} ${w - m + 2},${y} ${w - m - 10},${y + 12}" fill="none" stroke="${p.primary}" stroke-width="1.5"/>`);
      }
      body += `
        <rect x="${m - 10}" y="${m - 10}" width="${w - 2 * m + 20}" height="${h - 2 * m + 20}" fill="none" stroke="${p.primary}" stroke-width="3"/>
        <rect x="${m + 26}" y="${m + 26}" width="${w - 2 * m - 52}" height="${h - 2 * m - 52}" fill="none" stroke="url(#rvG)" stroke-width="2"/>
        ${topDots.join('')}
        ${cornerScroll(m, m, 1, 1, p.primary)}
        ${cornerScroll(w - m, m, -1, 1, p.primary)}
        ${cornerScroll(m, h - m, 1, -1, p.primary)}
        ${cornerScroll(w - m, h - m, -1, -1, p.primary)}
      `;
      break;
    }

    case 'rv-deco-corner-frame': {
      const bar = (x: number, y: number, sx: number, sy: number) => `
        <g transform="translate(${x},${y}) scale(${sx},${sy})" fill="none" stroke="url(#rvG)" stroke-width="3.2">
          <polyline points="0,120 0,0 120,0"/>
          <polyline points="14,104 14,14 104,14" stroke-width="2"/>
          <polyline points="28,88 28,28 88,28" stroke-width="1.5"/>
          <line x1="0" y1="52" x2="52" y2="0" stroke-width="1.8"/>
          <line x1="14" y1="74" x2="74" y2="14" stroke-width="1.2" opacity="0.8"/>
          <rect x="34" y="34" width="12" height="12" transform="rotate(45 40 40)" fill="url(#rvG)" stroke="none"/>
        </g>`;
      body += `
        <rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" stroke="url(#rvG)" stroke-width="1.4" opacity="0.75"/>
        <rect x="${m + 20}" y="${m + 20}" width="${w - 2 * m - 40}" height="${h - 2 * m - 40}" fill="none" stroke="url(#rvG)" stroke-width="1" opacity="0.5"/>
        ${bar(m - 4, m - 4, 1, 1)}
        ${bar(w - m + 4, m - 4, -1, 1)}
        ${bar(m - 4, h - m + 4, 1, -1)}
        ${bar(w - m + 4, h - m + 4, -1, -1)}
      `;
      break;
    }

    case 'rv-diamond-3d-flanks': {
      const cells: string[] = [];
      const size = 48;
      for (let y = -size; y < h + size; y += size) {
        for (let col = 0; col < 5; col++) {
          const xL = col * size * 0.72 - 12;
          const xR = w - xL;
          const shade = (col + Math.floor(y / size)) % 2 === 0 ? 0.85 : 0.45;
          cells.push(`<polygon points="${xL},${y} ${xL + size * 0.5},${y + size * 0.5} ${xL},${y + size} ${xL - size * 0.5},${y + size * 0.5}" fill="url(#rvG)" fill-opacity="${(shade * (1 - col * 0.16)).toFixed(2)}" stroke="${p.accentDeep}" stroke-width="1"/>`);
          cells.push(`<polygon points="${xR},${y} ${xR + size * 0.5},${y + size * 0.5} ${xR},${y + size} ${xR - size * 0.5},${y + size * 0.5}" fill="url(#rvG)" fill-opacity="${(shade * (1 - col * 0.16)).toFixed(2)}" stroke="${p.accentDeep}" stroke-width="1"/>`);
        }
      }
      body += `
        <g clip-path="url(#rvClip)">${cells.join('')}</g>
        <polygon points="${w * 0.2},0 ${w * 0.8},0 ${w * 0.9},${h * 0.5} ${w * 0.8},${h} ${w * 0.2},${h} ${w * 0.1},${h * 0.5}" fill="${p.paper}" stroke="url(#rvG)" stroke-width="3.2"/>
        <polygon points="${w * 0.215},${m * 0.6} ${w * 0.785},${m * 0.6} ${w * 0.88},${h * 0.5} ${w * 0.785},${h - m * 0.6} ${w * 0.215},${h - m * 0.6} ${w * 0.12},${h * 0.5}" fill="none" stroke="url(#rvG)" stroke-width="1.1" opacity="0.65"/>
      `;
      break;
    }

    case 'rv-isometric-cube-band': {
      const tiles: string[] = [];
      const s = 42;
      for (let row = -1; row < h / s + 2; row++) {
        for (let col = 0; col < 6; col++) {
          const cx = col * s * 0.95 + (row % 2) * (s * 0.48) - 20;
          const cy = row * s * 0.84;
          const alpha = Math.max(0.12, 0.88 - col * 0.15);
          tiles.push(`<polygon points="${cx},${cy - s * 0.48} ${cx + s * 0.44},${cy - s * 0.18} ${cx},${cy + s * 0.12} ${cx - s * 0.44},${cy - s * 0.18}" fill="${p.secondary}" fill-opacity="${alpha.toFixed(2)}"/>`);
          tiles.push(`<polygon points="${cx - s * 0.44},${cy - s * 0.18} ${cx},${cy + s * 0.12} ${cx},${cy + s * 0.52} ${cx - s * 0.44},${cy + s * 0.22}" fill="${p.primary}" fill-opacity="${alpha.toFixed(2)}"/>`);
          tiles.push(`<polygon points="${cx + s * 0.44},${cy - s * 0.18} ${cx},${cy + s * 0.12} ${cx},${cy + s * 0.52} ${cx + s * 0.44},${cy + s * 0.22}" fill="${p.accent}" fill-opacity="${(alpha * 0.62).toFixed(2)}"/>`);
        }
      }
      body += `
        <g clip-path="url(#rvClip)">
          ${tiles.join('')}
          <polygon points="${w * 0.18},0 ${w},0 ${w},${h} ${w * 0.18},${h} ${w * 0.34},${h * 0.5}" fill="${p.paper}"/>
          <polyline points="${w * 0.18},0 ${w * 0.34},${h * 0.5} ${w * 0.18},${h}" fill="none" stroke="url(#rvG)" stroke-width="5"/>
        </g>
        <rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" stroke="url(#rvG)" stroke-width="1.4" opacity="0.55"/>
      `;
      break;
    }

    case 'rv-royal-dome-arch': {
      body += `
        <rect x="0" y="0" width="${w}" height="${h}" fill="url(#rvP)"/>
        <path d="M${m},${h - m} L${m},${m + 78} Q${m},${m} ${m + 78},${m} L${w * 0.35},${m} Q${w * 0.5},${m - 12} ${w * 0.65},${m} L${w - m - 78},${m} Q${w - m},${m} ${w - m},${m + 78} L${w - m},${h - m} Z"
          fill="${p.paper}" stroke="url(#rvG)" stroke-width="9"/>
        <path d="M${m + 18},${h - m - 18} L${m + 18},${m + 86} Q${m + 18},${m + 18} ${m + 86},${m + 18} L${w - m - 86},${m + 18} Q${w - m - 18},${m + 18} ${w - m - 18},${m + 86} L${w - m - 18},${h - m - 18} Z"
          fill="none" stroke="url(#rvG)" stroke-width="2.2"/>
        ${cornerScroll(m + 24, m + 24, 0.72, 0.72, p.accent)}
        ${cornerScroll(w - m - 24, m + 24, -0.72, 0.72, p.accent)}
        ${cornerScroll(m + 24, h - m - 24, 0.72, -0.72, p.accent)}
        ${cornerScroll(w - m - 24, h - m - 24, -0.72, -0.72, p.accent)}
      `;
      break;
    }

    case 'rv-mandala-corner-arch': {
      body += `
        <rect width="${w}" height="${h}" fill="url(#rvP)"/>
        <g clip-path="url(#rvClip)">
          ${mandalaRing(0, 0, Math.min(w, h) * 0.38, 16, p.accent)}
          ${mandalaRing(w, 0, Math.min(w, h) * 0.38, 16, p.accent)}
          ${mandalaRing(0, h, Math.min(w, h) * 0.32, 12, p.accent)}
          ${mandalaRing(w, h, Math.min(w, h) * 0.32, 12, p.accent)}
          <path d="M${w * 0.14},${h} L${w * 0.14},${h * 0.24} Q${w * 0.14},${h * 0.08} ${w * 0.32},${h * 0.08} L${w * 0.68},${h * 0.08} Q${w * 0.86},${h * 0.08} ${w * 0.86},${h * 0.24} L${w * 0.86},${h} Z"
            fill="${p.paper}" stroke="url(#rvG)" stroke-width="6"/>
        </g>
        <path d="M${w * 0.165},${h - m} L${w * 0.165},${h * 0.25} Q${w * 0.165},${h * 0.11} ${w * 0.32},${h * 0.11} L${w * 0.68},${h * 0.11} Q${w * 0.835},${h * 0.11} ${w * 0.835},${h * 0.25} L${w * 0.835},${h - m}"
          fill="none" stroke="url(#rvG)" stroke-width="1.6"/>
      `;
      break;
    }

    case 'rv-zigzag-3d-ribbon': {
      const segs = 7;
      const sh = h / segs;
      const zig: string[] = [];
      for (let i = 0; i < segs; i++) {
        const y0 = i * sh;
        const y1 = y0 + sh * 0.5;
        const y2 = y0 + sh;
        zig.push(`<polygon points="${w * 0.03},${y0} ${w * 0.13},${y0} ${w * 0.2},${y1} ${w * 0.1},${y1}" fill="url(#rvG)"/>`);
        zig.push(`<polygon points="${w * 0.1},${y1} ${w * 0.2},${y1} ${w * 0.13},${y2} ${w * 0.03},${y2}" fill="${p.accentDeep}"/>`);
      }
      body += `
        <g clip-path="url(#rvClip)">
          <rect x="0" y="0" width="${w * 0.18}" height="${h}" fill="${p.primary}" fill-opacity="0.28"/>
          ${zig.join('')}
          <path d="M${w * 0.22},0 L${w},0 L${w},${h} L${w * 0.22},${h} Z" fill="${p.paper}" fill-opacity="0.06"/>
          <line x1="${w * 0.225}" y1="0" x2="${w * 0.225}" y2="${h}" stroke="url(#rvG)" stroke-width="2.5"/>
          <rect x="${w * 0.03}" y="${h * 0.89}" width="${w * 0.94}" height="${h * 0.05}" fill="${p.primary}" fill-opacity="0.2"/>
        </g>
        <rect x="${m * 0.6}" y="${m * 0.6}" width="${w - m * 1.2}" height="${h - m * 1.2}" fill="none" stroke="url(#rvG)" stroke-width="1.5" opacity="0.65"/>
      `;
      break;
    }

    case 'rv-vertical-badge-stripe': {
      body += `
        <g clip-path="url(#rvClip)">
          <rect x="${w * 0.065}" y="0" width="${w * 0.08}" height="${h}" fill="url(#rvP)"/>
          <line x1="${w * 0.065}" y1="0" x2="${w * 0.065}" y2="${h}" stroke="url(#rvG)" stroke-width="4"/>
          <line x1="${w * 0.145}" y1="0" x2="${w * 0.145}" y2="${h}" stroke="url(#rvG)" stroke-width="4"/>
          <path d="M0,${h * 0.88} Q${w * 0.28},${h * 0.78} ${w * 0.56},${h * 0.89} T${w},${h * 0.82} L${w},${h} L0,${h} Z" fill="url(#rvS)" fill-opacity="0.95"/>
          <path d="M0,${h * 0.88} Q${w * 0.28},${h * 0.78} ${w * 0.56},${h * 0.89} T${w},${h * 0.82}" fill="none" stroke="url(#rvG)" stroke-width="5"/>
        </g>
        <rect x="${m * 0.6}" y="${m * 0.6}" width="${w - m * 1.2}" height="${h - m * 1.2}" fill="none" stroke="${p.primary}" stroke-width="1.5" opacity="0.45"/>
      `;
      break;
    }

    case 'rv-academic-faceted-frame': {
      body += `
        <g clip-path="url(#rvClip)">
          <polygon points="0,0 ${w * 0.28},0 0,${h * 0.34}" fill="${p.primary}"/>
          <polygon points="0,0 ${w * 0.18},0 0,${h * 0.2}" fill="url(#rvG)"/>
          <polygon points="${w},0 ${w * 0.72},0 ${w},${h * 0.34}" fill="${p.primary}"/>
          <polygon points="${w},0 ${w * 0.82},0 ${w},${h * 0.2}" fill="url(#rvG)"/>
          <polygon points="0,${h} ${w * 0.28},${h} 0,${h * 0.66}" fill="${p.primary}"/>
          <polygon points="0,${h} ${w * 0.16},${h} 0,${h * 0.8}" fill="${p.secondary}"/>
          <polygon points="${w},${h} ${w * 0.72},${h} ${w},${h * 0.66}" fill="${p.primary}"/>
          <polygon points="${w},${h} ${w * 0.84},${h} ${w},${h * 0.8}" fill="${p.secondary}"/>
          <polygon points="${w * 0.2},${m} ${w * 0.8},${m} ${w - m},${h * 0.24} ${w - m},${h * 0.76} ${w * 0.8},${h - m} ${w * 0.2},${h - m} ${m},${h * 0.76} ${m},${h * 0.24}" fill="none" stroke="url(#rvG)" stroke-width="3.5"/>
          <polygon points="${w * 0.215},${m + 12} ${w * 0.785},${m + 12} ${w - m - 12},${h * 0.25} ${w - m - 12},${h * 0.75} ${w * 0.785},${h - m - 12} ${w * 0.215},${h - m - 12} ${m + 12},${h * 0.75} ${m + 12},${h * 0.25}" fill="none" stroke="${p.primary}" stroke-width="1.2" opacity="0.5"/>
        </g>
      `;
      break;
    }

    case 'rv-guilloche-wave-frame': {
      const waves: string[] = [];
      for (let i = 0; i < 9; i++) {
        const off = i * 9;
        waves.push(`<path d="M0,${h * 0.16 + off} Q${w * 0.25},${off - 16} ${w * 0.5},${h * 0.12 + off * 0.6} T${w},${h * 0.14 + off}" fill="none" stroke="${i % 2 === 0 ? p.primary : p.accent}" stroke-width="1.2" opacity="0.38"/>`);
        waves.push(`<path d="M0,${h * 0.84 - off} Q${w * 0.25},${h - off + 16} ${w * 0.5},${h * 0.88 - off * 0.6} T${w},${h * 0.86 - off}" fill="none" stroke="${i % 2 === 0 ? p.secondary : p.accent}" stroke-width="1.2" opacity="0.38"/>`);
      }
      body += `
        <g clip-path="url(#rvClip)">${waves.join('')}</g>
        <rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" stroke="url(#rvG)" stroke-width="3"/>
        <rect x="${m + 12}" y="${m + 12}" width="${w - 2 * m - 24}" height="${h - 2 * m - 24}" fill="none" stroke="${p.primary}" stroke-width="1.1" opacity="0.55"/>
      `;
      break;
    }

    case 'rv-diagonal-silk-waves': {
      body += `
        <g clip-path="url(#rvClip)">
          <path d="M0,0 L${w * 0.48},0 C${w * 0.3},${h * 0.24} ${w * 0.14},${h * 0.28} 0,${h * 0.44} Z" fill="url(#rvP)"/>
          <path d="M0,${h * 0.38} C${w * 0.18},${h * 0.24} ${w * 0.34},${h * 0.22} ${w * 0.52},0" fill="none" stroke="url(#rvG)" stroke-width="8"/>
          <path d="M${w},${h} L${w * 0.52},${h} C${w * 0.7},${h * 0.76} ${w * 0.86},${h * 0.72} ${w},${h * 0.56} Z" fill="url(#rvS)"/>
          <path d="M${w},${h * 0.62} C${w * 0.82},${h * 0.76} ${w * 0.66},${h * 0.78} ${w * 0.48},${h}" fill="none" stroke="url(#rvG)" stroke-width="8"/>
          <circle cx="${w * 0.84}" cy="${h * 0.18}" r="${Math.min(w, h) * 0.12}" fill="${p.secondary}" fill-opacity="0.08"/>
        </g>
        <rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" stroke="${p.primary}" stroke-width="1.4" opacity="0.35"/>
      `;
      break;
    }

    case 'rv-dark-lattice-grid': {
      const cells: string[] = [];
      const r = 34;
      for (let row = -1; row < h / (r * 1.45) + 2; row++) {
        for (let col = -1; col < w / (r * 1.7) + 2; col++) {
          const cx = col * r * 1.7 + (row % 2) * r * 0.85;
          const cy = row * r * 1.45;
          cells.push(`<polygon points="${starPolygon(cx, cy, r * 0.78, r * 0.48, 8)}" fill="none" stroke="${p.secondary}" stroke-width="1.5" opacity="0.55"/>`);
        }
      }
      body += `
        <g clip-path="url(#rvClip)">${cells.join('')}</g>
        <rect x="${w * 0.08}" y="${h * 0.08}" width="${w * 0.84}" height="${h * 0.84}" rx="12" fill="${p.paper}" fill-opacity="0.93" stroke="url(#rvG)" stroke-width="4"/>
        <rect x="${w * 0.095}" y="${h * 0.1}" width="${w * 0.81}" height="${h * 0.8}" rx="8" fill="none" stroke="url(#rvG)" stroke-width="1.2" opacity="0.7"/>
      `;
      break;
    }

    case 'rv-editorial-split-bar': {
      body += `
        <rect x="0" y="0" width="${w * 0.17}" height="${h}" fill="url(#rvP)"/>
        <rect x="${w * 0.17}" y="0" width="8" height="${h}" fill="url(#rvG)"/>
        <rect x="${w * 0.21}" y="${m}" width="${w * 0.74}" height="4" fill="${p.accent}"/>
        <rect x="${w * 0.21}" y="${h - m - 4}" width="${w * 0.74}" height="4" fill="${p.primary}" fill-opacity="0.3"/>
        <circle cx="${w * 0.085}" cy="${h * 0.16}" r="24" fill="none" stroke="url(#rvG)" stroke-width="2.5"/>
        <circle cx="${w * 0.085}" cy="${h * 0.16}" r="12" fill="url(#rvG)"/>
        <line x1="${w * 0.085}" y1="${h * 0.26}" x2="${w * 0.085}" y2="${h * 0.88}" stroke="${p.accent}" stroke-width="1.5" opacity="0.5"/>
      `;
      break;
    }

    case 'rv-botanical-eucalyptus': {
      body += `
        <rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" stroke="${p.accent}" stroke-width="2.2"/>
        <rect x="${m + 10}" y="${m + 10}" width="${w - 2 * m - 20}" height="${h - 2 * m - 20}" fill="none" stroke="${p.primary}" stroke-width="1" opacity="0.45"/>
        ${leafCluster(m + 20, m + 20, 42, 1.35, p)}
        ${leafCluster(w - m - 20, m + 20, 132, 1.25, p)}
        ${leafCluster(m + 20, h - m - 20, -42, 1.3, p)}
        ${leafCluster(w - m - 20, h - m - 20, -135, 1.35, p)}
        <circle cx="${w * 0.5}" cy="${m}" r="5" fill="${p.accent}"/>
        <circle cx="${w * 0.5}" cy="${h - m}" r="5" fill="${p.accent}"/>
      `;
      break;
    }

    case 'rv-watercolor-bloom': {
      const blobs: string[] = [];
      for (let i = 0; i < 10; i++) {
        const right = i % 2 === 0;
        const cx = right ? w * (0.8 + rnd(seed, i) * 0.24) : w * (rnd(seed, i + 20) * 0.22 - 0.04);
        const cy = i < 5 ? h * (rnd(seed, i + 40) * 0.26) : h * (0.76 + rnd(seed, i + 60) * 0.26);
        const rx = Math.min(w, h) * (0.14 + rnd(seed, i + 80) * 0.14);
        const col = i % 3 === 0 ? p.primary : i % 3 === 1 ? p.secondary : p.accent;
        blobs.push(`<ellipse cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" rx="${rx.toFixed(0)}" ry="${(rx * 0.72).toFixed(0)}" fill="${col}" fill-opacity="${(0.14 + (i % 3) * 0.05).toFixed(2)}"/>`);
      }
      body += `
        <g clip-path="url(#rvClip)">${blobs.join('')}</g>
        <rect x="${m + 8}" y="${m + 8}" width="${w - 2 * m - 16}" height="${h - 2 * m - 16}" fill="none" stroke="url(#rvG)" stroke-width="2.4"/>
      `;
      break;
    }

    case 'rv-metallic-ribbon-cut': {
      body += `
        <g clip-path="url(#rvClip)">
          <path d="M0,${h * 0.72} C${w * 0.28},${h * 0.58} ${w * 0.62},${h * 0.92} ${w},${h * 0.66} L${w},${h} L0,${h} Z" fill="url(#rvP)"/>
          <path d="M0,${h * 0.76} C${w * 0.28},${h * 0.62} ${w * 0.62},${h * 0.96} ${w},${h * 0.7}" fill="none" stroke="url(#rvG)" stroke-width="7"/>
          <path d="M0,${h * 0.78} C${w * 0.28},${h * 0.64} ${w * 0.62},${h * 0.98} ${w},${h * 0.72} L${w},${h} L0,${h} Z" fill="${p.paper}" fill-opacity="0.12"/>
          <path d="M0,0 L${w},0 L${w},${h * 0.08} Q${w * 0.5},${h * 0.16} 0,${h * 0.08} Z" fill="url(#rvS)"/>
        </g>
        <rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" stroke="url(#rvG)" stroke-width="1.6" opacity="0.6"/>
      `;
      break;
    }

    case 'rv-chevron-border-frame': {
      const segs: string[] = [];
      const st = 32;
      for (let x = 0; x < w + st; x += st) {
        segs.push(`<polyline points="${x},${m + 14} ${x + st / 2},${m - 4} ${x + st},${m + 14}" fill="none" stroke="${p.primary}" stroke-width="4.2"/>`);
        segs.push(`<polyline points="${x},${h - m - 14} ${x + st / 2},${h - m + 4} ${x + st},${h - m - 14}" fill="none" stroke="${p.primary}" stroke-width="4.2"/>`);
      }
      for (let y = 0; y < h + st; y += st) {
        segs.push(`<polyline points="${m + 14},${y} ${m - 4},${y + st / 2} ${m + 14},${y + st}" fill="none" stroke="${p.secondary}" stroke-width="4.2"/>`);
        segs.push(`<polyline points="${w - m - 14},${y} ${w - m + 4},${y + st / 2} ${w - m - 14},${y + st}" fill="none" stroke="${p.secondary}" stroke-width="4.2"/>`);
      }
      body += `
        <g clip-path="url(#rvClip)">${segs.join('')}</g>
        <rect x="${m + 20}" y="${m + 20}" width="${w - 2 * m - 40}" height="${h - 2 * m - 40}" fill="${p.paper}" stroke="url(#rvG)" stroke-width="2.6"/>
      `;
      break;
    }

    case 'rv-starburst-corners': {
      const burst = (cx: number, cy: number, r: number, col: string) =>
        `<polygon points="${starPolygon(cx, cy, r, r * 0.42, 12)}" fill="${col}" fill-opacity="0.86" stroke="#FAF8F4" stroke-width="1.5"/>`;
      body += `
        <rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" stroke="${p.primary}" stroke-width="6"/>
        <rect x="${m + 14}" y="${m + 14}" width="${w - 2 * m - 28}" height="${h - 2 * m - 28}" fill="none" stroke="url(#rvG)" stroke-width="2"/>
        ${burst(m + 28, m + 28, 34, p.accent)}
        ${burst(w - m - 28, m + 28, 34, p.accent)}
        ${burst(m + 28, h - m - 28, 34, p.primary)}
        ${burst(w - m - 28, h - m - 28, 34, p.primary)}
        ${burst(m + 84, m + 22, 15, p.secondary)}
        ${burst(w - m - 84, m + 22, 15, p.secondary)}
        ${burst(m + 84, h - m - 22, 15, p.accentDeep)}
        ${burst(w - m - 84, h - m - 22, 15, p.accentDeep)}
      `;
      break;
    }

    case 'rv-diagonal-corner-cut': {
      body += `
        <g clip-path="url(#rvClip)">
          <rect x="0" y="0" width="${w}" height="${h}" fill="${p.primary}"/>
          <polygon points="${w * 0.14},0 ${w},0 ${w},${h * 0.86} ${w * 0.86},${h} 0,${h} 0,${h * 0.14}" fill="${p.paper}"/>
          <polygon points="${w * 0.145},0 ${w * 0.2},0 0,${h * 0.2} 0,${h * 0.145}" fill="url(#rvG)"/>
          <polygon points="${w},${h * 0.8} ${w},${h * 0.855} ${w * 0.855},${h} ${w * 0.8},${h}" fill="url(#rvG)"/>
          <rect x="${w - m - 16}" y="${m}" width="10" height="${h * 0.36}" fill="${p.secondary}" fill-opacity="0.85"/>
        </g>
        <rect x="${m + 14}" y="${m + 14}" width="${w - 2 * m - 28}" height="${h - 2 * m - 28}" fill="none" stroke="${p.primary}" stroke-width="1.2" opacity="0.35"/>
      `;
      break;
    }

    case 'rv-prism-obsidian-corner': {
      body += `
        <g clip-path="url(#rvClip)">
          <polygon points="0,0 ${w * 0.42},0 ${w * 0.18},${h * 0.46} 0,${h * 0.3}" fill="${p.secondary}" fill-opacity="0.72"/>
          <polygon points="0,0 ${w * 0.26},0 ${w * 0.12},${h * 0.28}" fill="url(#rvG)" fill-opacity="0.48"/>
          <polygon points="${w},${h} ${w * 0.58},${h} ${w * 0.82},${h * 0.54} ${w},${h * 0.7}" fill="${p.secondary}" fill-opacity="0.72"/>
          <polygon points="${w},${h} ${w * 0.74},${h} ${w * 0.88},${h * 0.72}" fill="url(#rvG)" fill-opacity="0.48"/>
          <polygon points="${w * 0.18},${h * 0.46} ${w * 0.26},${h * 0.62} 0,${h * 0.58} 0,${h * 0.3}" fill="${p.primary}" fill-opacity="0.5"/>
          <polygon points="${w * 0.82},${h * 0.54} ${w * 0.74},${h * 0.38} ${w},${h * 0.42} ${w},${h * 0.7}" fill="${p.primary}" fill-opacity="0.5"/>
        </g>
        <rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" stroke="url(#rvG)" stroke-width="2.4"/>
      `;
      break;
    }
  }

  return encodeSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${defs(p, w, h)}${body}</svg>`);
}

export function buildRoyalVioletSeal(kind: RoyalVioletSealKind, p: ProPalette): string {
  const s = 140;
  const cx = 70;
  const cy = 62;
  let body = '';

  switch (kind) {
    case 'rv-seal-ribbon':
      body = `
        <polygon points="48,74 36,132 56,118 68,132 70,78" fill="${p.primary}"/>
        <polygon points="92,74 104,132 84,118 72,132 70,78" fill="${p.secondary}"/>
        <polygon points="${starPolygon(cx, cy, 46, 38, 18)}" fill="url(#rvG)" stroke="${p.accentDeep}" stroke-width="2"/>
        <circle cx="${cx}" cy="${cy}" r="31" fill="${p.primary}" stroke="#F6E5B2" stroke-width="2"/>
        <circle cx="${cx}" cy="${cy}" r="24" fill="none" stroke="url(#rvG)" stroke-width="1.5" stroke-dasharray="3 2"/>
        <polygon points="${starPolygon(cx, cy, 12, 5, 5)}" fill="url(#rvG)"/>
      `;
      break;
    case 'rv-seal-rosette':
      body = `
        <polygon points="${starPolygon(cx, cy + 4, 52, 42, 22)}" fill="${p.primary}" stroke="url(#rvG)" stroke-width="2.5"/>
        <circle cx="${cx}" cy="${cy + 4}" r="36" fill="url(#rvG)"/>
        <circle cx="${cx}" cy="${cy + 4}" r="28" fill="${p.paper}"/>
        <polygon points="${starPolygon(cx, cy + 4, 17, 8, 8)}" fill="${p.secondary}"/>
      `;
      break;
    case 'rv-seal-star':
      body = `
        <polygon points="${starPolygon(cx, cy + 6, 52, 30, 8)}" fill="url(#rvG)" stroke="${p.accentDeep}" stroke-width="2"/>
        <circle cx="${cx}" cy="${cy + 6}" r="28" fill="${p.primary}" stroke="#F6E5B2" stroke-width="2.2"/>
        <polygon points="${starPolygon(cx, cy + 6, 13, 5.5, 5)}" fill="#F6E5B2"/>
      `;
      break;
    case 'rv-seal-crest':
      body = `
        <path d="M${cx},12 L112,28 L108,76 Q${cx},118 ${cx},124 Q${cx},118 32,76 L28,28 Z" fill="url(#rvP)" stroke="url(#rvG)" stroke-width="4.5"/>
        <path d="M${cx},22 L102,34 L99,74 Q${cx},108 ${cx},112 Q${cx},108 41,74 L38,34 Z" fill="none" stroke="#F6E5B2" stroke-width="1.6"/>
        <polygon points="${starPolygon(cx, 60, 18, 8, 5)}" fill="url(#rvG)"/>
      `;
      break;
    case 'rv-seal-laurel':
      body = `
        <circle cx="${cx}" cy="${cy + 4}" r="42" fill="none" stroke="url(#rvG)" stroke-width="3.5" stroke-dasharray="10 5"/>
        <circle cx="${cx}" cy="${cy + 4}" r="33" fill="${p.primary}" stroke="#F6E5B2" stroke-width="2"/>
        <path d="M40,86 Q28,58 46,32 M100,86 Q112,58 94,32" fill="none" stroke="url(#rvG)" stroke-width="5" stroke-linecap="round"/>
        <polygon points="${starPolygon(cx, cy + 4, 15, 6.5, 5)}" fill="url(#rvG)"/>
      `;
      break;
  }

  return encodeSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" width="${s}" height="${s}">${defs(p, s, s)}${body}</svg>`);
}
