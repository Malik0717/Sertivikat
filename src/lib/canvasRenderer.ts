import QRCode from 'qrcode';
import {
  ActiveSide,
  CalendarConfig,
  FrameStyle,
  HolidayRecord,
  StudioDocument,
  TableConfig,
} from '../types/studio';
import {
  buildMonthGrid,
  DAY_NAMES_MONDAY_FIRST,
  DAY_NAMES_SUNDAY_FIRST,
  MONTH_NAMES_ID,
} from './calendar';
import { ptToMm } from '../data/presets';

const imageCache = new Map<string, HTMLImageElement>();
const qrCache = new Map<string, string>();

export const DEFAULT_PREVIEW_SAMPLE_ROW: Record<string, string> = {
  nama: 'Fathian Raffasaya',
  nomor: '001/CS/XII/2026',
  peran: 'Peserta Terbaik',
  instansi: 'Universitas Nusantara',
  tanggal: '24 Desember 2026',
  kode: 'CS-2026',
};

export function interpolateVariables(
  rawText: string,
  rowData?: Record<string, string> | null
): string {
  if (!rowData) return rawText;
  return rawText.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (match, key) => {
    const val = rowData[key] ?? rowData[key.toLowerCase()];
    return val !== undefined && val !== '' ? val : match;
  });
}

export function extractTemplateVariables(doc: StudioDocument): string[] {
  const keys = new Set<string>();
  const regex = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g;
  const allElements = [
    ...doc.elements,
    ...(doc.doubleSided && doc.backElements ? doc.backElements : []),
  ];
  for (const el of allElements) {
    if (el.variableKey) keys.add(el.variableKey.toLowerCase());
    if (el.text) {
      let m: RegExpExecArray | null;
      while ((m = regex.exec(el.text)) !== null) {
        keys.add(m[1].toLowerCase());
      }
    }
    if (el.qrValue) {
      let m: RegExpExecArray | null;
      while ((m = regex.exec(el.qrValue)) !== null) {
        keys.add(m[1].toLowerCase());
      }
    }
    if (el.qrCaption) {
      let m: RegExpExecArray | null;
      while ((m = regex.exec(el.qrCaption)) !== null) {
        keys.add(m[1].toLowerCase());
      }
    }
  }
  return Array.from(keys);
}

export async function generateQrDataUrl(
  text: string,
  fg = '#1B1B18',
  bg = '#FFFFFF'
): Promise<string> {
  const key = `${text}|${fg}|${bg}`;
  const cached = qrCache.get(key);
  if (cached) return cached;
  try {
    const url = await QRCode.toDataURL(text || 'https://cetakstudio.local', {
      margin: 1,
      width: 400,
      color: { dark: fg, light: bg },
      errorCorrectionLevel: 'M',
    });
    qrCache.set(key, url);
    return url;
  } catch {
    return '';
  }
}

