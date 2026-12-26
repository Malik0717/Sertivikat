import React, { useEffect, useRef, useState } from 'react';
import { Columns3, Plus, Table2 } from 'lucide-react';
import { StudioElement, TableConfig } from '../types/studio';
import {
  getNormalizedTableColWeights,
  getNormalizedTableRowWeights,
} from '../lib/canvasRenderer';

interface TableCanvasOverlayProps {
  element: StudioElement;
  baseScale: number;
  zoom: number;
  onUpdateElement: (id: string, patch: Partial<StudioElement>, recordHistory?: boolean) => void;
  onOpenExcelTable?: (id: string) => void;
}

type DragKind = 'col' | 'row' | 'box-w' | 'box-h' | 'box-wh';

interface DragSession {
  kind: DragKind;
  dividerIdx?: number;
  pointerId: number;
  captureEl: HTMLElement;
  startClientX: number;
  startClientY: number;
  /** Exact screen pixels per 1 logical canvas px, measured via getBoundingClientRect */
  screenPerLogical: number;
  startWidthPx: number;
  startHeightPx: number;
  startWidthMm: number;
  startHeightMm: number;
  startColWeights: number[];
  startRowWeights: number[];
  latestColWeights?: number[];
  latestRowWeights?: number[];
  latestWidthMm?: number;
  latestHeightMm?: number;
}

interface DraftPreview {
  kind: DragKind;
  idx?: number;
  widthPx: number;
  heightPx: number;
  colWeights: number[];
  rowWeights: number[];
  label: string;
}

