/**
 * Magnific Collection Art Engine — 30 vector certificate backgrounds & 5 award
 * seals modeled faithfully on the 5 reference screenshots supplied by the user.
 *
 * Every artwork is pure crisp SVG data-URL (infinite DPI for 300 DPI print) with
 * zero embedded text so every text field stays editable in CetakStudio.
 */
import { encodeSvg, ProPalette } from './proArt';

export type MagnificArtKind =
  | 'mag-glitter-wave'
  | 'mag-marble-ribbon'
  | 'mag-origami-slash'
  | 'mag-emerald-sweep'
  | 'mag-diag-blocks'
  | 'mag-bevel-triangle'
  | 'mag-chevron-wedge'
  | 'mag-aqua-double-wave'
  | 'mag-crimson-header'
  | 'mag-gold-silk-wave'
  | 'mag-coral-shards'
  | 'mag-diamond-mesh'
  | 'mag-memphis-confetti'
  | 'mag-botanical-wave'
  | 'mag-baroque-filigree'
  | 'mag-diamond-flaps'
  | 'mag-sport-capsule'
  | 'mag-tech-blueprint'
  | 'mag-moroccan-fan'
  | 'mag-taupe-palm'
  | 'mag-lowpoly-crystal'
  | 'mag-bauhaus-blocks'
  | 'mag-mosaic-corners'
  | 'mag-concentric-arcs'
  | 'mag-merah-putih'
  | 'mag-dark-deco-gold'
  | 'mag-prism-shards'
  | 'mag-halftone-swiss'
  | 'mag-dark-mosaic'
  | 'mag-satin-slash';

export type MagnificSealKind =
  | 'ribbon-gold'
  | 'black-gold-star'
  | 'crimson-rosette'
  | 'blue-first'
  | 'hex-crest';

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

/** Rich metallic gradient defs shared across Magnific artworks */
function commonDefs(p: ProPalette): string {
  const g1 = p.accent;
  const g2 = '#F8E39A';
  const g3 = p.accentDeep;
  return `
  <defs>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${g3}"/>
      <stop offset="32%" stop-color="${g1}"/>
      <stop offset="52%" stop-color="${g2}"/>
      <stop offset="76%" stop-color="${g1}"/>
      <stop offset="100%" stop-color="${g3}"/>
    </linearGradient>
    <linearGradient id="goldV" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${g2}"/>
      <stop offset="45%" stop-color="${g1}"/>
      <stop offset="100%" stop-color="${g3}"/>
    </linearGradient>
    <linearGradient id="priGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${p.primary}"/>
      <stop offset="65%" stop-color="${p.secondary}"/>
      <stop offset="100%" stop-color="${p.primary}"/>
    </linearGradient>
    <linearGradient id="priRev" x1="1" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${p.secondary}"/>
      <stop offset="100%" stop-color="${p.primary}"/>
    </linearGradient>
    <radialGradient id="softGlow" cx="50%" cy="45%" r="65%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="${p.primary}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="dotGrid" width="22" height="22" patternUnits="userSpaceOnUse">
      <circle cx="4" cy="4" r="1.8" fill="${p.primary}" opacity="0.14"/>
    </pattern>
    <pattern id="hexPat" width="60" height="52" patternUnits="userSpaceOnUse">
      <path d="M30 0 L60 15 L60 37 L30 52 L0 37 L0 15 Z" fill="none" stroke="${p.accent}" stroke-width="0.9" opacity="0.18"/>
    </pattern>
    <pattern id="marble" width="280" height="220" patternUnits="userSpaceOnUse">
      <rect width="280" height="220" fill="${p.paper}"/>
      <path d="M-10 40 Q60 10 120 55 T290 30" fill="none" stroke="#8C95A2" stroke-width="1.2" opacity="0.13"/>
      <path d="M-10 125 Q80 95 160 140 T290 110" fill="none" stroke="#8C95A2" stroke-width="1.8" opacity="0.1"/>
      <path d="M20 220 Q110 175 190 205 T295 170" fill="none" stroke="#6B7482" stroke-width="1" opacity="0.12"/>
    </pattern>
  </defs>`;
}

function sparkle(x: number, y: number, r: number, color: string): string {
  return `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z" fill="${color}" opacity="0.92"/>`;
}

function cornerFiligree(x: number, y: number, sx: number, sy: number, color: string): string {
  return `<g transform="translate(${x},${y}) scale(${sx},${sy})">
    <path d="M0 0 C50 0 90 18 120 52 C92 38 64 38 42 54 C54 76 54 104 40 132 C12 96 0 54 0 0 Z" fill="${color}" opacity="0.9"/>
    <path d="M10 10 C60 10 92 26 118 58" fill="none" stroke="${color}" stroke-width="2.4" opacity="0.85"/>
    <path d="M10 10 C10 60 26 92 58 118" fill="none" stroke="${color}" stroke-width="2.4" opacity="0.85"/>
    <circle cx="28" cy="28" r="8" fill="none" stroke="#FFFFFF" stroke-width="1.4" opacity="0.5"/>
    <path d="M68 20 C84 8 106 10 116 26 C100 32 82 28 68 20 Z" fill="${color}" opacity="0.85"/>
    <path d="M20 68 C8 84 10 106 26 116 C32 100 28 82 20 68 Z" fill="${color}" opacity="0.85"/>
    <path d="M126 10 Q158 10 176 28 Q154 32 134 24 Z" fill="${color}" opacity="0.65"/>
    <path d="M10 126 Q10 158 28 176 Q32 154 24 134 Z" fill="${color}" opacity="0.65"/>
  </g>`;
}

function innerFrame(W: number, H: number, m: number, color: string, sw = 2.2): string {
  return `<rect x="${m}" y="${m}" width="${W - m * 2}" height="${H - m * 2}" fill="none" stroke="${color}" stroke-width="${sw}"/>`;
}

