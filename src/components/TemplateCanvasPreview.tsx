import React, { useEffect, useRef, useState } from 'react';
import { ActiveSide, HolidayRecord, StudioDocument } from '../types/studio';
import { renderDocumentToCanvas } from '../lib/canvasRenderer';

interface TemplateCanvasPreviewProps {
  cacheKey: string;
  doc: StudioDocument;
  side?: ActiveSide;
  holidays: HolidayRecord[];
  maxWidthPx?: number;
  alt?: string;
  className?: string;
}

const previewCache = new Map<string, string>();

export const TemplateCanvasPreview: React.FC<TemplateCanvasPreviewProps> = ({
  cacheKey,
  doc,
  side = 'front',
  holidays,
  maxWidthPx = 280,
  alt = 'Pratinjau template',
  className = '',
}) => {
  const fullKey = `${cacheKey}|${side}|${maxWidthPx}|h${holidays.length}`;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [dataUrl, setDataUrl] = useState<string>(() => previewCache.get(fullKey) || '');
  const [visible, setVisible] = useState<boolean>(() => Boolean(previewCache.get(fullKey)));

  // Observe visibility so large template galleries render thumbnails lazily
  useEffect(() => {
    const cached = previewCache.get(fullKey);
    if (cached) {
      setDataUrl(cached);
      setVisible(true);
      return;
    }
    setDataUrl('');
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '180px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [fullKey]);

  // Render template canvas to cached data URL when visible
  useEffect(() => {
    if (!visible) return;
    const cached = previewCache.get(fullKey);
    if (cached) {
      setDataUrl(cached);
      return;
    }
    let cancelled = false;
    const wMm = Math.max(1, doc.spec.widthMm || 210);
    const hMm = Math.max(1, doc.spec.heightMm || 297);
    const maxHeightPx = Math.round(maxWidthPx * 1.45);
    const pxPerMm = Math.min(maxWidthPx / wMm, maxHeightPx / hMm);

    renderDocumentToCanvas(doc, {
      pxPerMm,
      holidays,
      autoShrinkEnabled: true,
      side,
    })
      .then((canvas) => {
        if (cancelled) return;
        const url = canvas.toDataURL('image/jpeg', 0.86);
        previewCache.set(fullKey, url);
        setDataUrl(url);
      })
      .catch(() => {
        // Keep subtle paper background placeholder if preview fails
      });

    return () => {
      cancelled = true;
    };
  }, [visible, fullKey, doc, side, holidays, maxWidthPx]);

  const bgColor =
    side === 'back'
      ? doc.backBackgroundColor || doc.spec.backgroundColor || '#FAF8F4'
      : doc.spec.backgroundColor || '#FAF8F4';

  return (
    <div
      ref={containerRef}
      className={`w-full h-full flex items-center justify-center overflow-hidden ${className}`}
      style={{ backgroundColor: bgColor }}
    >
      {dataUrl ? (
        <img
          src={dataUrl}
          alt={alt}
          draggable={false}
          className="w-full h-full object-contain block"
        />
      ) : (
        <div className="w-full h-full animate-pulse bg-[#EAE5DC]/45" aria-hidden="true" />
      )}
    </div>
  );
};
