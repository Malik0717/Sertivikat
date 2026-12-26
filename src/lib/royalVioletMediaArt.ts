/**
 * Royal Violet Media Art Engine — 60 generator latar SVG vektor murni
 * untuk koleksi baru:
 *  - 20 gaya Flyer / Brosur / Poster (`fv-*`)
 *  - 20 gaya Banner / X-Banner / Roll-Up / Spanduk (`bv-*`)
 *  - 20 gaya Kalender Dinding / Meja / Planner / Saku (`cv-*`)
 *
 * Seluruh artwork deterministik berbasis seed, tanpa teks tertanam,
 * tanpa dependensi gambar eksternal, tajam pada 300 DPI.
 */
import { encodeSvg, ProPalette } from './proArt';

export type VioletFlyerArtKind =
  | 'fv-diagonal-ribbon-split'
  | 'fv-arch-editorial'
  | 'fv-swiss-grid-blocks'
  | 'fv-wave-contour-top'
  | 'fv-ticket-notch-frame'
  | 'fv-neon-prism-dark'
  | 'fv-botanical-corner-frame'
  | 'fv-chevron-stripe-header'
  | 'fv-bauhaus-circle-arcs'
  | 'fv-watercolor-wash'
  | 'fv-isometric-corner-cubes'
  | 'fv-framed-double-deco'
  | 'fv-half-split-panel'
  | 'fv-starburst-badge-burst'
  | 'fv-diamond-lattice-dark'
  | 'fv-ribbon-bookmark-top'
  | 'fv-layered-hill-curves'
  | 'fv-faceted-crystal-edges'
  | 'fv-scallop-awning-top'
  | 'fv-spotlight-halftone-dark';

export type VioletBannerArtKind =
  | 'bv-diagonal-sash'
  | 'bv-chevron-arrow-band'
  | 'bv-arch-stage-curtain'
  | 'bv-geometric-prism-dark'
  | 'bv-silk-wave-ribbon'
  | 'bv-swiss-pillar-grid'
  | 'bv-diamond-flank-gold'
  | 'bv-halftone-burst-dark'
  | 'bv-lattice-gala-frame'
  | 'bv-isometric-step-blocks'
  | 'bv-deco-sunray-frame'
  | 'bv-organic-blob-layers'
  | 'bv-circuit-tech-lines'
  | 'bv-botanical-wreath-band'
  | 'bv-faceted-ribbon-cut'
  | 'bv-layered-wave-floor'
  | 'bv-stripe-editorial-bar'
  | 'bv-circle-target-rings'
  | 'bv-zigzag-accent-strip'
  | 'bv-marble-silk-corner';

export type VioletCalendarArtKind =
  | 'cv-royal-dome-header'
  | 'cv-academic-crest-band'
  | 'cv-diagonal-ribbon-year'
  | 'cv-botanical-arch-top'
  | 'cv-swiss-block-header'
  | 'cv-islamic-arch-lattice'
  | 'cv-deco-frame-gold'
  | 'cv-wave-horizon-bands'
  | 'cv-watercolor-bloom-top'
  | 'cv-isometric-cube-strip'
  | 'cv-chevron-divider-bar'
  | 'cv-editorial-side-column'
  | 'cv-faceted-crystal-top'
  | 'cv-starburst-holiday-bar'
  | 'cv-minimal-hairline-grid'
  | 'cv-obsidian-gold-gala'
  | 'cv-scallop-boutique-top'
  | 'cv-dual-tone-split'
  | 'cv-guilloche-wave-header'
  | 'cv-terrace-curve-base';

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

function defs(p: ProPalette, w: number, h: number, idPrefix: string): string {
  return `
  <defs>
    <linearGradient id="${idPrefix}G" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${p.accentDeep}"/>
      <stop offset="35%" stop-color="${p.accent}"/>
      <stop offset="55%" stop-color="#F6E6B8"/>
      <stop offset="80%" stop-color="${p.accent}"/>
      <stop offset="100%" stop-color="${p.accentDeep}"/>
    </linearGradient>
    <linearGradient id="${idPrefix}P" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${p.primary}"/>
      <stop offset="55%" stop-color="${p.secondary}"/>
      <stop offset="100%" stop-color="${p.primary}"/>
    </linearGradient>
    <linearGradient id="${idPrefix}S" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0%" stop-color="${p.secondary}"/>
      <stop offset="100%" stop-color="${p.primary}"/>
    </linearGradient>
    <radialGradient id="${idPrefix}Gl" cx="50%" cy="35%" r="65%">
      <stop offset="0%" stop-color="${p.secondary}" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="${p.paper}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="${idPrefix}C"><rect x="0" y="0" width="${w}" height="${h}"/></clipPath>
  </defs>`;
}

function starPts(cx: number, cy: number, outerR: number, innerR: number, n: number): string {
  const out: string[] = [];
  for (let i = 0; i < n * 2; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / n - Math.PI / 2;
    out.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
  }
  return out.join(' ');
}

function leafSprig(cx: number, cy: number, rot: number, scale: number, p: ProPalette): string {
  const items: string[] = [];
  for (let i = 0; i < 6; i += 1) {
    const a = -65 + i * 24;
    const len = 36 + (i % 2) * 14;
    items.push(
      `<g transform="rotate(${a})">
        <path d="M0,0 Q${len * 0.45},-12 ${len},0 Q${len * 0.45},12 0,0 Z" fill="${i % 2 === 0 ? p.primary : p.secondary}" fill-opacity="0.72"/>
        <path d="M0,0 L${len * 0.85},0" stroke="${p.accent}" stroke-width="0.9" opacity="0.6"/>
      </g>`
    );
  }
  return `<g transform="translate(${cx},${cy}) rotate(${rot}) scale(${scale})">${items.join('')}</g>`;
}

function halftoneDots(
  x0: number,
  y0: number,
  cols: number,
  rows: number,
  step: number,
  rMax: number,
  color: string,
  opacity = 0.25
): string {
  const out: string[] = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const k = 1 - r / Math.max(1, rows);
      const rad = Math.max(1.2, rMax * k);
      out.push(`<circle cx="${(x0 + c * step).toFixed(1)}" cy="${(y0 + r * step).toFixed(1)}" r="${rad.toFixed(1)}" fill="${color}" fill-opacity="${opacity}"/>`);
    }
  }
  return out.join('');
}

function wrapSvg(w: number, h: number, p: ProPalette, idPrefix: string, body: string): string {
  return encodeSvg(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice">${defs(p, w, h, idPrefix)}${body}</svg>`
  );
}

