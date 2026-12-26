export type RemoveBgMode = 'flood' | 'global' | 'signature';

export interface RemoveBgOptions {
  mode: RemoveBgMode;
  targetColor: { r: number; g: number; b: number };
  /** Optional list of multiple colors to remove selectively at once */
  targetColors?: Array<{ r: number; g: number; b: number }>;
  /** Color distance tolerance (0 - 120) */
  tolerance: number;
  /** Soft edge feather ramp (0 - 40) */
  feather: number;
  /** Ink darkening / contrast boost for signatures & stamps (0 - 100) */
  inkBoost: number;
  /** Keep dark/saturated ink crisp by ignoring low-saturation bright paper removal threshold */
  autoTrim: boolean;
  /** Additional user-clicked seed points in normalized [0..1] coords for flood mode */
  seedPoints?: Array<{ x: number; y: number }>;
}

export interface RemoveBgResult {
  dataUrl: string;
  width: number;
  height: number;
  origWidth: number;
  origHeight: number;
  removedRatio: number;
  trimmed: boolean;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return { r: r || 0, g: g || 0, b: b || 0 };
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return {
    r: Number.isFinite(r) ? r : 255,
    g: Number.isFinite(g) ? g : 255,
    b: Number.isFinite(b) ? b : 255,
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

/** Perceptual weighted RGB distance scaled roughly to 0..255 */
function colorDistance(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number
): number {
  const rmean = (r1 + r2) * 0.5;
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  // Redmean perceptual approximation (max ~765) normalized to ~0..255
  const d = Math.sqrt(
    ((512 + rmean) * dr * dr) / 256 + 4 * dg * dg + ((767 - rmean) * db * db) / 256
  );
  return d / 3;
}

export function loadEditableImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gambar tidak dapat dimuat untuk diproses.'));
    img.src = src;
  });
}

/**
 * Sample the 4 corners (and mid-edges) of an image to guess the dominant background color.
 */
export function detectEdgeBackgroundColor(img: HTMLImageElement): { r: number; g: number; b: number } {
  const w = Math.min(128, Math.max(16, img.naturalWidth || 64));
  const h = Math.min(128, Math.max(16, img.naturalHeight || 64));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return { r: 255, g: 255, b: 255 };
  ctx.drawImage(img, 0, 0, w, h);
  let data: Uint8ClampedArray;
  try {
    data = ctx.getImageData(0, 0, w, h).data;
  } catch {
    return { r: 255, g: 255, b: 255 };
  }

  const samples: Array<{ r: number; g: number; b: number }> = [];
  const step = Math.max(1, Math.floor(Math.min(w, h) / 16));
  const addPx = (x: number, y: number) => {
    const idx = (y * w + x) * 4;
    if (data[idx + 3] < 40) return;
    samples.push({ r: data[idx], g: data[idx + 1], b: data[idx + 2] });
  };

  // Sample border strip pixels
  for (let x = 0; x < w; x += step) {
    addPx(x, 0);
    addPx(x, 1);
    addPx(x, h - 1);
    addPx(x, h - 2);
  }
  for (let y = 0; y < h; y += step) {
    addPx(0, y);
    addPx(1, y);
    addPx(w - 1, y);
    addPx(w - 2, y);
  }

  if (samples.length === 0) return { r: 255, g: 255, b: 255 };

  // Bucket into quantized bins to find the dominant edge color (resistant to corners with noise)
  const bins = new Map<string, { count: number; r: number; g: number; b: number }>();
  for (const s of samples) {
    const key = `${Math.round(s.r / 16)}-${Math.round(s.g / 16)}-${Math.round(s.b / 16)}`;
    const prev = bins.get(key);
    if (prev) {
      prev.count += 1;
      prev.r += s.r;
      prev.g += s.g;
      prev.b += s.b;
    } else {
      bins.set(key, { count: 1, r: s.r, g: s.g, b: s.b });
    }
  }

  let best = { count: 0, r: 255, g: 255, b: 255 };
  bins.forEach((bin) => {
    if (bin.count > best.count) {
      best = bin;
    }
  });
  return {
    r: Math.round(best.r / best.count),
    g: Math.round(best.g / best.count),
    b: Math.round(best.b / best.count),
  };
}

