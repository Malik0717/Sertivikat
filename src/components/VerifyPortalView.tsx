import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Download, Search, ShieldAlert } from 'lucide-react';
import { CertificateRecord, HolidayRecord, StudioDocument } from '../types/studio';
import { studioApi } from '../lib/api';
import { renderDocumentToCanvas } from '../lib/canvasRenderer';
import { exportSingleDocument } from '../lib/bulkExport';

interface VerifyPortalViewProps {
  initialCode?: string;
  holidays: HolidayRecord[];
  onNotify: (msg: string, isError?: boolean) => void;
}

export const VerifyPortalView: React.FC<VerifyPortalViewProps> = ({
  initialCode = '',
  holidays,
  onNotify,
}) => {
  const [query, setQuery] = useState(initialCode);
  const [results, setResults] = useState<CertificateRecord[]>([]);
  const [selectedCert, setSelectedCert] = useState<CertificateRecord | null>(null);
  const [selectedDoc, setSelectedDoc] = useState<StudioDocument | null>(null);
  const [verifyMessage, setVerifyMessage] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const loadCode = async (code: string) => {
    setLoading(true);
    setVerifyMessage('');
    try {
      const res = await studioApi.verifyCode(code);
      if (res.verified && res.certificate) {
        setSelectedCert(res.certificate);
        setSelectedDoc(res.docSnapshot ?? null);
      } else {
        setSelectedCert(null);
        setSelectedDoc(null);
        setVerifyMessage(res.error || 'Kode verifikasi tidak ditemukan.');
      }
    } catch {
      setVerifyMessage('Gagal menghubungi server verifikasi.');
    } finally {
      setLoading(false);
    }
  };

  const runSearch = async (q: string) => {
    setHasSearched(true);
    const res = await studioApi.searchPortal(q);
    if (res.error) {
      setVerifyMessage(res.error);
      setResults([]);
      return;
    }
    setResults(res.items);
  };

  useEffect(() => {
    if (initialCode) {
      void loadCode(initialCode);
    }
  }, [initialCode]);

  useEffect(() => {
    if (!selectedCert || !selectedDoc || !canvasRef.current) return;
    let active = true;
    const render = async () => {
      const offscreen = await renderDocumentToCanvas(selectedDoc, {
        pxPerMm: 3,
        rowData: {
          nama: selectedCert.recipientName,
          nomor: selectedCert.certNumber,
          peran: selectedCert.role,
          instansi: selectedCert.organization,
          tanggal: selectedCert.issuedDate,
          kode: selectedCert.verifyCode,
        },
        holidays,
        autoShrinkEnabled: true,
        verifyBaseUrl: window.location.origin,
      });
      if (!active || !canvasRef.current) return;
      canvasRef.current.width = offscreen.width;
      canvasRef.current.height = offscreen.height;
      canvasRef.current.getContext('2d')?.drawImage(offscreen, 0, 0);
    };
    void render();
    return () => {
      active = false;
    };
  }, [selectedCert, selectedDoc, holidays]);

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    setVerifyMessage('');
    if (!q) {
      setVerifyMessage('Masukkan kode QR (mis. CS-2026-XXXXXX) atau minimal 3 huruf nama peserta.');
      return;
    }
    if (/^CS-\d{4}-[A-Z0-9]+$/i.test(q)) {
      await loadCode(q);
    }
    await runSearch(q);
  };

  const handleSelfDownload = async (format: 'pdf' | 'png') => {
    if (!selectedCert || !selectedDoc) return;
    setDownloading(true);
    try {
      await exportSingleDocument(
        selectedDoc,
        format,
        holidays,
        {
          nama: selectedCert.recipientName,
          nomor: selectedCert.certNumber,
          peran: selectedCert.role,
          instansi: selectedCert.organization,
          tanggal: selectedCert.issuedDate,
          kode: selectedCert.verifyCode,
        },
        `${selectedCert.verifyCode}_${selectedCert.recipientName}`,
        true
      );
      await studioApi.markDownloaded(selectedCert.verifyCode);
      setSelectedCert((prev) =>
        prev ? { ...prev, downloadCount: prev.downloadCount + 1 } : prev
      );
      onNotify(`Sertifikat ${format.toUpperCase()} siap disimpan.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal mengunduh sertifikat.', true);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="flex-1 overflow-auto studio-scroll bg-[#E8E4DC] p-4 md:p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <section className="bg-[#FAF8F4] border border-[#D8D2C7] p-5">
          <h2 className="text-lg font-semibold text-[#1B1B18]">
            Portal Verifikasi QR &amp; Unduh Mandiri Peserta
          </h2>
          <p className="text-xs text-[#5C5A54] mt-1">
            Demi privasi peserta, portal tidak menampilkan daftar sertifikat terbuka. Masukkan kode verifikasi dari QR code (contoh:{' '}
            <span className="font-mono">CS-2026-XXXXXX</span>) atau minimal 3 karakter nama/nomor sertifikat.
          </p>
          <form onSubmit={handleSearchSubmit} className="mt-4 flex gap-2">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[#5C5A54] absolute left-3 top-1/2 -translate-y-1/2"
                strokeWidth={1.5}
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Kode QR, nomor sertifikat, atau minimal 3 huruf nama..."
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-[#D8D2C7] focus:outline-none focus:border-[#1F4E46]"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-medium bg-[#1F4E46] text-[#FAF8F4] hover:bg-[#173c36] whitespace-nowrap shrink-0"
            >
              Verifikasi
            </button>
          </form>
          {verifyMessage && (
            <div className="mt-3 flex items-center gap-2 text-xs text-[#B84A39]">
              <ShieldAlert className="w-4 h-4 shrink-0" strokeWidth={1.5} />
              {verifyMessage}
            </div>
          )}
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] gap-6">
          <section className="bg-[#FAF8F4] border border-[#D8D2C7]">
            <div className="px-4 py-3 border-b border-[#D8D2C7] bg-[#F3EFE8]">
              <h3 className="text-xs font-semibold text-[#1B1B18] tabular-nums">
                Hasil Pencarian ({results.length})
              </h3>
            </div>
            <div className="divide-y divide-[#E4DED4] max-h-[460px] overflow-auto studio-scroll">
              {results.map((item) => (
                <button
                  key={item.verifyCode}
                  onClick={() => loadCode(item.verifyCode)}
                  className={`w-full text-left px-4 py-3 transition-colors ${
                    selectedCert?.verifyCode === item.verifyCode
                      ? 'bg-[#1F4E46]/8'
                      : 'bg-white hover:bg-[#FAF8F4]'
                  }`}
                >
                  <p className="text-xs font-semibold text-[#1B1B18]">{item.recipientName}</p>
                  <p className="text-[11px] text-[#5C5A54] font-mono mt-0.5 tabular-nums">
                    {item.verifyCode} · {item.certNumber}
                  </p>
                  <p className="text-[11px] text-[#5C5A54] mt-0.5">
                    {item.organization || item.eventTitle} · {item.downloadCount} unduhan
                  </p>
                </button>
              ))}
              {results.length === 0 && (
                <p className="p-6 text-xs text-[#5C5A54] text-center leading-relaxed">
                  {hasSearched
                    ? 'Tidak ada sertifikat yang cocok dengan kata kunci tersebut.'
                    : 'Masukkan kode verifikasi atau nama penerima (min. 3 karakter) untuk mencari sertifikat.'}
                </p>
              )}
            </div>
          </section>

          <section className="bg-[#FAF8F4] border border-[#D8D2C7] p-5">
            {loading ? (
              <p className="text-xs text-[#5C5A54] py-12 text-center">Memeriksa keaslian dokumen...</p>
            ) : selectedCert ? (
              <div className="space-y-4">
                <div className="flex items-start gap-2.5 pb-3 border-b border-[#E4DED4]">
                  <CheckCircle2 className="w-5 h-5 text-[#1F4E46] shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div>
                    <p className="text-sm font-semibold text-[#1F4E46]">Sertifikat Terverifikasi Resmi</p>
                    <p className="text-xs font-mono text-[#5C5A54] mt-0.5">
                      {selectedCert.verifyCode} · {selectedCert.certNumber}
                    </p>
                  </div>
                </div>

                <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                  <div>
                    <dt className="text-[#5C5A54]">Penerima</dt>
                    <dd className="font-semibold text-[#1B1B18]">{selectedCert.recipientName}</dd>
                  </div>
                  <div>
                    <dt className="text-[#5C5A54]">Peran</dt>
                    <dd className="font-medium text-[#1B1B18]">{selectedCert.role || '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-[#5C5A54]">Instansi</dt>
                    <dd className="text-[#1B1B18]">{selectedCert.organization || '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-[#5C5A54]">Tanggal Terbit</dt>
                    <dd className="text-[#1B1B18]">{selectedCert.issuedDate || '-'}</dd>
                  </div>
                </dl>

                {selectedDoc && (
                  <div className="bg-[#E8E4DC] border border-[#D8D2C7] p-2.5 flex justify-center">
                    <canvas
                      ref={canvasRef}
                      className="max-w-full max-h-60 object-contain bg-white shadow"
                    />
                  </div>
                )}

                {selectedDoc && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleSelfDownload('pdf')}
                      disabled={downloading}
                      className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium bg-[#B84A39] text-[#FAF8F4] hover:bg-[#9c3d2f]"
                    >
                      <Download className="w-4 h-4" strokeWidth={1.5} />
                      Unduh PDF
                    </button>
                    <button
                      onClick={() => handleSelfDownload('png')}
                      disabled={downloading}
                      className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium bg-[#1F4E46] text-[#FAF8F4] hover:bg-[#173c36]"
                    >
                      <Download className="w-4 h-4" strokeWidth={1.5} />
                      Unduh PNG
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-16 text-center text-xs text-[#5C5A54]">
                Pilih hasil pencarian di sebelah kiri atau masukkan kode QR untuk melihat rincian verifikasi.
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