export const TableCanvasOverlay: React.FC<TableCanvasOverlayProps> = ({
  element,
  baseScale,
  zoom,
  onUpdateElement,
  onOpenExcelTable,
}) => {
  const cfg = element.tableConfig;
  const overlayRef = useRef<HTMLDivElement>(null);
  const sessionRef = useRef<DragSession | null>(null);
  const [draft, setDraft] = useState<DraftPreview | null>(null);
  const [hoveredCol, setHoveredCol] = useState<number | null>(null);
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);

  // Clean up window listeners on unmount
  useEffect(() => {
    const cancelOnEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && sessionRef.current) {
        try {
          sessionRef.current.captureEl.releasePointerCapture(sessionRef.current.pointerId);
        } catch {
          // ignore
        }
        sessionRef.current = null;
        setDraft(null);
      }
    };
    window.addEventListener('keydown', cancelOnEsc);
    return () => {
      window.removeEventListener('keydown', cancelOnEsc);
      sessionRef.current = null;
    };
  }, []);

  if (!cfg || element.locked || !element.visible) return null;

  const isColumns = cfg.mode === 'columns';
  const baseLeftPx = element.x * baseScale;
  const baseTopPx = element.y * baseScale;
  const baseWidthPx = Math.max(8, element.width * baseScale);
  const baseHeightPx = Math.max(8, element.height * baseScale);
  const rotationDeg = element.rotation || 0;
  const rad = (rotationDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  const baseColWeights = getNormalizedTableColWeights(cfg);
  const baseRowWeights = isColumns ? [] : getNormalizedTableRowWeights(cfg);

  // During drag, render strictly from local 60fps draft state (zero Fabric re-render!)
  const widthPx = draft ? draft.widthPx : baseWidthPx;
  const heightPx = draft ? draft.heightPx : baseHeightPx;
  const colWeights = draft ? draft.colWeights : baseColWeights;
  const rowWeights = draft ? draft.rowWeights : baseRowWeights;

  const colCount = colWeights.length;
  const colSum = colWeights.reduce((a, b) => a + b, 0) || colCount;
  const rowCount = rowWeights.length;
  const rowSum = rowWeights.reduce((a, b) => a + b, 0) || Math.max(1, rowCount);

  // Compute column divider X positions in logical canvas px (exact match to drawTableOnContext)
  const colDividersPx: number[] = [];
  if (isColumns) {
    const maxGap = Math.max(1, (widthPx * 0.25) / Math.max(1, colCount));
    const gap = colCount <= 1 ? 0 : Math.min(maxGap, Math.max(2, (cfg.gapMm ?? 4) * (widthPx / 180)));
    const availW = Math.max(colCount * 4, widthPx - gap * (colCount - 1));
    let cx = 0;
    for (let i = 0; i < colCount - 1; i++) {
      const cardW = (colWeights[i] / colSum) * availW;
      cx += cardW;
      colDividersPx.push(cx + gap / 2);
      cx += gap;
    }
  } else {
    let cx = 0;
    for (let i = 0; i < colCount - 1; i++) {
      cx += (colWeights[i] / colSum) * widthPx;
      colDividersPx.push(cx);
    }
  }

  // Compute row divider Y positions in logical canvas px (grid mode only)
  const rowDividersPx: number[] = [];
  if (!isColumns) {
    let cy = 0;
    for (let i = 0; i < rowCount - 1; i++) {
      cy += (rowWeights[i] / rowSum) * heightPx;
      rowDividersPx.push(cy);
    }
  }

  // Counter-scale UI controls so buttons/handles look crisp at any zoom level
  const invZoom = Math.min(2.6, Math.max(0.6, 1 / Math.max(0.22, zoom)));

  const updateTableConfig = (patch: Partial<TableConfig>, recordHistory = true) => {
    onUpdateElement(
      element.id,
      { tableConfig: { ...cfg, ...patch } },
      recordHistory
    );
  };

  const stopBubble = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  const startDrag = (kind: DragKind, e: React.PointerEvent<HTMLElement>, dividerIdx?: number) => {
    e.stopPropagation();
    e.preventDefault();
    const captureEl = e.currentTarget;
    try {
      captureEl.setPointerCapture(e.pointerId);
    } catch {
      // ignore if browser declines capture
    }

    // Measure true screen-to-logical ratio directly from DOM so zoom/DPR never drift
    let screenPerLogical = Math.max(0.1, zoom);
    if (overlayRef.current && rotationDeg === 0) {
      const rect = overlayRef.current.getBoundingClientRect();
      if (rect.width > 4) {
        screenPerLogical = rect.width / Math.max(1, baseWidthPx);
      }
    }

    sessionRef.current = {
      kind,
      dividerIdx,
      pointerId: e.pointerId,
      captureEl,
      startClientX: e.clientX,
      startClientY: e.clientY,
      screenPerLogical,
      startWidthPx: baseWidthPx,
      startHeightPx: baseHeightPx,
      startWidthMm: element.width,
      startHeightMm: element.height,
      startColWeights: [...baseColWeights],
      startRowWeights: [...baseRowWeights],
    };

    setDraft({
      kind,
      idx: dividerIdx,
      widthPx: baseWidthPx,
      heightPx: baseHeightPx,
      colWeights: [...baseColWeights],
      rowWeights: [...baseRowWeights],
      label:
        kind === 'col' && dividerIdx !== undefined
          ? `Geser kolom ${dividerIdx + 1} | ${dividerIdx + 2}`
          : kind === 'row' && dividerIdx !== undefined
            ? `Geser baris ${dividerIdx + 1} | ${dividerIdx + 2}`
            : `${element.width.toFixed(1)} × ${element.height.toFixed(1)} mm`,
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const s = sessionRef.current;
    if (!s || e.pointerId !== s.pointerId) return;
    e.stopPropagation();
    e.preventDefault();

    const canvasDx = (e.clientX - s.startClientX) / s.screenPerLogical;
    const canvasDy = (e.clientY - s.startClientY) / s.screenPerLogical;
    const localDx = canvasDx * cos + canvasDy * sin;
    const localDy = -canvasDx * sin + canvasDy * cos;

    if (s.kind === 'col' && s.dividerIdx !== undefined) {
      const idx = s.dividerIdx;
      const totalW = s.startColWeights.reduce((a, b) => a + b, 0) || 1;
      const pairSum = s.startColWeights[idx] + s.startColWeights[idx + 1];
      const minW = Math.max(0.18, totalW * 0.045);
      const deltaW = (localDx / Math.max(1, s.startWidthPx)) * totalW;
      const nextLeft = Math.max(minW, Math.min(pairSum - minW, s.startColWeights[idx] + deltaW));
      const nextRight = pairSum - nextLeft;
      const nextWeights = [...s.startColWeights];
      nextWeights[idx] = Number(nextLeft.toFixed(4));
      nextWeights[idx + 1] = Number(nextRight.toFixed(4));
      s.latestColWeights = nextWeights;

      const leftMm = Math.round((nextLeft / totalW) * s.startWidthMm);
      const rightMm = Math.round((nextRight / totalW) * s.startWidthMm);
      setDraft({
        kind: 'col',
        idx,
        widthPx: s.startWidthPx,
        heightPx: s.startHeightPx,
        colWeights: nextWeights,
        rowWeights: s.startRowWeights,
        label: `Kol ${idx + 1}: ${leftMm} mm  |  Kol ${idx + 2}: ${rightMm} mm`,
      });
    } else if (s.kind === 'row' && s.dividerIdx !== undefined) {
      const idx = s.dividerIdx;
      const totalH = s.startRowWeights.reduce((a, b) => a + b, 0) || 1;
      const pairSum = s.startRowWeights[idx] + s.startRowWeights[idx + 1];
      const minH = Math.max(0.22, totalH * 0.055);
      const deltaH = (localDy / Math.max(1, s.startHeightPx)) * totalH;
      const nextTop = Math.max(minH, Math.min(pairSum - minH, s.startRowWeights[idx] + deltaH));
      const nextBottom = pairSum - nextTop;
      const nextWeights = [...s.startRowWeights];
      nextWeights[idx] = Number(nextTop.toFixed(4));
      nextWeights[idx + 1] = Number(nextBottom.toFixed(4));
      s.latestRowWeights = nextWeights;

      const topMm = Math.round((nextTop / totalH) * s.startHeightMm);
      const botMm = Math.round((nextBottom / totalH) * s.startHeightMm);
      setDraft({
        kind: 'row',
        idx,
        widthPx: s.startWidthPx,
        heightPx: s.startHeightPx,
        colWeights: s.startColWeights,
        rowWeights: nextWeights,
        label: `Baris ${idx + 1}: ${topMm} mm  |  Baris ${idx + 2}: ${botMm} mm`,
      });
    } else {
      const dMmX = localDx / Math.max(0.1, baseScale);
      const dMmY = localDy / Math.max(0.1, baseScale);
      const nextWidthMm =
        s.kind === 'box-h'
          ? s.startWidthMm
          : Number(Math.max(20, s.startWidthMm + dMmX).toFixed(1));
      const nextHeightMm =
        s.kind === 'box-w'
          ? s.startHeightMm
          : Number(Math.max(12, s.startHeightMm + dMmY).toFixed(1));
      s.latestWidthMm = nextWidthMm;
      s.latestHeightMm = nextHeightMm;

      setDraft({
        kind: s.kind,
        widthPx: Math.max(8, nextWidthMm * baseScale),
        heightPx: Math.max(8, nextHeightMm * baseScale),
        colWeights: s.startColWeights,
        rowWeights: s.startRowWeights,
        label: `${nextWidthMm} × ${nextHeightMm} mm`,
      });
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLElement>) => {
    const s = sessionRef.current;
    if (!s || e.pointerId !== s.pointerId) return;
    e.stopPropagation();
    try {
      s.captureEl.releasePointerCapture(s.pointerId);
    } catch {
      // ignore
    }
    sessionRef.current = null;
    setDraft(null);

    // Commit ONCE on pointerup -> single clean undo step & zero lag during drag!
    if (s.kind === 'col' && s.latestColWeights) {
      updateTableConfig({ colWidths: s.latestColWeights }, true);
    } else if (s.kind === 'row' && s.latestRowWeights) {
      updateTableConfig({ rowHeights: s.latestRowWeights }, true);
    } else if (
      (s.kind === 'box-w' || s.kind === 'box-h' || s.kind === 'box-wh') &&
      (s.latestWidthMm !== undefined || s.latestHeightMm !== undefined)
    ) {
      const w = s.latestWidthMm ?? s.startWidthMm;
      const h = s.latestHeightMm ?? s.startHeightMm;
      if (Math.abs(w - s.startWidthMm) > 0.1 || Math.abs(h - s.startHeightMm) > 0.1) {
        onUpdateElement(element.id, { width: w, height: h }, true);
      }
    }
  };

  const hasCustomSizes =
    (cfg.colWidths && cfg.colWidths.some((w) => Math.abs(w - 1) > 0.03)) ||
    (cfg.rowHeights && cfg.rowHeights.some((h) => Math.abs(h - 1) > 0.03));

  const isDraggingAny = draft !== null;

  return (
    <div
      ref={overlayRef}
      className="pointer-events-none absolute"
      style={{
        left: baseLeftPx,
        top: baseTopPx,
        width: widthPx,
        height: heightPx,
        transform: rotationDeg ? `rotate(${rotationDeg}deg)` : undefined,
        transformOrigin: 'top left',
        zIndex: 25,
      }}
    >
      {/* Crisp selection frame (shows solid draft preview outline while dragging) */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          border: isDraggingAny
            ? `${Math.max(1.5, 2 * invZoom)}px solid #1F4E46`
            : `${Math.max(1, 1.5 * invZoom)}px solid rgba(31,78,70,0.75)`,
          backgroundColor: isDraggingAny ? 'rgba(31,78,70,0.06)' : 'transparent',
        }}
      />

      {/* Live ghost grid lines during box resize so user sees exact preview instantly */}
      {isDraggingAny && (draft.kind === 'box-w' || draft.kind === 'box-h' || draft.kind === 'box-wh') && (
        <>
          {colDividersPx.map((dx, i) => (
            <div
              key={`ghost-c-${i}`}
              className="pointer-events-none absolute top-0 bottom-0 border-l border-dashed border-[#1F4E46]/70"
              style={{ left: dx }}
            />
          ))}
          {rowDividersPx.map((dy, i) => (
            <div
              key={`ghost-r-${i}`}
              className="pointer-events-none absolute left-0 right-0 border-t border-dashed border-[#B84A39]/65"
              style={{ top: dy }}
            />
          ))}
        </>
      )}

      {/* Floating Quick Toolbar above the table (hidden during active drag to keep view clean) */}
      {!isDraggingAny && (
        <div
          className="pointer-events-auto absolute left-0 flex items-center gap-0.5 bg-[#1F4E46] text-[#FAF8F4] px-1.5 py-0.5 shadow-md border border-[#15352f] whitespace-nowrap select-none"
          style={{
            bottom: '100%',
            marginBottom: 8 * invZoom,
            transform: `scale(${invZoom})`,
            transformOrigin: 'bottom left',
            fontSize: 10,
          }}
          onPointerDown={stopBubble}
          onMouseDown={stopBubble}
          onTouchStart={stopBubble}
        >
          <span className="font-mono pr-1.5 mr-0.5 border-r border-white/25 opacity-90 flex items-center gap-1">
            {isColumns ? (
              <>
                <Columns3 className="w-3 h-3" strokeWidth={1.75} />
                {colCount} Kol.
              </>
            ) : (
              <>
                <Table2 className="w-3 h-3" strokeWidth={1.75} />
                {cfg.rows.length}×{colCount}
              </>
            )}
          </span>
          <button
            type="button"
            onClick={() =>
              updateTableConfig({ fontSize: Math.max(5, Number(((cfg.fontSize || 10) - 1).toFixed(1))) }, true)
            }
            className="px-1.5 py-0.5 hover:bg-white/15 font-mono"
            title="Kecilkan teks tabel"
          >
            A−
          </button>
          <button
            type="button"
            onClick={() =>
              updateTableConfig({ fontSize: Math.min(36, Number(((cfg.fontSize || 10) + 1).toFixed(1))) }, true)
            }
            className="px-1.5 py-0.5 hover:bg-white/15 font-mono"
            title="Besarkan teks tabel"
          >
            A+
          </button>
          <button
            type="button"
            onClick={() => {
              if (isColumns) {
                const curT = cfg.columnTitles || [];
                const curB = cfg.columnBodies || [];
                updateTableConfig(
                  {
                    columnTitles: [...curT, `Kolom ${curT.length + 1}`],
                    columnBodies: [...curB, `Isi kolom ${curB.length + 1}.`],
                    colWidths: [...baseColWeights, 1],
                  },
                  true
                );
              } else {
                updateTableConfig(
                  {
                    headers: [...cfg.headers, `Kol ${cfg.headers.length + 1}`],
                    colWidths: [...baseColWeights, 1],
                    rows: cfg.rows.map((r) => [...r, '']),
                  },
                  true
                );
              }
            }}
            className="px-1.5 py-0.5 hover:bg-white/15 flex items-center gap-0.5"
            title="Tambah 1 kolom baru"
          >
            <Plus className="w-2.5 h-2.5" strokeWidth={2.5} />
            Kol
          </button>
          {!isColumns && (
            <button
              type="button"
              onClick={() =>
                updateTableConfig(
                  {
                    rows: [...cfg.rows, Array(Math.max(1, cfg.headers.length)).fill('')],
                    rowHeights: [...baseRowWeights, 1],
                  },
                  true
                )
              }
              className="px-1.5 py-0.5 hover:bg-white/15 flex items-center gap-0.5"
              title="Tambah 1 baris baru"
            >
              <Plus className="w-2.5 h-2.5" strokeWidth={2.5} />
              Brs
            </button>
          )}
          {hasCustomSizes && (
            <button
              type="button"
              onClick={() =>
                updateTableConfig(
                  {
                    colWidths: Array(colCount).fill(1),
                    ...(isColumns ? {} : { rowHeights: Array(rowCount).fill(1) }),
                  },
                  true
                )
              }
              className="px-1.5 py-0.5 hover:bg-white/15 border-l border-white/25"
              title="Ratakan kembali semua lebar kolom dan tinggi baris"
            >
              Rata
            </button>
          )}
          {onOpenExcelTable && (
            <button
              type="button"
              onClick={() => onOpenExcelTable(element.id)}
              className="px-1.5 py-0.5 bg-[#B84A39] hover:bg-[#9c3d2f] ml-0.5 font-semibold"
              title="Buka editor Excel lengkap"
            >
              Excel
            </button>
          )}
        </div>
      )}

      {/* Live drag dimension badge */}
      {draft && (
        <div
          className="pointer-events-none absolute left-1/2 bg-[#1B1B18] text-[#FAF8F4] px-2.5 py-0.5 font-mono text-[10.5px] shadow-lg whitespace-nowrap"
          style={{
            top: '100%',
            marginTop: 10 * invZoom,
            transform: `translateX(-50%) scale(${invZoom})`,
            transformOrigin: 'top center',
          }}
        >
          {draft.label}
        </div>
      )}

      {/* Draggable Vertical Column Dividers (Grid & Kotak Kolom) */}
      {colDividersPx.map((divX, i) => {
        const isDragging = draft?.kind === 'col' && draft.idx === i;
        const isHovered = hoveredCol === i;
        const hitHalf = Math.max(6, 7 * invZoom);
        return (
          <div
            key={`col-div-${i}`}
            className="pointer-events-auto absolute top-0 bottom-0 flex items-center justify-center select-none"
            style={{
              left: divX - hitHalf,
              width: hitHalf * 2,
              cursor: 'col-resize',
              touchAction: 'none',
            }}
            title={`Geser untuk atur lebar Kolom ${i + 1} & Kolom ${i + 2}`}
            onMouseEnter={() => setHoveredCol(i)}
            onMouseLeave={() => setHoveredCol((prev) => (prev === i ? null : prev))}
            onMouseDown={stopBubble}
            onTouchStart={stopBubble}
            onPointerDown={(e) => startDrag('col', e, i)}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
          >
            <div
              className="h-full"
              style={{
                width: isDragging ? Math.max(2, 2.5 * invZoom) : Math.max(1.2, 1.8 * invZoom),
                backgroundColor: isDragging
                  ? '#1F4E46'
                  : isHovered
                    ? '#1F4E46'
                    : 'rgba(31,78,70,0.42)',
              }}
            />
            <div
              className="absolute top-1/2 w-2 h-6 border border-white shadow-sm"
              style={{
                transform: `translateY(-50%) scale(${Math.min(1.4, invZoom)})`,
                backgroundColor: isDragging || isHovered ? '#1F4E46' : 'rgba(31,78,70,0.85)',
              }}
            />
          </div>
        );
      })}

      {/* Draggable Horizontal Row Dividers (Grid mode only) */}
      {!isColumns &&
        rowDividersPx.map((divY, i) => {
          const isDragging = draft?.kind === 'row' && draft.idx === i;
          const isHovered = hoveredRow === i;
          const hitHalf = Math.max(5, 6 * invZoom);
          return (
            <div
              key={`row-div-${i}`}
              className="pointer-events-auto absolute left-0 right-0 flex items-center justify-center select-none"
              style={{
                top: divY - hitHalf,
                height: hitHalf * 2,
                cursor: 'row-resize',
                touchAction: 'none',
              }}
              title={`Geser untuk atur tinggi Baris ${i + 1} & Baris ${i + 2}`}
              onMouseEnter={() => setHoveredRow(i)}
              onMouseLeave={() => setHoveredRow((prev) => (prev === i ? null : prev))}
              onMouseDown={stopBubble}
              onTouchStart={stopBubble}
              onPointerDown={(e) => startDrag('row', e, i)}
              onPointerMove={handlePointerMove}
              onPointerUp={finishDrag}
              onPointerCancel={finishDrag}
            >
              <div
                className="w-full"
                style={{
                  height: isDragging ? Math.max(2, 2.5 * invZoom) : Math.max(1.2, 1.8 * invZoom),
                  backgroundColor: isDragging
                    ? '#B84A39'
                    : isHovered
                      ? '#B84A39'
                      : 'rgba(184,74,57,0.34)',
                }}
              />
              <div
                className="absolute left-1/2 h-2 w-6 border border-white shadow-sm"
                style={{
                  transform: `translateX(-50%) scale(${Math.min(1.4, invZoom)})`,
                  backgroundColor: isDragging || isHovered ? '#B84A39' : 'rgba(184,74,57,0.8)',
                }}
              />
            </div>
          );
        })}

      {/* Right Edge Width Handle */}
      <div
        className="pointer-events-auto absolute top-1/2 right-0 w-3.5 h-9 bg-[#1F4E46] border border-white shadow-md cursor-ew-resize flex items-center justify-center select-none hover:bg-[#173c36]"
        style={{
          touchAction: 'none',
          transform: `translate(50%, -50%) scale(${Math.min(1.4, invZoom)})`,
        }}
        title="Geser untuk ubah lebar tabel"
        onMouseDown={stopBubble}
        onTouchStart={stopBubble}
        onPointerDown={(e) => startDrag('box-w', e)}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
      >
        <span className="w-0.5 h-4 bg-white/85" />
      </div>

      {/* Bottom Edge Height Handle */}
      <div
        className="pointer-events-auto absolute left-1/2 bottom-0 h-3.5 w-9 bg-[#1F4E46] border border-white shadow-md cursor-ns-resize flex items-center justify-center select-none hover:bg-[#173c36]"
        style={{
          touchAction: 'none',
          transform: `translate(-50%, 50%) scale(${Math.min(1.4, invZoom)})`,
        }}
        title="Geser untuk ubah tinggi tabel"
        onMouseDown={stopBubble}
        onTouchStart={stopBubble}
        onPointerDown={(e) => startDrag('box-h', e)}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
      >
        <span className="h-0.5 w-4 bg-white/85" />
      </div>

      {/* Bottom-Right Corner Free Resize Handle */}
      <div
        className="pointer-events-auto absolute right-0 bottom-0 w-4 h-4 bg-[#B84A39] border border-white shadow-md cursor-nwse-resize select-none hover:bg-[#9c3d2f]"
        style={{
          touchAction: 'none',
          transform: `translate(50%, 50%) scale(${Math.min(1.4, invZoom)})`,
        }}
        title="Geser untuk ubah lebar & tinggi tabel sekaligus"
        onMouseDown={stopBubble}
        onTouchStart={stopBubble}
        onPointerDown={(e) => startDrag('box-wh', e)}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
      />
    </div>
  );
};
