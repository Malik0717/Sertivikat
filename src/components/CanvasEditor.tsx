import React, { useEffect, useRef, useState } from 'react';
import {
  Canvas as FabricCanvas,
  Ellipse,
  FabricImage,
  FabricObject,
  Line,
  Polygon,
  Rect,
  Shadow,
  Textbox,
} from 'fabric';
import { ActiveSide, HolidayRecord, StudioDocument, StudioElement } from '../types/studio';
import { getDisplayBaseScale, ptToMm } from '../data/presets';
import {
  generateQrDataUrl,
  interpolateVariables,
  renderCalendarDataUrl,
  renderFrameDataUrl,
  renderTableDataUrl,
} from '../lib/canvasRenderer';

interface CanvasEditorProps {
  doc: StudioDocument;
  side?: ActiveSide;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onUpdateElement: (id: string, patch: Partial<StudioElement>, recordHistory?: boolean) => void;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  snapToGrid: boolean;
  showBleed: boolean;
  showSafeArea: boolean;
  holidays: HolidayRecord[];
  previewRow?: Record<string, string> | null;
  readOnly?: boolean;
}

type TaggedFabricObject = FabricObject & {
  __elId?: string;
  __elType?: StudioElement['type'];
  __framePad?: number;
};

export const CanvasEditor: React.FC<CanvasEditorProps> = ({
  doc,
  side = 'front',
  selectedId,
  onSelect,
  onUpdateElement,
  zoom,
  onZoomChange,
  snapToGrid,
  showBleed,
  showSafeArea,
  holidays,
  previewRow,
  readOnly = false,
}) => {
  const activeElements = side === 'back' ? doc.backElements || [] : doc.elements;
  const activeBgColor =
    side === 'back'
      ? doc.backBackgroundColor || doc.spec.backgroundColor || '#FFFFFF'
      : doc.spec.backgroundColor || '#FFFFFF';

  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasElRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<FabricCanvas | null>(null);
  const isSyncingRef = useRef(false);
  const renderTokenRef = useRef(0);
  const [guides, setGuides] = useState<{ v?: number; h?: number }>({});

  const baseScale = getDisplayBaseScale(doc.spec.widthMm, doc.spec.heightMm);
  const logicalW = Math.round(doc.spec.widthMm * baseScale);
  const logicalH = Math.round(doc.spec.heightMm * baseScale);

  const callbacksRef = useRef({
    onSelect,
    onUpdateElement,
    snapToGrid,
    baseScale,
    logicalW,
    logicalH,
    readOnly,
  });
  callbacksRef.current = {
    onSelect,
    onUpdateElement,
    snapToGrid,
    baseScale,
    logicalW,
    logicalH,
    readOnly,
  };

  // Fit canvas nicely into viewport on document size change
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const padX = window.innerWidth < 768 ? 32 : 80;
    const padY = window.innerWidth < 768 ? 48 : 80;
    const availW = Math.max(240, el.clientWidth - padX);
    const availH = Math.max(240, el.clientHeight - padY);
    const fitZoom = Math.min(availW / logicalW, availH / logicalH, 1.15);
    onZoomChange(Math.max(0.18, Number(fitZoom.toFixed(2))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc.spec.widthMm, doc.spec.heightMm]);

  // Initialize Fabric.js canvas once
  useEffect(() => {
    if (!canvasElRef.current) return;
    const fc = new FabricCanvas(canvasElRef.current, {
      width: logicalW,
      height: logicalH,
      backgroundColor: doc.spec.backgroundColor || '#FFFFFF',
      preserveObjectStacking: true,
      selection: !readOnly,
    });
    fabricRef.current = fc;

    fc.on('selection:created', (e) => {
      if (isSyncingRef.current) return;
      const obj = e.selected?.[0] as TaggedFabricObject | undefined;
      callbacksRef.current.onSelect(obj?.__elId ?? null);
    });

    fc.on('selection:updated', (e) => {
      if (isSyncingRef.current) return;
      const obj = e.selected?.[0] as TaggedFabricObject | undefined;
      callbacksRef.current.onSelect(obj?.__elId ?? null);
    });

    fc.on('selection:cleared', () => {
      if (isSyncingRef.current) return;
      callbacksRef.current.onSelect(null);
    });

    fc.on('object:moving', (e) => {
      const obj = e.target as TaggedFabricObject | undefined;
      if (!obj) return;
      const { snapToGrid: snap, baseScale: bs, logicalW: lw, logicalH: lh } = callbacksRef.current;
      const nextGuides: { v?: number; h?: number } = {};

      // Smart center guides (within 6 logical px)
      const centerX = obj.getCenterPoint().x;
      const centerY = obj.getCenterPoint().y;
      const tol = 6;
      if (Math.abs(centerX - lw / 2) < tol) {
        const halfW = (obj.getScaledWidth() || 0) / 2;
        obj.set({ left: lw / 2 - halfW });
        nextGuides.v = 50;
      }
      if (Math.abs(centerY - lh / 2) < tol) {
        const halfH = (obj.getScaledHeight() || 0) / 2;
        obj.set({ top: lh / 2 - halfH });
        nextGuides.h = 50;
      }

      if (snap && !nextGuides.v && !nextGuides.h) {
        const gridPx = Math.max(4, 5 * bs);
        obj.set({
          left: Math.round((obj.left || 0) / gridPx) * gridPx,
          top: Math.round((obj.top || 0) / gridPx) * gridPx,
        });
      }
      setGuides(nextGuides);
    });

    fc.on('object:modified', (e) => {
      setGuides({});
      if (isSyncingRef.current || callbacksRef.current.readOnly) return;
      const obj = e.target as TaggedFabricObject | undefined;
      if (!obj || !obj.__elId) return;
      const bs = callbacksRef.current.baseScale;
      const pad = obj.__framePad || 0;
      const scaledW = Math.max(6, (obj.width || 0) * (obj.scaleX || 1) - pad * 2);
      const isLine = obj instanceof Line;
      const scaledH = isLine
        ? Math.max(1, ((obj.strokeWidth || 1) / bs)) * bs
        : Math.max(4, (obj.height || 0) * (obj.scaleY || 1) - pad * 2);

      const patch: Partial<StudioElement> = {
        x: Number((((obj.left || 0) + pad) / bs).toFixed(2)),
        y: Number((((obj.top || 0) + pad) / bs).toFixed(2)),
        width: Number((scaledW / bs).toFixed(2)),
        ...(isLine ? {} : { height: Number((scaledH / bs).toFixed(2)) }),
        rotation: Math.round(obj.angle || 0),
      };

      const elId = obj.__elId;
      if (obj.__elType === 'text' && obj instanceof Textbox) {
        patch.text = obj.text || '';
      }

      callbacksRef.current.onUpdateElement(elId, patch, true);
    });

    fc.on('text:changed', (e) => {
      if (isSyncingRef.current || callbacksRef.current.readOnly) return;
      const obj = e.target as TaggedFabricObject | undefined;
      const elId = obj?.__elId;
      if (!obj || !elId || !(obj instanceof Textbox)) return;
      callbacksRef.current.onUpdateElement(elId, { text: obj.text || '' }, false);
    });

    return () => {
      fc.dispose();
      fabricRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-sync document spec and elements into Fabric canvas cleanly
  useEffect(() => {
    const fc = fabricRef.current;
    if (!fc) return;
    const token = ++renderTokenRef.current;

    const sync = async () => {
      isSyncingRef.current = true;
      fc.setDimensions({ width: logicalW, height: logicalH });
      fc.backgroundColor = activeBgColor;

      const existingObjects: TaggedFabricObject[] = [];

      for (const el of activeElements) {
        if (!el.visible) continue;
        const left = el.x * baseScale;
        const top = el.y * baseScale;
        const width = Math.max(2, el.width * baseScale);
        const height = Math.max(2, el.height * baseScale);

        const commonProps = {
          left,
          top,
          originX: 'left' as const,
          originY: 'top' as const,
          angle: el.rotation || 0,
          opacity: el.opacity ?? 1,
          selectable: !readOnly && !el.locked,
          evented: !readOnly && !el.locked,
          hasControls: !readOnly && !el.locked,
          lockMovementX: el.locked || readOnly,
          lockMovementY: el.locked || readOnly,
          borderColor: '#1F4E46',
          cornerColor: '#FAF8F4',
          cornerStrokeColor: '#1F4E46',
          cornerSize: 9,
          transparentCorners: false,
          shadow:
            el.shadow && el.shadow.blur > 0
              ? new Shadow({
                  color: el.shadow.color || 'rgba(0,0,0,0.22)',
                  blur: el.shadow.blur * baseScale * 0.5,
                  offsetX: el.shadow.offsetX * baseScale * 0.5,
                  offsetY: el.shadow.offsetY * baseScale * 0.5,
                })
              : undefined,
        };

        let obj: TaggedFabricObject | null = null;

        if (el.type === 'text') {
          const displayText = previewRow
            ? interpolateVariables(el.text || '', previewRow)
            : el.text || '';
          const fontPx = Math.max(6, ptToMm(el.fontSize || 14) * baseScale);
          const tb = new Textbox(displayText, {
            ...commonProps,
            width,
            fontFamily: el.fontFamily || '"Plus Jakarta Sans", sans-serif',
            fontSize: fontPx,
            fontWeight: el.fontWeight || 'normal',
            fontStyle: el.fontStyle || 'normal',
            underline: Boolean(el.underline),
            charSpacing: el.letterSpacing || 0,
            lineHeight: el.lineHeight || 1.25,
            textAlign: el.textAlign || 'left',
            fill: el.color || '#1B1B18',
            splitByGrapheme: false,
            editable: !readOnly && !el.locked && !previewRow,
          });
          obj = tb as TaggedFabricObject;
        } else if (el.type === 'shape') {
          if (el.shapeKind === 'circle') {
            obj = new Ellipse({
              ...commonProps,
              rx: width / 2,
              ry: height / 2,
              fill: el.fill || '#1F4E46',
              stroke: el.stroke || 'transparent',
              strokeWidth: (el.strokeWidth || 0) * baseScale,
            }) as TaggedFabricObject;
          } else if (el.shapeKind === 'line') {
            obj = new Line([0, 0, width, 0], {
              ...commonProps,
              top: top + height / 2,
              stroke: el.stroke || el.fill || '#1B1B18',
              strokeWidth: Math.max(1.5, (el.strokeWidth || 0.5) * baseScale),
              fill: undefined,
            }) as TaggedFabricObject;
          } else if (el.shapeKind === 'ribbon') {
            const notch = Math.min(width * 0.08, height * 0.5);
            obj = new Polygon(
              [
                { x: 0, y: 0 },
                { x: width, y: 0 },
                { x: width - notch, y: height / 2 },
                { x: width, y: height },
                { x: 0, y: height },
                { x: notch, y: height / 2 },
              ],
              {
                ...commonProps,
                fill: el.fill || '#B84A39',
                stroke: el.stroke || 'transparent',
                strokeWidth: (el.strokeWidth || 0) * baseScale,
              }
            ) as TaggedFabricObject;
          } else {
            obj = new Rect({
              ...commonProps,
              width,
              height,
              rx: (el.borderRadius || 0) * baseScale,
              ry: (el.borderRadius || 0) * baseScale,
              fill: el.fill || '#1F4E46',
              stroke: el.stroke || 'transparent',
              strokeWidth: (el.strokeWidth || 0) * baseScale,
            }) as TaggedFabricObject;
          }
        } else if (el.type === 'frame') {
          const strokeW = (el.strokeWidth || 0.8) * baseScale;
          const pad = Math.max(8, strokeW * 4);
          const url = renderFrameDataUrl(
            el.frameStyle || 'classic-ornament',
            width,
            height,
            el.stroke || '#1F4E46',
            strokeW
          );
          if (url) {
            try {
              const img = await FabricImage.fromURL(url, { crossOrigin: 'anonymous' });
              if (token !== renderTokenRef.current) return;
              img.set({
                ...commonProps,
                left: left - pad,
                top: top - pad,
              });
              (img as TaggedFabricObject).__framePad = pad;
              obj = img as TaggedFabricObject;
            } catch {
              // ignore frame image load error
            }
          }
        } else if (el.type === 'image' || el.type === 'signature') {
          if (el.src) {
            try {
              const img = await FabricImage.fromURL(el.src, { crossOrigin: 'anonymous' });
              if (token !== renderTokenRef.current) return;
              const natW = img.width || 1;
              const natH = img.height || 1;
              const scaleX = width / natW;
              const scaleY = height / natH;
              const isSvgDataUrl = el.src.startsWith('data:image/svg+xml');
              if (isSvgDataUrl && el.fit === 'cover') {
                // SVG backgrounds already include explicit width/height/slice matching aspect ratio
                img.set({
                  ...commonProps,
                  scaleX: width / natW,
                  scaleY: height / natH,
                });
              } else if (el.type === 'signature' || el.fit === 'contain') {
                const s = Math.min(scaleX, scaleY);
                img.set({
                  ...commonProps,
                  scaleX: s,
                  scaleY: s,
                  left: left + (width - natW * s) / 2,
                  top: top + (height - natH * s) / 2,
                });
              } else {
                // Simulate object-fit: cover cleanly by scaling up inside clip
                const s = Math.max(scaleX, scaleY);
                const cropW = width / s;
                const cropH = height / s;
                img.set({
                  ...commonProps,
                  scaleX: s,
                  scaleY: s,
                  cropX: Math.max(0, (natW - cropW) / 2),
                  cropY: Math.max(0, (natH - cropH) / 2),
                  width: cropW,
                  height: cropH,
                });
              }
              obj = img as TaggedFabricObject;
            } catch {
              obj = new Rect({
                ...commonProps,
                width,
                height,
                fill: '#E8E4DC',
                stroke: '#B4AB9B',
                strokeWidth: 1,
              }) as TaggedFabricObject;
            }
          }
        } else if (el.type === 'qr') {
          const qrText = previewRow
            ? interpolateVariables(el.qrValue || 'https://cetakstudio.local', previewRow)
            : el.qrValue || 'https://cetakstudio.local/verify/PREVIEW';
          const url = await generateQrDataUrl(
            qrText,
            el.qrColor || '#1B1B18',
            el.qrBgColor || '#FFFFFF'
          );
          if (url && token === renderTokenRef.current) {
            try {
              const qrImg = await FabricImage.fromURL(url, { crossOrigin: 'anonymous' });
              if (el.qrCaption) {
                // Composite QR + caption into a single crisp image so editor matches export 1:1
                const c = document.createElement('canvas');
                const scale = 2;
                c.width = Math.max(80, Math.round(width * scale));
                c.height = Math.max(80, Math.round(height * scale));
                const cctx = c.getContext('2d');
                if (cctx) {
                  cctx.fillStyle = el.qrBgColor || '#FFFFFF';
                  cctx.fillRect(0, 0, c.width, c.height);
                  const capH = c.height * 0.16;
                  const qrSize = Math.min(c.width, c.height - capH);
                  const qx = (c.width - qrSize) / 2;
                  const domEl = qrImg.getElement();
                  cctx.drawImage(domEl, qx, 0, qrSize, qrSize);
                  const cap = previewRow
                    ? interpolateVariables(el.qrCaption, previewRow)
                    : el.qrCaption;
                  cctx.fillStyle = el.qrColor || '#1B1B18';
                  cctx.font = `600 ${Math.max(8, capH * 0.62)}px "JetBrains Mono", monospace`;
                  cctx.textAlign = 'center';
                  cctx.textBaseline = 'middle';
                  cctx.fillText(cap, c.width / 2, qrSize + capH * 0.55);
                  const comp = await FabricImage.fromURL(c.toDataURL('image/png'));
                  comp.set({
                    ...commonProps,
                    scaleX: width / c.width,
                    scaleY: height / c.height,
                  });
                  obj = comp as TaggedFabricObject;
                }
              } else {
                const s = Math.min(width / (qrImg.width || 1), height / (qrImg.height || 1));
                qrImg.set({
                  ...commonProps,
                  scaleX: s,
                  scaleY: s,
                });
                obj = qrImg as TaggedFabricObject;
              }
            } catch {
              // ignore
            }
          }
        } else if (el.type === 'calendar' && el.calendarConfig) {
          const url = renderCalendarDataUrl(el.calendarConfig, width, height, holidays);
          if (url && token === renderTokenRef.current) {
            try {
              const img = await FabricImage.fromURL(url, { crossOrigin: 'anonymous' });
              img.set({
                ...commonProps,
                scaleX: width / (img.width || width),
                scaleY: height / (img.height || height),
              });
              obj = img as TaggedFabricObject;
            } catch {
              // ignore
            }
          }
        } else if (el.type === 'table' && el.tableConfig) {
          const url = renderTableDataUrl(el.tableConfig, width, height);
          if (url && token === renderTokenRef.current) {
            try {
              const img = await FabricImage.fromURL(url, { crossOrigin: 'anonymous' });
              img.set({
                ...commonProps,
                scaleX: width / (img.width || width),
                scaleY: height / (img.height || height),
              });
              obj = img as TaggedFabricObject;
            } catch {
              // ignore
            }
          }
        }

        if (obj) {
          obj.__elId = el.id;
          obj.__elType = el.type;
          existingObjects.push(obj);
        }
      }

      if (token !== renderTokenRef.current) return;
      fc.clear();
      fc.backgroundColor = activeBgColor;
      for (const o of existingObjects) {
        fc.add(o);
      }

      if (selectedId && !readOnly) {
        const match = existingObjects.find((o) => o.__elId === selectedId);
        if (match && match.selectable) {
          fc.setActiveObject(match);
        }
      }

      fc.renderAll();
      isSyncingRef.current = false;
    };

    void sync();
  }, [activeElements, activeBgColor, holidays, previewRow, baseScale, logicalW, logicalH, readOnly]);

  // Keep Fabric selection synced with Layers panel clicks
  useEffect(() => {
    const fc = fabricRef.current;
    if (!fc || readOnly || isSyncingRef.current) return;
    isSyncingRef.current = true;
    if (!selectedId) {
      fc.discardActiveObject();
    } else {
      const target = fc
        .getObjects()
        .find((o) => (o as TaggedFabricObject).__elId === selectedId);
      if (target && target.selectable) {
        fc.setActiveObject(target);
      }
    }
    fc.requestRenderAll();
    isSyncingRef.current = false;
  }, [selectedId, readOnly]);

  const bleedPx = doc.spec.bleedMm * baseScale;
  const safeInsetPx = Math.max(8, Math.min(doc.spec.widthMm, doc.spec.heightMm) * 0.045 * baseScale);

  return (
    <div
      ref={wrapperRef}
      className="relative w-full h-full overflow-auto studio-scroll flex items-center justify-center p-6 md:p-10 bg-[#E8E4DC]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onSelect(null);
        }
      }}
    >
      {/* Scaled print sheet container */}
      <div className="relative shrink-0">
        {doc.doubleSided && (
          <div className="absolute -top-6 left-0 text-[10px] font-mono uppercase tracking-wider text-[#5C5A54]">
            {side === 'back' ? 'Sisi Belakang (Halaman 2)' : 'Sisi Depan (Halaman 1)'}
          </div>
        )}
        <div
          className="relative bg-white shadow-[0_14px_38px_rgba(27,27,24,0.14)]"
          style={{
            width: logicalW * zoom,
            height: logicalH * zoom,
          }}
        >
        {/* CSS transform scales Fabric logical canvas cleanly without losing crispness */}
        <div
          className="origin-top-left"
          style={{
            width: logicalW,
            height: logicalH,
            transform: `scale(${zoom})`,
          }}
        >
          <canvas ref={canvasElRef} />

          {/* Bleed margin guide overlay */}
          {showBleed && doc.spec.bleedMm > 0 && (
            <div
              className="pointer-events-none absolute inset-0 border border-dashed border-[#B84A39]/80"
              style={{ margin: bleedPx }}
              title={`Bleed Margin ${doc.spec.bleedMm} mm`}
            />
          )}

          {/* Safe area guide overlay */}
          {showSafeArea && (
            <div
              className="pointer-events-none absolute inset-0 border border-dotted border-[#1F4E46]/70"
              style={{ margin: safeInsetPx }}
            />
          )}

          {/* Smart center snap guides */}
          {guides.v !== undefined && (
            <div
              className="pointer-events-none absolute top-0 bottom-0 w-px bg-[#B84A39]"
              style={{ left: `${guides.v}%` }}
            />
          )}
          {guides.h !== undefined && (
            <div
              className="pointer-events-none absolute left-0 right-0 h-px bg-[#B84A39]"
              style={{ top: `${guides.h}%` }}
            />
          )}
        </div>
        </div>
      </div>
    </div>
  );
};