/** 20 latar SVG unik untuk Flyer / Poster / Carousel Multi-Slide */
export function buildVioletFlyerArt(
  kind: VioletFlyerArtKind,
  w: number,
  h: number,
  p: ProPalette,
  seed: string
): string {
  const id = 'vf';
  const m = Math.round(Math.min(w, h) * 0.05);
  let body = `<rect width="${w}" height="${h}" fill="${p.paper}"/>`;
  if (p.isDark) body += `<rect width="${w}" height="${h}" fill="url(#${id}Gl)"/>`;

  switch (kind) {
    case 'fv-diagonal-ribbon-split':
      body += `
        <g clip-path="url(#${id}C)">
          <polygon points="0,0 ${w},0 ${w},${h * 0.27} 0,${h * 0.42}" fill="url(#${id}P)"/>
          <polygon points="0,${h * 0.405} ${w},${h * 0.255} ${w},${h * 0.28} 0,${h * 0.43}" fill="url(#${id}G)"/>
          <polygon points="0,${h * 0.91} ${w},${h * 0.84} ${w},${h} 0,${h}" fill="${p.primary}"/>
          <polygon points="0,${h * 0.9} ${w},${h * 0.83} ${w},${h * 0.843} 0,${h * 0.913}" fill="${p.accent}"/>
          <circle cx="${w * 0.88}" cy="${h * 0.14}" r="${w * 0.14}" fill="#FFFFFF" fill-opacity="0.08"/>
        </g>`;
      break;

    case 'fv-arch-editorial':
      body += `
        <rect width="${w}" height="${h}" fill="url(#${id}P)"/>
        <path d="M${m},${h - m} L${m},${h * 0.24} Q${m},${m} ${w * 0.5},${m} Q${w - m},${m} ${w - m},${h * 0.24} L${w - m},${h - m} Z" fill="${p.paper}" stroke="url(#${id}G)" stroke-width="5"/>
        <path d="M${m + 14},${h - m - 14} L${m + 14},${h * 0.25} Q${m + 14},${m + 14} ${w * 0.5},${m + 14} Q${w - m - 14},${m + 14} ${w - m - 14},${h * 0.25} L${w - m - 14},${h - m - 14} Z" fill="none" stroke="${p.accent}" stroke-width="1.4" opacity="0.65"/>`;
      break;

    case 'fv-swiss-grid-blocks':
      body += `
        <rect x="0" y="0" width="${w * 0.66}" height="${h * 0.22}" fill="${p.primary}"/>
        <rect x="${w * 0.66}" y="0" width="${w * 0.34}" height="${h * 0.22}" fill="${p.accent}"/>
        <rect x="0" y="${h * 0.22}" width="${w * 0.12}" height="${h * 0.78}" fill="${p.secondary}" fill-opacity="0.16"/>
        <line x1="${w * 0.12}" y1="${h * 0.22}" x2="${w * 0.12}" y2="${h}" stroke="${p.primary}" stroke-width="2" opacity="0.28"/>
        <line x1="0" y1="${h * 0.88}" x2="${w}" y2="${h * 0.88}" stroke="${p.primary}" stroke-width="2.5"/>
        <rect x="${w * 0.66}" y="${h * 0.88}" width="${w * 0.34}" height="${h * 0.12}" fill="${p.primary}"/>`;
      break;

    case 'fv-wave-contour-top': {
      const lines: string[] = [];
      for (let i = 0; i < 8; i += 1) {
        const y = h * 0.05 + i * 18;
        lines.push(`<path d="M0,${y} Q${w * 0.25},${y + 38} ${w * 0.5},${y - 12} T${w},${y + 18}" fill="none" stroke="${i % 2 === 0 ? p.accent : '#FFFFFF'}" stroke-width="1.3" opacity="0.35"/>`);
      }
      body += `
        <g clip-path="url(#${id}C)">
          <path d="M0,0 L${w},0 L${w},${h * 0.34} Q${w * 0.68},${h * 0.41} ${w * 0.34},${h * 0.31} T0,${h * 0.37} Z" fill="url(#${id}P)"/>
          ${lines.join('')}
          <path d="M0,${h * 0.9} Q${w * 0.35},${h * 0.84} ${w * 0.7},${h * 0.92} T${w},${h * 0.87} L${w},${h} L0,${h} Z" fill="url(#${id}S)"/>
        </g>`;
      break;
    }

    case 'fv-ticket-notch-frame':
      body += `
        <rect width="${w}" height="${h}" fill="${p.primary}"/>
        <rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" rx="18" fill="${p.paper}"/>
        <rect x="${m + 14}" y="${m + 14}" width="${w - 2 * m - 28}" height="${h - 2 * m - 28}" rx="12" fill="none" stroke="url(#${id}G)" stroke-width="2.2" stroke-dasharray="10 6"/>
        <circle cx="${m}" cy="${h * 0.72}" r="24" fill="${p.primary}"/>
        <circle cx="${w - m}" cy="${h * 0.72}" r="24" fill="${p.primary}"/>
        <line x1="${m + 34}" y1="${h * 0.72}" x2="${w - m - 34}" y2="${h * 0.72}" stroke="${p.accent}" stroke-width="2" stroke-dasharray="8 6"/>`;
      break;

    case 'fv-neon-prism-dark':
      body += `
        <g clip-path="url(#${id}C)">
          <polygon points="0,0 ${w * 0.65},0 0,${h * 0.36}" fill="${p.secondary}" fill-opacity="0.58"/>
          <polygon points="${w},0 ${w * 0.42},0 ${w},${h * 0.28}" fill="${p.accent}" fill-opacity="0.22"/>
          <polygon points="${w},${h} ${w * 0.2},${h} ${w},${h * 0.68}" fill="${p.secondary}" fill-opacity="0.52"/>
          <polygon points="0,${h} ${w * 0.45},${h} 0,${h * 0.76}" fill="${p.accent}" fill-opacity="0.18"/>
          <rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" stroke="url(#${id}G)" stroke-width="2.4"/>
        </g>`;
      break;

    case 'fv-botanical-corner-frame':
      body += `
        <rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" stroke="${p.accent}" stroke-width="2.4"/>
        <rect x="${m + 10}" y="${m + 10}" width="${w - 2 * m - 20}" height="${h - 2 * m - 20}" fill="none" stroke="${p.primary}" stroke-width="1" opacity="0.4"/>
        ${leafSprig(m + 20, m + 20, 42, 1.4, p)}
        ${leafSprig(w - m - 20, m + 20, 134, 1.35, p)}
        ${leafSprig(m + 20, h - m - 20, -45, 1.3, p)}
        ${leafSprig(w - m - 20, h - m - 20, -135, 1.35, p)}`;
      break;

    case 'fv-chevron-stripe-header': {
      const chevs: string[] = [];
      const sh = 26;
      for (let i = 0; i < 6; i += 1) {
        const y = i * sh;
        chevs.push(`<polygon points="0,${y} ${w * 0.5},${y + 42} ${w},${y} ${w},${y + 14} ${w * 0.5},${y + 56} 0,${y + 14}" fill="${i % 2 === 0 ? p.primary : p.secondary}" fill-opacity="${(0.9 - i * 0.12).toFixed(2)}"/>`);
      }
      body += `
        <g clip-path="url(#${id}C)">
          ${chevs.join('')}
          <polygon points="0,${h * 0.92} ${w * 0.5},${h * 0.87} ${w},${h * 0.92} ${w},${h} 0,${h}" fill="${p.primary}"/>
          <polyline points="0,${h * 0.92} ${w * 0.5},${h * 0.87} ${w},${h * 0.92}" fill="none" stroke="url(#${id}G)" stroke-width="4"/>
        </g>`;
      break;
    }

    case 'fv-bauhaus-circle-arcs':
      body += `
        <g clip-path="url(#${id}C)">
          <circle cx="${w * 0.9}" cy="${h * 0.12}" r="${w * 0.34}" fill="${p.primary}"/>
          <circle cx="${w * 0.12}" cy="${h * 0.18}" r="${w * 0.18}" fill="${p.secondary}" fill-opacity="0.28"/>
          <circle cx="${w * 0.78}" cy="${h * 0.25}" r="${w * 0.08}" fill="${p.accent}"/>
          <path d="M0,${h * 0.84} A${w * 0.55},${w * 0.55} 0 0,1 ${w * 0.55},${h} L0,${h} Z" fill="${p.primary}" fill-opacity="0.9"/>
          <rect x="${w * 0.56}" y="${h * 0.93}" width="${w * 0.36}" height="${h * 0.02}" fill="${p.accent}"/>
        </g>`;
      break;

    case 'fv-watercolor-wash': {
      const blobs: string[] = [];
      for (let i = 0; i < 12; i += 1) {
        const cx = w * rnd(seed, i);
        const cy = i < 6 ? h * (rnd(seed, i + 20) * 0.3) : h * (0.72 + rnd(seed, i + 40) * 0.3);
        const rx = Math.min(w, h) * (0.18 + rnd(seed, i + 60) * 0.22);
        const col = i % 3 === 0 ? p.primary : i % 3 === 1 ? p.secondary : p.accent;
        blobs.push(`<ellipse cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" rx="${rx.toFixed(0)}" ry="${(rx * 0.68).toFixed(0)}" fill="${col}" fill-opacity="${(0.14 + (i % 3) * 0.05).toFixed(2)}"/>`);
      }
      body += `<g clip-path="url(#${id}C)">${blobs.join('')}</g><rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" stroke="url(#${id}G)" stroke-width="2"/>`;
      break;
    }

    case 'fv-isometric-corner-cubes': {
      const cubes: string[] = [];
      const s = 44;
      for (let row = 0; row < 5; row += 1) {
        for (let col = 0; col < 5 - row; col += 1) {
          const cx = w - 26 - col * s * 0.88 - (row % 2) * s * 0.44;
          const cy = 22 + row * s * 0.72;
          cubes.push(`<polygon points="${cx},${cy - s * 0.46} ${cx + s * 0.42},${cy - s * 0.18} ${cx},${cy + s * 0.1} ${cx - s * 0.42},${cy - s * 0.18}" fill="${p.secondary}" fill-opacity="0.72"/>`);
          cubes.push(`<polygon points="${cx - s * 0.42},${cy - s * 0.18} ${cx},${cy + s * 0.1} ${cx},${cy + s * 0.48} ${cx - s * 0.42},${cy + s * 0.2}" fill="${p.primary}" fill-opacity="0.88"/>`);
          cubes.push(`<polygon points="${cx + s * 0.42},${cy - s * 0.18} ${cx},${cy + s * 0.1} ${cx},${cy + s * 0.48} ${cx + s * 0.42},${cy + s * 0.2}" fill="${p.accent}" fill-opacity="0.56"/>`);
        }
      }
      body += `<g clip-path="url(#${id}C)">${cubes.join('')}<rect x="0" y="${h * 0.9}" width="${w}" height="${h * 0.1}" fill="${p.primary}"/><line x1="0" y1="${h * 0.9}" x2="${w}" y2="${h * 0.9}" stroke="url(#${id}G)" stroke-width="5"/></g>`;
      break;
    }

    case 'fv-framed-double-deco': {
      const fan = (x: number, y: number, sx: number, sy: number) => `
        <g transform="translate(${x},${y}) scale(${sx},${sy})" fill="none" stroke="url(#${id}G)" stroke-width="2.6">
          <polyline points="0,95 0,0 95,0"/>
          <polyline points="14,78 14,14 78,14" stroke-width="1.6"/>
          <line x1="0" y1="44" x2="44" y2="0" stroke-width="1.5"/>
          <rect x="26" y="26" width="12" height="12" transform="rotate(45 32 32)" fill="url(#${id}G)" stroke="none"/>
        </g>`;
      body += `
        <rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" stroke="url(#${id}G)" stroke-width="2.2"/>
        <rect x="${m + 14}" y="${m + 14}" width="${w - 2 * m - 28}" height="${h - 2 * m - 28}" fill="none" stroke="url(#${id}G)" stroke-width="1" opacity="0.6"/>
        ${fan(m, m, 1, 1)}${fan(w - m, m, -1, 1)}${fan(m, h - m, 1, -1)}${fan(w - m, h - m, -1, -1)}`;
      break;
    }

    case 'fv-half-split-panel':
      body += `
        <rect x="0" y="0" width="${w * 0.19}" height="${h}" fill="url(#${id}P)"/>
        <rect x="${w * 0.19}" y="0" width="7" height="${h}" fill="url(#${id}G)"/>
        <circle cx="${w * 0.095}" cy="${h * 0.12}" r="22" fill="none" stroke="url(#${id}G)" stroke-width="3"/>
        <circle cx="${w * 0.095}" cy="${h * 0.12}" r="10" fill="${p.accent}"/>
        <line x1="${w * 0.095}" y1="${h * 0.2}" x2="${w * 0.095}" y2="${h * 0.88}" stroke="${p.accent}" stroke-width="1.5" opacity="0.45"/>`;
      break;

    case 'fv-starburst-badge-burst': {
      const rays: string[] = [];
      for (let i = 0; i < 16; i += 1) {
        const a1 = (i * Math.PI * 2) / 16;
        const a2 = a1 + Math.PI / 22;
        rays.push(`<polygon points="${w * 0.5},${h * 0.14} ${(w * 0.5 + Math.cos(a1) * w).toFixed(0)},${(h * 0.14 + Math.sin(a1) * w).toFixed(0)} ${(w * 0.5 + Math.cos(a2) * w).toFixed(0)},${(h * 0.14 + Math.sin(a2) * w).toFixed(0)}" fill="${p.secondary}" fill-opacity="0.1"/>`);
      }
      body += `
        <g clip-path="url(#${id}C)">
          ${rays.join('')}
          <polygon points="${starPts(w * 0.84, h * 0.13, 56, 36, 14)}" fill="url(#${id}G)" stroke="${p.primary}" stroke-width="2"/>
          <rect x="0" y="${h * 0.91}" width="${w}" height="${h * 0.09}" fill="${p.primary}"/>
        </g>`;
      break;
    }

    case 'fv-diamond-lattice-dark': {
      const stars: string[] = [];
      const r = 36;
      for (let y = 0; y < h + r * 2; y += r * 1.45) {
        for (let x = 0; x < w + r * 2; x += r * 1.65) {
          stars.push(`<polygon points="${starPts(x, y, r * 0.72, r * 0.44, 8)}" fill="none" stroke="${p.secondary}" stroke-width="1.4" opacity="0.52"/>`);
        }
      }
      body += `<g clip-path="url(#${id}C)">${stars.join('')}</g><rect x="${w * 0.07}" y="${h * 0.06}" width="${w * 0.86}" height="${h * 0.88}" rx="14" fill="${p.paper}" fill-opacity="0.93" stroke="url(#${id}G)" stroke-width="4"/>`;
      break;
    }

    case 'fv-ribbon-bookmark-top':
      body += `
        <rect x="0" y="0" width="${w}" height="${h * 0.04}" fill="${p.primary}"/>
        <polygon points="${w * 0.72},0 ${w * 0.89},0 ${w * 0.89},${h * 0.23} ${w * 0.805},${h * 0.19} ${w * 0.72},${h * 0.23}" fill="url(#${id}P)"/>
        <polygon points="${w * 0.72},0 ${w * 0.89},0 ${w * 0.89},${h * 0.23} ${w * 0.805},${h * 0.19} ${w * 0.72},${h * 0.23}" fill="none" stroke="url(#${id}G)" stroke-width="3"/>
        <rect x="${m}" y="${h * 0.9}" width="${w - 2 * m}" height="3" fill="${p.accent}"/>
        <rect x="${m}" y="${h * 0.915}" width="${w * 0.42}" height="3" fill="${p.primary}"/>`;
      break;

    case 'fv-layered-hill-curves':
      body += `
        <g clip-path="url(#${id}C)">
          <path d="M0,${h * 0.72} Q${w * 0.3},${h * 0.62} ${w * 0.65},${h * 0.74} T${w},${h * 0.68} L${w},${h} L0,${h} Z" fill="${p.secondary}" fill-opacity="0.22"/>
          <path d="M0,${h * 0.78} Q${w * 0.38},${h * 0.71} ${w * 0.72},${h * 0.82} T${w},${h * 0.76} L${w},${h} L0,${h} Z" fill="${p.secondary}" fill-opacity="0.5"/>
          <path d="M0,${h * 0.85} Q${w * 0.25},${h * 0.81} ${w * 0.6},${h * 0.88} T${w},${h * 0.83} L${w},${h} L0,${h} Z" fill="${p.primary}"/>
          <path d="M0,${h * 0.85} Q${w * 0.25},${h * 0.81} ${w * 0.6},${h * 0.88} T${w},${h * 0.83}" fill="none" stroke="url(#${id}G)" stroke-width="4"/>
          <rect x="0" y="0" width="${w}" height="16" fill="url(#${id}P)"/>
        </g>`;
      break;

    case 'fv-faceted-crystal-edges':
      body += `
        <g clip-path="url(#${id}C)">
          <polygon points="0,0 ${w * 0.36},0 0,${h * 0.22}" fill="${p.primary}"/>
          <polygon points="0,0 ${w * 0.22},0 0,${h * 0.12}" fill="url(#${id}G)"/>
          <polygon points="${w},0 ${w * 0.64},0 ${w},${h * 0.22}" fill="${p.secondary}"/>
          <polygon points="0,${h} ${w * 0.38},${h} 0,${h * 0.82}" fill="${p.secondary}"/>
          <polygon points="${w},${h} ${w * 0.62},${h} ${w},${h * 0.8}" fill="${p.primary}"/>
          <polygon points="${w},${h} ${w * 0.78},${h} ${w},${h * 0.88}" fill="url(#${id}G)"/>
        </g>
        <rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" stroke="${p.accent}" stroke-width="1.6" opacity="0.6"/>`;
      break;

    case 'fv-scallop-awning-top': {
      const scallops: string[] = [];
      const sw = w / 8;
      for (let i = 0; i < 8; i += 1) {
        scallops.push(`<path d="M${i * sw},0 L${(i + 1) * sw},0 L${(i + 1) * sw},${h * 0.1} A${sw / 2},${sw * 0.45} 0 0,1 ${i * sw},${h * 0.1} Z" fill="${i % 2 === 0 ? p.primary : p.secondary}"/>`);
      }
      body += `
        <g clip-path="url(#${id}C)">
          ${scallops.join('')}
          <rect x="${m}" y="${h * 0.9}" width="${w - 2 * m}" height="${h * 0.055}" rx="12" fill="${p.primary}"/>
          <line x1="${m}" y1="${h * 0.18}" x2="${w - m}" y2="${h * 0.18}" stroke="url(#${id}G)" stroke-width="2"/>
        </g>`;
      break;
    }

    case 'fv-spotlight-halftone-dark':
      body += `
        <g clip-path="url(#${id}C)">
          <circle cx="${w * 0.5}" cy="${h * 0.18}" r="${w * 0.55}" fill="${p.secondary}" fill-opacity="0.28"/>
          ${halftoneDots(w * 0.06, h * 0.04, 14, 7, w * 0.068, 7, p.accent, 0.25)}
          ${halftoneDots(w * 0.06, h * 0.78, 14, 5, w * 0.068, 5.5, p.secondary, 0.3)}
          <rect x="0" y="${h * 0.91}" width="${w}" height="${h * 0.09}" fill="url(#${id}G)" fill-opacity="0.16"/>
          <line x1="0" y1="${h * 0.91}" x2="${w}" y2="${h * 0.91}" stroke="url(#${id}G)" stroke-width="3"/>
        </g>`;
      break;
  }

  return wrapSvg(w, h, p, id, body);
}

