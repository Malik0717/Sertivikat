export type ArtworkStyle =
  | 'diagonal-gold'
  | 'wave-sweep'
  | 'ribbon-wedges'
  | 'botanical-leaf'
  | 'scallop-frame'
  | 'art-deco-lattice'
  | 'abstract-shapes'
  | 'stripe-corner'
  | 'diamond-facet'
  | 'classic-scroll'
  | 'royal-frame'
  | 'minimal-swiss'
  | 'arch-editorial'
  | 'chevron-crest'
  | 'mosaic-band'
  | 'laurel-halo'
  | 'editorial-split'
  | 'horizon-layers';

export const ARTWORK_STYLE_LABELS: Record<ArtworkStyle, string> = {
  'diagonal-gold': 'Diagonal Emas',
  'wave-sweep': 'Ombak Modern',
  'ribbon-wedges': 'Pita Geometris',
  'botanical-leaf': 'Botani & Daun',
  'scallop-frame': 'Scallop / Bergelombang',
  'art-deco-lattice': 'Art Deco / Kisi',
  'abstract-shapes': 'Abstrak Kreatif',
  'stripe-corner': 'Garis Diagonal',
  'diamond-facet': 'Facet Kristal',
  'classic-scroll': 'Klasik Ornamen',
  'royal-frame': 'Bingkai Kerajaan',
  'minimal-swiss': 'Editorial Swiss',
  'arch-editorial': 'Lengkung Arsitektur',
  'chevron-crest': 'Pita Chevron',
  'mosaic-band': 'Mozaik Nusantara',
  'laurel-halo': 'Daun Laurel',
  'editorial-split': 'Blok Editorial',
  'horizon-layers': 'Lapisan Horizon',
};

export interface ArtPalette {
  id: string;
  label: string;
  paper: string;
  primary: string;
  secondary: string;
  accent: string;
  gold: string;
  ink: string;
  muted: string;
  onPrimary: string;
  darkCanvas?: boolean;
}

