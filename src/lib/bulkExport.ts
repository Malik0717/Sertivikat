import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import { jsPDF } from 'jspdf';
import JSZip from 'jszip';
import { ActiveSide, BulkRow, CalendarConfig, HolidayRecord, StudioDocument } from '../types/studio';
import { getCalendarSlidePlan, CalendarSlide } from './calendar';
import { renderDocumentToCanvas } from './canvasRenderer';
import { saveOrShareBlob } from './capacitorDownload';

/** Cari konfigurasi kalender aktif (depan atau belakang) pada dokumen */
export function getDocumentCalendarConfig(doc: StudioDocument): CalendarConfig | null {
  for (const el of doc.elements) {
    if (el.type === 'calendar' && el.calendarConfig) return el.calendarConfig;
  }
  if (doc.doubleSided && doc.backElements) {
    for (const el of doc.backElements) {
      if (el.type === 'calendar' && el.calendarConfig) return el.calendarConfig;
    }
  }
  return null;
}

/** Mengembalikan rencana slide kalender 1 tahun penuh (Jan–Des) untuk dokumen aktif */
export function getDocumentCalendarSlidePlan(doc: StudioDocument): CalendarSlide[] {
  const cfg = getDocumentCalendarConfig(doc);
  if (!cfg) return [];
  return getCalendarSlidePlan(cfg.variant);
}

/** Menggandakan dokumen dengan bulan awal kalender diubah ke startMonth tertentu */
export function cloneDocWithCalendarMonth(doc: StudioDocument, startMonth: number): StudioDocument {
  const updateEls = (els: StudioDocument['elements']) =>
    els.map((el) =>
      el.type === 'calendar' && el.calendarConfig
        ? { ...el, calendarConfig: { ...el.calendarConfig, month: startMonth } }
        : el
    );
  return {
    ...doc,
    elements: updateEls(doc.elements),
    backElements: doc.backElements ? updateEls(doc.backElements) : undefined,
  };
}