export function loadImageCached(src: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  const existing = imageCache.get(src);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    return Promise.resolve(existing);
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Draw decorative certificate frames cleanly using Canvas2D vector paths */
export function drawFrameOnContext(
  ctx: CanvasRenderingContext2D,
  style: FrameStyle,
  x: number,
  y: number,
  w: number,
  h: number,
  strokeColor: string,
  lineWidth: number
): void {
  ctx.save();
  ctx.strokeStyle = strokeColor || '#1F4E46';
  ctx.fillStyle = strokeColor || '#1F4E46';
  const lw = Math.max(0.8, lineWidth);

  if (style === 'minimal-double') {
    const gap = Math.max(3, lw * 3.5);
    ctx.lineWidth = lw;
    ctx.strokeRect(x, y, w, h);
    ctx.lineWidth = lw * 0.65;
    ctx.strokeRect(x + gap, y + gap, w - gap * 2, h - gap * 2);
  } else if (style === 'geometric-corners') {
    const c = Math.min(w, h) * 0.14;
    ctx.lineWidth = lw * 1.4;
    ctx.strokeRect(x, y, w, h);
    ctx.lineWidth = lw * 0.7;
    const inset = c * 0.25;
    ctx.strokeRect(x + inset, y + inset, w - inset * 2, h - inset * 2);

    // Bold corner L-brackets
    ctx.lineWidth = lw * 2.2;
    const corners = [
      [x, y, 1, 1],
      [x + w, y, -1, 1],
      [x, y + h, 1, -1],
      [x + w, y + h, -1, -1],
    ];
    for (const [cx, cy, sx, sy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + sy * c);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + sx * c, cy);
      ctx.stroke();
    }
  } else {
    // classic-ornament
    const gap = Math.max(4, lw * 4.5);
    ctx.lineWidth = lw * 1.8;
    ctx.strokeRect(x, y, w, h);
    ctx.lineWidth = lw * 0.8;
    ctx.strokeRect(x + gap, y + gap, w - gap * 2, h - gap * 2);

    const orn = Math.min(w, h) * 0.1;
    const corners = [
      [x, y, 1, 1],
      [x + w, y, -1, 1],
      [x, y + h, 1, -1],
      [x + w, y + h, -1, -1],
    ];
    for (const [cx, cy, sx, sy] of corners) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(sx, sy);
      ctx.fillStyle = '#FAF8F4';
      ctx.fillRect(-1, -1, orn * 0.55, orn * 0.55);
      ctx.strokeStyle = strokeColor || '#1F4E46';
      ctx.lineWidth = lw * 1.3;
      ctx.strokeRect(0, 0, orn * 0.5, orn * 0.5);
      ctx.beginPath();
      ctx.moveTo(0, orn * 0.9);
      ctx.quadraticCurveTo(orn * 0.35, orn * 0.35, orn * 0.9, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(orn * 0.25, orn * 0.25, Math.max(2, lw * 1.6), 0, Math.PI * 2);
      ctx.fillStyle = strokeColor || '#1F4E46';
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.restore();
}

/** Generate crisp frame image dataURL for Fabric.js object embedding */
export function renderFrameDataUrl(
  style: FrameStyle,
  widthPx: number,
  heightPx: number,
  strokeColor: string,
  strokeWidthPx: number
): string {
  const pad = Math.max(8, strokeWidthPx * 4);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(64, Math.round(widthPx + pad * 2));
  canvas.height = Math.max(64, Math.round(heightPx + pad * 2));
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  drawFrameOnContext(ctx, style, pad, pad, widthPx, heightPx, strokeColor, strokeWidthPx);
  return canvas.toDataURL('image/png');
}

/** Draw single month calendar grid cleanly inside a rect */
function drawSingleMonthGrid(
  ctx: CanvasRenderingContext2D,
  cfg: CalendarConfig,
  year: number,
  month1: number,
  x: number,
  y: number,
  w: number,
  h: number,
  holidays: HolidayRecord[],
  compact: boolean
): void {
  const titleH = compact ? h * 0.145 : h * 0.115;
  const dowH = compact ? h * 0.11 : h * 0.082;
  const monthHolidays = holidays.filter((hd) => {
    const prefix = `${year}-${String(month1).padStart(2, '0')}-`;
    return hd.date.startsWith(prefix);
  });
  const notesH =
    cfg.showHolidayNotes && !compact && monthHolidays.length > 0 ? Math.min(h * 0.17, h * 0.15) : 0;
  const gridH = h - titleH - dowH - notesH;
  const weeks = buildMonthGrid(year, month1, cfg.weekStartsOn, holidays);
  const rows = weeks.length;
  const cellW = w / 7;
  const cellH = gridH / rows;
  const styleMode = cfg.gridStyle || 'editorial';
  const primaryCol = cfg.headerBgColor || '#1F4E46';
  const holidayCol = cfg.holidayColor || '#B84A39';
  const accentGold = '#C6A15B';

  // Subtle card frame around entire month
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x, y, w, h);

  // Title header bar
  if (styleMode === 'minimal') {
    ctx.fillStyle = '#FAF8F4';
    ctx.fillRect(x, y, w, titleH);
    ctx.fillStyle = primaryCol;
    ctx.fillRect(x, y + titleH - Math.max(2, h * 0.01), w, Math.max(2, h * 0.01));
    ctx.fillStyle = primaryCol;
  } else {
    ctx.fillStyle = primaryCol;
    ctx.fillRect(x, y, w, titleH);
    // Thin refined gold accent rule under header
    ctx.fillStyle = styleMode === 'academic' ? accentGold : 'rgba(255,255,255,0.28)';
    ctx.fillRect(x, y + titleH - Math.max(1.5, h * 0.008), w, Math.max(1.5, h * 0.008));
    ctx.fillStyle = cfg.headerTextColor || '#FAF8F4';
  }

  ctx.font = `700 ${Math.max(8, titleH * (compact ? 0.56 : 0.48))}px ${cfg.fontFamily || '"Plus Jakarta Sans", sans-serif'}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const monthLabel =
    styleMode === 'academic'
      ? `${MONTH_NAMES_ID[month1 - 1].toUpperCase()} ${year}`
      : `${MONTH_NAMES_ID[month1 - 1]} ${year}`;
  ctx.fillText(monthLabel, x + w * 0.032, y + titleH * 0.49);

  if (!compact) {
    const rightBadge =
      styleMode === 'academic'
        ? month1 >= 8 || month1 === 1
          ? 'SEMESTER GANJIL'
          : 'SEMESTER GENAP'
        : cfg.showPasaran
          ? 'Masehi · Pasaran'
          : String(year);
    ctx.font = `600 ${Math.max(5.5, titleH * 0.24)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'right';
    ctx.fillStyle =
      styleMode === 'minimal'
        ? cfg.accentColor || primaryCol
        : cfg.headerTextColor || '#FAF8F4';
    ctx.globalAlpha = 0.88;
    ctx.fillText(rightBadge, x + w * 0.968, y + titleH * 0.5);
    ctx.globalAlpha = 1;
  }

  // Day-of-week strip
  const dayNames = cfg.weekStartsOn === 1 ? DAY_NAMES_MONDAY_FIRST : DAY_NAMES_SUNDAY_FIRST;
  const dowY = y + titleH;
  ctx.fillStyle = styleMode === 'academic' ? '#F3EFE6' : '#F6F3EC';
  ctx.fillRect(x, dowY, w, dowH);
  ctx.strokeStyle = cfg.gridBorderColor || '#DDD7CC';
  ctx.lineWidth = Math.max(0.45, w * 0.0012);
  ctx.beginPath();
  ctx.moveTo(x, dowY + dowH);
  ctx.lineTo(x + w, dowY + dowH);
  ctx.stroke();

  ctx.font = `700 ${Math.max(5.5, dowH * (compact ? 0.5 : 0.4))}px ${cfg.fontFamily || '"Plus Jakarta Sans", sans-serif'}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let c = 0; c < 7; c++) {
    const label = dayNames[c];
    const isSundayCol =
      (cfg.weekStartsOn === 0 && c === 0) || (cfg.weekStartsOn === 1 && c === 6);
    ctx.fillStyle = isSundayCol ? holidayCol : '#2E2D29';
    ctx.fillText(
      compact ? label.slice(0, 2).toUpperCase() : label.toUpperCase(),
      x + c * cellW + cellW / 2,
      dowY + dowH / 2
    );
  }

  // Date cells
  const gridY = dowY + dowH;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < 7; c++) {
      const cell = weeks[r][c];
      const cx = x + c * cellW;
      const cy = gridY + r * cellH;
      const hasNationalOrCuti = cell.holidays.some(
        (hd) => hd.type === 'nasional' || hd.type === 'cuti'
      );
      const hasNote = cell.holidays.some((hd) => hd.type === 'catatan');

      ctx.fillStyle =
        cell.inCurrentMonth && hasNationalOrCuti
          ? 'rgba(184, 74, 57, 0.085)'
          : cell.inCurrentMonth && cell.isSunday
            ? 'rgba(184, 74, 57, 0.03)'
            : cell.inCurrentMonth
              ? '#FFFFFF'
              : '#FAF8F4';
      ctx.fillRect(cx, cy, cellW, cellH);

      // Subtle hairline grid lines (horizontal always, vertical except minimal)
      ctx.strokeStyle = cfg.gridBorderColor || '#E4DFD5';
      ctx.lineWidth = Math.max(0.35, w * 0.0009);
      if (styleMode === 'minimal') {
        ctx.beginPath();
        ctx.moveTo(cx, cy + cellH);
        ctx.lineTo(cx + cellW, cy + cellH);
        ctx.stroke();
      } else {
        ctx.strokeRect(cx, cy, cellW, cellH);
      }

      // Soft circular/pill badge for national holidays in 'pill' or 'academic' style
      if (
        cell.inCurrentMonth &&
        hasNationalOrCuti &&
        !compact &&
        (styleMode === 'pill' || styleMode === 'academic')
      ) {
        const badgeR = Math.min(cellW, cellH) * 0.3;
        ctx.beginPath();
        ctx.arc(cx + cellW / 2, cfg.showPasaran ? cy + cellH * 0.39 : cy + cellH * 0.5, badgeR, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(184, 74, 57, 0.14)';
        ctx.fill();
      }

      const numColor = !cell.inCurrentMonth
        ? '#C2BCB0'
        : cell.isSunday || hasNationalOrCuti
          ? holidayCol
          : cfg.bodyTextColor || '#1B1B18';

      ctx.fillStyle = numColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const numFontPx = Math.max(
        6,
        Math.min(cellW * (compact ? 0.42 : 0.34), cellH * (compact ? 0.56 : 0.44))
      );
      ctx.font = `700 ${numFontPx}px ${cfg.fontFamily || '"Plus Jakarta Sans", sans-serif'}`;
      const numY = cfg.showPasaran && !compact ? cy + cellH * 0.39 : cy + cellH * 0.5;
      ctx.fillText(String(cell.day), cx + cellW / 2, numY);

      if (cfg.showPasaran && !compact && cell.inCurrentMonth) {
        const pasaranFont = Math.max(4.5, cellH * 0.185);
        ctx.font = `500 ${pasaranFont}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillStyle = hasNationalOrCuti ? holidayCol : '#6B6860';
        ctx.fillText(cell.pasaran, cx + cellW / 2, cy + cellH * 0.74);
      }

      if (hasNote && cell.inCurrentMonth) {
        ctx.beginPath();
        ctx.arc(cx + cellW * 0.84, cy + cellH * 0.18, Math.max(1.4, cellW * 0.055), 0, Math.PI * 2);
        ctx.fillStyle = cfg.accentColor || primaryCol;
        ctx.fill();
      }
    }
  }

  // Outer crisp border
  ctx.strokeStyle = styleMode === 'bordered' ? primaryCol : cfg.gridBorderColor || '#D8D2C7';
  ctx.lineWidth = styleMode === 'bordered' ? Math.max(1, w * 0.003) : Math.max(0.5, w * 0.0014);
  ctx.strokeRect(x, y, w, h);

  // Holiday notes footer
  if (notesH > 0) {
    const ny = gridY + gridH;
    ctx.fillStyle = '#FAF8F4';
    ctx.fillRect(x, ny, w, notesH);
    ctx.strokeStyle = cfg.gridBorderColor || '#DDD7CC';
    ctx.lineWidth = Math.max(0.45, w * 0.0012);
    ctx.beginPath();
    ctx.moveTo(x, ny);
    ctx.lineTo(x + w, ny);
    ctx.stroke();

    const visibleNotes = monthHolidays.slice(0, 6);
    const cols = visibleNotes.length > 3 ? 2 : 1;
    const perCol = Math.ceil(visibleNotes.length / cols);
    const noteFont = Math.max(5.5, notesH * 0.185);
    ctx.font = `500 ${noteFont}px ${cfg.fontFamily || '"Plus Jakarta Sans", sans-serif'}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    for (let i = 0; i < visibleNotes.length; i++) {
      const hItem = visibleNotes[i];
      const colIdx = Math.floor(i / perCol);
      const rowIdx = i % perCol;
      const nx = x + w * 0.025 + colIdx * (w * 0.485);
      const lineY = ny + notesH * 0.15 + rowIdx * (noteFont * 1.42);
      const dayStr = hItem.date.split('-')[2];
      ctx.fillStyle = hItem.type === 'catatan' ? cfg.accentColor || primaryCol : holidayCol;
      const label = `• ${Number(dayStr)} ${MONTH_NAMES_ID[month1 - 1].slice(0, 3)}: ${hItem.name}`;
      ctx.fillText(label.slice(0, 44), nx, lineY);
    }
  }
}

export function drawCalendarOnContext(
  ctx: CanvasRenderingContext2D,
  cfg: CalendarConfig,
  x: number,
  y: number,
  w: number,
  h: number,
  holidays: HolidayRecord[]
): void {
  ctx.save();
  ctx.fillStyle = '#FAF8F4';
  ctx.fillRect(x, y, w, h);

  if (cfg.variant === 'wall-1' || cfg.variant === 'pocket') {
    const isPocket = cfg.variant === 'pocket';
    const cols = isPocket ? 4 : 3;
    const rows = isPocket ? 3 : 4;
    const pad = w * (isPocket ? 0.015 : 0.02);
    const headerH = h * (isPocket ? 0.095 : 0.065);
    ctx.fillStyle = cfg.headerBgColor || '#1F4E46';
    ctx.fillRect(x, y, w, headerH);
    ctx.fillStyle = cfg.headerTextColor || '#FAF8F4';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.max(8, headerH * 0.5)}px ${cfg.fontFamily || '"Plus Jakarta Sans", sans-serif'}`;
    ctx.fillText(`KALENDER ${cfg.year}`, x + w / 2, y + headerH / 2);

    const gap = Math.min(w, h) * (isPocket ? 0.014 : 0.018);
    const cellW = (w - pad * 2 - gap * (cols - 1)) / cols;
    const cellH = (h - headerH - pad * 2 - gap * (rows - 1)) / rows;
    for (let m = 0; m < 12; m++) {
      const c = m % cols;
      const r = Math.floor(m / cols);
      drawSingleMonthGrid(
        ctx,
        cfg,
        cfg.year,
        m + 1,
        x + pad + c * (cellW + gap),
        y + headerH + pad + r * (cellH + gap),
        cellW,
        cellH,
        holidays,
        true
      );
    }
  } else if (cfg.variant === 'wall-6') {
    // 2 months per page (dwiwulan)
    const startMonth = Math.max(1, Math.min(11, cfg.month || 1));
    const gap = h * 0.024;
    const boxH = (h - gap) / 2;
    for (let i = 0; i < 2; i++) {
      const m = startMonth + i;
      if (m > 12) break;
      drawSingleMonthGrid(ctx, cfg, cfg.year, m, x, y + i * (boxH + gap), w, boxH, holidays, false);
    }
  } else if (cfg.variant === 'wall-4') {
    // 3 months per page (caturwulan)
    const startMonth = Math.max(1, Math.min(10, cfg.month || 1));
    const gap = h * 0.02;
    const boxH = (h - gap * 2) / 3;
    for (let i = 0; i < 3; i++) {
      const m = startMonth + i;
      if (m > 12) break;
      drawSingleMonthGrid(ctx, cfg, cfg.year, m, x, y + i * (boxH + gap), w, boxH, holidays, false);
    }
  } else if (cfg.variant === 'wall-3') {
    // 4 months per page in 2x2 grid (triwulan)
    const startMonth = Math.max(1, Math.min(9, cfg.month || 1));
    const gap = Math.min(w, h) * 0.02;
    const boxW = (w - gap) / 2;
    const boxH = (h - gap) / 2;
    for (let i = 0; i < 4; i++) {
      const m = startMonth + i;
      if (m > 12) break;
      const c = i % 2;
      const r = Math.floor(i / 2);
      drawSingleMonthGrid(
        ctx,
        cfg,
        cfg.year,
        m,
        x + c * (boxW + gap),
        y + r * (boxH + gap),
        boxW,
        boxH,
        holidays,
        true
      );
    }
  } else if (cfg.variant === 'desk-tent-port') {
    // Portrait desk tent: calendar grid top 74% + lined agenda notes bottom 24%
    const calH = h * 0.74;
    drawSingleMonthGrid(
      ctx,
      cfg,
      cfg.year,
      Math.max(1, Math.min(12, cfg.month || 1)),
      x,
      y,
      w,
      calH,
      holidays,
      false
    );
    const ny = y + calH + h * 0.025;
    const nh = h - calH - h * 0.025;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x, ny, w, nh);
    ctx.strokeStyle = cfg.gridBorderColor || '#D8D2C7';
    ctx.lineWidth = Math.max(0.6, w * 0.002);
    ctx.strokeRect(x, ny, w, nh);
    ctx.fillStyle = cfg.headerBgColor || '#1F4E46';
    ctx.font = `700 ${Math.max(6, nh * 0.16)}px ${cfg.fontFamily || '"Plus Jakarta Sans", sans-serif'}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('CATATAN & AGENDA BULAN INI', x + w * 0.03, ny + nh * 0.1);
    ctx.strokeStyle = '#DFD9CE';
    ctx.lineWidth = Math.max(0.5, w * 0.0014);
    for (let i = 1; i <= 3; i++) {
      const ly = ny + nh * (0.28 + i * 0.21);
      ctx.beginPath();
      ctx.moveTo(x + w * 0.03, ly);
      ctx.lineTo(x + w * 0.97, ly);
      ctx.stroke();
    }
  } else if (cfg.variant === 'planner') {
    // Monthly planner: roomy date cells with subtle writing lines
    const month1 = Math.max(1, Math.min(12, cfg.month || 1));
    const titleH = h * 0.1;
    const dowH = h * 0.075;
    const weeks = buildMonthGrid(cfg.year, month1, cfg.weekStartsOn, holidays);
    const rows = weeks.length;
    const cellW = w / 7;
    const cellH = (h - titleH - dowH) / rows;

    ctx.fillStyle = cfg.headerBgColor || '#1F4E46';
    ctx.fillRect(x, y, w, titleH);
    ctx.fillStyle = cfg.headerTextColor || '#FAF8F4';
    ctx.font = `700 ${Math.max(10, titleH * 0.5)}px ${cfg.fontFamily || '"Plus Jakarta Sans", sans-serif'}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`PLANNER ${MONTH_NAMES_ID[month1 - 1].toUpperCase()} ${cfg.year}`, x + w * 0.02, y + titleH / 2);

    const dayNames = cfg.weekStartsOn === 1 ? DAY_NAMES_MONDAY_FIRST : DAY_NAMES_SUNDAY_FIRST;
    const dowY = y + titleH;
    ctx.fillStyle = '#EFECE5';
    ctx.fillRect(x, dowY, w, dowH);
    ctx.strokeStyle = cfg.gridBorderColor || '#D8D2C7';
    ctx.strokeRect(x, dowY, w, dowH);
    ctx.font = `600 ${Math.max(6, dowH * 0.42)}px ${cfg.fontFamily || '"Plus Jakarta Sans", sans-serif'}`;
    ctx.textAlign = 'center';
    for (let c = 0; c < 7; c++) {
      const isSun = (cfg.weekStartsOn === 0 && c === 0) || (cfg.weekStartsOn === 1 && c === 6);
      ctx.fillStyle = isSun ? cfg.holidayColor || '#B84A39' : '#1B1B18';
      ctx.fillText(dayNames[c], x + c * cellW + cellW / 2, dowY + dowH / 2);
    }

    const gridY = dowY + dowH;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < 7; c++) {
        const cell = weeks[r][c];
        const cx = x + c * cellW;
        const cy = gridY + r * cellH;
        const hasHol = cell.holidays.some((hd) => hd.type === 'nasional' || hd.type === 'cuti');
        ctx.fillStyle = cell.inCurrentMonth ? '#FFFFFF' : '#F4F1EB';
        ctx.fillRect(cx, cy, cellW, cellH);
        ctx.strokeStyle = cfg.gridBorderColor || '#D8D2C7';
        ctx.strokeRect(cx, cy, cellW, cellH);

        ctx.fillStyle = !cell.inCurrentMonth
          ? '#B8B2A6'
          : cell.isSunday || hasHol
            ? cfg.holidayColor || '#B84A39'
            : cfg.bodyTextColor || '#1B1B18';
        ctx.font = `700 ${Math.max(6, cellH * 0.24)}px ${cfg.fontFamily || '"Plus Jakarta Sans", sans-serif'}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(String(cell.day), cx + cellW * 0.08, cy + cellH * 0.08);

        if (cfg.showPasaran && cell.inCurrentMonth) {
          ctx.fillStyle = '#7A776F';
          ctx.font = `500 ${Math.max(4, cellH * 0.13)}px "Plus Jakarta Sans", sans-serif`;
          ctx.textAlign = 'right';
          ctx.fillText(cell.pasaran, cx + cellW * 0.92, cy + cellH * 0.11);
        }

        // Ruled note lines inside each planner cell
        ctx.strokeStyle = '#EDE8DF';
        ctx.lineWidth = Math.max(0.4, w * 0.0008);
        for (let ln = 1; ln <= 2; ln++) {
          const ly = cy + cellH * (0.42 + ln * 0.24);
          ctx.beginPath();
          ctx.moveTo(cx + cellW * 0.07, ly);
          ctx.lineTo(cx + cellW * 0.93, ly);
          ctx.stroke();
        }
      }
    }
  } else {
    // wall-12, desk, or magnet (single full month)
    drawSingleMonthGrid(
      ctx,
      cfg,
      cfg.year,
      Math.max(1, Math.min(12, cfg.month || 1)),
      x,
      y,
      w,
      h,
      holidays,
      cfg.variant === 'magnet'
    );
  }

  ctx.restore();
}

export function renderCalendarDataUrl(
  cfg: CalendarConfig,
  widthPx: number,
  heightPx: number,
  holidays: HolidayRecord[]
): string {
  const scale = 2; // crisp retina preview inside Fabric
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(200, Math.round(widthPx * scale));
  canvas.height = Math.max(140, Math.round(heightPx * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.scale(scale, scale);
  drawCalendarOnContext(ctx, cfg, 0, 0, widthPx, heightPx, holidays);
  return canvas.toDataURL('image/png');
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];
  for (const para of paragraphs) {
    if (!para.trim()) {
      lines.push('');
      continue;
    }
    const words = para.split(' ');
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width <= maxWidth || !current) {
        current = test;
      } else {
        lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

/** Return normalized positive column width weights (sum === count) for both grid and columns modes */
export function getNormalizedTableColWeights(cfg: TableConfig): number[] {
  const count =
    cfg.mode === 'columns'
      ? Math.max(1, (cfg.columnTitles && cfg.columnTitles.length > 0 ? cfg.columnTitles.length : cfg.headers?.length) || 3)
      : Math.max(1, cfg.headers?.length || 3);
  const raw = Array.from({ length: count }, (_, i) => {
    const wt = cfg.colWidths?.[i];
    return typeof wt === 'number' && Number.isFinite(wt) && wt > 0 ? wt : 1;
  });
  const sum = raw.reduce((acc, v) => acc + v, 0) || count;
  return raw.map((v) => (v / sum) * count);
}

/** Return normalized positive row height weights (sum === totalRows, including header row when shown) */
export function getNormalizedTableRowWeights(cfg: TableConfig): number[] {
  const showHeader = cfg.showHeader !== false;
  const totalRows = (showHeader ? 1 : 0) + Math.max(1, cfg.rows?.length || 0);
  const raw = Array.from({ length: totalRows }, (_, i) => {
    const wt = cfg.rowHeights?.[i];
    return typeof wt === 'number' && Number.isFinite(wt) && wt > 0 ? wt : 1;
  });
  const sum = raw.reduce((acc, v) => acc + v, 0) || totalRows;
  return raw.map((v) => (v / sum) * totalRows);
}

export function drawTableOnContext(
  ctx: CanvasRenderingContext2D,
  cfg: TableConfig,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  ctx.save();
  const baseFontFamily = cfg.fontFamily || '"Plus Jakarta Sans", system-ui, sans-serif';
  const bodyBg = cfg.bodyBgColor || '#FFFFFF';
  const bodyText = cfg.bodyTextColor || '#1B1B18';
  const borderCol = cfg.borderColor || '#D8D2C7';
  const headerBg = cfg.headerBgColor || '#1F4E46';
  const headerText = cfg.headerTextColor || '#FAF8F4';
  const stripedBg = cfg.stripedBgColor || '#F3EFE8';
  const align = cfg.textAlign || 'left';
  // Scale font proportionally to canvas pixel height relative to reference ~100px
  const refScale = Math.max(0.45, Math.min(2.4, Math.min(w, h * 2.2) / 280));
  const fs = Math.max(5.5, (cfg.fontSize || 10) * refScale);

  if (cfg.mode === 'columns') {
    const titles = cfg.columnTitles && cfg.columnTitles.length > 0 ? cfg.columnTitles : cfg.headers;
    const bodies = cfg.columnBodies && cfg.columnBodies.length > 0 ? cfg.columnBodies : [];
    const colCount = Math.max(1, titles.length || 3);
    const maxGap = Math.max(1, (w * 0.25) / Math.max(1, colCount));
    const gap = colCount <= 1 ? 0 : Math.min(maxGap, Math.max(2, (cfg.gapMm ?? 4) * (w / 180)));
    const availW = Math.max(colCount * 4, w - gap * (colCount - 1));
    const colWeights = getNormalizedTableColWeights(cfg);
    const colTotalWeight = colWeights.reduce((acc, v) => acc + v, 0) || colCount;
    const accent = cfg.columnAccent || headerBg;

    let cursorX = x;
    for (let c = 0; c < colCount; c++) {
      const cardW = Math.max(4, (colWeights[c] / colTotalWeight) * availW);
      const cx = cursorX;
      cursorX += cardW + gap;
      const r = Math.min(cardW * 0.2, Math.max(0, (cfg.borderRadiusMm ?? 1.5) * (w / 180)));
      const barH = Math.max(3, Math.min(h * 0.14, fs * 0.9));
      const padX = Math.max(3, Math.min(12, cardW * 0.08));
      const padY = Math.max(4, h * 0.08);
      const colFs = Math.max(4.5, Math.min(fs, cardW * 0.24));

      // Card background & border
      ctx.beginPath();
      ctx.roundRect(cx, y, cardW, h, r);
      ctx.fillStyle = bodyBg;
      ctx.fill();
      if (borderCol && borderCol !== 'transparent') {
        ctx.strokeStyle = borderCol;
        ctx.lineWidth = Math.max(0.6, w / 520);
        ctx.stroke();
      }
      // Top accent strip
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(cx, y, cardW, h, r);
      ctx.clip();
      ctx.fillStyle = c % 2 === 1 && cfg.stripedBgColor && cfg.stripedBgColor !== '#F3EFE8' ? cfg.stripedBgColor : accent;
      ctx.fillRect(cx, y, cardW, barH);

      // Column title
      const titleText = titles[c] ?? `Kolom ${c + 1}`;
      ctx.fillStyle = headerBg;
      ctx.font = `700 ${colFs * 1.08}px ${baseFontFamily}`;
      ctx.textBaseline = 'top';
      ctx.textAlign = align;
      const tx = align === 'center' ? cx + cardW / 2 : align === 'right' ? cx + cardW - padX : cx + padX;
      const titleLines = wrapLines(ctx, titleText, Math.max(6, cardW - padX * 2));
      let curY = y + barH + padY;
      for (const ln of titleLines.slice(0, 2)) {
        ctx.fillText(ln, tx, curY);
        curY += colFs * 1.32;
      }

      // Thin divider under title
      ctx.fillStyle = borderCol;
      ctx.fillRect(cx + padX, curY + colFs * 0.1, Math.max(4, cardW - padX * 2), Math.max(0.6, w / 700));
      curY += colFs * 0.55;

      // Body copy
      const bodyStr = bodies[c] ?? '';
      if (bodyStr) {
        ctx.fillStyle = bodyText;
        ctx.font = `400 ${colFs * 0.88}px ${baseFontFamily}`;
        const bodyLines = wrapLines(ctx, bodyStr, Math.max(6, cardW - padX * 2));
        for (const ln of bodyLines) {
          if (curY + colFs * 1.15 > y + h - padY * 0.5) break;
          ctx.fillText(ln, tx, curY);
          curY += colFs * 1.28;
        }
      }
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  // GRID TABLE MODE (unlimited columns & rows + custom colWidths & rowHeights)
  const headers = cfg.headers && cfg.headers.length > 0 ? cfg.headers : ['Kolom 1', 'Kolom 2', 'Kolom 3'];
  const rows = cfg.rows || [];
  const showHeader = cfg.showHeader !== false;
  const colCount = Math.max(1, headers.length);
  const totalRows = (showHeader ? 1 : 0) + Math.max(1, rows.length);

  // Proportional column width weights
  const colWeights = getNormalizedTableColWeights(cfg);
  const totalColWeight = colWeights.reduce((acc, v) => acc + v, 0) || colCount;
  const colXs: number[] = [];
  const colWs: number[] = [];
  let accX = x;
  for (let c = 0; c < colCount; c++) {
    const cw = (colWeights[c] / totalColWeight) * w;
    colXs.push(accX);
    colWs.push(cw);
    accX += cw;
  }

  // Proportional row height weights
  const rowWeights = getNormalizedTableRowWeights(cfg);
  const totalRowWeight = rowWeights.reduce((acc, v) => acc + v, 0) || totalRows;
  const rowYs: number[] = [];
  const rowHs: number[] = [];
  let accY = y;
  for (let r = 0; r < totalRows; r++) {
    const rh = (rowWeights[r] / totalRowWeight) * h;
    rowYs.push(accY);
    rowHs.push(rh);
    accY += rh;
  }

  const lw = Math.max(0.5, Math.min(2, w / 520));
  const avgColW = w / colCount;
  const fontCapByWidth = Math.max(4.2, avgColW * 0.28);

  // Outer clip & background
  ctx.fillStyle = bodyBg;
  ctx.fillRect(x, y, w, h);

  let rowIdxOffset = 0;
  if (showHeader) {
    const hdrY = rowYs[0];
    const hdrH = rowHs[0];
    ctx.fillStyle = headerBg;
    ctx.fillRect(x, hdrY, w, hdrH);
    ctx.fillStyle = headerText;
    const hdrFs = Math.max(4.2, Math.min(fs * 0.96, hdrH * 0.46, fontCapByWidth * 1.15));
    ctx.font = `700 ${hdrFs}px ${baseFontFamily}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = align;
    for (let c = 0; c < colCount; c++) {
      const cellX = colXs[c];
      const cellW = colWs[c];
      const padX = Math.max(2, Math.min(8, cellW * 0.08));
      const tx = align === 'center' ? cellX + cellW / 2 : align === 'right' ? cellX + cellW - padX : cellX + padX;
      ctx.save();
      ctx.beginPath();
      ctx.rect(cellX + 1, hdrY, Math.max(2, cellW - 2), hdrH);
      ctx.clip();
      ctx.fillText(headers[c] ?? '', tx, hdrY + hdrH / 2);
      ctx.restore();
    }
    rowIdxOffset = 1;
  }

  ctx.textBaseline = 'middle';
  ctx.textAlign = align;

  for (let r = 0; r < rows.length; r++) {
    const ry = rowYs[r + rowIdxOffset];
    const rh = rowHs[r + rowIdxOffset];
    const bodyFs = Math.max(4, Math.min(fs * 0.88, rh * 0.44, fontCapByWidth));
    ctx.font = `400 ${bodyFs}px ${baseFontFamily}`;
    if (r % 2 === 1 && stripedBg && stripedBg !== 'transparent') {
      ctx.fillStyle = stripedBg;
      ctx.fillRect(x, ry, w, rh);
    }
    ctx.fillStyle = bodyText;
    for (let c = 0; c < colCount; c++) {
      const cellX = colXs[c];
      const cellW = colWs[c];
      const padX = Math.max(2, Math.min(8, cellW * 0.08));
      const val = rows[r]?.[c] ?? '';
      const tx = align === 'center' ? cellX + cellW / 2 : align === 'right' ? cellX + cellW - padX : cellX + padX;
      ctx.save();
      ctx.beginPath();
      ctx.rect(cellX + 1, ry, Math.max(2, cellW - 2), rh);
      ctx.clip();
      const lines = wrapLines(ctx, String(val), Math.max(4, cellW - padX * 2));
      if (lines.length <= 1) {
        ctx.fillText(lines[0] || '', tx, ry + rh / 2);
      } else {
        const lineH = bodyFs * 1.18;
        const maxLines = Math.max(1, Math.floor((rh - 2) / lineH));
        const shown = lines.slice(0, Math.min(maxLines, 4));
        const startY = ry + rh / 2 - ((shown.length - 1) * lineH) / 2;
        shown.forEach((ln, li) => ctx.fillText(ln, tx, startY + li * lineH));
      }
      ctx.restore();
    }
  }

  // Grid borders
  if (borderCol && borderCol !== 'transparent') {
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = lw;
    for (let r = 0; r < totalRows; r++) {
      const ry = rowYs[r];
      ctx.beginPath();
      ctx.moveTo(x, ry);
      ctx.lineTo(x + w, ry);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.stroke();
    for (let c = 0; c < colCount; c++) {
      const cx = colXs[c];
      ctx.beginPath();
      ctx.moveTo(cx, y);
      ctx.lineTo(cx, y + h);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(x + w, y);
    ctx.lineTo(x + w, y + h);
    ctx.stroke();
  }

  ctx.restore();
}

export function renderTableDataUrl(
  cfg: TableConfig,
  widthPx: number,
  heightPx: number
): string {
  const colCount =
    cfg.mode === 'columns'
      ? Math.max(1, (cfg.columnTitles?.length || cfg.headers?.length || 3))
      : Math.max(1, cfg.headers?.length || 3);
  const rowCount = cfg.mode === 'columns' ? 3 : Math.max(1, (cfg.rows?.length || 1) + (cfg.showHeader !== false ? 1 : 0));
  const scale = colCount > 10 || rowCount > 18 ? 2.5 : 2;
  const c = document.createElement('canvas');
  c.width = Math.min(4096, Math.max(120, Math.round(widthPx * scale)));
  c.height = Math.min(4096, Math.max(60, Math.round(heightPx * scale)));
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  drawTableOnContext(ctx, cfg, 0, 0, c.width, c.height);
  return c.toDataURL('image/png');
}

/**
 * Render seluruh dokumen (termasuk variabel dinamis, auto-shrink font, QR code,
 * bingkai ornamen, foto, tanda tangan, tabel/kolom, dan grid kalender) ke HTMLCanvasElement
 * beresolusi presisi untuk ekspor PNG / PDF / ZIP massal.
 */
export async function renderDocumentToCanvas(
  doc: StudioDocument,
  options: {
    pxPerMm: number;
    rowData?: Record<string, string> | null;
    holidays: HolidayRecord[];
    autoShrinkEnabled?: boolean;
    verifyBaseUrl?: string;
    side?: ActiveSide;
  }
): Promise<HTMLCanvasElement> {
  const {
    pxPerMm,
    rowData,
    holidays,
    autoShrinkEnabled = true,
    verifyBaseUrl,
    side = 'front',
  } = options;
  const widthPx = Math.max(1, Math.round(doc.spec.widthMm * pxPerMm));
  const heightPx = Math.max(1, Math.round(doc.spec.heightMm * pxPerMm));
  const elements = side === 'back' ? doc.backElements || [] : doc.elements;
  const bgColor =
    side === 'back'
      ? doc.backBackgroundColor || doc.spec.backgroundColor || '#FFFFFF'
      : doc.spec.backgroundColor || '#FFFFFF';

  const canvas = document.createElement('canvas');
  canvas.width = widthPx;
  canvas.height = heightPx;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Tidak dapat membuat konteks kanvas untuk ekspor.');

  // Background
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, widthPx, heightPx);

  for (const el of elements) {
    if (!el.visible) continue;
    const x = el.x * pxPerMm;
    const y = el.y * pxPerMm;
    const w = el.width * pxPerMm;
    const h = el.height * pxPerMm;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, el.opacity ?? 1));

    if (el.rotation) {
      ctx.translate(x + w / 2, y + h / 2);
      ctx.rotate((el.rotation * Math.PI) / 180);
      ctx.translate(-(x + w / 2), -(y + h / 2));
    }

    if (el.shadow && el.shadow.blur > 0) {
      ctx.shadowColor = el.shadow.color || 'rgba(0,0,0,0.22)';
      ctx.shadowBlur = el.shadow.blur * pxPerMm * 0.5;
      ctx.shadowOffsetX = el.shadow.offsetX * pxPerMm * 0.5;
      ctx.shadowOffsetY = el.shadow.offsetY * pxPerMm * 0.5;
    }

    if (el.type === 'shape') {
      ctx.fillStyle = el.fill || 'transparent';
      ctx.strokeStyle = el.stroke || 'transparent';
      ctx.lineWidth = (el.strokeWidth || 0) * pxPerMm;

      if (el.shapeKind === 'circle') {
        ctx.beginPath();
        ctx.ellipse(x + w / 2, y + h / 2, Math.abs(w) / 2, Math.abs(h) / 2, 0, 0, Math.PI * 2);
        if (el.fill && el.fill !== 'transparent') ctx.fill();
        if (el.stroke && el.stroke !== 'transparent' && (el.strokeWidth || 0) > 0) ctx.stroke();
      } else if (el.shapeKind === 'line') {
        ctx.beginPath();
        ctx.moveTo(x, y + h / 2);
        ctx.lineTo(x + w, y + h / 2);
        ctx.strokeStyle = el.stroke || el.fill || '#1B1B18';
        ctx.lineWidth = Math.max(1, (el.strokeWidth || 0.5) * pxPerMm);
        ctx.stroke();
      } else if (el.shapeKind === 'ribbon') {
        const notch = Math.min(w * 0.08, h * 0.5);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + w, y);
        ctx.lineTo(x + w - notch, y + h / 2);
        ctx.lineTo(x + w, y + h);
        ctx.lineTo(x, y + h);
        ctx.lineTo(x + notch, y + h / 2);
        ctx.closePath();
        if (el.fill && el.fill !== 'transparent') ctx.fill();
        if (el.stroke && el.stroke !== 'transparent' && (el.strokeWidth || 0) > 0) ctx.stroke();
      } else {
        const r = Math.max(0, (el.borderRadius || 0) * pxPerMm);
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, r);
        if (el.fill && el.fill !== 'transparent') ctx.fill();
        if (el.stroke && el.stroke !== 'transparent' && (el.strokeWidth || 0) > 0) ctx.stroke();
      }
    } else if (el.type === 'frame') {
      drawFrameOnContext(
        ctx,
        el.frameStyle || 'classic-ornament',
        x,
        y,
        w,
        h,
        el.stroke || '#1F4E46',
        (el.strokeWidth || 0.8) * pxPerMm
      );
    } else if (el.type === 'image' || el.type === 'signature') {
      const img = await loadImageCached(el.src || '');
      if (img) {
        const fit = el.type === 'signature' ? 'contain' : el.fit || 'cover';
        const isSvgDataUrl = (el.src || '').startsWith('data:image/svg+xml');
        const imgRatio = img.naturalWidth / img.naturalHeight;
        const boxRatio = w / h;
        if (isSvgDataUrl && fit === 'cover') {
          ctx.drawImage(img, x, y, w, h);
        } else if (fit === 'cover') {
          let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
          if (imgRatio > boxRatio) {
            sw = img.naturalHeight * boxRatio;
            sx = (img.naturalWidth - sw) / 2;
          } else {
            sh = img.naturalWidth / boxRatio;
            sy = (img.naturalHeight - sh) / 2;
          }
          ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
        } else {
          let dw = w, dh = h, dx = x, dy = y;
          if (imgRatio > boxRatio) {
            dh = w / imgRatio;
            dy = y + (h - dh) / 2;
          } else {
            dw = h * imgRatio;
            dx = x + (w - dw) / 2;
          }
          ctx.drawImage(img, dx, dy, dw, dh);
        }
      }
    } else if (el.type === 'qr') {
      let qrText = interpolateVariables(el.qrValue || 'https://cetakstudio.local', rowData);
      if (verifyBaseUrl && rowData?.kode && qrText.includes('cetakstudio.local/verify/')) {
        qrText = `${verifyBaseUrl.replace(/\/$/, '')}/?verify=${encodeURIComponent(rowData.kode)}`;
      }
      const qrDataUrl = await generateQrDataUrl(
        qrText,
        el.qrColor || '#1B1B18',
        el.qrBgColor || '#FFFFFF'
      );
      const qrImg = await loadImageCached(qrDataUrl);
      if (qrImg) {
        const captionH = el.qrCaption ? h * 0.16 : 0;
        const qrSize = Math.min(w, h - captionH);
        const qx = x + (w - qrSize) / 2;
        ctx.drawImage(qrImg, qx, y, qrSize, qrSize);
        if (el.qrCaption) {
          const cap = interpolateVariables(el.qrCaption, rowData);
          ctx.fillStyle = el.qrColor || '#1B1B18';
          ctx.font = `600 ${Math.max(8, captionH * 0.65)}px "JetBrains Mono", monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(cap, x + w / 2, y + qrSize + captionH * 0.55);
        }
      }
    } else if (el.type === 'calendar' && el.calendarConfig) {
      drawCalendarOnContext(ctx, el.calendarConfig, x, y, w, h, holidays);
    } else if (el.type === 'table' && el.tableConfig) {
      drawTableOnContext(ctx, el.tableConfig, x, y, w, h);
    } else if (el.type === 'text') {
      const content = interpolateVariables(el.text || '', rowData);
      const baseFontPt = el.fontSize || 14;
      const minFontPt = el.minFontSize || Math.max(8, Math.round(baseFontPt * 0.55));
      const family = el.fontFamily || '"Plus Jakarta Sans", sans-serif';
      const weight = el.fontWeight || 'normal';
      const style = el.fontStyle || 'normal';
      const lh = el.lineHeight || 1.25;
      const letterSpacingEm = (el.letterSpacing || 0) / 1000;

      let chosenPt = baseFontPt;
      let lines: string[] = [];
      let fontPx = ptToMm(chosenPt) * pxPerMm;

      const applyFont = (pt: number) => {
        fontPx = ptToMm(pt) * pxPerMm;
        ctx.font = `${style} ${weight} ${fontPx}px ${family}`;
        if ('letterSpacing' in ctx) {
          (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
            `${letterSpacingEm * fontPx}px`;
        }
      };

      applyFont(chosenPt);
      lines = wrapLines(ctx, content, w);

      // Auto-shrink font if text overflows height or single-line name overflows width
      if (autoShrinkEnabled && el.autoShrink) {
        while (chosenPt > minFontPt) {
          const totalHeight = lines.length * fontPx * lh;
          const anyTooWide =
            !content.includes('\n') &&
            lines.length > 1 &&
            el.variableKey === 'nama';
          if (totalHeight <= h * 1.05 && !anyTooWide) break;
          chosenPt -= 0.75;
          applyFont(chosenPt);
          lines = wrapLines(ctx, content, w);
        }
      }

      ctx.fillStyle = el.color || '#1B1B18';
      ctx.textBaseline = 'top';
      const align = el.textAlign || 'left';
      ctx.textAlign = align;
      const textX = align === 'center' ? x + w / 2 : align === 'right' ? x + w : x;

      for (let i = 0; i < lines.length; i++) {
        const ly = y + i * fontPx * lh;
        ctx.fillText(lines[i], textX, ly);
        if (el.underline && lines[i].length > 0) {
          const metrics = ctx.measureText(lines[i]);
          const lineStartX =
            align === 'center'
              ? textX - metrics.width / 2
              : align === 'right'
                ? textX - metrics.width
                : textX;
          ctx.beginPath();
          ctx.moveTo(lineStartX, ly + fontPx * 1.08);
          ctx.lineTo(lineStartX + metrics.width, ly + fontPx * 1.08);
          ctx.strokeStyle = el.color || '#1B1B18';
          ctx.lineWidth = Math.max(1, fontPx * 0.06);
          ctx.stroke();
        }
      }
    }

    ctx.restore();
  }

  return canvas;
}