export const RICH_PALETTES: ArtPalette[] = [
  { id: 'emerald-gold', label: 'Zamrud & Emas', paper: '#FAF8F4', primary: '#0F4C45', secondary: '#1E6F64', accent: '#C49A45', gold: '#D4AF5A', ink: '#1B1B18', muted: '#575B56', onPrimary: '#FAF8F4' },
  { id: 'navy-gold', label: 'Biru Tua & Emas', paper: '#FBFBF9', primary: '#13294B', secondary: '#24477A', accent: '#C6922C', gold: '#DDA944', ink: '#141E30', muted: '#525B6B', onPrimary: '#FBFBF9' },
  { id: 'royal-sky', label: 'Biru Royal & Langit', paper: '#F9FBFE', primary: '#1E4E9C', secondary: '#5FA8E8', accent: '#E6A23C', gold: '#E8B551', ink: '#15253E', muted: '#4F607A', onPrimary: '#FFFFFF' },
  { id: 'crimson-gold', label: 'Merah Marun & Emas', paper: '#FCF9F4', primary: '#7A1F2B', secondary: '#A93640', accent: '#C7963A', gold: '#DFB459', ink: '#261417', muted: '#695256', onPrimary: '#FCF9F4' },
  { id: 'coral-cream', label: 'Koral & Krem', paper: '#FFF7F0', primary: '#E86153', secondary: '#F28B7E', accent: '#B84A39', gold: '#D8A24A', ink: '#2C1D1B', muted: '#6C5451', onPrimary: '#FFFFFF' },
  { id: 'sage-botanical', label: 'Sage & Botani', paper: '#F6F9F6', primary: '#2F6353', secondary: '#7AA896', accent: '#B38B59', gold: '#C9A468', ink: '#1D2B26', muted: '#52655E', onPrimary: '#FFFFFF' },
  { id: 'charcoal-gold', label: 'Arang & Emas', paper: '#FFFFFF', primary: '#1D1D1B', secondary: '#45433E', accent: '#B88D3E', gold: '#D9B15F', ink: '#1B1B18', muted: '#5C5A54', onPrimary: '#FAF8F4' },
  { id: 'teal-amber', label: 'Toska & Amber', paper: '#F7FAF9', primary: '#145863', secondary: '#4B8E99', accent: '#D47A3A', gold: '#E2A44F', ink: '#13272B', muted: '#4E6367', onPrimary: '#FFFFFF' },
  { id: 'plum-brass', label: 'Plum & Kuningan', paper: '#FAF7F9', primary: '#4D2345', secondary: '#824B74', accent: '#C29342', gold: '#D9AE60', ink: '#241621', muted: '#645260', onPrimary: '#FAF7F9' },
  { id: 'terracotta-navy', label: 'Terakota & Biru', paper: '#FBF7F2', primary: '#B84A39', secondary: '#1F3A52', accent: '#D49A3F', gold: '#DFB059', ink: '#1E242B', muted: '#635B54', onPrimary: '#FFFFFF' },
  { id: 'olive-bronze', label: 'Zaitun & Perunggu', paper: '#F8F7F1', primary: '#3F4F35', secondary: '#7D8E6E', accent: '#A86E3C', gold: '#C89B54', ink: '#1E241A', muted: '#5A6154', onPrimary: '#F8F7F1' },
  { id: 'espresso-sand', label: 'Espresso & Pasir', paper: '#F9F4EC', primary: '#3B281E', secondary: '#7B5B47', accent: '#C49A48', gold: '#D8B362', ink: '#231710', muted: '#655449', onPrimary: '#F9F4EC' },
  { id: 'obsidian-gold', label: 'Hitam Malam & Emas', paper: '#161B1A', primary: '#1F2624', secondary: '#2E3A36', accent: '#D4AF5A', gold: '#E4C476', ink: '#FAF8F4', muted: '#C7C2B7', onPrimary: '#161B1A', darkCanvas: true },
  { id: 'dusty-rose', label: 'Mawar Lembut & Emas', paper: '#FDF8F6', primary: '#8F4E56', secondary: '#D9A7AC', accent: '#B88D4B', gold: '#D5AE6B', ink: '#2A1D1F', muted: '#6D5659', onPrimary: '#FFFFFF' },
  { id: 'slate-copper', label: 'Batu Sabak & Tembaga', paper: '#F5F6F7', primary: '#2B3A47', secondary: '#60788A', accent: '#C07243', gold: '#D79563', ink: '#182128', muted: '#53616C', onPrimary: '#FFFFFF' },
  { id: 'royal-burgundy', label: 'Burgundy & Sampanye', paper: '#FCF8F5', primary: '#5A1B27', secondary: '#8E3546', accent: '#C8A464', gold: '#DEC083', ink: '#261418', muted: '#665055', onPrimary: '#FCF8F5' },
  { id: 'forest-ivory', label: 'Rimba & Gading', paper: '#FBF9F2', primary: '#1F4E46', secondary: '#4C7A6F', accent: '#B88E44', gold: '#D3AE65', ink: '#1B1B18', muted: '#565A52', onPrimary: '#FBF9F2' },
  { id: 'cobalt-silver', label: 'Kobalt & Perak', paper: '#F7F9FC', primary: '#1B3E7A', secondary: '#4E72AD', accent: '#8E9BAA', gold: '#B6C1CC', ink: '#132138', muted: '#4E5B70', onPrimary: '#FFFFFF' },
  { id: 'copper-charcoal', label: 'Tembaga & Grafit', paper: '#FAF7F3', primary: '#2D2A27', secondary: '#59534E', accent: '#B5633B', gold: '#CF8459', ink: '#1C1A18', muted: '#5C5752', onPrimary: '#FAF7F3' },
  { id: 'matcha-cream', label: 'Matcha & Krem', paper: '#F8F9F3', primary: '#49663B', secondary: '#8CA67B', accent: '#B4844C', gold: '#CFA56E', ink: '#1F281A', muted: '#56604E', onPrimary: '#FFFFFF' },
  { id: 'saffron-slate', label: 'Safron & Arang', paper: '#FCF9F1', primary: '#28363D', secondary: '#536873', accent: '#C98A2B', gold: '#DFAA4E', ink: '#1A2328', muted: '#515E65', onPrimary: '#FFFFFF' },
  { id: 'indigo-champagne', label: 'Indigo & Sampanye', paper: '#F7F8FC', primary: '#232C5C', secondary: '#4F5A8F', accent: '#C5A267', gold: '#DBC08A', ink: '#151B33', muted: '#4E546E', onPrimary: '#FFFFFF' },
  { id: 'garnet-linen', label: 'Garnet & Linen', paper: '#FBF6F1', primary: '#6E2623', secondary: '#9E4B47', accent: '#BF934F', gold: '#D8B372', ink: '#291716', muted: '#665351', onPrimary: '#FBF6F1' },
  { id: 'cerulean-sand', label: 'Biru Laut & Pasir', paper: '#F5F9FB', primary: '#185C75', secondary: '#4E94AE', accent: '#C59A5B', gold: '#DDB87E', ink: '#122933', muted: '#4D656F', onPrimary: '#FFFFFF' },
  { id: 'pine-bronze', label: 'Pinus & Perunggu', paper: '#F6F7F4', primary: '#213B33', secondary: '#4C6E63', accent: '#9E7342', gold: '#C19763', ink: '#182420', muted: '#505E59', onPrimary: '#F6F7F4' },
];

const svgUrlCache = new Map<string, string>();

function encodeSvgDataUrl(svg: string): string {
  const cached = svgUrlCache.get(svg);
  if (cached) return cached;
  // Use UTF-8 safe base64 so Canvas2D + Fabric.js + Android WebView never fail
  const base64 =
    typeof btoa === 'function'
      ? btoa(unescape(encodeURIComponent(svg)))
      : Buffer.from(svg, 'utf8').toString('base64');
  const url = `data:image/svg+xml;base64,${base64}`;
  svgUrlCache.set(svg, url);
  return url;
}

/** Generate a single leafy botanical spray SVG snippet placed at (0,0) pointing inward */
function leafSpray(color1: string, color2: string, opacity = 0.85): string {
  return `
    <g opacity="${opacity}">
      <path d="M0,0 C40,40 90,65 155,80" stroke="${color1}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M18,22 C10,-4 44,-6 52,18 C34,26 24,25 18,22Z" fill="${color2}"/>
      <path d="M36,36 C28,68 62,78 72,54 C54,40 44,36 36,36Z" fill="${color1}"/>
      <path d="M62,48 C62,16 96,18 98,44 C82,52 72,50 62,48Z" fill="${color2}"/>
      <path d="M84,60 C78,92 110,98 118,74 C102,62 94,60 84,60Z" fill="${color1}"/>
      <path d="M112,69 C116,42 146,46 146,68 C132,74 122,72 112,69Z" fill="${color2}"/>
      <path d="M135,76 C142,98 168,94 166,74 C154,68 144,72 135,76Z" fill="${color1}"/>
      <path d="M15,18 C-6,36 2,66 26,64 C30,44 26,28 15,18Z" fill="${color2}" opacity="0.8"/>
      <path d="M4,62 C26,68 42,98 20,114 C4,98 2,76 4,62Z" fill="${color1}" opacity="0.78"/>
      <path d="M8,108 C36,108 56,136 36,158 C18,142 10,124 8,108Z" fill="${color2}" opacity="0.7"/>
      <circle cx="96" cy="24" r="3.2" fill="${color2}"/>
      <circle cx="132" cy="88" r="2.8" fill="${color1}"/>
      <circle cx="42" cy="96" r="2.6" fill="${color2}"/>
    </g>
  `;
}