export function makeRowId(): string {
  return `row-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Generate certificate number from custom pattern, e.g. 001/PAN-EVT/XII/2026 */
export function formatCertificateNumber(pattern: string, index1Based: number): string {
  const match = pattern.match(/^(\d+)/);
  if (match) {
    const startNum = parseInt(match[1], 10);
    const padLen = match[1].length;
    const current = String(startNum + index1Based - 1).padStart(padLen, '0');
    return pattern.replace(/^\d+/, current);
  }
  return pattern.replace(/\{n+\}/gi, (tok) =>
    String(index1Based).padStart(tok.length - 2, '0')
  );
}

/** Generate deterministic short verification code */
export function generateClientVerifyCode(year = new Date().getFullYear()): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return `CS-${year}-${out}`;
}

export function sanitizeFilenamePart(str: string): string {
  return (str || 'Dokumen')
    .trim()
    .replace(/[^a-zA-Z0-9\s_-]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 48);
}

export { sanitizeSpreadsheetCell } from './spreadsheetSafety';

/** Parse CSV or Excel (.xlsx) file into structured headers + rows */
export async function parseSpreadsheetFile(
  file: File
): Promise<{ headers: string[]; rows: BulkRow[] }> {
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Ukuran file spreadsheet maksimal 10 MB.');
  }
  const MAX_BULK_ROWS = 5000;
  const MAX_BULK_COLS = 60;
  const ext = file.name.toLowerCase().split('.').pop();
  if (ext === 'csv' || ext === 'txt') {
    const text = await file.text();
    const parsed = Papa.parse<Record<string, string>>(text, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim(),
    });
    const headers = (parsed.meta.fields?.filter(Boolean) || []).slice(0, MAX_BULK_COLS);
    const rows = (parsed.data || []).slice(0, MAX_BULK_ROWS).map((rec) => {
      const row: BulkRow = { _id: makeRowId() };
      for (const h of headers) {
        row[h] = String(rec[h] ?? '').trim();
      }
      return row;
    });
    return { headers, rows };
  }

  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array', sheetRows: MAX_BULK_ROWS + 1 });
  const sheetName = wb.SheetNames[0];
  if (!sheetName) return { headers: [], rows: [] };
  const sheet = wb.Sheets[sheetName];
  const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: '',
  });
  if (json.length === 0) return { headers: [], rows: [] };
  const headers = Object.keys(json[0])
    .map((h) => h.trim())
    .filter(Boolean)
    .slice(0, MAX_BULK_COLS);
  const rows: BulkRow[] = json.slice(0, MAX_BULK_ROWS).map((item) => {
    const row: BulkRow = { _id: makeRowId() };
    for (const h of headers) {
      row[h] = String(item[h] ?? '').trim();
    }
    return row;
  });
  return { headers, rows };
}

/** Parse pasted TSV/CSV text directly from Excel / Google Sheets */
export function parsePastedTableText(raw: string): { headers: string[]; rows: BulkRow[] } {
  const trimmed = raw.trim();
  if (!trimmed) return { headers: [], rows: [] };
  const delimiter = trimmed.includes('\t') ? '\t' : trimmed.includes(';') ? ';' : ',';
  const parsed = Papa.parse<string[]>(trimmed, {
    delimiter,
    skipEmptyLines: true,
  });
  const lines = parsed.data || [];
  if (lines.length === 0) return { headers: [], rows: [] };

  const firstRow = lines[0].map((s) => String(s || '').trim());
  const looksLikeHeader = firstRow.some((cell) =>
    /nama|name|instansi|peran|role|nomor|tanggal|date|kode|email|org/i.test(cell)
  );

  const headers = looksLikeHeader
    ? firstRow.map((h, i) => h || `kolom_${i + 1}`)
    : firstRow.map((_, i) => (i === 0 ? 'nama' : i === 1 ? 'instansi' : i === 2 ? 'peran' : `kolom_${i + 1}`));

  const startIdx = looksLikeHeader ? 1 : 0;
  const rows: BulkRow[] = [];
  for (let r = startIdx; r < lines.length; r++) {
    const vals = lines[r];
    if (!vals || vals.every((v) => !String(v).trim())) continue;
    const row: BulkRow = { _id: makeRowId() };
    for (let c = 0; c < headers.length; c++) {
      row[headers[c]] = String(vals[c] ?? '').trim();
    }
    rows.push(row);
  }
  return { headers, rows };
}

/** Auto-detect column mapping matching template variables like {{nama}}, {{instansi}}, etc. */
export function autoMapColumns(
  templateVars: string[],
  headers: string[]
): Record<string, string> {
  const map: Record<string, string> = {};
  const synonyms: Record<string, string[]> = {
    nama: ['nama', 'name', 'peserta', 'penerima', 'full_name', 'fullname', 'nama lengkap'],
    nomor: ['nomor', 'no', 'number', 'no_sertifikat', 'cert_number', 'nomor sertifikat'],
    peran: ['peran', 'role', 'jabatan', 'status', 'sebagai', 'kategori', 'predikat'],
    instansi: ['instansi', 'organisasi', 'sekolah', 'kampus', 'perusahaan', 'asal', 'org', 'unit'],
    tanggal: ['tanggal', 'date', 'tgl', 'tanggal terbit'],
    kode: ['kode', 'code', 'verify_code', 'id', 'verifikasi'],
  };

  for (const v of templateVars) {
    const vl = v.toLowerCase();
    const exact = headers.find((h) => h.toLowerCase() === vl);
    if (exact) {
      map[v] = exact;
      continue;
    }
    const candidates = synonyms[vl] || [vl];
    const matched = headers.find((h) => {
      const hl = h.toLowerCase();
      return candidates.some((cand) => hl === cand || hl.includes(cand));
    });
    if (matched) {
      map[v] = matched;
    }
  }
  return map;
}

export function resolveRowVariables(
  row: BulkRow,
  mapping: Record<string, string>,
  rowIndex0: number,
  numberPattern: string,
  defaultDate: string
): Record<string, string> {
  const resolved: Record<string, string> = {};
  for (const [k, v] of Object.entries(row)) {
    if (k !== '_id') resolved[k.toLowerCase()] = v;
  }
  for (const [varKey, colHeader] of Object.entries(mapping)) {
    if (colHeader && row[colHeader] !== undefined) {
      resolved[varKey.toLowerCase()] = row[colHeader];
    }
  }
  if (!resolved.nomor) {
    resolved.nomor = formatCertificateNumber(numberPattern, rowIndex0 + 1);
  }
  if (!resolved.tanggal) {
    resolved.tanggal = defaultDate;
  }
  if (!resolved.kode) {
    resolved.kode = row._kode || generateClientVerifyCode();
  }
  return resolved;
}

function getExportPxPerMm(doc: StudioDocument, mode: 'preview' | 'print'): number {
  const maxDim = Math.max(doc.spec.widthMm, doc.spec.heightMm);
  if (mode === 'preview') return maxDim > 1000 ? 0.8 : 4;
  // Cap large banner pixel buffers so mobile/browser never crashes
  if (maxDim >= 2000) return 1.1; // ~3300px wide
  if (maxDim >= 1000) return 1.8;
  const targetDpi = doc.spec.dpi === 300 ? 200 : 150;
  return targetDpi / 25.4;
}

/** Ekspor seluruh slide dokumen (misal Flyer multi-slide) ke ZIP PNG atau JPG */
export async function exportDocSlidesZip(
  doc: StudioDocument,
  holidays: HolidayRecord[],
  format: 'png' | 'jpg' = 'png',
  filenameBase = 'CetakStudio_Slide',
  onProgress?: (current: number, total: number, label: string) => void
): Promise<number> {
  const pxPerMm = getExportPxPerMm(doc, 'print');
  const mime = format === 'jpg' ? 'image/jpeg' : 'image/png';
  const quality = format === 'jpg' ? 0.94 : 0.96;
  const zip = new JSZip();

  const slides =
    doc.slides && doc.slides.length > 0
      ? doc.slides
      : [{ id: 's1', name: 'Slide 1', backgroundColor: doc.spec.backgroundColor, elements: doc.elements }];

  for (let i = 0; i < slides.length; i++) {
    const sl = slides[i];
    const seq = String(i + 1).padStart(2, '0');
    const cleanName = sanitizeFilenamePart(sl.name || `Slide_${seq}`);
    onProgress?.(i + 1, slides.length, `Merender ${sl.name}...`);
    const slideDoc: StudioDocument = {
      ...doc,
      spec: { ...doc.spec, backgroundColor: sl.backgroundColor || doc.spec.backgroundColor },
      elements: sl.elements,
    };
    const canvas = await renderDocumentToCanvas(slideDoc, {
      pxPerMm,
      holidays,
      autoShrinkEnabled: true,
      verifyBaseUrl: window.location.origin,
      side: 'front',
    });
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, mime, quality));
    if (blob) zip.file(`${seq}_${cleanName}.${format}`, blob);
    await new Promise((r) => setTimeout(r, 10));
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  await saveOrShareBlob(
    zipBlob,
    `${sanitizeFilenamePart(filenameBase)}_${slides.length}Slide_${format.toUpperCase()}.zip`
  );
  return slides.length;
}

/** Ekspor seluruh lembar kalender 1 tahun penuh (Jan–Des) ke dalam 1 file ZIP berisi PNG atau JPG */
export async function exportCalendarSlidesZip(
  doc: StudioDocument,
  holidays: HolidayRecord[],
  filenameBase = 'CetakStudio_Kalender',
  onProgress?: (current: number, total: number, label: string) => void,
  format: 'png' | 'jpg' = 'png'
): Promise<number> {
  const slides = getDocumentCalendarSlidePlan(doc);
  const pxPerMm = getExportPxPerMm(doc, 'print');
  const hasBack = Boolean(doc.doubleSided && doc.backElements && doc.backElements.length > 0);
  const mime = format === 'jpg' ? 'image/jpeg' : 'image/png';
  const quality = format === 'jpg' ? 0.94 : 0.96;
  const zip = new JSZip();

  const plan = slides.length > 0 ? slides : [{ index: 0, startMonth: 1, endMonth: 12, label: 'Halaman 1', shortLabel: 'Hal1' }];
  for (let i = 0; i < plan.length; i++) {
    const sl = plan[i];
    const seq = String(i + 1).padStart(2, '0');
    const cleanSlide = sanitizeFilenamePart(sl.label);
    onProgress?.(i + 1, plan.length, `Merender lembar ${i + 1}/${plan.length}: ${sl.label}`);
    const slideDoc = slides.length > 0 ? cloneDocWithCalendarMonth(doc, sl.startMonth) : doc;
    const frontCanvas = await renderDocumentToCanvas(slideDoc, {
      pxPerMm,
      holidays,
      autoShrinkEnabled: true,
      verifyBaseUrl: window.location.origin,
      side: 'front',
    });
    const frontBlob = await new Promise<Blob | null>((res) =>
      frontCanvas.toBlob(res, mime, quality)
    );
    if (frontBlob) {
      zip.file(`${seq}_${cleanSlide}${hasBack ? '_depan' : ''}.${format}`, frontBlob);
    }
    if (hasBack) {
      const backCanvas = await renderDocumentToCanvas(slideDoc, {
        pxPerMm,
        holidays,
        autoShrinkEnabled: true,
        verifyBaseUrl: window.location.origin,
        side: 'back',
      });
      const backBlob = await new Promise<Blob | null>((res) =>
        backCanvas.toBlob(res, mime, quality)
      );
      if (backBlob) {
        zip.file(`${seq}_${cleanSlide}_belakang.${format}`, backBlob);
      }
    }
    await new Promise((r) => setTimeout(r, 12));
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  await saveOrShareBlob(
    zipBlob,
    `${sanitizeFilenamePart(filenameBase)}_1Tahun_${format.toUpperCase()}.zip`
  );
  return plan.length;
}

export async function exportSingleDocument(
  doc: StudioDocument,
  format: 'pdf' | 'png' | 'jpg',
  holidays: HolidayRecord[],
  rowData?: Record<string, string> | null,
  filenameBase = 'CetakStudio_Dokumen',
  autoShrinkEnabled = true,
  side: ActiveSide = 'front'
): Promise<void> {
  const pxPerMm = getExportPxPerMm(doc, 'print');
  const hasBack = Boolean(doc.doubleSided && doc.backElements && doc.backElements.length > 0);
  const calendarSlides = getDocumentCalendarSlidePlan(doc);
  const docSlides = doc.slides && doc.slides.length > 1 ? doc.slides : [];

  if (format === 'png' || format === 'jpg') {
    const canvas = await renderDocumentToCanvas(doc, {
      pxPerMm,
      rowData,
      holidays,
      autoShrinkEnabled,
      verifyBaseUrl: window.location.origin,
      side,
    });
    const mime = format === 'jpg' ? 'image/jpeg' : 'image/png';
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, mime, 0.95));
    if (!blob) throw new Error(`Gagal membuat gambar ${format.toUpperCase()}.`);
    const suffix = hasBack ? (side === 'back' ? '_belakang' : '_depan') : '';
    await saveOrShareBlob(blob, `${sanitizeFilenamePart(filenameBase)}${suffix}.${format}`);
    return;
  }

  const orientation = doc.spec.widthMm >= doc.spec.heightMm ? 'l' : 'p';
  const pdf = new jsPDF({
    orientation,
    unit: 'mm',
    format: [doc.spec.widthMm, doc.spec.heightMm],
    compress: true,
  });

  // Jika dokumen punya multi-slide (misal Flyer brosur/carousel), ekspor semua slide berurutan!
  if (docSlides.length > 1) {
    for (let i = 0; i < docSlides.length; i++) {
      const sl = docSlides[i];
      if (i > 0) pdf.addPage([doc.spec.widthMm, doc.spec.heightMm], orientation);
      const slideDoc: StudioDocument = {
        ...doc,
        spec: { ...doc.spec, backgroundColor: sl.backgroundColor || doc.spec.backgroundColor },
        elements: sl.elements,
      };
      const canvas = await renderDocumentToCanvas(slideDoc, {
        pxPerMm,
        rowData,
        holidays,
        autoShrinkEnabled,
        verifyBaseUrl: window.location.origin,
        side: 'front',
      });
      pdf.addImage(
        canvas.toDataURL('image/jpeg', 0.93),
        'JPEG',
        0,
        0,
        doc.spec.widthMm,
        doc.spec.heightMm
      );
      await new Promise((r) => setTimeout(r, 8));
    }
    const blob = pdf.output('blob');
    await saveOrShareBlob(blob, `${sanitizeFilenamePart(filenameBase)}_${docSlides.length}slide.pdf`);
    return;
  }

  // Jika dokumen adalah kalender multi-lembar, otomatis cetak seluruh lembar Januari s/d Desember!
  const slideList =
    calendarSlides.length > 1
      ? calendarSlides
      : [{ index: 0, startMonth: getDocumentCalendarConfig(doc)?.month || 1, endMonth: 12, label: '', shortLabel: '' }];

  for (let i = 0; i < slideList.length; i++) {
    const slideDoc =
      calendarSlides.length > 1 ? cloneDocWithCalendarMonth(doc, slideList[i].startMonth) : doc;

    if (i > 0) {
      pdf.addPage([doc.spec.widthMm, doc.spec.heightMm], orientation);
    }
    const frontCanvas = await renderDocumentToCanvas(slideDoc, {
      pxPerMm,
      rowData,
      holidays,
      autoShrinkEnabled,
      verifyBaseUrl: window.location.origin,
      side: 'front',
    });
    pdf.addImage(
      frontCanvas.toDataURL('image/jpeg', 0.93),
      'JPEG',
      0,
      0,
      doc.spec.widthMm,
      doc.spec.heightMm
    );

    if (hasBack) {
      const backCanvas = await renderDocumentToCanvas(slideDoc, {
        pxPerMm,
        rowData,
        holidays,
        autoShrinkEnabled,
        verifyBaseUrl: window.location.origin,
        side: 'back',
      });
      pdf.addPage([doc.spec.widthMm, doc.spec.heightMm], orientation);
      pdf.addImage(
        backCanvas.toDataURL('image/jpeg', 0.93),
        'JPEG',
        0,
        0,
        doc.spec.widthMm,
        doc.spec.heightMm
      );
    }

    if (slideList.length > 1) {
      await new Promise((r) => setTimeout(r, 8));
    }
  }

  const pageSuffix = slideList.length > 1 ? `_${slideList.length}lembar_Jan-Des` : '';
  const blob = pdf.output('blob');
  await saveOrShareBlob(blob, `${sanitizeFilenamePart(filenameBase)}${pageSuffix}.pdf`);
}

export async function exportBulkDocuments(params: {
  doc: StudioDocument;
  rows: Array<Record<string, string>>;
  format: 'multi-pdf' | 'zip-pdf' | 'zip-png' | 'zip-jpg';
  holidays: HolidayRecord[];
  autoShrinkEnabled: boolean;
  projectName: string;
  onProgress: (current: number, total: number, label: string) => void;
  shouldCancel: () => boolean;
}): Promise<boolean> {
  const {
    doc,
    rows,
    format,
    holidays,
    autoShrinkEnabled,
    projectName,
    onProgress,
    shouldCancel,
  } = params;
  const pxPerMm = getExportPxPerMm(doc, 'print');
  const total = rows.length;
  const hasBack = Boolean(doc.doubleSided && doc.backElements && doc.backElements.length > 0);
  const orientation = doc.spec.widthMm >= doc.spec.heightMm ? 'l' : 'p';

  if (format === 'multi-pdf') {
    const pdf = new jsPDF({
      orientation,
      unit: 'mm',
      format: [doc.spec.widthMm, doc.spec.heightMm],
      compress: true,
    });

    for (let i = 0; i < total; i++) {
      if (shouldCancel()) return false;
      const data = rows[i];
      onProgress(
        i + 1,
        total,
        `Merender ${i + 1}/${total}: ${data.nama || 'Dokumen'}${hasBack ? ' (2 sisi)' : ''}`
      );
      const frontCanvas = await renderDocumentToCanvas(doc, {
        pxPerMm,
        rowData: data,
        holidays,
        autoShrinkEnabled,
        verifyBaseUrl: window.location.origin,
        side: 'front',
      });
      if (i > 0) {
        pdf.addPage([doc.spec.widthMm, doc.spec.heightMm], orientation);
      }
      pdf.addImage(
        frontCanvas.toDataURL('image/jpeg', 0.92),
        'JPEG',
        0,
        0,
        doc.spec.widthMm,
        doc.spec.heightMm
      );

      if (hasBack) {
        const backCanvas = await renderDocumentToCanvas(doc, {
          pxPerMm,
          rowData: data,
          holidays,
          autoShrinkEnabled,
          verifyBaseUrl: window.location.origin,
          side: 'back',
        });
        pdf.addPage([doc.spec.widthMm, doc.spec.heightMm], orientation);
        pdf.addImage(
          backCanvas.toDataURL('image/jpeg', 0.92),
          'JPEG',
          0,
          0,
          doc.spec.widthMm,
          doc.spec.heightMm
        );
      }

      // Yield event loop every frame so UI progress bar stays smooth
      await new Promise((r) => setTimeout(r, 12));
    }

    const totalPages = hasBack ? total * 2 : total;
    const blob = pdf.output('blob');
    await saveOrShareBlob(blob, `${sanitizeFilenamePart(projectName)}_${totalPages}_halaman.pdf`);
    return true;
  }

  const zip = new JSZip();
  for (let i = 0; i < total; i++) {
    if (shouldCancel()) return false;
    const data = rows[i];
    const seq = String(i + 1).padStart(3, '0');
    const cleanName = sanitizeFilenamePart(data.nama || `Penerima_${seq}`);
    onProgress(i + 1, total, `Memproses ${seq}_${cleanName}${hasBack ? ' (2 sisi)' : ''}`);
    const frontCanvas = await renderDocumentToCanvas(doc, {
      pxPerMm,
      rowData: data,
      holidays,
      autoShrinkEnabled,
      verifyBaseUrl: window.location.origin,
      side: 'front',
    });

    if (format === 'zip-png' || format === 'zip-jpg') {
      const ext = format === 'zip-jpg' ? 'jpg' : 'png';
      const mime = format === 'zip-jpg' ? 'image/jpeg' : 'image/png';
      const frontBlob = await new Promise<Blob | null>((res) =>
        frontCanvas.toBlob(res, mime, 0.94)
      );
      if (frontBlob) {
        zip.file(`${seq}_${cleanName}${hasBack ? '_depan' : ''}.${ext}`, frontBlob);
      }
      if (hasBack) {
        const backCanvas = await renderDocumentToCanvas(doc, {
          pxPerMm,
          rowData: data,
          holidays,
          autoShrinkEnabled,
          verifyBaseUrl: window.location.origin,
          side: 'back',
        });
        const backBlob = await new Promise<Blob | null>((res) =>
          backCanvas.toBlob(res, mime, 0.94)
        );
        if (backBlob) {
          zip.file(`${seq}_${cleanName}_belakang.${ext}`, backBlob);
        }
      }
    } else {
      const singlePdf = new jsPDF({
        orientation,
        unit: 'mm',
        format: [doc.spec.widthMm, doc.spec.heightMm],
        compress: true,
      });
      singlePdf.addImage(
        frontCanvas.toDataURL('image/jpeg', 0.92),
        'JPEG',
        0,
        0,
        doc.spec.widthMm,
        doc.spec.heightMm
      );
      if (hasBack) {
        const backCanvas = await renderDocumentToCanvas(doc, {
          pxPerMm,
          rowData: data,
          holidays,
          autoShrinkEnabled,
          verifyBaseUrl: window.location.origin,
          side: 'back',
        });
        singlePdf.addPage([doc.spec.widthMm, doc.spec.heightMm], orientation);
        singlePdf.addImage(
          backCanvas.toDataURL('image/jpeg', 0.92),
          'JPEG',
          0,
          0,
          doc.spec.widthMm,
          doc.spec.heightMm
        );
      }
      zip.file(`${seq}_${cleanName}.pdf`, singlePdf.output('arraybuffer'));
    }
    await new Promise((r) => setTimeout(r, 12));
  }

  onProgress(total, total, 'Mengemas file ZIP...');
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  await saveOrShareBlob(
    zipBlob,
    `${sanitizeFilenamePart(projectName)}_${
      format === 'zip-png' ? 'PNG' : format === 'zip-jpg' ? 'JPG' : 'PDF'
    }.zip`
  );
  return true;
}