function minColorDistance(
  r: number,
  g: number,
  b: number,
  targets: Array<{ r: number; g: number; b: number }>
): number {
  let minD = Infinity;
  for (let i = 0; i < targets.length; i++) {
    const t = targets[i];
    const d = colorDistance(r, g, b, t.r, t.g, t.b);
    if (d < minD) minD = d;
  }
  return minD;
}

/**
 * Pure non-AI client-side background removal on an ImageData buffer.
 * Supports removing multiple selected colors simultaneously.
 */
function applyRemovalToPixels(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  options: RemoveBgOptions
): number {
  const { mode, targetColor, targetColors, tolerance, feather, inkBoost } = options;
  const targets =
    targetColors && targetColors.length > 0 ? targetColors : [targetColor];
  const totalPx = w * h;
  const tol = Math.max(1, tolerance);
  const soft = Math.max(0, feather);
  const softEnd = tol + soft;

  let removedCount = 0;

  if (mode === 'global') {
    for (let i = 0; i < totalPx; i++) {
      const idx = i * 4;
      const a = data[idx + 3];
      if (a === 0) {
        removedCount++;
        continue;
      }
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const dist = minColorDistance(r, g, b, targets);
      if (dist <= tol) {
        data[idx + 3] = 0;
        removedCount++;
      } else if (soft > 0 && dist < softEnd) {
        const factor = (dist - tol) / soft;
        data[idx + 3] = Math.round(a * factor * factor);
        if (data[idx + 3] < 20) removedCount++;
      }
      if (inkBoost > 0 && data[idx + 3] > 0) {
        const boost = 1 - (inkBoost / 100) * 0.55;
        data[idx] = Math.max(0, Math.round(data[idx] * boost));
        data[idx + 1] = Math.max(0, Math.round(data[idx + 1] * boost));
        data[idx + 2] = Math.max(0, Math.round(data[idx + 2] * boost));
      }
    }
    return removedCount / Math.max(1, totalPx);
  }

  if (mode === 'signature') {
    // Optimized for photographed white/cream paper signatures & rubber stamps.
    // Preserves dark/colored ink while knocking out bright low-saturation paper pixels
    // AND any additionally selected colors.
    const whiteCut = Math.max(100, 250 - tol * 1.25);
    const softBand = Math.max(8, soft * 1.8 + 12);
    const hasLightTarget = targets.some(
      (t) => 0.299 * t.r + 0.587 * t.g + 0.114 * t.b > 110
    );

    for (let i = 0; i < totalPx; i++) {
      const idx = i * 4;
      const a = data[idx + 3];
      if (a === 0) {
        removedCount++;
        continue;
      }
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;
      const dist = minColorDistance(r, g, b, targets);

      let newAlpha = a;

      if (hasLightTarget) {
        const paperScore = luma - sat * 95;
        if (paperScore >= whiteCut || dist <= tol * 0.9) {
          newAlpha = 0;
        } else if (paperScore > whiteCut - softBand) {
          const factor = (whiteCut - paperScore) / softBand;
          newAlpha = Math.round(a * Math.pow(Math.max(0, Math.min(1, factor)), 1.25));
        } else if (soft > 0 && dist < softEnd * 0.9) {
          const factor = (dist - tol * 0.9) / Math.max(1, soft * 0.9);
          newAlpha = Math.min(newAlpha, Math.round(a * Math.max(0, Math.min(1, factor))));
        }
      } else {
        if (dist <= tol) {
          newAlpha = 0;
        } else if (soft > 0 && dist < softEnd) {
          const factor = (dist - tol) / soft;
          newAlpha = Math.round(a * factor);
        }
      }

      data[idx + 3] = newAlpha;
      if (newAlpha === 0) {
        removedCount++;
      } else if (inkBoost > 0) {
        const k = inkBoost / 100;
        const darken = 1 - k * 0.45;
        const avg = (r + g + b) / 3;
        data[idx] = Math.max(0, Math.min(255, Math.round((r + (r - avg) * k * 0.4) * darken)));
        data[idx + 1] = Math.max(0, Math.min(255, Math.round((g + (g - avg) * k * 0.4) * darken)));
        data[idx + 2] = Math.max(0, Math.min(255, Math.round((b + (b - avg) * k * 0.4) * darken)));
      }
    }
    return removedCount / Math.max(1, totalPx);
  }

  // Mode: 'flood' (edge-connected flood fill + optional user click seeds)
  // Preserves enclosed same-color areas inside the subject (eyes, white shirts, inner logo text).
  const visited = new Uint8Array(totalPx); // 0 = unseen, 1 = background, 2 = kept/frontier
  const stack = new Int32Array(totalPx);
  let sp = 0;

  const pushIfMatch = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const p = y * w + x;
    if (visited[p] !== 0) return;
    const idx = p * 4;
    const a = data[idx + 3];
    if (a === 0) {
      visited[p] = 1;
      stack[sp++] = p;
      return;
    }
    const dist = minColorDistance(data[idx], data[idx + 1], data[idx + 2], targets);
    if (dist <= tol) {
      visited[p] = 1;
      stack[sp++] = p;
    } else {
      visited[p] = 2;
    }
  };

  // Seed from image borders
  for (let x = 0; x < w; x++) {
    pushIfMatch(x, 0);
    pushIfMatch(x, h - 1);
  }
  for (let y = 1; y < h - 1; y++) {
    pushIfMatch(0, y);
    pushIfMatch(w - 1, y);
  }

  // Seed from optional user-clicked points
  if (options.seedPoints && options.seedPoints.length > 0) {
    for (const pt of options.seedPoints) {
      const sx = Math.max(0, Math.min(w - 1, Math.round(pt.x * (w - 1))));
      const sy = Math.max(0, Math.min(h - 1, Math.round(pt.y * (h - 1))));
      pushIfMatch(sx, sy);
    }
  }

  while (sp > 0) {
    const p = stack[--sp];
    const x = p % w;
    const y = (p - x) / w;
    if (x > 0) pushIfMatch(x - 1, y);
    if (x < w - 1) pushIfMatch(x + 1, y);
    if (y > 0) pushIfMatch(x, y - 1);
    if (y < h - 1) pushIfMatch(x, y + 1);
  }

  // Zero out visited background pixels
  for (let p = 0; p < totalPx; p++) {
    const idx = p * 4;
    if (visited[p] === 1) {
      data[idx + 3] = 0;
      removedCount++;
    } else if (data[idx + 3] === 0) {
      removedCount++;
    }
  }

  // Feather boundary pixels that touch removed background
  if (soft > 0) {
    const featherSteps = Math.max(1, Math.min(3, Math.round(soft / 14)));
    for (let pass = 0; pass < featherSteps; pass++) {
      const softened: Array<[number, number]> = [];
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const p = y * w + x;
          const idx = p * 4;
          const a = data[idx + 3];
          if (a === 0) continue;
          const touchesRemoved =
            data[(p - 1) * 4 + 3] < 24 ||
            data[(p + 1) * 4 + 3] < 24 ||
            data[(p - w) * 4 + 3] < 24 ||
            data[(p + w) * 4 + 3] < 24;
          if (!touchesRemoved) continue;
          const dist = minColorDistance(data[idx], data[idx + 1], data[idx + 2], targets);
          if (dist < softEnd + pass * 14) {
            const factor = Math.max(0, Math.min(1, (dist - tol * 0.85) / (soft + 8)));
            softened.push([idx + 3, Math.round(a * factor * 0.85)]);
          }
        }
      }
      for (const [alphaIdx, alphaVal] of softened) {
        data[alphaIdx] = alphaVal;
      }
    }
  }

  if (inkBoost > 0) {
    const boost = 1 - (inkBoost / 100) * 0.45;
    for (let i = 0; i < totalPx; i++) {
      const idx = i * 4;
      if (data[idx + 3] > 0) {
        data[idx] = Math.max(0, Math.round(data[idx] * boost));
        data[idx + 1] = Math.max(0, Math.round(data[idx + 1] * boost));
        data[idx + 2] = Math.max(0, Math.round(data[idx + 2] * boost));
      }
    }
  }

  return removedCount / Math.max(1, totalPx);
}