/** Generate ornate full-bleed vector artwork background matching the exact document aspect ratio */
export function buildArtworkBackgroundUrl(
  style: ArtworkStyle,
  p: ArtPalette,
  widthMm: number,
  heightMm: number
): string {
  const W = 1000;
  const H = Math.max(280, Math.round((heightMm / Math.max(1, widthMm)) * 1000));
  const id = `${style}-${p.id}-${W}x${H}`;
  const isLightPaper = !p.darkCanvas;
  const innerCard = p.darkCanvas ? '#1B2120' : p.paper;
  const gradId = `g-${style}-${p.id}`.replace(/[^a-zA-Z0-9_-]/g, '');

  let inner = '';

  switch (style) {
    case 'diagonal-gold':
      inner = `
        <defs>
          <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${p.gold}"/>
            <stop offset="45%" stop-color="${p.accent}"/>
            <stop offset="100%" stop-color="${p.primary}"/>
          </linearGradient>
        </defs>
        <rect width="${W}" height="${H}" fill="${p.primary}"/>
        <polygon points="0,0 ${W * 0.42},0 0,${H * 0.46}" fill="url(#${gradId})"/>
        <polygon points="${W},${H} ${W * 0.54},${H} ${W},${H * 0.44}" fill="url(#${gradId})"/>
        <polygon points="${W},0 ${W * 0.78},0 ${W},${H * 0.25}" fill="${p.secondary}" opacity="0.6"/>
        <polygon points="0,${H} ${W * 0.24},${H} 0,${H * 0.76}" fill="${p.secondary}" opacity="0.6"/>
        <rect x="44" y="44" width="${W - 88}" height="${H - 88}" fill="${innerCard}" stroke="${p.gold}" stroke-width="4"/>
        <rect x="60" y="60" width="${W - 120}" height="${H - 120}" fill="none" stroke="${p.accent}" stroke-width="1.2" opacity="0.55"/>
        <path d="M${W * 0.5},${H - 54} l8,10 l-8,10 l-8,-10 z" fill="${p.gold}"/>
      `;
      break;

    case 'wave-sweep':
      inner = `
        <defs>
          <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${p.primary}"/>
            <stop offset="100%" stop-color="${p.secondary}"/>
          </linearGradient>
        </defs>
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <path d="M0,0 L${W * 0.44},0 C${W * 0.28},${H * 0.14} ${W * 0.18},${H * 0.08} 0,${H * 0.34} Z" fill="url(#${gradId})"/>
        <path d="M0,0 L${W * 0.5},0 C${W * 0.3},${H * 0.18} ${W * 0.22},${H * 0.14} 0,${H * 0.4} Z" fill="${p.gold}" opacity="0.3"/>
        <path d="M${W},${H} L${W * 0.5},${H} C${W * 0.68},${H * 0.86} ${W * 0.84},${H * 0.84} ${W},${H * 0.54} Z" fill="url(#${gradId})"/>
        <path d="M${W},${H} L${W * 0.43},${H} C${W * 0.64},${H * 0.8} ${W * 0.8},${H * 0.78} ${W},${H * 0.46} Z" fill="${p.accent}" opacity="0.28"/>
        <path d="M${W},0 L${W * 0.76},0 C${W * 0.86},${H * 0.12} ${W * 0.92},${H * 0.16} ${W},${H * 0.26} Z" fill="${p.secondary}" opacity="0.28"/>
        <path d="M0,${H} L${W * 0.28},${H} C${W * 0.14},${H * 0.86} ${W * 0.08},${H * 0.82} 0,${H * 0.7} Z" fill="${p.secondary}" opacity="0.22"/>
        <rect x="42" y="42" width="${W - 84}" height="${H - 84}" fill="none" stroke="${p.gold}" stroke-width="1.6" opacity="0.65"/>
      `;
      break;

    case 'ribbon-wedges':
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <!-- Top-left layered diagonal ribbons -->
        <polygon points="0,0 ${W * 0.31},0 0,${H * 0.48}" fill="${p.primary}"/>
        <polygon points="${W * 0.25},0 ${W * 0.34},0 0,${H * 0.55} 0,${H * 0.44}" fill="${p.gold}"/>
        <polygon points="${W * 0.08},0 ${W * 0.16},0 0,${H * 0.25} 0,${H * 0.12}" fill="${p.secondary}" opacity="0.75"/>
        <!-- Bottom-right layered diagonal ribbons -->
        <polygon points="${W},${H} ${W * 0.68},${H} ${W},${H * 0.5}" fill="${p.primary}"/>
        <polygon points="${W * 0.74},${H} ${W * 0.65},${H} ${W},${H * 0.44} ${W},${H * 0.55}" fill="${p.gold}"/>
        <polygon points="${W * 0.92},${H} ${W * 0.84},${H} ${W},${H * 0.76} ${W},${H * 0.88}" fill="${p.secondary}" opacity="0.7"/>
        <rect x="34" y="34" width="${W - 68}" height="${H - 68}" fill="none" stroke="${p.primary}" stroke-width="1.8" opacity="0.28"/>
      `;
      break;

    case 'botanical-leaf':
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect x="38" y="38" width="${W - 76}" height="${H - 76}" fill="none" stroke="${p.secondary}" stroke-width="1.8" opacity="0.6"/>
        <g transform="translate(0,0) scale(1.25)">${leafSpray(p.primary, p.secondary, 0.82)}</g>
        <g transform="translate(${W},0) scale(-1.2,1.2)">${leafSpray(p.primary, p.secondary, 0.78)}</g>
        <g transform="translate(0,${H}) scale(1.2,-1.2)">${leafSpray(p.primary, p.secondary, 0.78)}</g>
        <g transform="translate(${W},${H}) scale(-1.25,-1.25)">${leafSpray(p.primary, p.secondary, 0.82)}</g>
        <path d="M${W * 0.5 - 80},42 Q${W * 0.5},20 ${W * 0.5 + 80},42" stroke="${p.gold}" stroke-width="1.4" fill="none" opacity="0.7"/>
        <path d="M${W * 0.5 - 80},${H - 42} Q${W * 0.5},${H - 20} ${W * 0.5 + 80},${H - 42}" stroke="${p.gold}" stroke-width="1.4" fill="none" opacity="0.7"/>
      `;
      break;

    case 'scallop-frame': {
      // Wavy postage-stamp border framing warm paper inside
      const r = 34;
      const dotsTop: string[] = [];
      for (let x = r; x < W - r + 1; x += r * 2) {
        dotsTop.push(`<circle cx="${x}" cy="18" r="${r * 0.75}" fill="${p.primary}"/>`);
        dotsTop.push(`<circle cx="${x}" cy="${H - 18}" r="${r * 0.75}" fill="${p.primary}"/>`);
      }
      const dotsSide: string[] = [];
      for (let y = r; y < H - r + 1; y += r * 2) {
        dotsSide.push(`<circle cx="18" cy="${y}" r="${r * 0.75}" fill="${p.primary}"/>`);
        dotsSide.push(`<circle cx="${W - 18}" cy="${y}" r="${r * 0.75}" fill="${p.primary}"/>`);
      }
      inner = `
        <rect width="${W}" height="${H}" fill="${p.primary}"/>
        <rect x="44" y="44" width="${W - 88}" height="${H - 88}" rx="18" fill="${p.paper}"/>
        ${dotsTop.join('')}
        ${dotsSide.join('')}
        <rect x="48" y="48" width="${W - 96}" height="${H - 96}" rx="16" fill="${p.paper}"/>
        <rect x="66" y="66" width="${W - 132}" height="${H - 132}" rx="10" fill="none" stroke="${p.secondary}" stroke-width="1.5" stroke-dasharray="6,6" opacity="0.55"/>
        <rect x="${W * 0.14}" y="${H * 0.48}" width="${W * 0.72}" height="${H * 0.25}" rx="12" fill="${p.secondary}" opacity="0.12"/>
      `;
      break;
    }

    case 'art-deco-lattice': {
      const corner = (tx: number, ty: number, sx: number, sy: number) => `
        <g transform="translate(${tx},${ty}) scale(${sx},${sy})">
          <path d="M0,0 L165,0 L165,16 L16,16 L16,165 L0,165 Z" fill="${p.primary}"/>
          <path d="M24,24 L120,24 L120,62 L92,62 L92,40 L40,40 L40,92 L62,92 L62,120 L24,120 Z" fill="none" stroke="${p.gold}" stroke-width="5"/>
          <rect x="48" y="48" width="26" height="26" fill="${p.gold}"/>
          <line x1="16" y1="138" x2="138" y2="138" stroke="${p.accent}" stroke-width="2" opacity="0.45"/>
          <line x1="138" y1="16" x2="138" y2="138" stroke="${p.accent}" stroke-width="2" opacity="0.45"/>
        </g>
      `;
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect x="24" y="24" width="${W - 48}" height="${H - 48}" fill="none" stroke="${p.gold}" stroke-width="4"/>
        <rect x="38" y="38" width="${W - 76}" height="${H - 76}" fill="none" stroke="${p.primary}" stroke-width="1.8"/>
        ${corner(24, 24, 1, 1)}
        ${corner(W - 24, 24, -1, 1)}
        ${corner(24, H - 24, 1, -1)}
        ${corner(W - 24, H - 24, -1, -1)}
      `;
      break;
    }

    case 'abstract-shapes':
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <!-- Playful geometric corner arcs & circles -->
        <circle cx="${W * 0.04}" cy="${H * 0.04}" r="${Math.min(W, H) * 0.2}" fill="${p.secondary}" opacity="0.32"/>
        <circle cx="${W * 0.16}" cy="${H * 0.02}" r="${Math.min(W, H) * 0.1}" fill="${p.accent}" opacity="0.88"/>
        <circle cx="${W * 0.02}" cy="${H * 0.24}" r="${Math.min(W, H) * 0.08}" fill="${p.primary}"/>
        <path d="M${W * 0.8},${H * 0.0} C${W * 0.82},${H * 0.22} ${W * 0.9},${H * 0.28} ${W},${H * 0.28} L${W},0 Z" fill="${p.primary}"/>
        <circle cx="${W * 0.85}" cy="${H * 0.13}" r="22" fill="${p.gold}"/>
        <path d="M${W * 0.72},${H} C${W * 0.76},${H * 0.78} ${W * 0.88},${H * 0.72} ${W},${H * 0.72} L${W},${H} Z" fill="${p.secondary}" opacity="0.45"/>
        <polygon points="0,${H} ${W * 0.22},${H} 0,${H * 0.74}" fill="${p.accent}" opacity="0.82"/>
        <circle cx="${W * 0.14}" cy="${H * 0.88}" r="12" fill="${p.primary}"/>
        <circle cx="${W * 0.89}" cy="${H * 0.86}" r="14" fill="${p.accent}"/>
        <rect x="44" y="44" width="${W - 88}" height="${H - 88}" fill="none" stroke="${p.primary}" stroke-width="1" opacity="0.16"/>
      `;
      break;

    case 'stripe-corner': {
      const stripesTop: string[] = [];
      for (let i = 0; i < 6; i++) {
        stripesTop.push(`<line x1="${W - 220 + i * 32}" y1="-10" x2="${W + 20 + i * 32}" y2="230" stroke="${p.primary}" stroke-width="12" opacity="0.78"/>`);
      }
      const stripesBot: string[] = [];
      for (let i = 0; i < 6; i++) {
        stripesBot.push(`<line x1="${-40 + i * 32}" y1="${H - 210}" x2="${180 + i * 32}" y2="${H + 20}" stroke="${p.accent}" stroke-width="10" opacity="0.65"/>`);
      }
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <polygon points="0,0 ${W * 0.26},0 0,${H * 0.34}" fill="${p.secondary}" opacity="0.22"/>
        <polygon points="${W},${H} ${W * 0.68},${H} ${W},${H * 0.56}" fill="${p.primary}" opacity="0.18"/>
        ${stripesTop.join('')}
        ${stripesBot.join('')}
        <rect x="46" y="46" width="${W - 92}" height="${H - 92}" fill="none" stroke="${p.primary}" stroke-width="2" opacity="0.45"/>
        <rect x="58" y="58" width="${W - 116}" height="${H - 116}" fill="none" stroke="${p.gold}" stroke-width="1" opacity="0.6"/>
      `;
      break;
    }

    case 'diamond-facet':
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <!-- Top-right emerald/navy faceted jewel cut -->
        <polygon points="${W * 0.72},0 ${W},0 ${W},${H * 0.42}" fill="${p.primary}"/>
        <polygon points="${W * 0.72},0 ${W * 0.88},${H * 0.2} ${W},${H * 0.14}" fill="${p.secondary}"/>
        <polygon points="${W * 0.88},${H * 0.2} ${W},${H * 0.42} ${W},${H * 0.14}" fill="${p.gold}" opacity="0.8"/>
        <polygon points="${W * 0.68},0 ${W * 0.72},0 ${W},${H * 0.42} ${W},${H * 0.48}" fill="${p.gold}"/>
        <!-- Bottom-left faceted jewel cut -->
        <polygon points="0,${H * 0.58} ${W * 0.28},${H} 0,${H}" fill="${p.primary}"/>
        <polygon points="0,${H * 0.58} ${W * 0.14},${H * 0.82} 0,${H * 0.86}" fill="${p.secondary}"/>
        <polygon points="${W * 0.14},${H * 0.82} ${W * 0.28},${H} 0,${H * 0.86}" fill="${p.accent}" opacity="0.85"/>
        <polygon points="0,${H * 0.52} ${W * 0.32},${H} ${W * 0.28},${H} 0,${H * 0.58}" fill="${p.gold}"/>
        <rect x="44" y="44" width="${W - 88}" height="${H - 88}" fill="none" stroke="${p.gold}" stroke-width="2.2"/>
      `;
      break;

    case 'royal-frame':
      inner = `
        <rect width="${W}" height="${H}" fill="${p.primary}"/>
        <rect x="26" y="26" width="${W - 52}" height="${H - 52}" fill="${innerCard}"/>
        <rect x="38" y="38" width="${W - 76}" height="${H - 76}" fill="none" stroke="${p.gold}" stroke-width="5"/>
        <rect x="52" y="52" width="${W - 104}" height="${H - 104}" fill="none" stroke="${p.primary}" stroke-width="1.6" opacity="0.65"/>
        <path d="M52,96 L96,52 M${W - 52},96 L${W - 96},52 M52,${H - 96} L96,${H - 52} M${W - 52},${H - 96} L${W - 96},${H - 52}" stroke="${p.gold}" stroke-width="3.2"/>
        <polygon points="${W * 0.5},20 ${W * 0.5 + 14},38 ${W * 0.5},56 ${W * 0.5 - 14},38" fill="${p.gold}"/>
        <polygon points="${W * 0.5},${H - 20} ${W * 0.5 + 14},${H - 38} ${W * 0.5},${H - 56} ${W * 0.5 - 14},${H - 38}" fill="${p.gold}"/>
      `;
      break;

    case 'minimal-swiss':
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect width="${W * 0.04}" height="${H}" fill="${p.primary}"/>
        <rect x="${W * 0.04}" width="6" height="${H}" fill="${p.gold}"/>
        <rect x="${W * 0.075}" y="${H * 0.075}" width="${W * 0.85}" height="3" fill="${p.primary}" opacity="0.85"/>
        <rect x="${W * 0.075}" y="${H * 0.925}" width="${W * 0.85}" height="1.8" fill="${p.secondary}" opacity="0.5"/>
        <rect x="${W * 0.84}" y="0" width="${W * 0.16}" height="${H * 0.032}" fill="${p.accent}"/>
        <circle cx="${W * 0.91}" cy="${H * 0.88}" r="10" fill="${p.gold}" opacity="0.85"/>
      `;
      break;

    case 'arch-editorial':
      inner = `
        <rect width="${W}" height="${H}" fill="${p.primary}"/>
        <path d="M52,${H - 42} L52,${Math.min(H * 0.42, 240)} A${W * 0.448},${Math.min(H * 0.36, 200)} 0 0,1 ${W - 52},${Math.min(H * 0.42, 240)} L${W - 52},${H - 42} Z" fill="${innerCard}"/>
        <path d="M68,${H - 54} L68,${Math.min(H * 0.42, 240)} A${W * 0.432},${Math.min(H * 0.34, 188)} 0 0,1 ${W - 68},${Math.min(H * 0.42, 240)} L${W - 68},${H - 54} Z" fill="none" stroke="${p.gold}" stroke-width="2.6"/>
        <rect x="0" y="${H - 18}" width="${W}" height="18" fill="${p.gold}"/>
      `;
      break;

    case 'chevron-crest':
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <polygon points="0,0 ${W},0 ${W},${H * 0.14} ${W * 0.5},${H * 0.04} 0,${H * 0.14}" fill="${p.primary}"/>
        <polygon points="0,${H * 0.14} ${W * 0.5},${H * 0.04} ${W},${H * 0.14} ${W},${H * 0.165} ${W * 0.5},${H * 0.065} 0,${H * 0.165}" fill="${p.gold}"/>
        <polygon points="0,${H} ${W},${H} ${W},${H * 0.87} ${W * 0.5},${H * 0.96} 0,${H * 0.87}" fill="${p.primary}"/>
        <polygon points="0,${H * 0.87} ${W * 0.5},${H * 0.96} ${W},${H * 0.87} ${W},${H * 0.848} ${W * 0.5},${H * 0.938} 0,${H * 0.848}" fill="${p.gold}"/>
        <rect x="44" y="${H * 0.18}" width="${W - 88}" height="${H * 0.65}" fill="none" stroke="${p.secondary}" stroke-width="1.4" opacity="0.4"/>
      `;
      break;

    case 'mosaic-band': {
      const tiles: string[] = [];
      const step = 40;
      for (let x = 0; x < W; x += step) {
        tiles.push(`<polygon points="${x},24 ${x + 20},4 ${x + 40},24 ${x + 20},44" fill="${(x / step) % 2 === 0 ? p.gold : p.secondary}" opacity="0.88"/>`);
        tiles.push(`<polygon points="${x},${H - 24} ${x + 20},${H - 44} ${x + 40},${H - 24} ${x + 20},${H - 4}" fill="${(x / step) % 2 === 0 ? p.gold : p.secondary}" opacity="0.88"/>`);
      }
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect width="${W}" height="48" fill="${p.primary}"/>
        <rect y="${H - 48}" width="${W}" height="48" fill="${p.primary}"/>
        ${tiles.join('')}
        <rect x="38" y="64" width="${W - 76}" height="${H - 128}" fill="none" stroke="${p.primary}" stroke-width="2" opacity="0.4"/>
        <rect x="48" y="74" width="${W - 96}" height="${H - 148}" fill="none" stroke="${p.gold}" stroke-width="1" opacity="0.7"/>
      `;
      break;
    }

    case 'laurel-halo':
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect x="30" y="30" width="${W - 60}" height="${H - 60}" fill="none" stroke="${p.primary}" stroke-width="2.5"/>
        <rect x="42" y="42" width="${W - 84}" height="${H - 84}" fill="none" stroke="${p.gold}" stroke-width="1.2"/>
        <circle cx="${W * 0.5}" cy="${H * 0.5}" r="${Math.min(W, H) * 0.34}" fill="none" stroke="${p.secondary}" stroke-width="1.4" stroke-dasharray="10,8" opacity="0.24"/>
        <circle cx="${W * 0.5}" cy="${H * 0.5}" r="${Math.min(W, H) * 0.37}" fill="none" stroke="${p.gold}" stroke-width="0.9" opacity="0.22"/>
        <g transform="translate(36,36) scale(0.95)">${leafSpray(p.primary, p.gold, 0.72)}</g>
        <g transform="translate(${W - 36},${H - 36}) scale(-0.95,-0.95)">${leafSpray(p.primary, p.gold, 0.72)}</g>
      `;
      break;

    case 'editorial-split':
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect width="${W * 0.14}" height="${H}" fill="${p.primary}"/>
        <rect x="${W * 0.14}" width="8" height="${H}" fill="${p.gold}"/>
        <rect x="${W * 0.86}" width="${W * 0.14}" height="${H}" fill="${p.secondary}" opacity="0.16"/>
        <line x1="${W * 0.18}" y1="44" x2="${W - 44}" y2="44" stroke="${p.primary}" stroke-width="1.6" opacity="0.45"/>
        <line x1="${W * 0.18}" y1="${H - 44}" x2="${W - 44}" y2="${H - 44}" stroke="${p.gold}" stroke-width="2" opacity="0.7"/>
      `;
      break;

    case 'horizon-layers':
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <path d="M0,${H * 0.76} C${W * 0.25},${H * 0.62} ${W * 0.55},${H * 0.9} ${W},${H * 0.7} L${W},${H} L0,${H} Z" fill="${p.secondary}" opacity="0.28"/>
        <path d="M0,${H * 0.84} C${W * 0.3},${H * 0.74} ${W * 0.62},${H * 0.96} ${W},${H * 0.8} L${W},${H} L0,${H} Z" fill="${p.primary}" opacity="0.88"/>
        <path d="M0,${H * 0.83} C${W * 0.3},${H * 0.73} ${W * 0.62},${H * 0.95} ${W},${H * 0.79}" fill="none" stroke="${p.gold}" stroke-width="3.5"/>
        <rect x="0" y="0" width="${W}" height="18" fill="${p.primary}"/>
        <rect x="0" y="18" width="${W}" height="5" fill="${p.gold}"/>
      `;
      break;

    case 'classic-scroll':
    default: {
      const flourish = (tx: number, ty: number, sx: number, sy: number) => `
        <g transform="translate(${tx},${ty}) scale(${sx},${sy})">
          <path d="M0,0 L125,0 C95,22 65,12 48,30 C30,48 22,82 0,125 Z" fill="${p.gold}" opacity="0.22"/>
          <path d="M6,6 C52,6 70,22 92,16 M6,6 C6,52 22,70 16,92" stroke="${p.gold}" stroke-width="4" fill="none" stroke-linecap="round"/>
          <path d="M16,16 C40,16 54,32 72,28 M16,16 C16,40 32,54 28,72" stroke="${p.primary}" stroke-width="1.8" fill="none"/>
          <circle cx="24" cy="24" r="6" fill="${p.gold}"/>
          <circle cx="48" cy="14" r="3" fill="${p.primary}"/>
          <circle cx="14" cy="48" r="3" fill="${p.primary}"/>
        </g>
      `;
      inner = `
        <rect width="${W}" height="${H}" fill="${p.paper}"/>
        <rect x="26" y="26" width="${W - 52}" height="${H - 52}" fill="none" stroke="${p.gold}" stroke-width="6"/>
        <rect x="40" y="40" width="${W - 80}" height="${H - 80}" fill="none" stroke="${p.primary}" stroke-width="2"/>
        <rect x="50" y="50" width="${W - 100}" height="${H - 100}" fill="none" stroke="${p.gold}" stroke-width="1" stroke-dasharray="4,4" opacity="0.8"/>
        ${flourish(26, 26, 1, 1)}
        ${flourish(W - 26, 26, -1, 1)}
        ${flourish(26, H - 26, 1, -1)}
        ${flourish(W - 26, H - 26, -1, -1)}
        <path d="M${W * 0.5 - 110},34 Q${W * 0.5},12 ${W * 0.5 + 110},34" fill="none" stroke="${p.gold}" stroke-width="2.4"/>
        <circle cx="${W * 0.5}" cy="26" r="5" fill="${p.gold}"/>
      `;
      break;
    }
  }

  // Soft readability scrim for darkCanvas templates so text always pops
  const overlay = isLightPaper ? '' : `<rect x="0" y="0" width="${W}" height="${H}" fill="rgba(0,0,0,0.02)"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" data-id="${id}">${inner}${overlay}</svg>`;
  return encodeSvgDataUrl(svg);
}

/** Generate crisp golden/accent rosette award medal with ribbon tails */
export function buildMedalSealUrl(primaryColor: string, goldColor: string): string {
  const pts: string[] = [];
  const spikes = 22;
  const cx = 100;
  const cy = 82;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? 54 : 44;
    const a = (i * Math.PI) / spikes - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="220" viewBox="0 0 200 220">
    <defs>
      <linearGradient id="mg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#F6E2A1"/>
        <stop offset="48%" stop-color="${goldColor}"/>
        <stop offset="100%" stop-color="#9A7225"/>
      </linearGradient>
    </defs>
    <polygon points="74,118 52,208 82,190 98,210 102,126" fill="${primaryColor}"/>
    <polygon points="126,118 148,208 118,190 102,210 98,126" fill="${primaryColor}" opacity="0.88"/>
    <polygon points="${pts.join(' ')}" fill="url(#mg)" stroke="#8B6520" stroke-width="2"/>
    <circle cx="${cx}" cy="${cy}" r="36" fill="${primaryColor}" stroke="#F6E2A1" stroke-width="2.5"/>
    <circle cx="${cx}" cy="${cy}" r="30" fill="none" stroke="${goldColor}" stroke-width="1.2" stroke-dasharray="3,2"/>
    <polygon points="${cx},${cy - 16} ${cx + 4.5},${cy - 4.5} ${cx + 16},${cy - 4.5} ${cx + 6.5},${cy + 3.5} ${cx + 10},${cy + 15} ${cx},${cy + 7.5} ${cx - 10},${cy + 15} ${cx - 6.5},${cy + 3.5} ${cx - 16},${cy - 4.5} ${cx - 4.5},${cy - 4.5}" fill="#F6E2A1"/>
  </svg>`;
  return encodeSvgDataUrl(svg);
}

/** Generate refined commercial-grade graphic header banner SVG for calendar sheets */
export function buildCalendarHeaderArtUrl(
  style: ArtworkStyle,
  p: ArtPalette,
  year: number
): string {
  const W = 1000;
  const H = 340;
  let decor = '';
  if (style === 'botanical-leaf') {
    decor = `
      <g transform="translate(10,12) scale(1.1)">${leafSpray('#FFFFFF', p.gold, 0.34)}</g>
      <g transform="translate(${W - 10},12) scale(-1.1,1.1)">${leafSpray('#FFFFFF', p.secondary, 0.28)}</g>
      <line x1="0" y1="${H - 14}" x2="${W}" y2="${H - 14}" stroke="${p.gold}" stroke-width="4" opacity="0.9"/>
    `;
  } else if (style === 'wave-sweep') {
    decor = `
      <path d="M0,${H} C220,120 480,290 ${W},80 L${W},${H} Z" fill="${p.secondary}" opacity="0.5"/>
      <path d="M0,${H} C300,235 660,110 ${W},190 L${W},${H} Z" fill="${p.gold}" opacity="0.34"/>
      <path d="M0,${H - 6} C320,${H - 46} 690,${H - 12} ${W},${H - 28} L${W},${H} L0,${H} Z" fill="#FAF8F4" opacity="0.16"/>
    `;
  } else if (style === 'diamond-facet' || style === 'ribbon-wedges' || style === 'chevron-crest') {
    decor = `
      <polygon points="0,0 410,0 205,${H} 0,${H}" fill="${p.secondary}" opacity="0.62"/>
      <polygon points="365,0 430,0 225,${H} 185,${H}" fill="${p.gold}" opacity="0.88"/>
      <polygon points="${W},0 740,0 ${W},${H}" fill="${p.gold}" opacity="0.22"/>
      <rect x="0" y="${H - 8}" width="${W}" height="8" fill="${p.gold}"/>
    `;
  } else if (style === 'mosaic-band' || style === 'horizon-layers') {
    // Academic / architectural arched skyline silhouette
    decor = `
      <path d="M0,${H} L0,${H * 0.72} Q${W * 0.16},${H * 0.34} ${W * 0.34},${H * 0.72} T${W * 0.68},${H * 0.64} T${W},${H * 0.5} L${W},${H} Z" fill="#000000" opacity="0.12"/>
      <circle cx="${W - 140}" cy="115" r="78" fill="none" stroke="${p.gold}" stroke-width="2.5" opacity="0.52"/>
      <circle cx="${W - 140}" cy="115" r="62" fill="none" stroke="${p.gold}" stroke-width="1" opacity="0.35"/>
      <rect x="0" y="${H - 12}" width="${W}" height="12" fill="${p.gold}"/>
      <rect x="0" y="${H - 18}" width="${W}" height="2" fill="#FFFFFF" opacity="0.45"/>
    `;
  } else if (style === 'minimal-swiss' || style === 'editorial-split') {
    decor = `
      <rect x="0" y="0" width="22" height="${H}" fill="${p.gold}"/>
      <rect x="22" y="0" width="6" height="${H}" fill="#FFFFFF" opacity="0.3"/>
      <rect x="${W - 220}" y="0" width="220" height="${H}" fill="#000000" opacity="0.12"/>
      <line x1="48" y1="${H - 42}" x2="${W - 48}" y2="${H - 42}" stroke="#FFFFFF" stroke-width="1.5" opacity="0.45"/>
      <circle cx="${W - 110}" cy="${H * 0.48}" r="54" fill="none" stroke="${p.gold}" stroke-width="2" opacity="0.6"/>
    `;
  } else {
    // Classic Executive & University Crest Band
    decor = `
      <rect x="24" y="22" width="${W - 48}" height="${H - 44}" fill="none" stroke="${p.gold}" stroke-width="2" opacity="0.58"/>
      <rect x="34" y="32" width="${W - 68}" height="${H - 64}" fill="none" stroke="#FFFFFF" stroke-width="0.9" opacity="0.32"/>
      <path d="M${W - 190},76 L${W - 90},76 L${W - 90},168 Q${W - 140},224 ${W - 190},168 Z" fill="none" stroke="${p.gold}" stroke-width="2.5" opacity="0.58"/>
      <path d="M${W - 178},88 L${W - 102},88 L${W - 102},160 Q${W - 140},204 ${W - 178},160 Z" fill="${p.gold}" opacity="0.14"/>
      <rect x="0" y="${H - 10}" width="${W}" height="10" fill="${p.gold}"/>
    `;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="cg-${p.id}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${p.primary}"/>
        <stop offset="68%" stop-color="${p.secondary}"/>
        <stop offset="100%" stop-color="${p.primary}"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#cg-${p.id})"/>
    ${decor}
    <text x="${W - 48}" y="${H - 46}" font-family="Georgia, serif" font-size="96" font-weight="700" fill="#FFFFFF" opacity="0.16" text-anchor="end">${year}</text>
  </svg>`;
  return encodeSvgDataUrl(svg);
}

/** Generate clean, readable back-side artwork (frame + subtle top stripe) for double-sided prints */
export function buildBackSideBackgroundUrl(
  p: ArtPalette,
  widthMm: number,
  heightMm: number
): string {
  const W = 1000;
  const H = Math.max(280, Math.round((heightMm / Math.max(1, widthMm)) * 1000));
  const bg = p.darkCanvas ? '#1B2120' : p.paper;
  const line = p.darkCanvas ? p.gold : p.primary;
  const bandH = Math.max(28, Math.round(H * 0.095));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
    <rect width="${W}" height="${H}" fill="${bg}"/>
    <rect width="${W}" height="${bandH}" fill="${p.primary}"/>
    <rect y="${bandH}" width="${W}" height="6" fill="${p.gold}"/>
    <rect x="34" y="34" width="${W - 68}" height="${H - 68}" fill="none" stroke="${line}" stroke-width="2" opacity="0.35"/>
    <rect x="46" y="${bandH + 28}" width="${W - 92}" height="${H - bandH - 72}" fill="none" stroke="${p.gold}" stroke-width="1" opacity="0.4"/>
  </svg>`;
  return encodeSvgDataUrl(svg);
}
