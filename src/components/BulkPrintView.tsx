import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ClipboardPaste,
  Download,
  FileSpreadsheet,
  FolderArchive,
  Link2,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { ActiveSide, BulkRow, HolidayRecord, StudioDocument } from '../types/studio';
import {
  autoMapColumns,
  exportBulkDocuments,
  formatCertificateNumber,
  generateClientVerifyCode,
  makeRowId,
  parsePastedTableText,
  parseSpreadsheetFile,
  resolveRowVariables,
} from '../lib/bulkExport';
import { extractTemplateVariables, renderDocumentToCanvas } from '../lib/canvasRenderer';
import { studioApi } from '../lib/api';

interface BulkPrintViewProps {
  doc: StudioDocument;
  projectName: string;
  holidays: HolidayRecord[];
  isAuthenticated: boolean;
  onRequestLogin: () => void;
  onOpenPortalWithCode: (code: string) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

const DEFAULT_HEADERS = ['nama', 'peran', 'instansi', 'tanggal'];

const INITIAL_ROWS: BulkRow[] = [
  {
    _id: 'sample-1',
    nama: 'Fathian Raffasaya',
    peran: 'Peserta Terbaik',
    instansi: 'Universitas Nusantara Yogyakarta',
    tanggal: '24 Desember 2026',
  },
  {
    _id: 'sample-2',
    nama: 'Nadia Putri Maharani',
    peran: 'Peserta Aktif',
    instansi: 'Politeknik Negeri Bandung',
    tanggal: '24 Desember 2026',
  },
  {
    _id: 'sample-3',
    nama: 'Raka Pratama Wijaya',
    peran: 'Pembicara Utama',
    instansi: 'Institut Seni Rupa Surakarta',
    tanggal: '24 Desember 2026',
  },
];

export const BulkPrintView: React.FC<BulkPrintViewProps> = ({
  doc,
  projectName,
  holidays,
  isAuthenticated,
  onRequestLogin,
  onOpenPortalWithCode,
  onNotify,
}) => {
  const [headers, setHeaders] = useState<string[]>(DEFAULT_HEADERS);
  const [rows, setRows] = useState<BulkRow[]>(INITIAL_ROWS);
  const [numberPattern, setNumberPattern] = useState('001/PAN-EVT/XII/2026');
  const [defaultDate, setDefaultDate] = useState('24 Desember 2026');
  const [autoShrink, setAutoShrink] = useState(true);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [previewIdx, setPreviewIdx] = useState(0);
  const [previewSide, setPreviewSide] = useState<ActiveSide>('front');
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0, label: '' });
  const [publishedLinks, setPublishedLinks] = useState<
    Array<{ verifyCode: string; recipientName: string; certNumber: string }>
  >([]);
  const cancelRef = useRef(false);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);

  const detectedVars = useMemo(() => {
    const vars = extractTemplateVariables(doc);
    return Array.from(new Set([...vars, 'nama', 'nomor', 'peran', 'instansi', 'tanggal', 'kode']));
  }, [doc]);

  useEffect(() => {
    setMapping((prev) => ({
      ...autoMapColumns(detectedVars, headers),
      ...Object.fromEntries(
        Object.entries(prev).filter(([, col]) => col && headers.includes(col))
      ),
    }));
  }, [detectedVars, headers]);

  const safeIdx = Math.max(0, Math.min(rows.length - 1, previewIdx));
  const resolvedRows = useMemo(
    () =>
      rows.map((r, i) =>
        resolveRowVariables(r, mapping, i, numberPattern, defaultDate)
      ),
    [rows, mapping, numberPattern, defaultDate]
  );

  useEffect(() => {
    if (!doc.doubleSided && previewSide === 'back') {
      setPreviewSide('front');
    }
  }, [doc.doubleSided, previewSide]);

  // Render live preview canvas for selected row
  useEffect(() => {
    const canvasEl = previewCanvasRef.current;
    if (!canvasEl || resolvedRows.length === 0) return;
    let active = true;

    const renderPreview = async () => {
      const maxDim = Math.max(doc.spec.widthMm, doc.spec.heightMm);
      const pxPerMm = maxDim >= 2000 ? 0.4 : maxDim >= 800 ? 0.9 : 3.2;
      const offscreen = await renderDocumentToCanvas(doc, {
        pxPerMm,
        rowData: resolvedRows[safeIdx],
        holidays,
        autoShrinkEnabled: autoShrink,
        verifyBaseUrl: window.location.origin,
        side: doc.doubleSided ? previewSide : 'front',
      });
      if (!active || !previewCanvasRef.current) return;
      canvasEl.width = offscreen.width;
      canvasEl.height = offscreen.height;
      const ctx = canvasEl.getContext('2d');
      ctx?.drawImage(offscreen, 0, 0);
    };

    void renderPreview();
    return () => {
      active = false;
    };
  }, [doc, resolvedRows, safeIdx, holidays, autoShrink, previewSide]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      onNotify('Ukuran file maksimal 10 MB.', true);
      return;
    }
    try {
      const parsed = await parseSpreadsheetFile(file);
      if (parsed.rows.length === 0) {
        onNotify('File spreadsheet kosong atau header tidak terbaca.', true);
        return;
      }
      setHeaders(parsed.headers);
      setRows(parsed.rows);
      setMapping(autoMapColumns(detectedVars, parsed.headers));
      setPreviewIdx(0);
      onNotify(`${parsed.rows.length} baris berhasil dimuat dari ${file.name}.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal membaca file CSV/Excel.', true);
    }
  };

  const handleApplyPaste = () => {
    const parsed = parsePastedTableText(pasteText);
    if (parsed.rows.length === 0) {
      onNotify('Tidak ada baris data yang valid dari teks tempelan.', true);
      return;
    }
    setHeaders(parsed.headers);
    setRows(parsed.rows);
    setMapping(autoMapColumns(detectedVars, parsed.headers));
    setPreviewIdx(0);
    setPasteOpen(false);
    setPasteText('');
    onNotify(`${parsed.rows.length} baris berhasil ditempel.`);
  };

  const handleAddRow = () => {
    const newRow: BulkRow = { _id: makeRowId(), _kode: generateClientVerifyCode() };
    for (const h of headers) newRow[h] = '';
    setRows((prev) => [...prev, newRow]);
    setPreviewIdx(rows.length);
  };

  const handleUpdateCell = (rowId: string, header: string, value: string) => {
    setRows((prev) => prev.map((r) => (r._id === rowId ? { ...r, [header]: value } : r)));
  };

  const handleDeleteRow = (rowId: string) => {
    setRows((prev) => prev.filter((r) => r._id !== rowId));
    setPreviewIdx((i) => Math.max(0, i - 1));
  };

  const handleExport = async (format: 'multi-pdf' | 'zip-pdf' | 'zip-png' | 'zip-jpg') => {
    if (resolvedRows.length === 0) {
      onNotify('Tambahkan minimal 1 baris data terlebih dahulu.', true);
      return;
    }
    cancelRef.current = false;
    setExporting(true);
    setProgress({ current: 0, total: resolvedRows.length, label: 'Menyiapkan dokumen...' });
    try {
      const done = await exportBulkDocuments({
        doc,
        rows: resolvedRows,
        format,
        holidays,
        autoShrinkEnabled: autoShrink,
        projectName,
        onProgress: (current, total, label) => setProgress({ current, total, label }),
        shouldCancel: () => cancelRef.current,
      });
      if (done) {
        onNotify(`Ekspor ${resolvedRows.length} dokumen selesai.`);
      } else {
        onNotify('Proses ekspor dibatalkan.');
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal mengekspor batch dokumen.', true);
    } finally {
      setExporting(false);
    }
  };

  const handlePublishPortal = async () => {
    if (!isAuthenticated) {
      onRequestLogin();
      return;
    }
    if (resolvedRows.length === 0) {
      onNotify('Tidak ada data penerima untuk diterbitkan.', true);
      return;
    }
    try {
      const res = await studioApi.createBatch({
        projectName,
        numberPattern,
        exportFormat: 'portal',
        docSnapshot: doc,
        records: resolvedRows,
      });
      setPublishedLinks(res.certificates);
      onNotify(`${res.totalRecords} link unduh mandiri & kode QR berhasil disimpan ke SQLite.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal menerbitkan link verifikasi.', true);
    }
  };

  return (
    <div className="flex-1 overflow-auto studio-scroll bg-[#E8E4DC] p-4 md:p-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-6">
        {/* Left: Data & Mapping */}
        <div className="space-y-5">
          {/* Import Controls */}
          <section className="bg-[#FAF8F4] border border-[#D8D2C7] p-4 md:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-semibold text-[#1B1B18]">
                  Data Penerima &amp; Cetak Massal
                </h2>
                <p className="text-xs text-[#5C5A54] mt-0.5">
                  Terhubung otomatis ke variabel <span className="font-mono">{`{{nama}}`}</span>,{' '}
                  <span className="font-mono">{`{{nomor}}`}</span>, dan lainnya pada desain aktif.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#1F4E46] text-[#FAF8F4] hover:bg-[#173c36] cursor-pointer whitespace-nowrap shrink-0">
                  <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Unggah CSV / Excel
                  <input
                    type="file"
                    accept=".csv,.xlsx,.txt"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                </label>
                <button
                  onClick={() => setPasteOpen((v) => !v)}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-[#D8D2C7] hover:border-[#1F4E46] whitespace-nowrap shrink-0"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Tempel Excel / Sheets
                </button>
              </div>
            </div>

            {pasteOpen && (
              <div className="mb-4 p-3 bg-white border border-[#D8D2C7] space-y-2">
                <textarea
                  rows={5}
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder={'nama\tperan\tinstansi\nRina Wijaya\tPeserta\tSMA Negeri 1 Jakarta'}
                  className="w-full px-2.5 py-2 text-xs font-mono border border-[#D8D2C7] focus:outline-none focus:border-[#1F4E46]"
                />
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setPasteOpen(false)}
                    className="px-3 py-1.5 text-xs text-[#5C5A54]"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleApplyPaste}
                    className="px-3 py-1.5 text-xs font-medium bg-[#1F4E46] text-[#FAF8F4]"
                  >
                    Terapkan Baris
                  </button>
                </div>
              </div>
            )}

            {/* Numbering & Auto-shrink settings */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-4 border-b border-[#E4DED4]">
              <div>
                <label className="block text-[11px] font-medium text-[#5C5A54] mb-1">
                  Pola Nomor Otomatis
                </label>
                <input
                  type="text"
                  value={numberPattern}
                  onChange={(e) => setNumberPattern(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-[#D8D2C7] focus:outline-none focus:border-[#1F4E46]"
                />
                <p className="text-[10px] text-[#5C5A54] font-mono mt-1">
                  Contoh #1: {formatCertificateNumber(numberPattern, 1)}
                </p>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#5C5A54] mb-1">
                  Tanggal Default
                </label>
                <input
                  type="text"
                  value={defaultDate}
                  onChange={(e) => setDefaultDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D8D2C7] focus:outline-none focus:border-[#1F4E46]"
                />
                <label className="flex items-center gap-2 text-[11px] text-[#1B1B18] mt-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoShrink}
                    onChange={(e) => setAutoShrink(e.target.checked)}
                    className="accent-[#1F4E46]"
                  />
                  Auto-shrink ukuran font jika nama terlalu panjang
                </label>
              </div>
            </div>

            {/* Column Mapping */}
            <div className="pt-4">
              <p className="text-xs font-semibold text-[#1B1B18] mb-2">
                Pemetaan Kolom Otomatis
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {detectedVars.slice(0, 6).map((varKey) => (
                  <div key={varKey}>
                    <label className="block text-[10px] font-mono text-[#5C5A54] mb-0.5">
                      {`{{${varKey}}}`}
                    </label>
                    <select
                      value={mapping[varKey] || ''}
                      onChange={(e) =>
                        setMapping((prev) => ({ ...prev, [varKey]: e.target.value }))
                      }
                      className="w-full px-2 py-1 text-xs bg-white border border-[#D8D2C7]"
                    >
                      <option value="">(Otomatis / Kosong)</option>
                      {headers.map((h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Editable Inline Table */}
          <section className="bg-[#FAF8F4] border border-[#D8D2C7]">
            <div className="px-4 py-3 border-b border-[#D8D2C7] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-[#1F4E46]" strokeWidth={1.5} />
                <span className="text-xs font-semibold text-[#1B1B18] tabular-nums">
                  Tabel Data Inline ({rows.length} baris)
                </span>
              </div>
              <button
                onClick={handleAddRow}
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-white border border-[#D8D2C7] hover:border-[#1F4E46]"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                Tambah Baris
              </button>
            </div>
            <div className="overflow-x-auto max-h-[340px] studio-scroll">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-[#F3EFE8] border-b border-[#D8D2C7]">
                  <tr>
                    <th className="px-2.5 py-2 text-[11px] font-mono text-[#5C5A54] w-10">#</th>
                    {headers.map((h) => (
                      <th key={h} className="px-2 py-2 text-[11px] font-semibold text-[#1B1B18] whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                    <th className="px-2 py-2 w-10" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4DED4]">
                  {rows.map((row, idx) => (
                    <tr
                      key={row._id}
                      onClick={() => setPreviewIdx(idx)}
                      className={`cursor-pointer ${
                        idx === safeIdx ? 'bg-[#1F4E46]/8' : 'bg-white hover:bg-[#FAF8F4]'
                      }`}
                    >
                      <td className="px-2.5 py-1.5 text-[11px] font-mono tabular-nums text-[#5C5A54]">
                        {idx + 1}
                      </td>
                      {headers.map((h) => (
                        <td key={h} className="px-1.5 py-1 min-w-[130px]">
                          <input
                            type="text"
                            value={row[h] ?? ''}
                            onChange={(e) => handleUpdateCell(row._id, h, e.target.value)}
                            className="w-full px-1.5 py-1 text-xs bg-transparent border border-transparent focus:border-[#1F4E46] focus:bg-white focus:outline-none"
                          />
                        </td>
                      ))}
                      <td className="px-1.5 py-1 text-center">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteRow(row._id);
                          }}
                          className="p-1 text-[#5C5A54] hover:text-[#B84A39]"
                          title="Hapus baris"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right: Live Preview & Export Actions */}
        <div className="space-y-5">
          <section className="bg-[#FAF8F4] border border-[#D8D2C7] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#1B1B18]">Pratinjau Cepat</span>
                {doc.doubleSided && (
                  <div className="flex items-center border border-[#D8D2C7] bg-white p-0.5 text-[10px]">
                    <button
                      onClick={() => setPreviewSide('front')}
                      className={`px-2 py-0.5 font-medium ${
                        previewSide === 'front'
                          ? 'bg-[#1F4E46] text-[#FAF8F4]'
                          : 'text-[#5C5A54] hover:text-[#1B1B18]'
                      }`}
                    >
                      Depan
                    </button>
                    <button
                      onClick={() => setPreviewSide('back')}
                      className={`px-2 py-0.5 font-medium ${
                        previewSide === 'back'
                          ? 'bg-[#1F4E46] text-[#FAF8F4]'
                          : 'text-[#5C5A54] hover:text-[#1B1B18]'
                      }`}
                    >
                      Belakang
                    </button>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setPreviewIdx((i) => Math.max(0, i - 1))}
                  disabled={safeIdx <= 0}
                  className="p-1.5 border border-[#D8D2C7] bg-white disabled:opacity-40"
                >
                  <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, rows.length)}
                  value={rows.length > 0 ? safeIdx + 1 : 0}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    if (n >= 1 && n <= rows.length) setPreviewIdx(n - 1);
                  }}
                  className="w-14 px-1.5 py-1 text-xs text-center font-mono tabular-nums bg-white border border-[#D8D2C7]"
                />
                <span className="text-xs text-[#5C5A54] font-mono tabular-nums">/ {rows.length}</span>
                <button
                  onClick={() => setPreviewIdx((i) => Math.min(rows.length - 1, i + 1))}
                  disabled={safeIdx >= rows.length - 1}
                  className="p-1.5 border border-[#D8D2C7] bg-white disabled:opacity-40"
                >
                  <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </div>
            </div>

            <div className="bg-[#E8E4DC] border border-[#D8D2C7] p-3 flex items-center justify-center min-h-[240px]">
              <canvas
                ref={previewCanvasRef}
                className="max-w-full max-h-[340px] object-contain shadow-md bg-white"
              />
            </div>

            {resolvedRows[safeIdx] && (
              <div className="text-[11px] font-mono text-[#5C5A54] flex flex-wrap gap-x-3 gap-y-1">
                <span>Nomor: {resolvedRows[safeIdx].nomor}</span>
                <span>·</span>
                <span>Kode QR: {resolvedRows[safeIdx].kode}</span>
              </div>
            )}
          </section>

          {/* One-click Bulk Export */}
          <section className="bg-[#FAF8F4] border border-[#D8D2C7] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-[#1B1B18]">Ekspor Sekali Klik</h3>
              {doc.doubleSided && (
                <span className="text-[10px] font-mono text-[#1F4E46]">
                  2 sisi / PDF 2 hal.
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onClick={() => handleExport('multi-pdf')}
                disabled={exporting || rows.length === 0}
                className="flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-medium bg-[#B84A39] text-[#FAF8F4] hover:bg-[#9c3d2f] disabled:opacity-50"
              >
                <Download className="w-4 h-4" strokeWidth={1.5} />
                1 PDF Multi-Halaman
              </button>
              <button
                onClick={() => handleExport('zip-pdf')}
                disabled={exporting || rows.length === 0}
                className="flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-medium bg-[#1F4E46] text-[#FAF8F4] hover:bg-[#173c36] disabled:opacity-50"
              >
                <FolderArchive className="w-4 h-4" strokeWidth={1.5} />
                ZIP (PDF per Orang)
              </button>
              <button
                onClick={() => handleExport('zip-png')}
                disabled={exporting || rows.length === 0}
                className="flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-medium bg-white border border-[#D8D2C7] text-[#1B1B18] hover:border-[#1F4E46] disabled:opacity-50"
              >
                <FolderArchive className="w-4 h-4" strokeWidth={1.5} />
                ZIP (PNG per Orang)
              </button>
              <button
                onClick={() => handleExport('zip-jpg')}
                disabled={exporting || rows.length === 0}
                className="flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-medium bg-white border border-[#D8D2C7] text-[#1B1B18] hover:border-[#1F4E46] disabled:opacity-50"
              >
                <FolderArchive className="w-4 h-4" strokeWidth={1.5} />
                ZIP (JPG per Orang)
              </button>
              <button
                onClick={handlePublishPortal}
                disabled={exporting || rows.length === 0}
                className="sm:col-span-2 flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-medium bg-white border border-[#1F4E46] text-[#1F4E46] hover:bg-[#1F4E46]/5 disabled:opacity-50"
              >
                <Link2 className="w-4 h-4" strokeWidth={1.5} />
                Terbitkan Link Mandiri
              </button>
            </div>

            {exporting && (
              <div className="pt-2 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-[#5C5A54]">
                  <span className="truncate">{progress.label}</span>
                  <button
                    onClick={() => {
                      cancelRef.current = true;
                    }}
                    className="text-[#B84A39] hover:underline shrink-0 ml-2"
                  >
                    Batalkan
                  </button>
                </div>
                <div className="h-2 w-full bg-[#E4DED4] overflow-hidden">
                  <div
                    className="h-full bg-[#1F4E46] transition-all"
                    style={{
                      width: `${progress.total ? (progress.current / progress.total) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {publishedLinks.length > 0 && (
              <div className="pt-3 border-t border-[#E4DED4] space-y-2">
                <p className="text-[11px] font-semibold text-[#1F4E46]">
                  Link Verifikasi &amp; Unduh Mandiri Aktif ({publishedLinks.length})
                </p>
                <div className="max-h-36 overflow-auto studio-scroll divide-y divide-[#E4DED4] border border-[#D8D2C7] bg-white">
                  {publishedLinks.map((c) => (
                    <div
                      key={c.verifyCode}
                      className="px-2.5 py-1.5 flex items-center justify-between gap-2 text-[11px]"
                    >
                      <span className="truncate text-[#1B1B18]">{c.recipientName}</span>
                      <button
                        onClick={() => onOpenPortalWithCode(c.verifyCode)}
                        className="font-mono text-[#1F4E46] hover:underline shrink-0"
                      >
                        {c.verifyCode}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