/** 20 latar SVG unik untuk Banner (otomatis adaptif vertikal & horizontal lebar) */
export function buildVioletBannerArt(
  kind: VioletBannerArtKind,
  w: number,
  h: number,
  p: ProPalette,
  seed: string
): string {
  const id = 'vb';
  const wide = w / h > 1.7;
  const m = Math.round(Math.min(w, h) * 0.045);
  let body = `<rect width="${w}" height="${h}" fill="${p.paper}"/>`;
  if (p.isDark) body += `<rect width="${w}" height="${h}" fill="url(#${id}Gl)"/>`;

  switch (kind) {
    case 'bv-diagonal-sash':
      body += wide
        ? `<g clip-path="url(#${id}C)"><polygon points="${w * 0.62},0 ${w},0 ${w},${h} ${w * 0.48},${h}" fill="url(#${id}P)"/><polygon points="${w * 0.605},0 ${w * 0.625},0 ${w * 0.485},${h} ${w * 0.465},${h}" fill="url(#${id}G)"/></g>`
        : `<g clip-path="url(#${id}C)"><polygon points="0,0 ${w},0 ${w},${h * 0.28} 0,${h * 0.38}" fill="url(#${id}P)"/><polygon points="0,${h * 0.37} ${w},${h * 0.27} ${w},${h * 0.29} 0,${h * 0.39}" fill="url(#${id}G)"/><polygon points="0,${h * 0.89} ${w},${h * 0.82} ${w},${h} 0,${h}" fill="${p.primary}"/></g>`;
      break;

    case 'bv-chevron-arrow-band':
      body += wide
        ? `<g clip-path="url(#${id}C)"><polygon points="0,0 ${w * 0.66},0 ${w * 0.78},${h * 0.5} ${w * 0.66},${h} 0,${h}" fill="${p.paper}"/><polygon points="${w * 0.66},0 ${w},0 ${w},${h} ${w * 0.66},${h} ${w * 0.78},${h * 0.5}" fill="url(#${id}P)"/><polyline points="${w * 0.64},0 ${w * 0.76},${h * 0.5} ${w * 0.64},${h}" fill="none" stroke="url(#${id}G)" stroke-width="${Math.max(4, h * 0.02)}"/></g>`
        : `<g clip-path="url(#${id}C)"><polygon points="0,0 ${w},0 ${w},${h * 0.24} ${w * 0.5},${h * 0.31} 0,${h * 0.24}" fill="url(#${id}P)"/><polyline points="0,${h * 0.24} ${w * 0.5},${h * 0.31} ${w},${h * 0.24}" fill="none" stroke="url(#${id}G)" stroke-width="6"/><polygon points="0,${h * 0.88} ${w * 0.5},${h * 0.83} ${w},${h * 0.88} ${w},${h} 0,${h}" fill="${p.primary}"/></g>`;
      break;

    case 'bv-arch-stage-curtain':
      body += `
        <rect width="${w}" height="${h}" fill="url(#${id}P)"/>
        <path d="M${m},${h - m} L${m},${m + h * 0.14} Q${w * 0.5},${m - h * 0.04} ${w - m},${m + h * 0.14} L${w - m},${h - m} Z" fill="${p.paper}" stroke="url(#${id}G)" stroke-width="${Math.max(3, Math.min(w, h) * 0.01)}"/>`;
      break;

    case 'bv-geometric-prism-dark':
      body += `
        <g clip-path="url(#${id}C)">
          <polygon points="0,0 ${w * 0.38},0 0,${h * 0.58}" fill="${p.secondary}" fill-opacity="0.5"/>
          <polygon points="${w},0 ${w * 0.66},0 ${w},${h * 0.6}" fill="${p.primary}" fill-opacity="0.85"/>
          <polygon points="${w},${h} ${w * 0.52},${h} ${w},${h * 0.4}" fill="${p.secondary}" fill-opacity="0.45"/>
          <rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" stroke="url(#${id}G)" stroke-width="${Math.max(2, Math.min(w, h) * 0.006)}"/>
        </g>`;
      break;

    case 'bv-silk-wave-ribbon':
      body += wide
        ? `<g clip-path="url(#${id}C)"><path d="M${w * 0.55},0 C${w * 0.72},${h * 0.4} ${w * 0.45},${h * 0.7} ${w * 0.65},${h} L${w},${h} L${w},0 Z" fill="url(#${id}P)"/><path d="M${w * 0.55},0 C${w * 0.72},${h * 0.4} ${w * 0.45},${h * 0.7} ${w * 0.65},${h}" fill="none" stroke="url(#${id}G)" stroke-width="${Math.max(4, h * 0.025)}"/></g>`
        : `<g clip-path="url(#${id}C)"><path d="M0,0 L${w},0 L${w},${h * 0.25} C${w * 0.65},${h * 0.34} ${w * 0.3},${h * 0.16} 0,${h * 0.28} Z" fill="url(#${id}P)"/><path d="M0,${h * 0.28} C${w * 0.3},${h * 0.16} ${w * 0.65},${h * 0.34} ${w},${h * 0.25}" fill="none" stroke="url(#${id}G)" stroke-width="6"/><path d="M0,${h * 0.85} C${w * 0.3},${h * 0.77} ${w * 0.7},${h * 0.91} ${w},${h * 0.82} L${w},${h} L0,${h} Z" fill="url(#${id}S)"/></g>`;
      break;

    case 'bv-swiss-pillar-grid':
      body += wide
        ? `<rect x="0" y="0" width="${w * 0.04}" height="${h}" fill="${p.primary}"/><rect x="${w * 0.04}" y="0" width="${w * 0.012}" height="${h}" fill="${p.accent}"/><rect x="${w * 0.76}" y="0" width="${w * 0.24}" height="${h}" fill="${p.primary}"/>`
        : `<rect x="0" y="0" width="${w}" height="${h * 0.045}" fill="${p.primary}"/><rect x="0" y="${h * 0.045}" width="${w}" height="${h * 0.01}" fill="${p.accent}"/><rect x="0" y="${h * 0.84}" width="${w}" height="${h * 0.16}" fill="${p.primary}"/><rect x="0" y="${h * 0.83}" width="${w * 0.55}" height="${h * 0.01}" fill="${p.accent}"/>`;
      break;

    case 'bv-diamond-flank-gold': {
      const ds = Math.min(w, h) * 0.16;
      const diamonds: string[] = [];
      for (let y = 0; y < h + ds; y += ds) {
        diamonds.push(`<polygon points="0,${y} ${ds * 0.6},${y + ds * 0.5} 0,${y + ds} ${-ds * 0.6},${y + ds * 0.5}" fill="url(#${id}G)" fill-opacity="0.72"/>`);
        diamonds.push(`<polygon points="${w},${y} ${w + ds * 0.6},${y + ds * 0.5} ${w},${y + ds} ${w - ds * 0.6},${y + ds * 0.5}" fill="url(#${id}G)" fill-opacity="0.72"/>`);
      }
      body += `<g clip-path="url(#${id}C)">${diamonds.join('')}<rect x="${w * 0.08}" y="${m}" width="${w * 0.84}" height="${h - 2 * m}" fill="${p.paper}" fill-opacity="0.94" stroke="url(#${id}G)" stroke-width="2.5"/></g>`;
      break;
    }

    case 'bv-halftone-burst-dark':
      body += `
        <g clip-path="url(#${id}C)">
          <circle cx="${wide ? w * 0.82 : w * 0.5}" cy="${wide ? h * 0.5 : h * 0.2}" r="${Math.min(w, h) * 0.58}" fill="${p.secondary}" fill-opacity="0.34"/>
          ${halftoneDots(w * 0.05, h * 0.08, wide ? 14 : 10, wide ? 6 : 10, Math.min(w, h) * 0.08, Math.min(w, h) * 0.014, p.accent, 0.26)}
          <rect x="0" y="${h - Math.max(8, h * 0.05)}" width="${w}" height="${Math.max(8, h * 0.05)}" fill="url(#${id}G)"/>
        </g>`;
      break;

    case 'bv-lattice-gala-frame': {
      const cells: string[] = [];
      const r = Math.min(w, h) * 0.08;
      for (let y = 0; y < h + r * 2; y += r * 1.55) {
        for (let x = 0; x < w + r * 2; x += r * 1.7) {
          cells.push(`<polygon points="${starPts(x, y, r * 0.72, r * 0.44, 8)}" fill="none" stroke="${p.secondary}" stroke-width="1.2" opacity="0.45"/>`);
        }
      }
      body += `<g clip-path="url(#${id}C)">${cells.join('')}</g><rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" rx="8" fill="${p.paper}" fill-opacity="0.91" stroke="url(#${id}G)" stroke-width="3"/>`;
      break;
    }

    case 'bv-isometric-step-blocks': {
      const step = Math.min(w, h) * 0.14;
      const blocks: string[] = [];
      for (let i = 0; i < 6; i += 1) {
        const bx = wide ? w - i * step * 0.85 : i * step * 0.9;
        const by = wide ? h - (i + 1) * step * 0.65 : h - (i + 1) * step * 0.42;
        blocks.push(`<rect x="${bx.toFixed(0)}" y="${by.toFixed(0)}" width="${(step * 1.3).toFixed(0)}" height="${(h).toFixed(0)}" fill="${i % 2 === 0 ? p.primary : p.secondary}" fill-opacity="${(0.35 + i * 0.1).toFixed(2)}"/>`);
      }
      body += `<g clip-path="url(#${id}C)">${blocks.join('')}</g><rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" stroke="${p.accent}" stroke-width="2" opacity="0.6"/>`;
      break;
    }

    case 'bv-deco-sunray-frame': {
      const rays: string[] = [];
      const cx = wide ? w * 0.85 : w * 0.5;
      const cy = wide ? h * 0.5 : h * 0.18;
      for (let i = 0; i < 14; i += 1) {
        const a = (i * Math.PI * 2) / 14;
        rays.push(`<line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(a) * Math.max(w, h)).toFixed(0)}" y2="${(cy + Math.sin(a) * Math.max(w, h)).toFixed(0)}" stroke="${p.accent}" stroke-width="1.5" opacity="0.32"/>`);
      }
      body += `<g clip-path="url(#${id}C)">${rays.join('')}<rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" stroke="url(#${id}G)" stroke-width="3"/></g>`;
      break;
    }

    case 'bv-organic-blob-layers': {
      const blobs: string[] = [];
      for (let i = 0; i < 6; i += 1) {
        const cx = w * rnd(seed, i);
        const cy = h * rnd(seed, i + 12);
        const r = Math.min(w, h) * (0.24 + rnd(seed, i + 24) * 0.25);
        blobs.push(`<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${r.toFixed(0)}" fill="${i % 2 === 0 ? p.secondary : p.accent}" fill-opacity="0.16"/>`);
      }
      body += `<g clip-path="url(#${id}C)">${blobs.join('')}<rect x="0" y="${h - Math.max(8, h * 0.04)}" width="${w}" height="${Math.max(8, h * 0.04)}" fill="${p.primary}"/></g>`;
      break;
    }

    case 'bv-circuit-tech-lines': {
      const paths: string[] = [];
      for (let i = 0; i < 9; i += 1) {
        const y = h * (0.1 + i * 0.095);
        const x1 = wide ? w * 0.65 + (i % 3) * 20 : w * 0.08 + (i % 4) * 18;
        paths.push(`<polyline points="0,${y.toFixed(0)} ${x1.toFixed(0)},${y.toFixed(0)} ${(x1 + 26).toFixed(0)},${(y + 18).toFixed(0)}" fill="none" stroke="${i % 2 === 0 ? p.accent : p.secondary}" stroke-width="2" opacity="0.4"/>`);
        paths.push(`<circle cx="${(x1 + 26).toFixed(0)}" cy="${(y + 18).toFixed(0)}" r="4.5" fill="${p.accent}" fill-opacity="0.7"/>`);
      }
      body += `<g clip-path="url(#${id}C)">${paths.join('')}</g>`;
      break;
    }

    case 'bv-botanical-wreath-band':
      body += `
        <rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" stroke="${p.accent}" stroke-width="2.2"/>
        ${leafSprig(m + 22, m + 22, 42, wide ? 1.1 : 1.5, p)}
        ${leafSprig(w - m - 22, m + 22, 136, wide ? 1.1 : 1.5, p)}
        ${leafSprig(m + 22, h - m - 22, -42, wide ? 1.1 : 1.5, p)}
        ${leafSprig(w - m - 22, h - m - 22, -136, wide ? 1.1 : 1.5, p)}`;
      break;

    case 'bv-faceted-ribbon-cut':
      body += wide
        ? `<g clip-path="url(#${id}C)"><polygon points="0,0 ${w * 0.14},0 ${w * 0.06},${h} 0,${h}" fill="${p.primary}"/><polygon points="${w * 0.86},0 ${w},0 ${w},${h} ${w * 0.78},${h}" fill="${p.primary}"/><polygon points="${w * 0.84},0 ${w * 0.865},0 ${w * 0.785},${h} ${w * 0.76},${h}" fill="url(#${id}G)"/></g>`
        : `<g clip-path="url(#${id}C)"><polygon points="0,0 ${w},0 ${w},${h * 0.12} 0,${h * 0.22}" fill="${p.primary}"/><polygon points="0,${h * 0.21} ${w},${h * 0.11} ${w},${h * 0.13} 0,${h * 0.23}" fill="url(#${id}G)"/><polygon points="0,${h * 0.84} ${w},${h * 0.77} ${w},${h} 0,${h}" fill="${p.secondary}"/><polygon points="0,${h * 0.91} ${w},${h * 0.84} ${w},${h} 0,${h}" fill="${p.primary}"/></g>`;
      break;

    case 'bv-layered-wave-floor':
      body += `
        <g clip-path="url(#${id}C)">
          <path d="M0,${h * 0.76} Q${w * 0.3},${h * 0.68} ${w * 0.68},${h * 0.8} T${w},${h * 0.72} L${w},${h} L0,${h} Z" fill="${p.secondary}" fill-opacity="0.35"/>
          <path d="M0,${h * 0.84} Q${w * 0.32},${h * 0.78} ${w * 0.65},${h * 0.88} T${w},${h * 0.82} L${w},${h} L0,${h} Z" fill="${p.primary}"/>
          <rect x="0" y="0" width="${w}" height="${Math.max(10, h * 0.03)}" fill="url(#${id}G)"/>
        </g>`;
      break;

    case 'bv-stripe-editorial-bar':
      body += wide
        ? `<rect x="0" y="0" width="${w * 0.03}" height="${h}" fill="${p.primary}"/><rect x="${w * 0.03}" y="0" width="${w * 0.008}" height="${h}" fill="${p.accent}"/><rect x="${w * 0.962}" y="0" width="${w * 0.038}" height="${h}" fill="${p.secondary}"/>`
        : `<rect x="0" y="0" width="${w * 0.07}" height="${h}" fill="url(#${id}P)"/><rect x="${w * 0.07}" y="0" width="${w * 0.012}" height="${h}" fill="url(#${id}G)"/><rect x="${w * 0.14}" y="${h * 0.92}" width="${w * 0.78}" height="5" fill="${p.accent}"/>`;
      break;

    case 'bv-circle-target-rings': {
      const cx = wide ? w * 0.86 : w * 0.5;
      const cy = wide ? h * 0.5 : h * 0.18;
      const r0 = Math.min(w, h) * 0.18;
      body += `
        <g clip-path="url(#${id}C)">
          <circle cx="${cx}" cy="${cy}" r="${r0 * 2.6}" fill="none" stroke="${p.secondary}" stroke-width="2" opacity="0.22"/>
          <circle cx="${cx}" cy="${cy}" r="${r0 * 2.0}" fill="none" stroke="${p.accent}" stroke-width="2.5" opacity="0.45"/>
          <circle cx="${cx}" cy="${cy}" r="${r0 * 1.35}" fill="${p.primary}" fill-opacity="0.14"/>
          <circle cx="${cx}" cy="${cy}" r="${r0 * 0.7}" fill="${p.primary}"/>
        </g>`;
      break;
    }

    case 'bv-zigzag-accent-strip': {
      const segs: string[] = [];
      const n = wide ? 5 : 9;
      const sh = h / n;
      for (let i = 0; i < n; i += 1) {
        const y0 = i * sh;
        segs.push(`<polygon points="0,${y0} ${w * 0.05},${y0} ${w * 0.09},${y0 + sh * 0.5} ${w * 0.04},${y0 + sh * 0.5}" fill="url(#${id}G)"/>`);
        segs.push(`<polygon points="${w * 0.04},${y0 + sh * 0.5} ${w * 0.09},${y0 + sh * 0.5} ${w * 0.05},${y0 + sh} 0,${y0 + sh}" fill="${p.primary}"/>`);
      }
      body += `<g clip-path="url(#${id}C)">${segs.join('')}</g>`;
      break;
    }

    case 'bv-marble-silk-corner':
      body += `
        <g clip-path="url(#${id}C)">
          <path d="M0,0 L${w * 0.52},0 Q${w * 0.28},${h * 0.26} 0,${h * 0.44} Z" fill="url(#${id}P)" fill-opacity="0.9"/>
          <path d="M0,${h * 0.36} Q${w * 0.24},${h * 0.22} ${w * 0.46},0" fill="none" stroke="url(#${id}G)" stroke-width="4"/>
          <path d="M${w},${h} L${w * 0.48},${h} Q${w * 0.72},${h * 0.74} ${w},${h * 0.56} Z" fill="url(#${id}S)" fill-opacity="0.9"/>
          <path d="M${w},${h * 0.64} Q${w * 0.76},${h * 0.78} ${w * 0.54},${h}" fill="none" stroke="url(#${id}G)" stroke-width="4"/>
        </g>`;
      break;
  }

  return wrapSvg(w, h, p, id, body);
}

