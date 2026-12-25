import React, { useEffect, useRef, useState } from 'react';
import { ActiveSide, HolidayRecord, StudioDocument } from '../types/studio';
import { DEFAULT_PREVIEW_SAMPLE_ROW, renderDocumentToCanvas } from '../lib/canvasRenderer';

const thumbCache = new Map<string, string>();
const MAX_CACHE_ENTRIES = 600;
const MAX_CONCURRENT = 3;

let activeRenders = 0;
const renderQueue: Array<() => void> = [];

function scheduleRender(task: () => Promise<void>): () => void {
  let cancelled = false;
  const run = () => {
    if (cancelled) return;
    activeRenders++;
    void task().finally(() => {
      activeRenders--;
      const next = renderQueue.shift();
      if (next) next();
    });
  };
  if (activeRenders < MAX_CONCURRENT) {
    run();
  } else {
    renderQueue.push(run);
  }
  return () => {
    cancelled = true;
    const idx = renderQueue.indexOf(run);
    if (idx !== -1) renderQueue.splice(idx, 1);
  };
}

function setCache(key: string, url: string) {
  if (thumbCache.size >= MAX_CACHE_ENTRIES) {
    const firstKey = thumbCache.keys().next().value;
    if (firstKey) thumbCache.delete(firstKey);
  }
  thumbCache.set(key, url);
}

let fontsReadyPromise: Promise<unknown> | null = null;
function waitForFonts(): Promise<unknown> {
  if (!fontsReadyPromise) {
    fontsReadyPromise =
      typeof document !== 'undefined' && 'fonts' in document
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve();
  }
  return fontsReadyPromise;
}

interface TemplateCanvasPreviewProps {
  cacheKey: string;
  doc: StudioDocument;
  side?: ActiveSide;
  holidays: HolidayRecord[];
  maxWidthPx?: number;
  className?: string;
  alt?: string;
}

/**
 * Renders a faithful 1:1 raster preview using the exact same canvas engine as
 * real print/PDF export (ornamental frames, ribbons, real QR codes, real
 * calendar dates/holidays/pasaran, Google Fonts, shadows, and rotations).
 */
export const TemplateCanvasPreview: React.FC<TemplateCanvasPreviewProps> = ({
  cacheKey,
  doc,
  side = 'front',
  holidays,
  maxWidthPx = 420,
  className = '',
  alt = '',
}) => {
  const fullKey = `${cacheKey}|${side}|${maxWidthPx}`;
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(() => thumbCache.has(fullKey));
  const [dataUrl, setDataUrl] = useState<string | null>(() => thumbCache.get(fullKey) ?? null);

  // Sync cached result when key changes
  useEffect(() => {
    const hit = thumbCache.get(fullKey);
    if (hit) {
      setDataUrl(hit);
      setInView(true);
    } else {
      setDataUrl(null);
    }
  }, [fullKey]);

  // Lazy-observe viewport entry
  useEffect(() => {
    if (inView || dataUrl) return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: '280px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [inView, dataUrl]);

  // Render exact canvas thumbnail offscreen when visible
  useEffect(() => {
    if (!inView || dataUrl) return;
    let alive = true;
    const cancel = scheduleRender(async () => {
      await waitForFonts();
      if (!alive) return;
      try {
        const pxPerMm = Math.max(0.25, maxWidthPx / Math.max(1, doc.spec.widthMm));
        // Cap tall portrait/banner canvases cleanly so memory stays light
        const heightEstimate = doc.spec.heightMm * pxPerMm;
        const finalPxPerMm =
          heightEstimate > maxWidthPx * 2.2
            ? (maxWidthPx * 2.2) / Math.max(1, doc.spec.heightMm)
            : pxPerMm;

        const canvas = await renderDocumentToCanvas(doc, {
          pxPerMm: finalPxPerMm,
          rowData: DEFAULT_PREVIEW_SAMPLE_ROW,
          holidays,
          autoShrinkEnabled: true,
          side,
        });
        if (!alive) return;
        const url = canvas.toDataURL('image/webp', 0.88);
        const finalUrl = url.startsWith('data:image/webp')
          ? url
          : canvas.toDataURL('image/jpeg', 0.88);
        if (finalUrl) {
          setCache(fullKey, finalUrl);
          setDataUrl(finalUrl);
        }
      } catch {
        // leave paper background placeholder
      }
    });
    return () => {
      alive = false;
      cancel();
    };
  }, [inView, dataUrl, fullKey, doc, holidays, maxWidthPx, side]);

  const bgColor =
    side === 'back'
      ? doc.backBackgroundColor || doc.spec.backgroundColor || '#FAF8F4'
      : doc.spec.backgroundColor || '#FAF8F4';

  return (
    <div
      ref={containerRef}
      className={`w-full h-full relative overflow-hidden ${className}`}
      style={{ backgroundColor: bgColor }}
    >
      {dataUrl ? (
        <img
          src={dataUrl}
          alt={alt}
          className="w-full h-full object-contain block select-none pointer-events-none"
          draggable={false}
        />
      ) : (
        <div
          className="w-full h-full animate-pulse"
          style={{ backgroundColor: bgColor }}
        >
          <div className="absolute inset-0 bg-[#1B1B18]/[0.04]" />
        </div>
      )}
    </div>
  );
};
