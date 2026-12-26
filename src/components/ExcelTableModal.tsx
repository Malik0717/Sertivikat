import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Columns3,
  Copy,
  Download,
  Eye,
  Plus,
  Table2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import { TableConfig } from '../types/studio';
import { DOCUMENT_FONTS } from '../data/presets';
import { renderTableDataUrl } from '../lib/canvasRenderer';

interface ExcelSheetItem {
  id: string;
  name: string;
  config: TableConfig;
}

interface ExcelTableModalProps {
  open: boolean;
  /** When provided, editing an existing canvas table element */
  editingElementId?: string | null;
  editingElementName?: string | null;
  initialConfig?: TableConfig | null;
  initialMode?: 'grid' | 'columns';
  onClose: () => void;
  /** Called on confirm: first sheet updates editingElementId (if present) or adds a new element; remaining sheets are added as new elements */
  onConfirm: (sheets: { name: string; config: TableConfig }[], editingElementId?: string | null) => void;
}

function makeSheetId(): string {
  return `sht-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/** Convert 0-based column index to Excel column letter: 0 -> A, 25 -> Z, 26 -> AA */
function colIndexToLetter(index: number): string {
  let n = index;
  let result = '';
  while (n >= 0) {
    result = String.fromCharCode((n % 26) + 65) + result;
    n = Math.floor(n / 26) - 1;
  }
  return result;
}

function makeDefaultTableConfig(mode: 'grid' | 'columns' = 'grid'): TableConfig {
  if (mode === 'columns') {
    return {
      mode: 'columns',
      headers: [],
      rows: [],
      columnTitles: ['Kolom 1', 'Kolom 2', 'Kolom 3'],
      columnBodies: [
        'Isi deskripsi atau poin penting kolom pertama.',
        'Isi deskripsi atau poin penting kolom kedua.',
        'Isi deskripsi atau poin penting kolom ketiga.',
      ],
      columnAccent: '#1F4E46',
      headerBgColor: '#1F4E46',
      headerTextColor: '#FAF8F4',
      borderColor: '#D8D2C7',
      stripedBgColor: '#B84A39',
      bodyBgColor: '#FFFFFF',
      bodyTextColor: '#1B1B18',
      fontSize: 10,
      fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
      textAlign: 'left',
      gapMm: 4,
      borderRadiusMm: 1.5,
    };
  }
  return {
    mode: 'grid',
    headers: ['No', 'Uraian / Item', 'Keterangan', 'Nilai / Jumlah'],
    rows: [
      ['1', 'Item Pertama', 'Spesifikasi standar', 'Rp 100.000'],
      ['2', 'Item Kedua', 'Spesifikasi lengkap', 'Rp 250.000'],
      ['3', 'Item Ketiga', 'Paket prioritas', 'Rp 400.000'],
      ['4', '', '', ''],
    ],
    headerBgColor: '#1F4E46',
    headerTextColor: '#FAF8F4',
    borderColor: '#D8D2C7',
    stripedBgColor: '#F3EFE8',
    bodyBgColor: '#FFFFFF',
    bodyTextColor: '#1B1B18',
    fontSize: 10,
    fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
    textAlign: 'left',
    showHeader: true,
    colWidths: [0.55, 1.5, 1.35, 1.1],
  };
}

function normalizeGridConfig(cfg: TableConfig): TableConfig {
  const cloned = JSON.parse(JSON.stringify(cfg)) as TableConfig;
  const colCount = Math.max(1, cloned.headers?.length || 1);
  if (!cloned.headers || cloned.headers.length === 0) {
    cloned.headers = Array.from({ length: colCount }, (_, i) => `Kolom ${i + 1}`);
  }
  if (!cloned.rows || cloned.rows.length === 0) {
    cloned.rows = [Array(colCount).fill('')];
  } else {
    cloned.rows = cloned.rows.map((r) =>
      Array.from({ length: colCount }, (_, ci) => r?.[ci] ?? '')
    );
  }
  if (!cloned.colWidths || cloned.colWidths.length !== colCount) {
    cloned.colWidths = Array.from({ length: colCount }, (_, i) => cloned.colWidths?.[i] ?? 1);
  }
  if (!cloned.columnTitles || cloned.columnTitles.length === 0) {
    cloned.columnTitles = ['Kolom 1', 'Kolom 2', 'Kolom 3'];
  }
  if (!cloned.columnBodies || cloned.columnBodies.length !== cloned.columnTitles.length) {
    cloned.columnBodies = cloned.columnTitles.map((_, i) => cloned.columnBodies?.[i] ?? '');
  }
  return cloned;
}

export const ExcelTableModal: React.FC<ExcelTableModalProps> = ({
  open,
  editingElementId,
  editingElementName,
  initialConfig,
  initialMode = 'grid',
  onClose,
  onConfirm,
}) => {
  const [sheets, setSheets] = useState<ExcelSheetItem[]>([]);
  const [activeSheetIdx, setActiveSheetIdx] = useState(0);
  const [renamingSheetId, setRenamingSheetId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');

  // Active cell for Excel-like formula bar (-1 = header row)
  const [activeCell, setActiveCell] = useState<{ row: number; col: number }>({ row: 0, col: 0 });
  const [showPreview, setShowPreview] = useState(false);
  const [showColWidths, setShowColWidths] = useState(false);

  // Direct numeric dimension inputs
  const [targetRowsInput, setTargetRowsInput] = useState('4');
  const [targetColsInput, setTargetColsInput] = useState('4');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const cellRefs = useRef<Map<string, HTMLInputElement>>(new Map());
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const seedCfg = initialConfig
      ? normalizeGridConfig(initialConfig)
      : normalizeGridConfig(makeDefaultTableConfig(initialMode));
    const seedName =
      editingElementName ||
      seedCfg.sheetName ||
      (seedCfg.mode === 'columns' ? 'Kotak Kolom 1' : 'Tabel 1');
    setSheets([{ id: makeSheetId(), name: seedName, config: seedCfg }]);
    setActiveSheetIdx(0);
    setActiveCell({ row: 0, col: 0 });
    setTargetRowsInput(String(seedCfg.rows.length));
    setTargetColsInput(
      String(seedCfg.mode === 'columns' ? (seedCfg.columnTitles?.length || 3) : seedCfg.headers.length)
    );
    setShowPreview(false);
    setStatusMsg(null);
  }, [open, initialConfig, initialMode, editingElementName]);

  const activeSheet = sheets[activeSheetIdx] || sheets[0];
  const cfg = activeSheet?.config;

  useEffect(() => {
    if (!cfg) return;
    if (cfg.mode === 'grid') {
      setTargetRowsInput(String(cfg.rows.length));
      setTargetColsInput(String(cfg.headers.length));
    } else {
      setTargetColsInput(String(cfg.columnTitles?.length || 1));
    }
  }, [activeSheetIdx, cfg?.mode, cfg?.rows?.length, cfg?.headers?.length, cfg?.columnTitles?.length]);

  const previewUrl = useMemo(() => {
    if (!open || !showPreview || !cfg) return '';
    return renderTableDataUrl(cfg, 620, 260);
  }, [open, showPreview, cfg]);

  if (!open || !activeSheet || !cfg) return null;

  const flash = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg((prev) => (prev === msg ? null : prev)), 2600);
  };

  const updateActiveConfig = (updater: (prev: TableConfig) => TableConfig) => {
    setSheets((prev) =>
      prev.map((sh, i) => (i === activeSheetIdx ? { ...sh, config: updater(sh.config) } : sh))
    );
  };

  const setCellValue = (row: number, col: number, value: string) => {
    updateActiveConfig((prev) => {
      if (row === -1) {
        const nextHeaders = [...prev.headers];
        nextHeaders[col] = value;
        return { ...prev, headers: nextHeaders };
      }
      const nextRows = prev.rows.map((r, ri) => {
        if (ri !== row) return r;
        const copy = [...r];
        copy[col] = value;
        return copy;
      });
      return { ...prev, rows: nextRows };
    });
  };

  const focusCell = (row: number, col: number) => {
    setActiveCell({ row, col });
    window.requestAnimationFrame(() => {
      const el = cellRefs.current.get(`${row}:${col}`);
      if (el) el.focus();
    });
  };

  // --- Unlimited Row & Column operations ---
  const addRows = (count: number) => {
    updateActiveConfig((prev) => {
      const cols = Math.max(1, prev.headers.length);
      const extra = Array.from({ length: count }, () => Array(cols).fill(''));
      return {
        ...prev,
        rows: [...prev.rows, ...extra],
        ...(prev.rowHeights
          ? { rowHeights: [...prev.rowHeights, ...Array(count).fill(1)] }
          : {}),
      };
    });
    flash(`+${count} baris ditambahkan.`);
  };

  const addCols = (count: number) => {
    updateActiveConfig((prev) => {
      if (prev.mode === 'columns') {
        const curT = prev.columnTitles || [];
        const curB = prev.columnBodies || [];
        const extraT = Array.from({ length: count }, (_, i) => `Kolom ${curT.length + i + 1}`);
        const extraB = Array.from({ length: count }, (_, i) => `Isi keterangan kolom ${curB.length + i + 1}.`);
        return { ...prev, columnTitles: [...curT, ...extraT], columnBodies: [...curB, ...extraB] };
      }
      const curLen = prev.headers.length;
      const extraHeaders = Array.from({ length: count }, (_, i) => `Kolom ${curLen + i + 1}`);
      const extraWidths = Array.from({ length: count }, () => 1);
      return {
        ...prev,
        headers: [...prev.headers, ...extraHeaders],
        colWidths: [...(prev.colWidths || Array(curLen).fill(1)), ...extraWidths],
        rows: prev.rows.map((r) => [...r, ...Array(count).fill('')]),
      };
    });
    flash(`+${count} kolom ditambahkan.`);
  };

  const insertRowAt = (idx: number) => {
    updateActiveConfig((prev) => {
      const cols = Math.max(1, prev.headers.length);
      const next = [...prev.rows];
      next.splice(idx, 0, Array(cols).fill(''));
      let nextRH = prev.rowHeights;
      if (nextRH) {
        const hdrOff = prev.showHeader !== false ? 1 : 0;
        nextRH = [...nextRH];
        nextRH.splice(idx + hdrOff, 0, 1);
      }
      return { ...prev, rows: next, ...(nextRH ? { rowHeights: nextRH } : {}) };
    });
  };

  const duplicateRowAt = (idx: number) => {
    updateActiveConfig((prev) => {
      const src = prev.rows[idx];
      if (!src) return prev;
      const next = [...prev.rows];
      next.splice(idx + 1, 0, [...src]);
      let nextRH = prev.rowHeights;
      if (nextRH) {
        const hdrOff = prev.showHeader !== false ? 1 : 0;
        nextRH = [...nextRH];
        nextRH.splice(idx + hdrOff + 1, 0, nextRH[idx + hdrOff] ?? 1);
      }
      return { ...prev, rows: next, ...(nextRH ? { rowHeights: nextRH } : {}) };
    });
  };

  const deleteRowAt = (idx: number) => {
    updateActiveConfig((prev) => {
      if (prev.rows.length <= 1) return prev;
      let nextRH = prev.rowHeights;
      if (nextRH) {
        const hdrOff = prev.showHeader !== false ? 1 : 0;
        nextRH = nextRH.filter((_, i) => i !== idx + hdrOff);
      }
      return {
        ...prev,
        rows: prev.rows.filter((_, i) => i !== idx),
        ...(nextRH ? { rowHeights: nextRH } : {}),
      };
    });
  };

  const insertColAt = (idx: number) => {
    updateActiveConfig((prev) => {
      const nextH = [...prev.headers];
      nextH.splice(idx, 0, `Kolom ${idx + 1}`);
      const nextW = [...(prev.colWidths || Array(prev.headers.length).fill(1))];
      nextW.splice(idx, 0, 1);
      const nextR = prev.rows.map((r) => {
        const copy = [...r];
        copy.splice(idx, 0, '');
        return copy;
      });
      return { ...prev, headers: nextH, colWidths: nextW, rows: nextR };
    });
  };

  const deleteColAt = (idx: number) => {
    updateActiveConfig((prev) => {
      if (prev.mode === 'columns') {
        const curT = prev.columnTitles || [];
        if (curT.length <= 1) return prev;
        const curB = prev.columnBodies || [];
        return {
          ...prev,
          columnTitles: curT.filter((_, i) => i !== idx),
          columnBodies: curB.filter((_, i) => i !== idx),
        };
      }
      if (prev.headers.length <= 1) return prev;
      const nextH = prev.headers.filter((_, i) => i !== idx);
      const nextW = (prev.colWidths || Array(prev.headers.length).fill(1)).filter((_, i) => i !== idx);
      const nextR = prev.rows.map((r) => r.filter((_, i) => i !== idx));
      return { ...prev, headers: nextH, colWidths: nextW, rows: nextR };
    });
  };

  const applyExactDimensions = () => {
    const desiredCols = Math.max(1, Math.floor(Number(targetColsInput) || 1));
    const desiredRows = Math.max(1, Math.floor(Number(targetRowsInput) || 1));
    updateActiveConfig((prev) => {
      if (prev.mode === 'columns') {
        const curT = prev.columnTitles || [];
        const curB = prev.columnBodies || [];
        return {
          ...prev,
          columnTitles: Array.from({ length: desiredCols }, (_, i) => curT[i] ?? `Kolom ${i + 1}`),
          columnBodies: Array.from({ length: desiredCols }, (_, i) => curB[i] ?? `Isi kolom ${i + 1}.`),
        };
      }
      const nextH = Array.from({ length: desiredCols }, (_, i) => prev.headers[i] ?? `Kolom ${i + 1}`);
      const nextW = Array.from({ length: desiredCols }, (_, i) => prev.colWidths?.[i] ?? 1);
      const nextR = Array.from({ length: desiredRows }, (_, ri) =>
        Array.from({ length: desiredCols }, (_, ci) => prev.rows[ri]?.[ci] ?? '')
      );
      const hdrOff = prev.showHeader !== false ? 1 : 0;
      const nextRH = prev.rowHeights
        ? Array.from({ length: desiredRows + hdrOff }, (_, i) => prev.rowHeights?.[i] ?? 1)
        : undefined;
      return {
        ...prev,
        headers: nextH,
        colWidths: nextW,
        rows: nextR,
        ...(nextRH ? { rowHeights: nextRH } : {}),
      };
    });
    flash(
      cfg.mode === 'columns'
        ? `Jumlah kotak diatur menjadi ${desiredCols} kolom.`
        : `Ukuran tabel diatur menjadi ${desiredRows} baris × ${desiredCols} kolom.`
    );
  };

  // --- Paste TSV directly from Excel / Google Sheets ---
  const handleCellPaste = (e: React.ClipboardEvent<HTMLInputElement>, startRow: number, startCol: number) => {
    const text = e.clipboardData.getData('text/plain');
    if (!text || (!text.includes('\t') && !text.includes('\n'))) return;
    e.preventDefault();
    const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
    // Drop trailing empty line from Excel clipboard
    if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();
    const matrix = lines.map((ln) => ln.split('\t'));
    const maxColsNeeded = startCol + Math.max(...matrix.map((r) => r.length));

    updateActiveConfig((prev) => {
      const nextColCount = Math.max(prev.headers.length, maxColsNeeded);
      const nextH = Array.from({ length: nextColCount }, (_, i) => prev.headers[i] ?? `Kolom ${i + 1}`);
      const nextW = Array.from({ length: nextColCount }, (_, i) => prev.colWidths?.[i] ?? 1);

      let dataRowsStart = 0;
      if (startRow === -1) {
        matrix[0].forEach((val, ci) => {
          nextH[startCol + ci] = val;
        });
        dataRowsStart = 1;
      }

      const targetRowStart = startRow === -1 ? 0 : startRow;
      const incomingData = matrix.slice(dataRowsStart);
      const nextRowCount = Math.max(prev.rows.length, targetRowStart + incomingData.length);
      const nextRows = Array.from({ length: nextRowCount }, (_, ri) => {
        const base = prev.rows[ri] || [];
        return Array.from({ length: nextColCount }, (_, ci) => base[ci] ?? '');
      });

      incomingData.forEach((pastedRow, dr) => {
        pastedRow.forEach((val, dc) => {
          nextRows[targetRowStart + dr][startCol + dc] = val;
        });
      });

      return { ...prev, headers: nextH, colWidths: nextW, rows: nextRows };
    });

    flash(`Data Excel ditempel (${matrix.length} baris × ${Math.max(...matrix.map((r) => r.length))} kolom).`);
  };

  // --- Keyboard navigation inside Excel grid ---
  const handleCellKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, row: number, col: number) => {
    const colCount = cfg.headers.length;
    const rowCount = cfg.rows.length;
    if (e.key === 'Enter') {
      e.preventDefault();
      const nextRow = Math.min(rowCount - 1, row + 1);
      focusCell(nextRow, col);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      focusCell(Math.min(rowCount - 1, row + 1), col);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      focusCell(Math.max(-1, row - 1), col);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      if (e.shiftKey) {
        if (col > 0) focusCell(row, col - 1);
        else if (row > -1) focusCell(row - 1, colCount - 1);
      } else {
        if (col < colCount - 1) focusCell(row, col + 1);
        else if (row < rowCount - 1) focusCell(row + 1, 0);
      }
    }
  };

  // --- Import CSV / XLSX file ---
  const handleImportSpreadsheet = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      flash('Ukuran file maksimal 10 MB.');
      return;
    }
    try {
      const MAX_IMPORT_ROWS = 5000;
      const MAX_IMPORT_COLS = 100;
      let matrix: string[][] = [];
      if (file.name.toLowerCase().endsWith('.csv')) {
        const text = await file.text();
        const parsed = Papa.parse<string[]>(text, { skipEmptyLines: true });
        matrix = (parsed.data || [])
          .slice(0, MAX_IMPORT_ROWS + 1)
          .map((row) => row.slice(0, MAX_IMPORT_COLS).map((v) => String(v ?? '')));
      } else {
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(buf, { type: 'array', sheetRows: MAX_IMPORT_ROWS + 1 });
        if (wb.SheetNames.length === 0) return;
        // Import up to 20 sheets from the Excel workbook as separate table tabs
        const importedSheets: ExcelSheetItem[] = [];
        for (const sName of wb.SheetNames.slice(0, 20)) {
          const ws = wb.Sheets[sName];
          const rows2d = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, defval: '' });
          const clean = rows2d
            .slice(0, MAX_IMPORT_ROWS + 1)
            .map((r) => (Array.isArray(r) ? r.slice(0, MAX_IMPORT_COLS).map((v) => String(v ?? '')) : []))
            .filter((r) => r.some((cell) => cell.trim() !== ''));
          if (clean.length === 0) continue;
          const maxC = Math.max(1, ...clean.map((r) => r.length));
          const headers = Array.from({ length: maxC }, (_, i) => clean[0][i] || `Kolom ${i + 1}`);
          const bodyRows = clean.slice(1).map((r) => Array.from({ length: maxC }, (_, i) => r[i] ?? ''));
          importedSheets.push({
            id: makeSheetId(),
            name: sName,
            config: {
              ...JSON.parse(JSON.stringify(cfg)),
              mode: 'grid',
              headers,
              rows: bodyRows.length > 0 ? bodyRows : [Array(maxC).fill('')],
              colWidths: Array(maxC).fill(1),
              showHeader: true,
            },
          });
        }
        if (importedSheets.length > 0) {
          setSheets((prev) => [...prev, ...importedSheets]);
          setActiveSheetIdx(sheets.length);
          flash(`${importedSheets.length} sheet berhasil diimpor dari "${file.name}".`);
        }
        return;
      }

      if (matrix.length > 0) {
        const maxC = Math.max(1, ...matrix.map((r) => r.length));
        const headers = Array.from({ length: maxC }, (_, i) => matrix[0][i] || `Kolom ${i + 1}`);
        const bodyRows = matrix.slice(1).map((r) => Array.from({ length: maxC }, (_, i) => r[i] ?? ''));
        updateActiveConfig((prev) => ({
          ...prev,
          mode: 'grid',
          headers,
          rows: bodyRows.length > 0 ? bodyRows : [Array(maxC).fill('')],
          colWidths: Array(maxC).fill(1),
          showHeader: true,
        }));
        flash(`CSV "${file.name}" dimuat (${bodyRows.length} baris × ${maxC} kolom).`);
      }
    } catch {
      flash('Gagal membaca file CSV / Excel. Pastikan format file valid.');
    }
  };

  // Neutralize spreadsheet formula injection by keeping cells as explicit text strings
  const sanitizeSpreadsheetCell = (val: unknown): string => {
    const str = String(val ?? '');
    if (str.length > 0 && /^[=+\-@\t\r]/.test(str)) {
      return `'${str}`;
    }
    return str;
  };

  // --- Export active sheet to XLSX ---
  const handleExportActiveXlsx = () => {
    const wb = XLSX.utils.book_new();
    sheets.forEach((sh, idx) => {
      const rawData =
        sh.config.mode === 'columns'
          ? [
              sh.config.columnTitles || [],
              sh.config.columnBodies || [],
            ]
          : [sh.config.headers, ...sh.config.rows];
      const safeData = rawData.map((row) => row.map((cell) => sanitizeSpreadsheetCell(cell)));
      const ws = XLSX.utils.aoa_to_sheet(safeData);
      // Force string cell type so spreadsheet apps never evaluate user text as formulas
      Object.keys(ws).forEach((addr) => {
        if (addr.startsWith('!')) return;
        const cell = ws[addr] as { t?: string; v?: unknown; f?: string };
        if (cell) {
          cell.t = 's';
          cell.v = String(cell.v ?? '');
          delete cell.f;
        }
      });
      const safeName = (sh.name || `Tabel ${idx + 1}`).replace(/[\\/?*[\]:]/g, '').slice(0, 31) || `Tabel ${idx + 1}`;
      XLSX.utils.book_append_sheet(wb, ws, safeName);
    });
    XLSX.writeFile(wb, `${activeSheet.name || 'tabel-cetakstudio'}.xlsx`);
    flash(`File Excel (${sheets.length} sheet) diunduh.`);
  };

  // --- Sheet Tabs ---
  const handleAddSheet = (mode: 'grid' | 'columns' = 'grid') => {
    const num = sheets.length + 1;
    const newSh: ExcelSheetItem = {
      id: makeSheetId(),
      name: mode === 'columns' ? `Kotak Kolom ${num}` : `Tabel ${num}`,
      config: normalizeGridConfig(makeDefaultTableConfig(mode)),
    };
    setSheets((prev) => [...prev, newSh]);
    setActiveSheetIdx(sheets.length);
    setActiveCell({ row: 0, col: 0 });
  };

  const handleDuplicateSheet = (idx: number) => {
    const src = sheets[idx];
    if (!src) return;
    const copy: ExcelSheetItem = {
      id: makeSheetId(),
      name: `${src.name} (Salinan)`,
      config: JSON.parse(JSON.stringify(src.config)) as TableConfig,
    };
    setSheets((prev) => [...prev, copy]);
    setActiveSheetIdx(sheets.length);
  };

  const handleDeleteSheet = (idx: number) => {
    if (sheets.length <= 1) return;
    setSheets((prev) => prev.filter((_, i) => i !== idx));
    setActiveSheetIdx((prev) => Math.max(0, Math.min(prev, sheets.length - 2)));
  };

  const activeCellRefLabel =
    cfg.mode === 'grid'
      ? activeCell.row === -1
        ? `${colIndexToLetter(activeCell.col)}·HDR`
        : `${colIndexToLetter(activeCell.col)}${activeCell.row + 1}`
      : `KOL ${activeCell.col + 1}`;

  const activeCellVal =
    cfg.mode === 'grid'
      ? activeCell.row === -1
        ? cfg.headers[activeCell.col] ?? ''
        : cfg.rows[activeCell.row]?.[activeCell.col] ?? ''
      : '';

  const colCount = cfg.mode === 'columns' ? (cfg.columnTitles?.length || 1) : cfg.headers.length;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#1B1B18]/55 p-2 sm:p-4">
      <div className="w-full max-w-[1220px] h-[92vh] bg-[#FAF8F4] border border-[#D8D2C7] shadow-2xl flex flex-col overflow-hidden">
        {/* Header Bar */}
        <div className="px-4 py-2.5 bg-[#1F4E46] text-[#FAF8F4] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Table2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <div className="min-w-0">
              <h2 className="text-sm font-semibold leading-tight truncate">
                Editor Tabel &amp; Kolom ala Excel (Tak Terbatas)
              </h2>
              <p className="text-[10.5px] text-[#FAF8F4]/75 truncate">
                Tambah tabel/sheet, baris &amp; kolom tanpa batas · Tempel langsung dari Excel / Google Sheets (Ctrl+V) · Impor .XLSX / .CSV
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#FAF8F4]/80 hover:text-white hover:bg-white/10 shrink-0"
            aria-label="Tutup editor tabel"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Ribbon Toolbar: Mode, Dimension Builder, Import/Export, Style */}
        <div className="px-3 py-2 bg-[#F3EFE8] border-b border-[#D8D2C7] flex flex-wrap items-center gap-2 shrink-0 text-[11px]">
          {/* Mode Toggle */}
          <div className="flex items-center border border-[#D8D2C7] bg-white p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => updateActiveConfig((prev) => ({ ...prev, mode: 'grid' }))}
              className={`flex items-center gap-1 px-2.5 py-1 font-medium whitespace-nowrap ${
                cfg.mode === 'grid'
                  ? 'bg-[#1F4E46] text-[#FAF8F4]'
                  : 'text-[#5C5A54] hover:text-[#1B1B18]'
              }`}
            >
              <Table2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              Tabel Grid
            </button>
            <button
              type="button"
              onClick={() =>
                updateActiveConfig((prev) => ({
                  ...prev,
                  mode: 'columns',
                  columnTitles:
                    prev.columnTitles && prev.columnTitles.length > 0
                      ? prev.columnTitles
                      : prev.headers.length > 0
                        ? [...prev.headers]
                        : ['Kolom 1', 'Kolom 2', 'Kolom 3'],
                  columnBodies:
                    prev.columnBodies && prev.columnBodies.length > 0
                      ? prev.columnBodies
                      : (prev.headers.length > 0 ? prev.headers : ['1', '2', '3']).map(
                          (_, i) => prev.rows?.[0]?.[i] || `Isi keterangan kolom ${i + 1}.`
                        ),
                  gapMm: prev.gapMm ?? 4,
                }))
              }
              className={`flex items-center gap-1 px-2.5 py-1 font-medium whitespace-nowrap ${
                cfg.mode === 'columns'
                  ? 'bg-[#1F4E46] text-[#FAF8F4]'
                  : 'text-[#5C5A54] hover:text-[#1B1B18]'
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" strokeWidth={1.5} />
              Kotak Kolom
            </button>
          </div>

          <span className="hidden sm:block w-px h-5 bg-[#D8D2C7]" />

          {/* Exact Unlimited Size Controls */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {cfg.mode === 'grid' && (
              <label className="flex items-center gap-1 text-[#5C5A54]">
                Baris
                <input
                  type="number"
                  min={1}
                  value={targetRowsInput}
                  onChange={(e) => setTargetRowsInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && applyExactDimensions()}
                  className="w-14 px-1.5 py-1 font-mono tabular-nums bg-white border border-[#D8D2C7] text-[#1B1B18]"
                />
              </label>
            )}
            <label className="flex items-center gap-1 text-[#5C5A54]">
              Kolom
              <input
                type="number"
                min={1}
                value={targetColsInput}
                onChange={(e) => setTargetColsInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && applyExactDimensions()}
                className="w-14 px-1.5 py-1 font-mono tabular-nums bg-white border border-[#D8D2C7] text-[#1B1B18]"
              />
            </label>
            <button
              type="button"
              onClick={applyExactDimensions}
              className="px-2 py-1 font-semibold bg-white border border-[#1F4E46] text-[#1F4E46] hover:bg-[#1F4E46] hover:text-[#FAF8F4] transition-colors"
            >
              Terapkan
            </button>
          </div>

          <span className="hidden sm:block w-px h-5 bg-[#D8D2C7]" />

          {/* Quick Add Unlimited Rows/Cols */}
          <div className="flex items-center gap-1 flex-wrap">
            {cfg.mode === 'grid' && (
              <>
                <button
                  type="button"
                  onClick={() => addRows(1)}
                  className="px-2 py-1 bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-[#1B1B18]"
                >
                  +1 Baris
                </button>
                <button
                  type="button"
                  onClick={() => addRows(5)}
                  className="px-2 py-1 bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-[#1B1B18]"
                >
                  +5 Baris
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => addCols(1)}
              className="px-2 py-1 bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-[#1B1B18]"
            >
              +1 Kolom
            </button>
            <button
              type="button"
              onClick={() => addCols(5)}
              className="px-2 py-1 bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-[#1B1B18]"
            >
              +5 Kolom
            </button>
          </div>

          <span className="hidden md:block w-px h-5 bg-[#D8D2C7]" />

          {/* Import / Export / Preview */}
          <div className="flex items-center gap-1 ml-auto flex-wrap">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1 px-2 py-1 bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-[#1B1B18]"
              title="Impor file Excel (.xlsx) atau CSV — otomatis membuat sheet baru"
            >
              <Upload className="w-3.5 h-3.5 text-[#1F4E46]" strokeWidth={1.5} />
              Impor Excel/CSV
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={(e) => void handleImportSpreadsheet(e)}
            />
            <button
              type="button"
              onClick={handleExportActiveXlsx}
              className="flex items-center gap-1 px-2 py-1 bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-[#1B1B18]"
              title="Unduh semua tabel sebagai file Excel (.xlsx)"
            >
              <Download className="w-3.5 h-3.5 text-[#1F4E46]" strokeWidth={1.5} />
              .XLSX
            </button>
            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              className={`flex items-center gap-1 px-2 py-1 border ${
                showPreview
                  ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46]'
                  : 'bg-white border-[#D8D2C7] text-[#1B1B18] hover:border-[#1F4E46]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" strokeWidth={1.5} />
              Pratinjau
            </button>
          </div>
        </div>

        {/* Style Bar */}
        <div className="px-3 py-1.5 bg-[#FAF8F4] border-b border-[#D8D2C7] flex flex-wrap items-center gap-x-3 gap-y-1.5 shrink-0 text-[11px]">
          <select
            value={cfg.fontFamily || '"Plus Jakarta Sans", system-ui, sans-serif'}
            onChange={(e) => updateActiveConfig((prev) => ({ ...prev, fontFamily: e.target.value }))}
            className="px-2 py-1 bg-white border border-[#D8D2C7] text-[#1B1B18] max-w-[150px]"
            aria-label="Jenis font tabel"
          >
            {DOCUMENT_FONTS.map((f) => (
              <option key={f.label} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-1 text-[#5C5A54]">
            Teks
            <input
              type="number"
              min={5}
              max={36}
              step={0.5}
              value={cfg.fontSize}
              onChange={(e) =>
                updateActiveConfig((prev) => ({ ...prev, fontSize: Math.max(5, Number(e.target.value)) }))
              }
              className="w-12 px-1 py-0.5 font-mono tabular-nums bg-white border border-[#D8D2C7] text-[#1B1B18]"
            />
          </label>
          <div className="flex items-center gap-0.5">
            {[
              { a: 'left' as const, icon: AlignLeft },
              { a: 'center' as const, icon: AlignCenter },
              { a: 'right' as const, icon: AlignRight },
            ].map(({ a, icon: Icon }) => (
              <button
                key={a}
                type="button"
                onClick={() => updateActiveConfig((prev) => ({ ...prev, textAlign: a }))}
                className={`p-1 border ${
                  cfg.textAlign === a
                    ? 'bg-[#1F4E46] text-white border-[#1F4E46]'
                    : 'bg-white border-[#D8D2C7] text-[#1B1B18]'
                }`}
              >
                <Icon className="w-3 h-3" strokeWidth={1.5} />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {[
              { label: 'Header', key: 'headerBgColor' as const },
              { label: 'Teks Hdr', key: 'headerTextColor' as const },
              { label: 'Garis', key: 'borderColor' as const },
              { label: 'Sel', key: 'bodyBgColor' as const },
              { label: 'Belang', key: 'stripedBgColor' as const },
              { label: 'Teks', key: 'bodyTextColor' as const },
            ].map((item) => (
              <label key={item.key} className="flex items-center gap-1 text-[10px] text-[#5C5A54] cursor-pointer">
                <span>{item.label}</span>
                <input
                  type="color"
                  value={cfg[item.key] === 'transparent' ? '#FFFFFF' : cfg[item.key]}
                  onChange={(e) =>
                    updateActiveConfig((prev) => ({
                      ...prev,
                      [item.key]: e.target.value,
                      ...(item.key === 'headerBgColor' ? { columnAccent: e.target.value } : {}),
                    }))
                  }
                  className="w-5 h-5 border border-[#D8D2C7] bg-white cursor-pointer"
                />
              </label>
            ))}
          </div>

          {cfg.mode === 'grid' ? (
            <>
              <label className="flex items-center gap-1.5 text-[#1B1B18] cursor-pointer">
                <input
                  type="checkbox"
                  checked={cfg.showHeader !== false}
                  onChange={(e) => updateActiveConfig((prev) => ({ ...prev, showHeader: e.target.checked }))}
                  className="accent-[#1F4E46]"
                />
                Header
              </label>
              <button
                type="button"
                onClick={() => setShowColWidths((v) => !v)}
                className={`px-2 py-0.5 border text-[10.5px] ${
                  showColWidths
                    ? 'bg-[#1F4E46] text-white border-[#1F4E46]'
                    : 'bg-white border-[#D8D2C7] text-[#5C5A54] hover:text-[#1B1B18]'
                }`}
              >
                Atur Lebar Kolom
              </button>
            </>
          ) : (
            <label className="flex items-center gap-1 text-[#5C5A54]">
              Jarak (mm)
              <input
                type="number"
                min={0}
                max={30}
                step={0.5}
                value={cfg.gapMm ?? 4}
                onChange={(e) =>
                  updateActiveConfig((prev) => ({ ...prev, gapMm: Math.max(0, Number(e.target.value)) }))
                }
                className="w-12 px-1 py-0.5 font-mono tabular-nums bg-white border border-[#D8D2C7] text-[#1B1B18]"
              />
            </label>
          )}
        </div>

        {/* Excel Formula / Active Cell Bar (Grid Mode) */}
        {cfg.mode === 'grid' && (
          <div className="px-3 py-1 bg-white border-b border-[#D8D2C7] flex items-center gap-2 shrink-0 text-xs">
            <span className="w-16 text-center font-mono text-[11px] font-semibold bg-[#F3EFE8] border border-[#D8D2C7] py-0.5 text-[#1F4E46] shrink-0">
              {activeCellRefLabel}
            </span>
            <span className="text-[#8C887E] font-mono text-[11px] shrink-0">fx</span>
            <input
              type="text"
              value={activeCellVal}
              onChange={(e) => setCellValue(activeCell.row, activeCell.col, e.target.value)}
              placeholder="Ketik isi sel aktif atau tempel dari Excel langsung ke grid..."
              className="flex-1 px-2 py-0.5 border border-[#E4DED4] focus:border-[#1F4E46] focus:outline-none text-xs text-[#1B1B18]"
            />
            <span className="hidden md:inline text-[10.5px] font-mono text-[#5C5A54] shrink-0 tabular-nums">
              {cfg.rows.length} baris × {cfg.headers.length} kolom
            </span>
          </div>
        )}

        {/* Optional Live Canvas Preview Strip */}
        {showPreview && previewUrl && (
          <div className="px-4 py-2.5 bg-[#E8E4DC] border-b border-[#D8D2C7] flex items-center justify-center shrink-0">
            <div className="bg-white border border-[#D8D2C7] shadow-sm p-2 max-w-full overflow-x-auto">
              <img src={previewUrl} alt="Pratinjau Tabel" className="max-h-40 w-auto object-contain" />
            </div>
          </div>
        )}

        {/* MAIN SPREADSHEET / COLUMNS WORKSPACE */}
        <div className="flex-1 min-h-0 overflow-auto studio-scroll bg-[#EDEAE2]">
          {cfg.mode === 'grid' ? (
            <table className="border-collapse bg-white text-xs w-max min-w-full">
              <thead className="sticky top-0 z-20">
                {/* Excel Letter Row (A, B, C, ..., AA, ...) */}
                <tr className="bg-[#E6E1D6]">
                  <th className="sticky left-0 z-30 w-14 min-w-[56px] border border-[#CBC4B6] bg-[#DCD6C9] text-[10px] font-mono text-[#5C5A54] py-1">
                    #
                  </th>
                  {cfg.headers.map((_, cIdx) => (
                    <th
                      key={`ltr-${cIdx}`}
                      className={`border border-[#CBC4B6] px-1 py-1 text-[10.5px] font-mono font-semibold min-w-[138px] ${
                        activeCell.col === cIdx
                          ? 'bg-[#1F4E46]/15 text-[#1F4E46]'
                          : 'text-[#5C5A54]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="pl-1">{colIndexToLetter(cIdx)}</span>
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => insertColAt(cIdx)}
                            className="p-0.5 text-[#5C5A54] hover:text-[#1F4E46]"
                            title={`Sisipkan kolom sebelum ${colIndexToLetter(cIdx)}`}
                          >
                            <Plus className="w-2.5 h-2.5" strokeWidth={2} />
                          </button>
                          {cfg.headers.length > 1 && (
                            <button
                              type="button"
                              onClick={() => deleteColAt(cIdx)}
                              className="p-0.5 text-[#5C5A54] hover:text-[#B84A39]"
                              title={`Hapus kolom ${colIndexToLetter(cIdx)}`}
                            >
                              <Trash2 className="w-2.5 h-2.5" strokeWidth={1.75} />
                            </button>
                          )}
                        </div>
                      </div>
                      {showColWidths && (
                        <div className="flex items-center gap-1 mt-1 px-0.5 font-normal">
                          <span className="text-[9px] text-[#5C5A54]">Lbr:</span>
                          <input
                            type="number"
                            min={0.2}
                            max={10}
                            step={0.1}
                            value={cfg.colWidths?.[cIdx] ?? 1}
                            onChange={(e) => {
                              const wt = Math.max(0.2, Number(e.target.value) || 1);
                              updateActiveConfig((prev) => {
                                const nextW = [...(prev.colWidths || Array(prev.headers.length).fill(1))];
                                nextW[cIdx] = wt;
                                return { ...prev, colWidths: nextW };
                              });
                            }}
                            className="w-12 px-1 py-0 text-[10px] font-mono bg-white border border-[#CBC4B6] text-[#1B1B18]"
                          />
                        </div>
                      )}
                    </th>
                  ))}
                  <th className="border border-[#CBC4B6] bg-[#E6E1D6] px-1 w-10">
                    <button
                      type="button"
                      onClick={() => addCols(1)}
                      className="p-1 text-[#1F4E46] hover:bg-[#1F4E46]/10 w-full flex items-center justify-center"
                      title="Tambah kolom di kanan"
                    >
                      <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                    </button>
                  </th>
                </tr>

                {/* Editable Column Header Row */}
                <tr className="bg-[#1F4E46]">
                  <th className="sticky left-0 z-30 border border-[#CBC4B6] bg-[#173c36] text-[9.5px] font-mono text-[#FAF8F4]/85 py-1.5">
                    HDR
                  </th>
                  {cfg.headers.map((hVal, cIdx) => {
                    const isActive = activeCell.row === -1 && activeCell.col === cIdx;
                    return (
                      <th
                        key={`hdr-${cIdx}`}
                        className={`border border-[#15352f] p-0 ${
                          isActive ? 'ring-2 ring-inset ring-[#F5C563]' : ''
                        }`}
                      >
                        <input
                          ref={(el) => {
                            if (el) cellRefs.current.set(`-1:${cIdx}`, el);
                          }}
                          type="text"
                          value={hVal}
                          onFocus={() => setActiveCell({ row: -1, col: cIdx })}
                          onChange={(e) => setCellValue(-1, cIdx, e.target.value)}
                          onPaste={(e) => handleCellPaste(e, -1, cIdx)}
                          onKeyDown={(e) => handleCellKeyDown(e, -1, cIdx)}
                          placeholder={`Header ${cIdx + 1}`}
                          className="w-full px-2 py-1.5 text-xs font-semibold bg-[#1F4E46] text-[#FAF8F4] placeholder:text-[#FAF8F4]/45 focus:outline-none focus:bg-[#163a34]"
                        />
                      </th>
                    );
                  })}
                  <th className="border border-[#15352f] bg-[#173c36]" />
                </tr>
              </thead>

              <tbody>
                {cfg.rows.map((row, rIdx) => (
                  <tr key={`row-${rIdx}`} className={rIdx % 2 === 1 ? 'bg-[#F7F4EE]' : 'bg-white'}>
                    <td
                      className={`sticky left-0 z-10 border border-[#D8D2C7] px-1 py-0.5 text-[10px] font-mono text-center select-none ${
                        activeCell.row === rIdx
                          ? 'bg-[#1F4E46]/15 text-[#1F4E46] font-semibold'
                          : 'bg-[#ECE7DC] text-[#5C5A54]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-0.5">
                        <span className="w-5 text-right tabular-nums">{rIdx + 1}</span>
                        <div className="flex items-center">
                          <button
                            type="button"
                            onClick={() => duplicateRowAt(rIdx)}
                            className="p-0.5 text-[#7A756B] hover:text-[#1F4E46]"
                            title="Duplikasi baris"
                          >
                            <Copy className="w-2.5 h-2.5" strokeWidth={1.75} />
                          </button>
                          {cfg.rows.length > 1 && (
                            <button
                              type="button"
                              onClick={() => deleteRowAt(rIdx)}
                              className="p-0.5 text-[#7A756B] hover:text-[#B84A39]"
                              title="Hapus baris"
                            >
                              <Trash2 className="w-2.5 h-2.5" strokeWidth={1.75} />
                            </button>
                          )}
                        </div>
                      </div>
                    </td>
                    {cfg.headers.map((_, cIdx) => {
                      const isActive = activeCell.row === rIdx && activeCell.col === cIdx;
                      return (
                        <td
                          key={`cell-${rIdx}-${cIdx}`}
                          className={`border border-[#D8D2C7] p-0 ${
                            isActive ? 'ring-2 ring-inset ring-[#1F4E46] z-10' : ''
                          }`}
                        >
                          <input
                            ref={(el) => {
                              if (el) cellRefs.current.set(`${rIdx}:${cIdx}`, el);
                            }}
                            type="text"
                            value={row[cIdx] ?? ''}
                            onFocus={() => setActiveCell({ row: rIdx, col: cIdx })}
                            onChange={(e) => setCellValue(rIdx, cIdx, e.target.value)}
                            onPaste={(e) => handleCellPaste(e, rIdx, cIdx)}
                            onKeyDown={(e) => handleCellKeyDown(e, rIdx, cIdx)}
                            className="w-full px-2 py-1.5 text-xs bg-transparent text-[#1B1B18] focus:outline-none focus:bg-white"
                          />
                        </td>
                      );
                    })}
                    <td className="border border-[#D8D2C7] bg-[#F7F4EE] text-center">
                      <button
                        type="button"
                        onClick={() => insertRowAt(rIdx + 1)}
                        className="p-1 text-[#7A756B] hover:text-[#1F4E46]"
                        title="Sisipkan baris di bawah"
                      >
                        <Plus className="w-3 h-3" strokeWidth={1.75} />
                      </button>
                    </td>
                  </tr>
                ))}
                {/* Bottom quick add row bar */}
                <tr>
                  <td
                    colSpan={cfg.headers.length + 2}
                    className="border border-[#D8D2C7] bg-[#F3EFE8] p-1.5"
                  >
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => addRows(1)}
                        className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-[#1F4E46]"
                      >
                        <Plus className="w-3 h-3" strokeWidth={2} />
                        Tambah Baris Baru
                      </button>
                      <button
                        type="button"
                        onClick={() => addRows(10)}
                        className="px-2.5 py-1 text-[11px] bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-[#5C5A54]"
                      >
                        +10 Baris
                      </button>
                      <button
                        type="button"
                        onClick={() => addCols(1)}
                        className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-[#1F4E46]"
                      >
                        <Plus className="w-3 h-3" strokeWidth={2} />
                        Tambah Kolom Baru
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          ) : (
            /* UNLIMITED MULTI-COLUMN CARDS SPREADSHEET VIEW */
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-[#5C5A54]">
                  Mode <strong className="text-[#1B1B18]">Kotak Kolom Berdampingan</strong> — Anda dapat menambahkan kolom sebanyak yang dibutuhkan ({colCount} kolom aktif).
                </p>
                <button
                  type="button"
                  onClick={() => addCols(1)}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#1F4E46] text-[#FAF8F4] hover:bg-[#173c36] shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                  Tambah Kolom
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {(cfg.columnTitles || []).map((tVal, cIdx) => (
                  <div
                    key={`card-col-${cIdx}`}
                    className="bg-white border border-[#D8D2C7] flex flex-col overflow-hidden"
                  >
                    <div
                      className="px-2.5 py-1.5 flex items-center justify-between gap-2 text-[#FAF8F4]"
                      style={{ backgroundColor: cfg.headerBgColor || '#1F4E46' }}
                    >
                      <span className="text-[10.5px] font-mono font-semibold">
                        KOLOM {cIdx + 1} ({colIndexToLetter(cIdx)})
                      </span>
                      {(cfg.columnTitles?.length || 1) > 1 && (
                        <button
                          type="button"
                          onClick={() => deleteColAt(cIdx)}
                          className="p-0.5 text-[#FAF8F4]/80 hover:text-white"
                          title="Hapus kolom ini"
                        >
                          <Trash2 className="w-3 h-3" strokeWidth={1.75} />
                        </button>
                      )}
                    </div>
                    <div className="p-2.5 space-y-2">
                      <div>
                        <label className="block text-[10px] text-[#5C5A54] mb-0.5">Judul Kolom</label>
                        <input
                          type="text"
                          value={tVal}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateActiveConfig((prev) => {
                              const nextT = [...(prev.columnTitles || [])];
                              nextT[cIdx] = val;
                              return { ...prev, columnTitles: nextT };
                            });
                          }}
                          className="w-full px-2 py-1.5 text-xs font-semibold bg-[#FAF8F4] border border-[#D8D2C7] focus:outline-none focus:border-[#1F4E46]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-[#5C5A54] mb-0.5">Isi / Poin Kolom</label>
                        <textarea
                          rows={4}
                          value={cfg.columnBodies?.[cIdx] ?? ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateActiveConfig((prev) => {
                              const nextB = [...(prev.columnBodies || [])];
                              nextB[cIdx] = val;
                              return { ...prev, columnBodies: nextB };
                            });
                          }}
                          className="w-full px-2 py-1.5 text-xs bg-white border border-[#D8D2C7] focus:outline-none focus:border-[#1F4E46]"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Excel Sheet Tabs + Confirm Actions */}
        <div className="px-3 py-2 bg-[#F3EFE8] border-t border-[#D8D2C7] flex flex-wrap items-center justify-between gap-2 shrink-0">
          {/* Sheet Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto studio-scroll max-w-full min-w-0">
            {sheets.map((sh, idx) => {
              const isActive = idx === activeSheetIdx;
              const isRenaming = renamingSheetId === sh.id;
              return (
                <div
                  key={sh.id}
                  onClick={() => setActiveSheetIdx(idx)}
                  onDoubleClick={() => {
                    setRenamingSheetId(sh.id);
                    setRenameDraft(sh.name);
                  }}
                  className={`flex items-center gap-1 px-2.5 py-1 text-[11px] border cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-white border-[#1F4E46] text-[#1F4E46] font-semibold'
                      : 'bg-[#E6E1D6] border-[#CBC4B6] text-[#5C5A54] hover:text-[#1B1B18]'
                  }`}
                  title="Klik dua kali untuk ganti nama sheet"
                >
                  {isRenaming ? (
                    <input
                      type="text"
                      autoFocus
                      value={renameDraft}
                      onChange={(e) => setRenameDraft(e.target.value)}
                      onBlur={() => {
                        if (renameDraft.trim()) {
                          setSheets((prev) =>
                            prev.map((s) => (s.id === sh.id ? { ...s, name: renameDraft.trim() } : s))
                          );
                        }
                        setRenamingSheetId(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          if (renameDraft.trim()) {
                            setSheets((prev) =>
                              prev.map((s) => (s.id === sh.id ? { ...s, name: renameDraft.trim() } : s))
                            );
                          }
                          setRenamingSheetId(null);
                        } else if (e.key === 'Escape') {
                          setRenamingSheetId(null);
                        }
                      }}
                      className="w-24 px-1 py-0 text-[11px] border border-[#1F4E46] bg-white focus:outline-none"
                    />
                  ) : (
                    <span>{sh.name}</span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDuplicateSheet(idx);
                    }}
                    className="p-0.5 text-[#7A756B] hover:text-[#1F4E46]"
                    title="Duplikasi sheet tabel"
                  >
                    <Copy className="w-2.5 h-2.5" strokeWidth={1.75} />
                  </button>
                  {sheets.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteSheet(idx);
                      }}
                      className="p-0.5 text-[#7A756B] hover:text-[#B84A39]"
                      title="Hapus sheet tabel"
                    >
                      <X className="w-2.5 h-2.5" strokeWidth={2} />
                    </button>
                  )}
                </div>
              );
            })}
            <button
              type="button"
              onClick={() => handleAddSheet('grid')}
              className="flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-white border border-dashed border-[#1F4E46] text-[#1F4E46] hover:bg-[#1F4E46]/5 whitespace-nowrap shrink-0"
              title="Tambah sheet tabel baru (tak terbatas)"
            >
              <Plus className="w-3 h-3" strokeWidth={2} />
              Tabel Baru
            </button>
            <button
              type="button"
              onClick={() => handleAddSheet('columns')}
              className="flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-white border border-dashed border-[#B84A39] text-[#B84A39] hover:bg-[#B84A39]/5 whitespace-nowrap shrink-0"
              title="Tambah sheet kotak kolom baru"
            >
              <Plus className="w-3 h-3" strokeWidth={2} />
              Kotak Kolom Baru
            </button>
          </div>

          {/* Right Submit Buttons */}
          <div className="flex items-center gap-2 ml-auto shrink-0">
            {statusMsg && (
              <span className="text-[10.5px] font-medium text-[#1F4E46] hidden lg:inline">
                {statusMsg}
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-medium bg-white border border-[#D8D2C7] text-[#5C5A54] hover:text-[#1B1B18]"
            >
              Batal
            </button>
            {!editingElementId && sheets.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  onConfirm(
                    [{ name: activeSheet.name, config: { ...activeSheet.config, sheetName: activeSheet.name } }],
                    null
                  )
                }
                className="px-3 py-1.5 text-xs font-semibold bg-white border border-[#1F4E46] text-[#1F4E46] hover:bg-[#1F4E46]/5"
              >
                Masukkan Aktif Saja
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                onConfirm(
                  sheets.map((s) => ({
                    name: s.name,
                    config: { ...s.config, sheetName: s.name },
                  })),
                  editingElementId
                )
              }
              className="px-4 py-1.5 text-xs font-semibold bg-[#1F4E46] text-[#FAF8F4] hover:bg-[#173c36]"
            >
              {editingElementId
                ? sheets.length > 1
                  ? `Simpan & Tambah ${sheets.length - 1} Tabel`
                  : 'Simpan Perubahan Tabel'
                : sheets.length > 1
                  ? `Masukkan Semua (${sheets.length} Tabel)`
                  : 'Masukkan ke Kanvas'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