export function buildMagnificArt(
  kind: MagnificArtKind,
  p: ProPalette,
  wMm: number,
  hMm: number,
  seed: string
): string {
  const W = 1200;
  const H = Math.max(420, Math.min(2000, Math.round((hMm / Math.max(1, wMm)) * W)));
  const defs = commonDefs(p);
  let body = '';

  switch (kind) {
    /* 1. SS1 #1: Deep navy/teal glowing fluid waves + gold glitter + white center */
    case 'mag-glitter-wave': {
      body = `
      <rect width="${W}" height="${H}" fill="${p.paper}"/>
      <path d="M0 0 H${W * 0.62} C${W * 0.44} ${H * 0.14} ${W * 0.22} ${H * 0.08} 0 ${H * 0.34} Z" fill="url(#priGrad)"/>
      <path d="M0 ${H * 0.34} C${W * 0.22} ${H * 0.08} ${W * 0.44} ${H * 0.14} ${W * 0.62} 0" fill="none" stroke="url(#gold)" stroke-width="10"/>
      <path d="M0 ${H * 0.41} C${W * 0.2} ${H * 0.18} ${W * 0.42} ${H * 0.21} ${W * 0.68} 0" fill="none" stroke="url(#gold)" stroke-width="3" opacity="0.7"/>
      <path d="M${W} ${H} H${W * 0.36} C${W * 0.56} ${H * 0.85} ${W * 0.8} ${H * 0.92} ${W} ${H * 0.64} Z" fill="url(#priRev)"/>
      <path d="M${W} ${H * 0.64} C${W * 0.8} ${H * 0.92} ${W * 0.56} ${H * 0.85} ${W * 0.36} ${H}" fill="none" stroke="url(#gold)" stroke-width="10"/>
      <path d="M${W} ${H * 0.56} C${W * 0.82} ${H * 0.8} ${W * 0.55} ${H * 0.78} ${W * 0.3} ${H}" fill="none" stroke="url(#gold)" stroke-width="3" opacity="0.7"/>
      <rect x="46" y="42" width="${W - 92}" height="${H - 84}" fill="none" stroke="url(#gold)" stroke-width="4"/>
      <rect x="58" y="54" width="${W - 116}" height="${H - 108}" fill="none" stroke="${p.primary}" stroke-width="1.2" opacity="0.35"/>
      ${sparkle(W * 0.22, H * 0.12, 16, '#FBE9A6')}
      ${sparkle(W * 0.12, H * 0.24, 11, '#FFFFFF')}
      ${sparkle(W * 0.84, H * 0.79, 15, '#FBE9A6')}
      ${sparkle(W * 0.72, H * 0.89, 10, '#FFFFFF')}
      ${Array.from({ length: 24 }, (_, i) => {
        const px = i < 12 ? rnd(seed, i) * W * 0.48 : W - rnd(seed, i) * W * 0.48;
        const py = i < 12 ? rnd(seed, i + 40) * H * 0.24 : H - rnd(seed, i + 40) * H * 0.24;
        return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(1.5 + rnd(seed, i + 90) * 3.2).toFixed(1)}" fill="#FCE59B" opacity="0.7"/>`;
      }).join('')}`;
      break;
    }

    /* 2. SS1 #2: Vertical curved left metallic layered ribbons on marble */
    case 'mag-marble-ribbon': {
      body = `
      <rect width="${W}" height="${H}" fill="url(#marble)"/>
      <path d="M0 0 H${W * 0.2} C${W * 0.08} ${H * 0.26} ${W * 0.1} ${H * 0.72} ${W * 0.26} ${H} H0 Z" fill="url(#priGrad)"/>
      <path d="M${W * 0.05} 0 C${W * 0.17} ${H * 0.28} ${W * 0.18} ${H * 0.72} ${W * 0.08} ${H} L0 ${H} V0 Z" fill="${p.secondary}" opacity="0.45"/>
      <path d="M${W * 0.2} 0 C${W * 0.09} ${H * 0.26} ${W * 0.11} ${H * 0.72} ${W * 0.26} ${H}" fill="none" stroke="url(#gold)" stroke-width="11"/>
      <path d="M${W * 0.24} 0 C${W * 0.14} ${H * 0.3} ${W * 0.15} ${H * 0.68} ${W * 0.3} ${H}" fill="none" stroke="${p.secondary}" stroke-width="6" opacity="0.75"/>
      <path d="M${W * 0.275} 0 C${W * 0.18} ${H * 0.32} ${W * 0.19} ${H * 0.66} ${W * 0.335} ${H}" fill="none" stroke="url(#gold)" stroke-width="2.5" opacity="0.8"/>
      <rect x="${W * 0.03}" y="${H * 0.04}" width="${W * 0.94}" height="${H * 0.92}" fill="none" stroke="url(#gold)" stroke-width="1.8" opacity="0.55"/>`;
      break;
    }

    /* 3. SS1 #3: Bold folded origami corner ribbons + crisp inner gold frame */
    case 'mag-origami-slash': {
      body = `
      <rect width="${W}" height="${H}" fill="${p.paper}"/>
      <polygon points="${W * 0.68},0 ${W},0 ${W},${H * 0.44}" fill="${p.primary}"/>
      <polygon points="${W * 0.63},0 ${W * 0.72},0 ${W},${H * 0.36} ${W},${H * 0.48}" fill="url(#gold)"/>
      <polygon points="${W * 0.78},0 ${W},0 ${W},${H * 0.26}" fill="${p.secondary}" opacity="0.85"/>
      <polygon points="0,${H * 0.56} 0,${H} ${W * 0.32},${H}" fill="${p.primary}"/>
      <polygon points="0,${H * 0.52} 0,${H * 0.63} ${W * 0.28},${H} ${W * 0.38},${H}" fill="url(#gold)"/>
      <polygon points="0,${H * 0.74} 0,${H} ${W * 0.21},${H}" fill="${p.secondary}" opacity="0.85"/>
      <rect x="44" y="42" width="${W - 88}" height="${H - 84}" fill="none" stroke="url(#gold)" stroke-width="4"/>
      <rect x="56" y="54" width="${W - 112}" height="${H - 108}" fill="none" stroke="${p.primary}" stroke-width="1.2" opacity="0.4"/>`;
      break;
    }

    /* 4. SS1 #4: Deep jewel sweeping curved header & footer corners */
    case 'mag-emerald-sweep': {
      body = `
      <rect width="${W}" height="${H}" fill="url(#priGrad)"/>
      <rect x="42" y="38" width="${W - 84}" height="${H - 76}" rx="12" fill="${p.paper}"/>
      <path d="M42 38 H${W * 0.36} C${W * 0.22} ${H * 0.14} ${W * 0.14} ${H * 0.22} 42 ${H * 0.42} Z" fill="url(#priRev)"/>
      <path d="M${W * 0.36} 38 C${W * 0.22} ${H * 0.14} ${W * 0.14} ${H * 0.22} 42 ${H * 0.42}" fill="none" stroke="url(#gold)" stroke-width="9"/>
      <path d="M${W - 42} ${H - 38} H${W * 0.64} C${W * 0.78} ${H * 0.86} ${W * 0.86} ${H * 0.78} ${W - 42} ${H * 0.58} Z" fill="url(#priRev)"/>
      <path d="M${W * 0.64} ${H - 38} C${W * 0.78} ${H * 0.86} ${W * 0.86} ${H * 0.78} ${W - 42} ${H * 0.58}" fill="none" stroke="url(#gold)" stroke-width="9"/>
      <rect x="56" y="52" width="${W - 112}" height="${H - 104}" rx="8" fill="none" stroke="url(#gold)" stroke-width="2.5"/>`;
      break;
    }

    /* 5. SS1 #5: Bold tilted overlapping diagonal geometric blocks */
    case 'mag-diag-blocks': {
      body = `
      <rect width="${W}" height="${H}" fill="${p.paper}"/>
      <rect x="0" y="0" width="${W}" height="${H}" fill="url(#dotGrid)" opacity="0.35"/>
      <g>
        <polygon points="${W * 0.58},0 ${W * 0.72},0 ${W * 0.94},${H * 0.36} ${W * 0.8},${H * 0.36}" fill="${p.primary}"/>
        <polygon points="${W * 0.7},0 ${W * 0.8},0 ${W},${H * 0.3} ${W},${H * 0.42}" fill="url(#gold)"/>
        <polygon points="${W * 0.82},0 ${W},0 ${W},${H * 0.28}" fill="${p.secondary}"/>
        <polygon points="${W * 0.74},${H * 0.14} ${W * 0.81},${H * 0.14} ${W * 0.9},${H * 0.28} ${W * 0.83},${H * 0.28}" fill="${p.paper}" opacity="0.28"/>
      </g>
      <g>
        <polygon points="0,${H * 0.62} ${W * 0.12},${H * 0.62} ${W * 0.32},${H} ${W * 0.18},${H}" fill="${p.primary}"/>
        <polygon points="0,${H * 0.72} ${W * 0.08},${H * 0.72} ${W * 0.25},${H} 0,${H}" fill="url(#gold)"/>
        <polygon points="${W * 0.24},${H * 0.86} ${W * 0.36},${H * 0.86} ${W * 0.44},${H} ${W * 0.32},${H}" fill="${p.secondary}"/>
      </g>
      ${innerFrame(W, H, 36, p.accent, 2.2)}`;
      break;
    }

    /* 6. SS1 #6: Sharp royal triangular double corner bevels */
    case 'mag-bevel-triangle': {
      body = `
      <rect width="${W}" height="${H}" fill="${p.paper}"/>
      <polygon points="0,0 ${W * 0.32},0 0,${H * 0.56}" fill="url(#priGrad)"/>
      <polygon points="${W * 0.27},0 ${W * 0.36},0 0,${H * 0.64} 0,${H * 0.49}" fill="url(#gold)"/>
      <polygon points="0,0 ${W * 0.16},0 0,${H * 0.28}" fill="${p.secondary}" opacity="0.6"/>
      <polygon points="${W},${H} ${W * 0.68},${H} ${W},${H * 0.44}" fill="url(#priRev)"/>
      <polygon points="${W * 0.73},${H} ${W * 0.64},${H} ${W},${H * 0.36} ${W},${H * 0.51}" fill="url(#gold)"/>
      <polygon points="${W},${H} ${W * 0.84},${H} ${W},${H * 0.72}" fill="${p.secondary}" opacity="0.6"/>
      <polygon points="${W},0 ${W * 0.82},0 ${W},${H * 0.28}" fill="${p.accent}" opacity="0.45"/>
      <polygon points="0,${H} ${W * 0.18},${H} 0,${H * 0.72}" fill="${p.accent}" opacity="0.45"/>
      ${innerFrame(W, H, 46, p.accent, 2)}`;
      break;
    }

    /* 7. SS1 #7: Stepped chevron corner wedges */
    case 'mag-chevron-wedge': {
      body = `
      <rect width="${W}" height="${H}" fill="${p.paper}"/>
      <rect x="28" y="28" width="${W - 56}" height="${H - 56}" fill="none" stroke="url(#gold)" stroke-width="5"/>
      <polygon points="28,28 190,28 110,120 28,200" fill="${p.primary}"/>
      <polygon points="190,28 245,28 135,148 110,120" fill="url(#gold)"/>
      <polygon points="28,200 110,120 135,148 28,265" fill="${p.secondary}"/>
      <polygon points="${W - 28},28 ${W - 190},28 ${W - 110},120 ${W - 28},200" fill="${p.primary}"/>
      <polygon points="${W - 190},28 ${W - 245},28 ${W - 135},148 ${W - 110},120" fill="url(#gold)"/>
      <polygon points="${W - 28},200 ${W - 110},120 ${W - 135},148 ${W - 28},265" fill="${p.secondary}"/>
      <polygon points="28,${H - 28} 210,${H - 28} 120,${H - 130} 28,${H - 230}" fill="${p.primary}"/>
      <polygon points="210,${H - 28} 275,${H - 28} 148,${H - 160} 120,${H - 130}" fill="url(#gold)"/>
      <polygon points="${W - 28},${H - 28} ${W - 210},${H - 28} ${W - 120},${H - 130} ${W - 28},${H - 230}" fill="${p.primary}"/>
      <polygon points="${W - 210},${H - 28} ${W - 275},${H - 28} ${W - 148},${H - 160} ${W - 120},${H - 130}" fill="url(#gold)"/>`;
      break;
    }

    /* 8. SS1 #8: Curved wavy aqua/green & gold double edge waves */
    case 'mag-aqua-double-wave': {
      body = `
      <rect width="${W}" height="${H}" fill="${p.paper}"/>
      <path d="M0 0 H${W} V${H * 0.14} C${W * 0.78} ${H * 0.04} ${W * 0.62} ${H * 0.22} ${W * 0.34} ${H * 0.12} C${W * 0.18} ${H * 0.06} ${W * 0.08} ${H * 0.16} 0 ${H * 0.2} Z" fill="url(#priGrad)"/>
      <path d="M0 ${H * 0.2} C${W * 0.08} ${H * 0.16} ${W * 0.18} ${H * 0.06} ${W * 0.34} ${H * 0.12} C${W * 0.62} ${H * 0.22} ${W * 0.78} ${H * 0.04} ${W} ${H * 0.14}" fill="none" stroke="url(#gold)" stroke-width="8"/>
      <path d="M0 ${H} H${W} V${H * 0.8} C${W * 0.84} ${H * 0.92} ${W * 0.64} ${H * 0.78} ${W * 0.38} ${H * 0.88} C${W * 0.18} ${H * 0.95} ${W * 0.08} ${H * 0.84} 0 ${H * 0.82} Z" fill="url(#priRev)"/>
      <path d="M0 ${H * 0.82} C${W * 0.08} ${H * 0.84} ${W * 0.18} ${H * 0.95} ${W * 0.38} ${H * 0.88} C${W * 0.64} ${H * 0.78} ${W * 0.84} ${H * 0.92} ${W} ${H * 0.8}" fill="none" stroke="url(#gold)" stroke-width="8"/>
      <rect x="42" y="42" width="${W - 84}" height="${H - 84}" fill="none" stroke="url(#gold)" stroke-width="2" opacity="0.6"/>`;
      break;
    }

    /* 9. SS1 #9: Classic bold curved top header banner with thin gold band */
    case 'mag-crimson-header': {
      body = `
      <rect width="${W}" height="${H}" fill="url(#marble)"/>
      <path d="M0 0 H${W} V${H * 0.28} Q${W * 0.5} ${H * 0.4} 0 ${H * 0.28} Z" fill="url(#priGrad)"/>
      <path d="M0 ${H * 0.28} Q${W * 0.5} ${H * 0.4} ${W} ${H * 0.28}" fill="none" stroke="url(#gold)" stroke-width="10"/>
      <rect x="0" y="${H - 44}" width="${W}" height="44" fill="url(#priGrad)"/>
      <rect x="0" y="${H - 52}" width="${W}" height="8" fill="url(#gold)"/>
      <rect x="40" y="36" width="${W - 80}" height="${H - 72}" fill="none" stroke="url(#gold)" stroke-width="2.6"/>`;
      break;
    }

    /* 10. SS1 #10: Flowing 3D layered metallic gold silk wave on left + dashed border */
    case 'mag-gold-silk-wave': {
      body = `
      <rect width="${W}" height="${H}" fill="${p.paper}"/>
      <path d="M0 0 H${W * 0.14} C${W * 0.24} ${H * 0.16} ${W * 0.04} ${H * 0.34} ${W * 0.16} ${H * 0.52} C${W * 0.26} ${H * 0.68} ${W * 0.06} ${H * 0.84} ${W * 0.18} ${H} H0 Z" fill="url(#gold)" opacity="0.95"/>
      <path d="M0 0 H${W * 0.08} C${W * 0.17} ${H * 0.18} ${W * 0.0} ${H * 0.38} ${W * 0.1} ${H * 0.56} C${W * 0.19} ${H * 0.72} ${W * 0.02} ${H * 0.88} ${W * 0.1} ${H} H0 Z" fill="${p.accentDeep}" opacity="0.55"/>
      <path d="M${W * 0.14} 0 C${W * 0.24} ${H * 0.16} ${W * 0.04} ${H * 0.34} ${W * 0.16} ${H * 0.52} C${W * 0.26} ${H * 0.68} ${W * 0.06} ${H * 0.84} ${W * 0.18} ${H}" fill="none" stroke="#FFFFFF" stroke-width="3" opacity="0.7"/>
      <rect x="44" y="42" width="${W - 88}" height="${H - 84}" fill="none" stroke="${p.primary}" stroke-width="2" stroke-dasharray="10 7" opacity="0.4"/>
      <rect x="58" y="56" width="${W - 116}" height="${H - 112}" fill="none" stroke="url(#gold)" stroke-width="2"/>`;
      break;
    }

    /* 11. SS1 #11: Vibrant coral/primary overlapping geometric shards */
    case 'mag-coral-shards': {
      body = `
      <rect width="${W}" height="${H}" fill="${p.paper}"/>
      <g>
        <polygon points="0,0 ${W * 0.3},0 ${W * 0.16},${H * 0.38} 0,${H * 0.2}" fill="${p.primary}"/>
        <polygon points="${W * 0.06},0 ${W * 0.24},0 ${W * 0.04},${H * 0.54} 0,${H * 0.3}" fill="${p.secondary}" opacity="0.88"/>
        <polygon points="0,${H * 0.18} ${W * 0.18},${H * 0.05} ${W * 0.11},${H * 0.42} 0,${H * 0.48}" fill="${p.accent}" opacity="0.65"/>
        <polygon points="${W * 0.13},${H * 0.02} ${W * 0.34},0 ${W * 0.18},${H * 0.12}" fill="url(#gold)"/>
      </g>
      <g>
        <polygon points="${W},${H} ${W * 0.7},${H} ${W * 0.84},${H * 0.62} ${W},${H * 0.8}" fill="${p.primary}"/>
        <polygon points="${W * 0.94},${H} ${W * 0.76},${H} ${W * 0.96},${H * 0.46} ${W},${H * 0.7}" fill="${p.secondary}" opacity="0.88"/>
        <polygon points="${W},${H * 0.82} ${W * 0.82},${H * 0.95} ${W * 0.89},${H * 0.58} ${W},${H * 0.52}" fill="${p.accent}" opacity="0.65"/>
      </g>
      ${innerFrame(W, H, 46, p.accent, 2)}`;
      break;
    }

    /* 12. SS1 #12: Faceted diamond polygon mesh + sweeping navy/gold corner curves */
    case 'mag-diamond-mesh': {
      let mesh = '';
      const step = 96;
      for (let y = 0; y < H + step; y += step) {
        for (let x = 0; x < W + step; x += step) {
          const op = (0.025 + rnd(seed, x * 13 + y) * 0.05).toFixed(3);
          mesh += `<polygon points="${x},${y} ${x + step},${y} ${x + step / 2},${y + step}" fill="${p.primary}" opacity="${op}"/>`;
        }
      }
      body = `
      <rect width="${W}" height="${H}" fill="${p.paper}"/>
      ${mesh}
      <path d="M0 0 H${W * 0.32} Q${W * 0.14} ${H * 0.1} 0 ${H * 0.34} Z" fill="url(#priGrad)"/>
      <path d="M${W * 0.32} 0 Q${W * 0.14} ${H * 0.1} 0 ${H * 0.34}" fill="none" stroke="url(#gold)" stroke-width="8"/>
      <path d="M${W} 0 H${W * 0.68} Q${W * 0.86} ${H * 0.1} ${W} ${H * 0.34} Z" fill="url(#priRev)"/>
      <path d="M${W * 0.68} 0 Q${W * 0.86} ${H * 0.1} ${W} ${H * 0.34}" fill="none" stroke="url(#gold)" stroke-width="8"/>
      <path d="M0 ${H} H${W * 0.36} Q${W * 0.16} ${H * 0.9} 0 ${H * 0.68} Z" fill="${p.secondary}" opacity="0.22"/>
      <path d="M${W} ${H} H${W * 0.64} Q${W * 0.84} ${H * 0.9} ${W} ${H * 0.68} Z" fill="${p.secondary}" opacity="0.22"/>`;
      break;
    }

    /* 13. SS1 #13: Playful Memphis confetti pattern corners */
    case 'mag-memphis-confetti': {
      const shapes = (ox: number, oy: number, s: number) => `
      <g transform="translate(${ox},${oy}) scale(${s})">
        <polygon points="10,10 130,10 10,130" fill="${p.primary}" opacity="0.88"/>
        <circle cx="95" cy="95" r="22" fill="${p.accent}" opacity="0.9"/>
        <circle cx="165" cy="38" r="11" fill="${p.secondary}"/>
        <path d="M140 82 Q155 62 170 82 T200 82" fill="none" stroke="${p.primary}" stroke-width="7" stroke-linecap="round"/>
        <path d="M40 165 Q60 150 80 165 T120 165" fill="none" stroke="${p.accentDeep}" stroke-width="6" stroke-linecap="round"/>
        <polygon points="150,120 190,135 162,170" fill="${p.secondary}" opacity="0.8"/>
        <circle cx="38" cy="215" r="8" fill="${p.accent}"/>
        <rect x="200" y="18" width="18" height="18" rx="4" fill="${p.accent}" transform="rotate(24 209 27)"/>
      </g>`;
      body = `
      <rect width="${W}" height="${H}" fill="${p.paper}"/>
      ${shapes(0, 0, 1.15)}
      <g transform="translate(${W},${H}) rotate(180)">${shapes(0, 0, 1.15)}</g>
      <g transform="translate(${W},0) scale(-0.78,0.78)">${shapes(0, 0, 1)}</g>
      <g transform="translate(0,${H}) scale(0.78,-0.78)">${shapes(0, 0, 1)}</g>
      ${innerFrame(W, H, 48, p.primary, 2.2)}`;
      break;
    }

    /* 14. SS1 #14: Botanical gold line-art leaves + sweeping starry dark bottom wave */
    case 'mag-botanical-wave': {
      const leaf = (x: number, y: number, ang: number, sc: number, col: string) =>
        `<g transform="translate(${x},${y}) rotate(${ang}) scale(${sc})">
          <path d="M0 0 C18 -26 48 -30 78 -10 C56 14 26 18 0 0 Z" fill="${col}" opacity="0.72"/>
          <path d="M0 0 L68 -8" fill="none" stroke="${p.paper}" stroke-width="1.8" opacity="0.5"/>
        </g>`;
      body = `
      <rect width="${W}" height="${H}" fill="${p.paper}"/>
      <rect x="34" y="34" width="${W - 68}" height="${H - 68}" fill="none" stroke="url(#gold)" stroke-width="3.2"/>
      ${leaf(44, 150, -35, 1.15, p.accent)}
      ${leaf(62, 110, 8, 0.95, p.accentDeep)}
      ${leaf(90, 80, 48, 1.0, p.accent)}
      ${leaf(W - 44, 150, -145, 1.15, p.accent)}
      ${leaf(W - 72, 102, 165, 0.95, p.accentDeep)}
      <path d="M0 ${H} V${H * 0.68} C${W * 0.24} ${H * 0.84} ${W * 0.48} ${H * 0.94} ${W * 0.72} ${H} Z" fill="url(#priGrad)"/>
      <path d="M0 ${H * 0.68} C${W * 0.24} ${H * 0.84} ${W * 0.48} ${H * 0.94} ${W * 0.72} ${H}" fill="none" stroke="url(#gold)" stroke-width="8"/>
      <path d="M0 ${H * 0.73} C${W * 0.22} ${H * 0.88} ${W * 0.46} ${H * 0.96} ${W * 0.64} ${H}" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.5"/>
      ${sparkle(W * 0.1, H * 0.84, 13, '#FBE9A6')}
      ${sparkle(W * 0.26, H * 0.93, 9, '#FFFFFF')}`;
      break;
    }

    /* 15. SS1 #15 & SS3 #4: Rich baroque gold corner filigree + stepped inner border */
    case 'mag-baroque-filigree': {
      const dark = p.isDark;
      body = `
      <rect width="${W}" height="${H}" fill="${dark ? p.primary : p.paper}"/>
      <rect width="${W}" height="${H}" fill="url(#softGlow)"/>
      <rect x="30" y="28" width="${W - 60}" height="${H - 56}" fill="none" stroke="url(#gold)" stroke-width="6"/>
      <rect x="48" y="46" width="${W - 96}" height="${H - 92}" fill="none" stroke="${dark ? p.accent : p.primary}" stroke-width="2.6"/>
      ${cornerFiligree(54, 52, 1.05, 1.05, 'url(#gold)')}
      ${cornerFiligree(W - 54, 52, -1.05, 1.05, 'url(#gold)')}
      ${cornerFiligree(54, H - 52, 1.05, -1.05, 'url(#gold)')}
      ${cornerFiligree(W - 54, H - 52, -1.05, -1.05, 'url(#gold)')}
      <path d="M${W * 0.36} 46 Q${W * 0.5} 78 ${W * 0.64} 46" fill="none" stroke="url(#gold)" stroke-width="3"/>
      <path d="M${W * 0.36} ${H - 46} Q${W * 0.5} ${H - 78} ${W * 0.64} ${H - 46}" fill="none" stroke="url(#gold)" stroke-width="3"/>`;
      break;
    }

    /* 16. SS1 #16: Symmetrical geometric diamond-chevron flaps */
    case 'mag-diamond-flaps': {
      body = `
      <rect width="${W}" height="${H}" fill="${p.primary}"/>
      <polygon points="0,0 ${W * 0.16},0 ${W * 0.28},${H * 0.5} ${W * 0.16},${H} 0,${H}" fill="${p.primary}"/>
      <polygon points="${W * 0.1},0 ${W * 0.19},0 ${W * 0.32},${H * 0.5} ${W * 0.19},${H} ${W * 0.1},${H} ${W * 0.23},${H * 0.5}" fill="url(#gold)"/>
      <polygon points="${W},0 ${W * 0.84},0 ${W * 0.72},${H * 0.5} ${W * 0.84},${H} ${W},${H}" fill="${p.primary}"/>
      <polygon points="${W * 0.9},0 ${W * 0.81},0 ${W * 0.68},${H * 0.5} ${W * 0.81},${H} ${W * 0.9},${H} ${W * 0.77},${H * 0.5}" fill="url(#gold)"/>
      <polygon points="${W * 0.2},36 ${W * 0.8},36 ${W * 0.9},${H * 0.5} ${W * 0.8},${H - 36} ${W * 0.2},${H - 36} ${W * 0.1},${H * 0.5}" fill="${p.paper}"/>
      <polygon points="${W * 0.21},52 ${W * 0.79},52 ${W * 0.885},${H * 0.5} ${W * 0.79},${H - 52} ${W * 0.21},${H - 52} ${W * 0.115},${H * 0.5}" fill="none" stroke="url(#gold)" stroke-width="2.4"/>`;
      break;
    }

    /* 17. SS1 #17: Bright rounded capsule corner tabs (sport / scholarship) */
    case 'mag-sport-capsule': {
      body = `
      <rect width="${W}" height="${H}" fill="${p.paper}"/>
      <rect x="-40" y="60" width="210" height="44" rx="22" fill="${p.primary}" transform="rotate(-38 65 82)"/>
      <rect x="-25" y="130" width="160" height="24" rx="12" fill="${p.accent}" transform="rotate(-38 55 142)"/>
      <rect x="${W - 170}" y="60" width="210" height="44" rx="22" fill="${p.primary}" transform="rotate(38 ${W - 65} 82)"/>
      <rect x="${W - 135}" y="130" width="160" height="24" rx="12" fill="${p.accent}" transform="rotate(38 ${W - 55} 142)"/>
      <rect x="-40" y="${H - 104}" width="210" height="44" rx="22" fill="${p.secondary}" transform="rotate(38 65 ${H - 82})"/>
      <rect x="${W - 170}" y="${H - 104}" width="210" height="44" rx="22" fill="${p.secondary}" transform="rotate(-38 ${W - 65} ${H - 82})"/>
      <rect x="64" y="54" width="${W - 128}" height="${H - 108}" rx="28" fill="none" stroke="${p.accent}" stroke-width="4.5"/>`;
      break;
    }

    /* 18. SS1 #18: Crisp light-blue tech blueprint arcs & diagonal pill bars */
    case 'mag-tech-blueprint': {
      body = `
      <rect width="${W}" height="${H}" fill="${p.paper}"/>
      <rect width="${W}" height="${H}" fill="url(#dotGrid)" opacity="0.5"/>
      <circle cx="95" cy="95" r="175" fill="none" stroke="${p.primary}" stroke-width="34" opacity="0.16"/>
      <circle cx="95" cy="95" r="120" fill="none" stroke="${p.accent}" stroke-width="8" stroke-dasharray="28 14" opacity="0.85"/>
      <circle cx="${W - 85}" cy="${H - 85}" r="185" fill="none" stroke="${p.secondary}" stroke-width="36" opacity="0.22"/>
      <circle cx="${W - 85}" cy="${H - 85}" r="130" fill="none" stroke="${p.accent}" stroke-width="9" stroke-dasharray="22 14" opacity="0.9"/>
      <rect x="0" y="${H * 0.44}" width="18" height="${H * 0.24}" rx="9" fill="${p.primary}"/>
      <rect x="${W - 18}" y="${H * 0.3}" width="18" height="${H * 0.24}" rx="9" fill="${p.accent}"/>
      <rect x="44" y="42" width="${W - 88}" height="${H - 84}" rx="18" fill="none" stroke="${p.primary}" stroke-width="2" opacity="0.45"/>`;
      break;
    }

    /* 19. SS1 #19: Moroccan scalloped fan petals along left edge */
    case 'mag-moroccan-fan': {
      let fans = '';
      for (let i = 0; i < 4; i += 1) {
        const fy = H * (0.14 + i * 0.24);
        const fx = i % 2 === 0 ? 48 : 8;
        fans += `<g transform="translate(${fx},${fy})">
          <circle r="118" fill="${p.primary}" opacity="0.92"/>
          <circle r="102" fill="none" stroke="url(#gold)" stroke-width="4"/>
          <circle r="84" fill="none" stroke="url(#gold)" stroke-width="2.4" stroke-dasharray="8 6"/>
          <circle r="64" fill="none" stroke="url(#gold)" stroke-width="3"/>
          <circle r="44" fill="${p.secondary}"/>
          <circle r="24" fill="none" stroke="url(#gold)" stroke-width="2.6"/>
        </g>`;
      }
      body = `
      <rect width="${W}" height="${H}" fill="${p.paper}"/>
      ${fans}
      <polygon points="${W * 0.72},${H} ${W},${H * 0.62} ${W},${H}" fill="${p.primary}"/>
      <path d="M${W * 0.72} ${H} L${W} ${H * 0.62}" stroke="url(#gold)" stroke-width="8"/>
      <rect x="40" y="36" width="${W - 80}" height="${H - 72}" fill="none" stroke="url(#gold)" stroke-width="3.2"/>`;
      break;
    }

    /* 20. SS1 #20: Warm folded chevron sides with olive-gold palm leaves */
    case 'mag-taupe-palm': {
      const palm = (x: number, y: number, sx: number) => `
      <g transform="translate(${x},${y}) scale(${sx},1)">
        ${Array.from({ length: 7 }, (_, i) => {
          const ang = -65 + i * 20;
          return `<ellipse cx="46" cy="0" rx="46" ry="9" fill="${i % 2 === 0 ? p.primary : p.accent}" opacity="0.78" transform="rotate(${ang} 0 0)"/>`;
        }).join('')}
      </g>`;
      body = `
      <rect width="${W}" height="${H}" fill="${p.paper}"/>
      <polygon points="0,0 ${W * 0.14},0 ${W * 0.04},${H * 0.5} ${W * 0.14},${H} 0,${H}" fill="${p.accentDeep}" opacity="0.88"/>
      <polygon points="${W},0 ${W * 0.86},0 ${W * 0.96},${H * 0.5} ${W * 0.86},${H} ${W},${H}" fill="${p.accentDeep}" opacity="0.88"/>
      ${palm(56, H * 0.76, 1.35)}
      ${palm(W - 56, H * 0.76, -1.35)}
      <rect x="48" y="42" width="${W - 96}" height="${H - 84}" fill="none" stroke="url(#gold)" stroke-width="3"/>`;
      break;
    }

    /* 21. SS2 #4: Low-poly crystal mosaic left & right headers */
    case 'mag-lowpoly-crystal': {
      const cols = [p.primary, p.secondary, p.accent, p.accentDeep, '#42C6D8'];
      let poly = '';
      for (let i = 0; i < 14; i += 1) {
        const y0 = (H / 10) * i - 40;
        const x1 = 90 + rnd(seed, i) * 145;
        const y1 = y0 + 50 + rnd(seed, i + 20) * 65;
        poly += `<polygon points="0,${y0} ${x1},${y1} 0,${y0 + 135}" fill="${cols[i % cols.length]}" opacity="0.85"/>`;
        poly += `<polygon points="${W},${y0} ${W - x1},${y1} ${W},${y0 + 135}" fill="${cols[(i + 2) % cols.length]}" opacity="0.85"/>`;
      }
      body = `
      <rect width="${W}" height="${H}" fill="${p.paper}"/>
      ${poly}
      <rect x="52" y="44" width="${W - 104}" height="${H - 88}" fill="${p.paper}" opacity="0.9"/>
      ${innerFrame(W, H, 52, p.accent, 3)}`;
      break;
    }

    /* 22. SS2 #7 & SS4 #8: Vibrant Bauhaus retro geometric blocks */
    case 'mag-bauhaus-blocks': {
      const cs = [p.primary, p.secondary, p.accent, '#E8732A', '#1B9AAA'];
      body = `
      <rect width="${W}" height="${H}" fill="${p.paper}"/>
      <g>
        <rect x="30" y="30" width="90" height="90" fill="${cs[0]}"/>
        <circle cx="75" cy="75" r="32" fill="${cs[2]}"/>
        <path d="M120 30 A90 90 0 0 1 210 120 H120 Z" fill="${cs[3]}"/>
        <rect x="30" y="120" width="90" height="90" fill="${cs[4]}"/>
        <circle cx="75" cy="165" r="22" fill="${p.paper}"/>
        <circle cx="155" cy="165" r="14" fill="${cs[1]}"/>
        <circle cx="240" cy="60" r="18" fill="${cs[2]}"/>
      </g>
      <g transform="translate(${W},${H}) rotate(180)">
        <rect x="30" y="30" width="96" height="96" fill="${cs[3]}"/>
        <circle cx="78" cy="78" r="34" fill="${cs[0]}"/>
        <path d="M126 30 A96 96 0 0 1 222 126 H126 Z" fill="${cs[2]}"/>
        <rect x="30" y="126" width="96" height="96" fill="${cs[1]}"/>
        <circle cx="78" cy="174" r="24" fill="${cs[4]}"/>
      </g>
      <path d="M${W - 90} 58 H${W - 60} M${W - 75} 43 V73" stroke="${cs[0]}" stroke-width="6"/>
      <path d="M62 ${H - 72} H92 M77 ${H - 87} V${H - 57}" stroke="${cs[3]}" stroke-width="6"/>
      <rect x="30" y="30" width="${W - 60}" height="${H - 60}" fill="none" stroke="${p.primary}" stroke-width="2" opacity="0.22"/>`;
      break;
    }

    /* 23. SS2 #8 & SS5 #5: Stained-glass multi-color triangular mosaic corners */
    case 'mag-mosaic-corners': {
      const pal = [p.primary, p.secondary, p.accent, '#D63858', '#1D9A8A', '#F4B43A'];
      const cluster = (cx: number, cy: number, sx: number, sy: number) => {
        let g = `<g transform="translate(${cx},${cy}) scale(${sx},${sy})">`;
        for (let r = 0; r < 5; r += 1) {
          for (let c = 0; c < 5 - r; c += 1) {
            const x = c * 52;
            const y = r * 52;
            g += `<polygon points="${x},${y} ${x + 52},${y} ${x},${y + 52}" fill="${pal[(r * 3 + c) % pal.length]}" opacity="0.92"/>`;
            g += `<polygon points="${x + 52},${y} ${x + 52},${y + 52} ${x},${y + 52}" fill="${pal[(r * 3 + c + 2) % pal.length]}" opacity="0.76"/>`;
          }
        }
        return g + '</g>';
      };
      body = `
      <rect width="${W}" height="${H}" fill="${p.paper}"/>
      ${cluster(0, 0, 1, 1)}
      ${cluster(W, 0, -0.72, 0.72)}
      ${cluster(W, H, -1, -1)}
      ${cluster(0, H, 0.72, -0.72)}
      ${innerFrame(W, H, 42, p.accent, 2)}`;
      break;
    }

    /* 24. SS2 #10: Minimal concentric quarter-circles & arc rings */
    case 'mag-concentric-arcs': {
      body = `
      <rect width="${W}" height="${H}" fill="${p.paper}"/>
      <g>
        <circle cx="65" cy="85" r="190" fill="none" stroke="${p.accent}" stroke-width="3" opacity="0.85"/>
        <circle cx="65" cy="85" r="140" fill="none" stroke="${p.primary}" stroke-width="18" opacity="0.16"/>
        <circle cx="65" cy="85" r="88" fill="${p.accent}" opacity="0.88"/>
        <circle cx="195" cy="180" r="24" fill="${p.primary}"/>
        <circle cx="145" cy="240" r="11" fill="${p.secondary}"/>
      </g>
      <g transform="translate(${W},${H})">
        <circle cx="-65" cy="-85" r="200" fill="none" stroke="${p.primary}" stroke-width="4" opacity="0.7"/>
        <circle cx="-65" cy="-85" r="148" fill="none" stroke="${p.accent}" stroke-width="16" opacity="0.24"/>
        <circle cx="-65" cy="-85" r="90" fill="${p.primary}" opacity="0.9"/>
        <circle cx="-185" cy="-165" r="18" fill="${p.accent}"/>
      </g>
      <rect x="44" y="42" width="${W - 88}" height="${H - 84}" fill="none" stroke="${p.primary}" stroke-width="1.5" opacity="0.24"/>`;
      break;
    }

    /* 25. SS2 #12 & SS4 #3/#4: Festive Indonesia HUT RI Merah Putih */
    case 'mag-merah-putih': {
      body = `
      <rect width="${W}" height="${H}" fill="#FFFFFF"/>
      <path d="M0 0 H${W} V${H * 0.14} Q${W * 0.72} ${H * 0.02} ${W * 0.44} ${H * 0.11} T0 ${H * 0.19} Z" fill="#C4161C"/>
      <path d="M0 ${H * 0.19} Q${W * 0.16} ${H * 0.15} ${W * 0.44} ${H * 0.11} Q${W * 0.72} ${H * 0.02} ${W} ${H * 0.14}" fill="none" stroke="url(#gold)" stroke-width="7"/>
      <path d="M0 ${H} H${W} V${H * 0.81} Q${W * 0.76} ${H * 0.96} ${W * 0.46} ${H * 0.89} T0 ${H * 0.86} Z" fill="#C4161C"/>
      <path d="M0 ${H * 0.86} Q${W * 0.18} ${H * 0.84} ${W * 0.46} ${H * 0.89} Q${W * 0.76} ${H * 0.96} ${W} ${H * 0.81}" fill="none" stroke="url(#gold)" stroke-width="7"/>
      <path d="M0 0 H68 V${H} H0 Z" fill="#9E1116" opacity="0.92"/>
      <path d="M${W - 68} 0 H${W} V${H} H${W - 68} Z" fill="#9E1116" opacity="0.92"/>
      <rect x="44" y="34" width="${W - 88}" height="${H - 68}" rx="20" fill="#FFFFFF"/>
      <rect x="44" y="34" width="${W - 88}" height="${H - 68}" rx="20" fill="none" stroke="url(#gold)" stroke-width="6"/>
      <rect x="58" y="48" width="${W - 116}" height="${H - 96}" rx="14" fill="none" stroke="#C4161C" stroke-width="2" stroke-dasharray="10 6" opacity="0.5"/>`;
      break;
    }

    /* 26. SS3 #3, #10 & SS5 #3: Deep dark emerald/navy with stepped gold Art-Deco chevrons */
    case 'mag-dark-deco-gold': {
      const darkBg = p.isDark ? p.primary : p.primary;
      const sideChevron = (x: number, sx: number) => `
      <g transform="translate(${x},${H / 2}) scale(${sx},1)">
        <polyline points="20,${-H * 0.36} 98,${-H * 0.24} 38,${-H * 0.12} 118,0 38,${H * 0.12} 98,${H * 0.24} 20,${H * 0.36}" fill="none" stroke="url(#gold)" stroke-width="10" stroke-linejoin="miter"/>
        <polyline points="0,${-H * 0.4} 76,${-H * 0.26} 18,${-H * 0.13} 94,0 18,${H * 0.13} 76,${H * 0.26} 0,${H * 0.4}" fill="none" stroke="url(#gold)" stroke-width="3" opacity="0.65"/>
      </g>`;
      body = `
      <rect width="${W}" height="${H}" fill="${darkBg}"/>
      <rect width="${W}" height="${H}" fill="url(#hexPat)"/>
      <rect width="${W}" height="${H}" fill="url(#softGlow)"/>
      ${sideChevron(0, 1)}
      ${sideChevron(W, -1)}
      <rect x="44" y="38" width="${W - 88}" height="${H - 76}" fill="none" stroke="url(#gold)" stroke-width="3.5"/>`;
      break;
    }

    /* 27. SS3 #4 & SS5 #6: Electric violet/coral/blue diagonal prism shards */
    case 'mag-prism-shards': {
      body = `
      <rect width="${W}" height="${H}" fill="${p.paper}"/>
      <polygon points="0,0 ${W * 0.28},0 ${W * 0.08},${H * 0.42}" fill="${p.primary}" opacity="0.92"/>
      <polygon points="0,${H * 0.16} ${W * 0.2},${H * 0.08} ${W * 0.1},${H * 0.56}" fill="${p.secondary}" opacity="0.72"/>
      <polygon points="0,${H * 0.36} ${W * 0.14},${H * 0.28} ${W * 0.03},${H * 0.72}" fill="${p.accent}" opacity="0.8"/>
      <polygon points="${W},${H} ${W * 0.72},${H} ${W * 0.92},${H * 0.58}" fill="${p.primary}" opacity="0.92"/>
      <polygon points="${W},${H * 0.84} ${W * 0.8},${H * 0.92} ${W * 0.9},${H * 0.44}" fill="${p.secondary}" opacity="0.72"/>
      <polygon points="${W},${H * 0.64} ${W * 0.86},${H * 0.72} ${W * 0.97},${H * 0.28}" fill="${p.accent}" opacity="0.8"/>
      <polygon points="${W * 0.18},0 ${W * 0.23},0 ${W * 0.13},${H * 0.18}" fill="#FFFFFF" opacity="0.45"/>
      <rect x="44" y="42" width="${W - 88}" height="${H - 84}" fill="none" stroke="${p.primary}" stroke-width="1.6" opacity="0.35"/>`;
      break;
    }

    /* 28. SS4 #5: Crisp minimalist Swiss halftone dot grid blocks */
    case 'mag-halftone-swiss': {
      let dots = '';
      for (let r = 0; r < 6; r += 1) {
        for (let c = 0; c < 6; c += 1) {
          dots += `<circle cx="${70 + c * 20}" cy="${68 + r * 20}" r="3.4" fill="${p.primary}" opacity="0.65"/>`;
          dots += `<circle cx="${W - 170 + c * 20}" cy="${H - 168 + r * 20}" r="3.4" fill="${p.primary}" opacity="0.65"/>`;
        }
      }
      body = `
      <rect width="${W}" height="${H}" fill="${p.paper}"/>
      <rect x="0" y="0" width="${W}" height="24" fill="${p.primary}"/>
      <rect x="0" y="${H - 24}" width="${W}" height="24" fill="${p.primary}"/>
      <rect x="34" y="34" width="${W - 68}" height="${H - 68}" fill="none" stroke="${p.primary}" stroke-width="3.2"/>
      <path d="M${W - 220} 34 H${W - 34} V220" fill="none" stroke="url(#gold)" stroke-width="10"/>
      <path d="M34 ${H - 220} V${H - 34} H220" fill="none" stroke="url(#gold)" stroke-width="10"/>
      ${dots}`;
      break;
    }

    /* 29. SS5 #7: Dramatic midnight dark certificate + vibrant mosaic corners */
    case 'mag-dark-mosaic': {
      const cols = ['#E63956', '#F4A236', '#21B0A2', '#3B82F6', p.accent];
      const corner = (ox: number, oy: number, sx: number, sy: number) => `
      <g transform="translate(${ox},${oy}) scale(${sx},${sy})">
        <polygon points="0,0 130,0 0,130" fill="${cols[0]}"/>
        <polygon points="130,0 240,0 130,110" fill="${cols[1]}"/>
        <polygon points="0,130 130,0 130,130" fill="${cols[2]}" opacity="0.9"/>
        <polygon points="0,130 0,240 110,130" fill="${cols[3]}"/>
        <polygon points="130,130 220,130 130,220" fill="${cols[4]}" opacity="0.88"/>
      </g>`;
      body = `
      <rect width="${W}" height="${H}" fill="${p.primary}"/>
      <rect width="${W}" height="${H}" fill="url(#softGlow)"/>
      ${corner(0, 0, 1, 1)}
      ${corner(W, H, -1, -1)}
      <polygon points="${W},0 ${W - 110},0 ${W},110" fill="${cols[1]}" opacity="0.85"/>
      <polygon points="0,${H} 110,${H} 0,${H - 110}" fill="${cols[2]}" opacity="0.85"/>
      <rect x="44" y="42" width="${W - 88}" height="${H - 84}" fill="none" stroke="url(#gold)" stroke-width="3"/>`;
      break;
    }

    /* 30. SS5 #9: Bold sweeping crimson/royal & metallic gold satin diagonal slashes */
    case 'mag-satin-slash':
    default: {
      body = `
      <rect width="${W}" height="${H}" fill="${p.paper}"/>
      <rect width="${W}" height="${H}" fill="url(#marble)" opacity="0.45"/>
      <path d="M0 ${H * 0.42} L${W * 0.34} 0 H${W * 0.44} L0 ${H * 0.56} Z" fill="url(#priGrad)"/>
      <path d="M0 ${H * 0.56} L${W * 0.44} 0 H${W * 0.48} L0 ${H * 0.62} Z" fill="url(#gold)"/>
      <path d="M0 ${H * 0.66} L${W * 0.5} 0 H${W * 0.525} L0 ${H * 0.7} Z" fill="${p.secondary}" opacity="0.65"/>
      <path d="M${W} ${H * 0.58} L${W * 0.66} ${H} H${W * 0.56} L${W} ${H * 0.44} Z" fill="url(#priRev)"/>
      <path d="M${W} ${H * 0.44} L${W * 0.56} ${H} H${W * 0.52} L${W} ${H * 0.38} Z" fill="url(#gold)"/>
      <rect x="42" y="38" width="${W - 84}" height="${H - 76}" fill="none" stroke="url(#gold)" stroke-width="2.8"/>`;
      break;
    }
  }

  return encodeSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${defs}${body}</svg>`);
}

