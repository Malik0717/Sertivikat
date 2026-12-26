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
import { TableCanvasOverlay } from './TableCanvasOverlay';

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
  showRulers?: boolean;
  holidays: HolidayRecord[];
  previewRow?: Record<string, string> | null;
  readOnly?: boolean;
  onEditTable?: (id: string) => void;
}

interface SmartGuide {
  posPct: number;
  kind: 'center' | 'edge';
}

function pickRulerStepMm(pxPerDisplayMm: number): number {
  const candidates = [5, 10, 20, 25, 50, 100, 200, 250, 500, 1000];
  const minLabelSpacingPx = 42;
  for (const step of candidates) {
    if (step * pxPerDisplayMm >= minLabelSpacingPx) return step;
  }
  return 1000;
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
  showRulers = false,
  holidays,
  previewRow,
  readOnly = false,
  onEditTable,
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
  const [guides, setGuides] = useState<{ v?: SmartGuide; h?: SmartGuide }>({});
  const [movingTableId, setMovingTableId] = useState<string | null>(null);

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
    zoom,
    readOnly,
    onEditTable,
  });
  callbacksRef.current = {
    onSelect,
    onUpdateElement,
    snapToGrid,
    baseScale,
    logicalW,
    logicalH,
    zoom,
    readOnly,
    onEditTable,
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
      const {
        snapToGrid: snap,
        baseScale: bs,
        logicalW: lw,
        logicalH: lh,
        zoom: currentZoom,
      } = callbacksRef.current;

      const nextGuides: { v?: SmartGuide; h?: SmartGuide } = {};
      const tol = Math.max(3, 6 / Math.max(0.2, currentZoom));

      const left = obj.left || 0;
      const top = obj.top || 0;
      const scaledW = obj.getScaledWidth() || 0;
      const scaledH = obj.getScaledHeight() || 0;
      const cx = left + scaledW / 2;
      const cy = top + scaledH / 2;
      const right = left + scaledW;
      const bottom = top + scaledH;

      // Collect snap candidates (canvas center, edges, safe inset, and other visible elements)
      const safeInset = Math.max(8, Math.min(lw, lh) * 0.045);
      const xTargets: Array<{ pos: number; kind: 'center' | 'edge' }> = [
        { pos: lw / 2, kind: 'center' },
        { pos: safeInset, kind: 'edge' },
        { pos: lw - safeInset, kind: 'edge' },
      ];
      const yTargets: Array<{ pos: number; kind: 'center' | 'edge' }> = [
        { pos: lh / 2, kind: 'center' },
        { pos: safeInset, kind: 'edge' },
        { pos: lh - safeInset, kind: 'edge' },
      ];

      for (const other of fc.getObjects()) {
        if (other === obj || !other.visible) continue;
        const oLeft = other.left || 0;
        const oTop = other.top || 0;
        const oW = other.getScaledWidth() || 0;
        const oH = other.getScaledHeight() || 0;
        xTargets.push(
          { pos: oLeft, kind: 'edge' },
          { pos: oLeft + oW / 2, kind: 'edge' },
          { pos: oLeft + oW, kind: 'edge' }
        );
        yTargets.push(
          { pos: oTop, kind: 'edge' },
          { pos: oTop + oH / 2, kind: 'edge' },
          { pos: oTop + oH, kind: 'edge' }
        );
      }

      // Snap X axis (check center, left, right)
      let bestXDist = tol;
      let snapDeltaX: number | null = null;
      let bestGuideX: SmartGuide | undefined;
      for (const target of xTargets) {
        for (const edge of [cx, left, right]) {
          const d = Math.abs(edge - target.pos);
          if (d < bestXDist) {
            bestXDist = d;
            snapDeltaX = target.pos - edge;
            bestGuideX = { posPct: (target.pos / lw) * 100, kind: target.kind };
          }
        }
      }
      if (snapDeltaX !== null && bestGuideX) {
        obj.set({ left: left + snapDeltaX });
        nextGuides.v = bestGuideX;
      }

      // Snap Y axis (check center, top, bottom)
      let bestYDist = tol;
      let snapDeltaY: number | null = null;
      let bestGuideY: SmartGuide | undefined;
      for (const target of yTargets) {
        for (const edge of [cy, top, bottom]) {
          const d = Math.abs(edge - target.pos);
          if (d < bestYDist) {
            bestYDist = d;
            snapDeltaY = target.pos - edge;
            bestGuideY = { posPct: (target.pos / lh) * 100, kind: target.kind };
          }
        }
      }
      if (snapDeltaY !== null && bestGuideY) {
        obj.set({ top: top + snapDeltaY });
        nextGuides.h = bestGuideY;
      }

      if (snap && !nextGuides.v && !nextGuides.h) {
        const gridPx = Math.max(4, 5 * bs);
        obj.set({
          left: Math.round((obj.left || 0) / gridPx) * gridPx,
          top: Math.round((obj.top || 0) / gridPx) * gridPx,
        });
      }
      setGuides(nextGuides);
      if (obj.__elType === 'table' && obj.__elId) {
        setMovingTableId(obj.__elId);
      }
    });

    fc.on('object:modified', (e) => {
      setGuides({});
      setMovingTableId(null);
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

    fc.on('mouse:up', () => {
      setMovingTableId(null);
      setGuides({});
    });

    fc.on('mouse:dblclick', (e) => {
      if (callbacksRef.current.readOnly) return;
      const obj = e.target as TaggedFabricObject | undefined;
      if (obj?.__elType === 'table' && obj.__elId && callbacksRef.current.onEditTable) {
        callbacksRef.current.onEditTable(obj.__elId);
      }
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
                hasControls: false,
                hasBorders: true,
                lockScalingX: true,
                lockScalingY: true,
                lockRotation: true,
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
      try {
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
      } finally {
        if (token === renderTokenRef.current) {
          isSyncingRef.current = false;
        }
      }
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
  const displayW = logicalW * zoom;
  const displayH = logicalH * zoom;
  const pxPerDisplayMm = baseScale * zoom;
  const rulerStepMm = pickRulerStepMm(pxPerDisplayMm);
  const subStepMm = rulerStepMm >= 50 ? rulerStepMm / 5 : rulerStepMm / 2;
  const unitLabel = doc.spec.unit === 'cm' ? 'cm' : 'mm';
  const formatTick = (mm: number) =>
    doc.spec.unit === 'cm' ? String(Number((mm / 10).toFixed(1))) : String(Math.round(mm));
  const rulerSize = 20;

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
      {/* Scaled print sheet container with optional physical rulers */}
      <div className="relative shrink-0">
        {doc.doubleSided && (
          <div
            className="absolute left-0 text-[10px] font-mono uppercase tracking-wider text-[#5C5A54]"
            style={{ top: showRulers ? -40 : -24 }}
          >
            {side === 'back' ? 'Sisi Belakang (Halaman 2)' : 'Sisi Depan (Halaman 1)'}
          </div>
        )}

        {/* Top Horizontal Ruler */}
        {showRulers && (
          <>
            <div
              className="pointer-events-none absolute bg-[#FAF8F4] border border-[#D8D2C7] flex items-center justify-center text-[8px] font-mono text-[#858178]"
              style={{
                width: rulerSize,
                height: rulerSize,
                left: -rulerSize,
                top: -rulerSize,
              }}
            >
              {unitLabel}
            </div>
            <svg
              className="pointer-events-none absolute bg-[#FAF8F4] border-t border-r border-b border-[#D8D2C7]"
              width={displayW}
              height={rulerSize}
              style={{ left: 0, top: -rulerSize }}
            >
              {Array.from({ length: Math.floor(doc.spec.widthMm / subStepMm) + 1 }).map((_, idx) => {
                const mm = idx * subStepMm;
                const x = mm * pxPerDisplayMm;
                if (x > displayW + 1) return null;
                const isMajor = Math.abs(mm % rulerStepMm) < 0.01;
                return (
                  <g key={idx}>
                    <line
                      x1={x}
                      y1={isMajor ? 4 : 13}
                      x2={x}
                      y2={rulerSize}
                      stroke={isMajor ? '#5C5A54' : '#B8B1A5'}
                      strokeWidth={1}
                    />
                    {isMajor && x < displayW - 14 && (
                      <text
                        x={x + 2.5}
                        y={11}
                        fill="#5C5A54"
                        fontSize="8.5"
                        fontFamily='"JetBrains Mono", monospace'
                      >
                        {formatTick(mm)}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
            {/* Left Vertical Ruler */}
            <svg
              className="pointer-events-none absolute bg-[#FAF8F4] border-l border-r border-b border-[#D8D2C7]"
              width={rulerSize}
              height={displayH}
              style={{ left: -rulerSize, top: 0 }}
            >
              {Array.from({ length: Math.floor(doc.spec.heightMm / subStepMm) + 1 }).map((_, idx) => {
                const mm = idx * subStepMm;
                const y = mm * pxPerDisplayMm;
                if (y > displayH + 1) return null;
                const isMajor = Math.abs(mm % rulerStepMm) < 0.01;
                return (
                  <g key={idx}>
                    <line
                      x1={isMajor ? 4 : 13}
                      y1={y}
                      x2={rulerSize}
                      y2={y}
                      stroke={isMajor ? '#5C5A54' : '#B8B1A5'}
                      strokeWidth={1}
                    />
                    {isMajor && y < displayH - 14 && (
                      <text
                        x={9}
                        y={y + 3}
                        fill="#5C5A54"
                        fontSize="8.5"
                        fontFamily='"JetBrains Mono", monospace'
                        transform={`rotate(-90 9 ${y + 3})`}
                        textAnchor="end"
                      >
                        {formatTick(mm)}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </>
        )}

        <div
          className="relative bg-white shadow-[0_14px_38px_rgba(27,27,24,0.14)]"
          style={{
            width: displayW,
            height: displayH,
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

          {/* Smart alignment snap guides (center + edges + element alignment) */}
          {guides.v !== undefined && (
            <div
              className={`pointer-events-none absolute top-0 bottom-0 w-px ${
                guides.v.kind === 'center' ? 'bg-[#B84A39]' : 'bg-[#1F4E46]'
              }`}
              style={{ left: `${guides.v.posPct}%` }}
            />
          )}
          {guides.h !== undefined && (
            <div
              className={`pointer-events-none absolute left-0 right-0 h-px ${
                guides.h.kind === 'center' ? 'bg-[#B84A39]' : 'bg-[#1F4E46]'
              }`}
              style={{ top: `${guides.h.posPct}%` }}
            />
          )}

          {/* Direct on-canvas table / column / row resize handles */}
          {!readOnly && selectedId && movingTableId !== selectedId && (() => {
            const selTable = activeElements.find((el) => el.id === selectedId && el.type === 'table');
            if (!selTable) return null;
            return (
              <TableCanvasOverlay
                element={selTable}
                baseScale={baseScale}
                zoom={zoom}
                onUpdateElement={onUpdateElement}
                onOpenExcelTable={onEditTable}
              />
            );
          })()}
        </div>
        </div>
      </div>
    </div>
  );
};