/** 20 latar SVG unik untuk Kalender (dinding, meja, segitiga, saku, magnet, planner) */
export function buildVioletCalendarArt(
  kind: VioletCalendarArtKind,
  w: number,
  h: number,
  p: ProPalette,
  seed: string
): string {
  const id = 'vc';
  const m = Math.round(Math.min(w, h) * 0.036);
  const headH = Math.round(h * 0.24);
  let body = `<rect width="${w}" height="${h}" fill="${p.paper}"/>`;
  if (p.isDark) body += `<rect width="${w}" height="${h}" fill="url(#${id}Gl)"/>`;

  switch (kind) {
    case 'cv-royal-dome-header':
      body += `
        <rect x="0" y="0" width="${w}" height="${headH}" fill="url(#${id}P)"/>
        <path d="M0,${headH} Q${w * 0.5},${headH - 36} ${w},${headH} L${w},${headH + 8} Q${w * 0.5},${headH - 28} 0,${headH + 8} Z" fill="url(#${id}G)"/>
        <rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" stroke="${p.accent}" stroke-width="1.2" opacity="0.45"/>`;
      break;

    case 'cv-academic-crest-band':
      body += `
        <polygon points="0,0 ${w},0 ${w},${headH} ${w * 0.5},${headH + 22} 0,${headH}" fill="${p.primary}"/>
        <polyline points="0,${headH} ${w * 0.5},${headH + 22} ${w},${headH}" fill="none" stroke="url(#${id}G)" stroke-width="4.5"/>
        <polygon points="0,0 ${w * 0.18},0 0,${headH * 0.9}" fill="${p.secondary}" fill-opacity="0.55"/>
        <polygon points="${w},0 ${w * 0.82},0 ${w},${headH * 0.9}" fill="${p.secondary}" fill-opacity="0.55"/>
        <rect x="0" y="${h - 14}" width="${w}" height="14" fill="${p.primary}"/>`;
      break;

    case 'cv-diagonal-ribbon-year':
      body += `
        <polygon points="0,0 ${w},0 ${w},${headH * 0.82} 0,${headH * 1.12}" fill="url(#${id}P)"/>
        <polygon points="0,${headH * 1.1} ${w},${headH * 0.8} ${w},${headH * 0.85} 0,${headH * 1.15}" fill="url(#${id}G)"/>
        <circle cx="${w * 0.9}" cy="${headH * 0.42}" r="${headH * 0.48}" fill="#FFFFFF" fill-opacity="0.08"/>`;
      break;

    case 'cv-botanical-arch-top':
      body += `
        <rect x="0" y="0" width="${w}" height="${headH}" fill="${p.primary}" fill-opacity="0.1"/>
        <rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" stroke="${p.accent}" stroke-width="1.8"/>
        ${leafSprig(m + 20, m + 20, 42, 1.05, p)}
        ${leafSprig(w - m - 20, m + 20, 136, 1.05, p)}
        <line x1="${m}" y1="${headH}" x2="${w - m}" y2="${headH}" stroke="${p.primary}" stroke-width="2" opacity="0.35"/>`;
      break;

    case 'cv-swiss-block-header':
      body += `
        <rect x="0" y="0" width="${w * 0.72}" height="${headH}" fill="${p.primary}"/>
        <rect x="${w * 0.72}" y="0" width="${w * 0.28}" height="${headH}" fill="${p.accent}"/>
        <rect x="0" y="${headH}" width="${w}" height="4" fill="${p.secondary}"/>
        <line x1="${m}" y1="${h - 22}" x2="${w - m}" y2="${h - 22}" stroke="${p.primary}" stroke-width="1.5" opacity="0.3"/>`;
      break;

    case 'cv-islamic-arch-lattice': {
      const stars: string[] = [];
      for (let x = 22; x < w; x += 48) {
        stars.push(`<polygon points="${starPts(x, headH * 0.5, 22, 13, 8)}" fill="none" stroke="${p.accent}" stroke-width="1.2" opacity="0.45"/>`);
      }
      body += `
        <rect x="0" y="0" width="${w}" height="${headH}" fill="url(#${id}P)"/>
        <g clip-path="url(#${id}C)">${stars.join('')}</g>
        <path d="M0,${headH} L${w * 0.3},${headH} Q${w * 0.5},${headH - 22} ${w * 0.7},${headH} L${w},${headH}" fill="none" stroke="url(#${id}G)" stroke-width="4"/>`;
      break;
    }

    case 'cv-deco-frame-gold':
      body += `
        <rect x="0" y="0" width="${w}" height="${headH}" fill="${p.primary}"/>
        <rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" stroke="url(#${id}G)" stroke-width="2.2"/>
        <rect x="${m + 8}" y="${m + 8}" width="${w - 2 * m - 16}" height="${h - 2 * m - 16}" fill="none" stroke="url(#${id}G)" stroke-width="0.9" opacity="0.6"/>
        <line x1="${m}" y1="${headH}" x2="${w - m}" y2="${headH}" stroke="url(#${id}G)" stroke-width="3"/>`;
      break;

    case 'cv-wave-horizon-bands':
      body += `
        <g clip-path="url(#${id}C)">
          <path d="M0,0 L${w},0 L${w},${headH * 0.88} Q${w * 0.65},${headH * 1.16} ${w * 0.32},${headH * 0.84} T0,${headH} Z" fill="url(#${id}P)"/>
          <path d="M0,${headH} Q${w * 0.32},${headH * 0.84} ${w * 0.65},${headH * 1.16} T${w},${headH * 0.88}" fill="none" stroke="url(#${id}G)" stroke-width="4"/>
          <path d="M0,${h - 18} Q${w * 0.5},${h - 32} ${w},${h - 16} L${w},${h} L0,${h} Z" fill="${p.secondary}" fill-opacity="0.24"/>
        </g>`;
      break;

    case 'cv-watercolor-bloom-top': {
      const blobs: string[] = [];
      for (let i = 0; i < 8; i += 1) {
        const cx = w * rnd(seed, i);
        const cy = headH * rnd(seed, i + 10);
        const rx = Math.min(w, h) * (0.14 + rnd(seed, i + 20) * 0.14);
        blobs.push(`<ellipse cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" rx="${rx.toFixed(0)}" ry="${(rx * 0.58).toFixed(0)}" fill="${i % 2 === 0 ? p.secondary : p.accent}" fill-opacity="0.18"/>`);
      }
      body += `<g clip-path="url(#${id}C)">${blobs.join('')}</g><line x1="${m}" y1="${headH}" x2="${w - m}" y2="${headH}" stroke="url(#${id}G)" stroke-width="2.5"/>`;
      break;
    }

    case 'cv-isometric-cube-strip': {
      const cubes: string[] = [];
      const s = 30;
      for (let x = 0; x < w + s; x += s * 1.1) {
        cubes.push(`<polygon points="${x},${headH * 0.35} ${x + s * 0.45},${headH * 0.52} ${x},${headH * 0.68} ${x - s * 0.45},${headH * 0.52}" fill="${p.secondary}" fill-opacity="0.35"/>`);
      }
      body += `<rect x="0" y="0" width="${w}" height="${headH}" fill="${p.primary}"/><g clip-path="url(#${id}C)">${cubes.join('')}</g><rect x="0" y="${headH}" width="${w}" height="4" fill="url(#${id}G)"/>`;
      break;
    }

    case 'cv-chevron-divider-bar':
      body += `
        <polygon points="0,0 ${w},0 ${w},${headH * 0.85} ${w * 0.5},${headH * 1.08} 0,${headH * 0.85}" fill="url(#${id}P)"/>
        <polyline points="0,${headH * 0.85} ${w * 0.5},${headH * 1.08} ${w},${headH * 0.85}" fill="none" stroke="url(#${id}G)" stroke-width="4"/>`;
      break;

    case 'cv-editorial-side-column':
      body += `
        <rect x="0" y="0" width="${w * 0.22}" height="${h}" fill="url(#${id}P)"/>
        <rect x="${w * 0.22}" y="0" width="5" height="${h}" fill="url(#${id}G)"/>
        <line x1="${w * 0.26}" y1="${headH * 0.72}" x2="${w - m}" y2="${headH * 0.72}" stroke="${p.primary}" stroke-width="1.5" opacity="0.28"/>`;
      break;

    case 'cv-faceted-crystal-top':
      body += `
        <rect x="0" y="0" width="${w}" height="${headH}" fill="${p.primary}"/>
        <polygon points="0,0 ${w * 0.34},0 0,${headH}" fill="${p.secondary}" fill-opacity="0.55"/>
        <polygon points="${w},0 ${w * 0.72},0 ${w},${headH}" fill="${p.accent}" fill-opacity="0.32"/>
        <rect x="0" y="${headH}" width="${w}" height="4" fill="${p.accent}"/>`;
      break;

    case 'cv-starburst-holiday-bar':
      body += `
        <rect x="0" y="0" width="${w}" height="${headH}" fill="url(#${id}P)"/>
        <polygon points="${starPts(w * 0.08, headH * 0.48, 20, 9, 8)}" fill="url(#${id}G)"/>
        <polygon points="${starPts(w * 0.92, headH * 0.48, 20, 9, 8)}" fill="url(#${id}G)"/>
        <line x1="0" y1="${headH}" x2="${w}" y2="${headH}" stroke="${p.accent}" stroke-width="3"/>`;
      break;

    case 'cv-minimal-hairline-grid':
      body += `
        <rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" stroke="${p.primary}" stroke-width="1.8" opacity="0.72"/>
        <rect x="${m}" y="${m}" width="${w - 2 * m}" height="6" fill="${p.primary}"/>
        <line x1="${m}" y1="${headH}" x2="${w - m}" y2="${headH}" stroke="${p.accent}" stroke-width="2"/>`;
      break;

    case 'cv-obsidian-gold-gala':
      body += `
        <rect x="0" y="0" width="${w}" height="${headH}" fill="${p.primary}" fill-opacity="0.9"/>
        <rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" fill="none" stroke="url(#${id}G)" stroke-width="2"/>
        <line x1="0" y1="${headH}" x2="${w}" y2="${headH}" stroke="url(#${id}G)" stroke-width="3.5"/>`;
      break;

    case 'cv-scallop-boutique-top': {
      const sc: string[] = [];
      const sw = w / 10;
      for (let i = 0; i < 10; i += 1) {
        sc.push(`<path d="M${i * sw},0 L${(i + 1) * sw},0 L${(i + 1) * sw},${headH * 0.8} A${sw / 2},${sw * 0.35} 0 0,1 ${i * sw},${headH * 0.8} Z" fill="${i % 2 === 0 ? p.primary : p.secondary}"/>`);
      }
      body += `<g clip-path="url(#${id}C)">${sc.join('')}</g>`;
      break;
    }

    case 'cv-dual-tone-split':
      body += `
        <rect x="0" y="0" width="${w}" height="${headH}" fill="${p.primary}"/>
        <rect x="0" y="${headH * 0.88}" width="${w * 0.45}" height="${headH * 0.12}" fill="${p.accent}"/>
        <rect x="${w * 0.45}" y="${headH * 0.88}" width="${w * 0.55}" height="${headH * 0.12}" fill="${p.secondary}"/>`;
      break;

    case 'cv-guilloche-wave-header': {
      const ws: string[] = [];
      for (let i = 0; i < 6; i += 1) {
        const y = 12 + i * 16;
        ws.push(`<path d="M0,${y} Q${w * 0.25},${y + 22} ${w * 0.5},${y - 10} T${w},${y + 12}" fill="none" stroke="${i % 2 === 0 ? p.accent : '#FFFFFF'}" stroke-width="1" opacity="0.3"/>`);
      }
      body += `<rect x="0" y="0" width="${w}" height="${headH}" fill="url(#${id}P)"/><g clip-path="url(#${id}C)">${ws.join('')}</g><line x1="0" y1="${headH}" x2="${w}" y2="${headH}" stroke="url(#${id}G)" stroke-width="3.5"/>`;
      break;
    }

    case 'cv-terrace-curve-base':
      body += `
        <g clip-path="url(#${id}C)">
          <rect x="0" y="0" width="${w}" height="${headH * 0.72}" fill="${p.primary}"/>
          <path d="M0,${headH * 0.72} Q${w * 0.5},${headH * 1.1} ${w},${headH * 0.72} L${w},${headH} L0,${headH} Z" fill="${p.secondary}" fill-opacity="0.22"/>
          <path d="M0,${h * 0.94} Q${w * 0.5},${h * 0.9} ${w},${h * 0.94} L${w},${h} L0,${h} Z" fill="${p.primary}"/>
        </g>`;
      break;
  }

  return wrapSvg(w, h, p, id, body);
}