/**
 * Render processed image onto a canvas (for fast live preview without PNG encoding).
 */
export function renderRemoveBgToCanvas(
  img: HTMLImageElement,
  targetCanvas: HTMLCanvasElement,
  options: RemoveBgOptions,
  maxSide = 720
): { removedRatio: number } {
  const natW = img.naturalWidth || 400;
  const natH = img.naturalHeight || 400;
  const scale = Math.min(1, maxSide / Math.max(natW, natH));
  const w = Math.max(1, Math.round(natW * scale));
  const h = Math.max(1, Math.round(natH * scale));

  targetCanvas.width = w;
  targetCanvas.height = h;
  const ctx = targetCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return { removedRatio: 0 };
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const removedRatio = applyRemovalToPixels(imgData.data, w, h, options);
  ctx.putImageData(imgData, 0, 0);
  return { removedRatio };
}

/**
 * Full-resolution non-AI background removal returning a transparent PNG data URL.
 */
export function processRemoveBackground(
  img: HTMLImageElement,
  options: RemoveBgOptions,
  maxSide = 2400
): RemoveBgResult {
  const natW = img.naturalWidth || 400;
  const natH = img.naturalHeight || 400;
  const scale = Math.min(1, maxSide / Math.max(natW, natH));
  const w = Math.max(1, Math.round(natW * scale));
  const h = Math.max(1, Math.round(natH * scale));

  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const ctx = work.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Browser tidak mendukung pemrosesan kanvas 2D.');
  }
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const removedRatio = applyRemovalToPixels(imgData.data, w, h, options);
  ctx.putImageData(imgData, 0, 0);

  if (options.autoTrim) {
    const d = imgData.data;
    let minX = w;
    let minY = h;
    let maxX = -1;
    let maxY = -1;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (d[(y * w + x) * 4 + 3] > 12) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX >= minX && maxY >= minY) {
      const pad = Math.max(2, Math.round(Math.min(w, h) * 0.015));
      const tx = Math.max(0, minX - pad);
      const ty = Math.max(0, minY - pad);
      const tw = Math.min(w - tx, maxX - minX + 1 + pad * 2);
      const th = Math.min(h - ty, maxY - minY + 1 + pad * 2);
      if (tw > 4 && th > 4 && (tw < w - 2 || th < h - 2)) {
        const out = document.createElement('canvas');
        out.width = tw;
        out.height = th;
        const octx = out.getContext('2d');
        if (octx) {
          octx.drawImage(work, tx, ty, tw, th, 0, 0, tw, th);
          return {
            dataUrl: out.toDataURL('image/png'),
            width: tw,
            height: th,
            origWidth: w,
            origHeight: h,
            removedRatio,
            trimmed: true,
          };
        }
      }
    }
  }

  return {
    dataUrl: work.toDataURL('image/png'),
    width: w,
    height: h,
    origWidth: w,
    origHeight: h,
    removedRatio,
    trimmed: false,
  };
}

export async function dataUrlToPngFile(dataUrl: string, filename = 'tanpa-bg.png'): Promise<File> {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  return new File([blob], filename, { type: 'image/png' });
}