/** Crisp award seals inspired directly by the 5 Magnific screenshots */
export function buildMagnificSeal(kind: MagnificSealKind, p: ProPalette): string {
  const defs = `
  <defs>
    <linearGradient id="sg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${p.accentDeep}"/>
      <stop offset="40%" stop-color="${p.accent}"/>
      <stop offset="55%" stop-color="#FBE89E"/>
      <stop offset="100%" stop-color="${p.accentDeep}"/>
    </linearGradient>
    <linearGradient id="sr" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${p.primary}"/>
      <stop offset="100%" stop-color="${p.secondary}"/>
    </linearGradient>
  </defs>`;
  const scallop = (r1: number, r2: number, n: number) => {
    let d = '';
    for (let i = 0; i < n * 2; i += 1) {
      const a = (i * Math.PI) / n;
      const r = i % 2 === 0 ? r1 : r2;
      d += `${i === 0 ? 'M' : 'L'}${(100 + Math.cos(a) * r).toFixed(1)},${(86 + Math.sin(a) * r).toFixed(1)} `;
    }
    return d + 'Z';
  };
  let body = '';
  switch (kind) {
    case 'ribbon-gold':
      body = `
        <path d="M72 118 L52 192 L78 178 L96 196 L100 124 Z" fill="url(#sr)"/>
        <path d="M128 118 L148 192 L122 178 L104 196 L100 124 Z" fill="url(#sr)"/>
        <path d="${scallop(64, 54, 18)}" fill="url(#sg)"/>
        <circle cx="100" cy="86" r="46" fill="#18191B"/>
        <circle cx="100" cy="86" r="41" fill="none" stroke="url(#sg)" stroke-width="3"/>
        <polygon points="100,56 108,76 130,78 113,92 118,113 100,101 82,113 87,92 70,78 92,76" fill="url(#sg)"/>`;
      break;
    case 'black-gold-star':
      body = `
        <path d="${scallop(66, 56, 20)}" fill="url(#sg)"/>
        <circle cx="100" cy="86" r="48" fill="#111214"/>
        <circle cx="100" cy="86" r="42" fill="none" stroke="url(#sg)" stroke-width="2.6" stroke-dasharray="5 3"/>
        <polygon points="100,54 109,75 131,77 114,91 120,113 100,101 80,113 86,91 69,77 91,75" fill="url(#sg)"/>`;
      break;
    case 'crimson-rosette':
      body = `
        <path d="M74 118 L50 194 L76 180 L94 196 L102 124 Z" fill="#A51624"/>
        <path d="M126 118 L150 194 L124 180 L106 196 L98 124 Z" fill="#7D0E19"/>
        <path d="${scallop(62, 50, 16)}" fill="#C41E2E"/>
        <circle cx="100" cy="86" r="46" fill="url(#sg)"/>
        <circle cx="100" cy="86" r="37" fill="#A51624"/>
        <circle cx="100" cy="86" r="31" fill="none" stroke="#FBE89E" stroke-width="2"/>
        <polygon points="100,64 106,79 122,80 110,90 114,106 100,97 86,106 90,90 78,80 94,79" fill="#FBE89E"/>`;
      break;
    case 'blue-first':
      body = `
        <path d="M74 118 L52 194 L76 178 L94 196 L102 124 Z" fill="#173E8C"/>
        <path d="M126 118 L148 194 L124 178 L106 196 L98 124 Z" fill="#0F2A63"/>
        <path d="${scallop(64, 54, 18)}" fill="url(#sg)"/>
        <circle cx="100" cy="86" r="44" fill="#173E8C"/>
        <circle cx="100" cy="86" r="38" fill="none" stroke="#FBE89E" stroke-width="2.4"/>
        <circle cx="100" cy="86" r="24" fill="url(#sg)"/>
        <circle cx="100" cy="86" r="18" fill="#173E8C"/>`;
      break;
    case 'hex-crest':
    default:
      body = `
        <polygon points="100,20 160,54 160,122 100,156 40,122 40,54" fill="url(#sg)"/>
        <polygon points="100,32 149,60 149,116 100,144 51,116 51,60" fill="url(#sr)"/>
        <polygon points="100,40 141,64 141,112 100,136 59,112 59,64" fill="none" stroke="#FBE89E" stroke-width="2"/>
        <polygon points="100,62 107,80 126,81 111,93 116,112 100,101 84,112 89,93 74,81 93,80" fill="url(#sg)"/>`;
      break;
  }
  return encodeSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 206" width="200" height="206">${defs}${body}</svg>`);
}
