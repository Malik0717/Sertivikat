import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { HolidayRecord } from '../types/studio';

interface CalendarHolidayModalProps {
  open: boolean;
  onClose: () => void;
  holidays: HolidayRecord[];
  onAdd: (payload: { date: string; name: string; type: HolidayRecord['type'] }) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export const CalendarHolidayModal: React.FC<CalendarHolidayModalProps> = ({
  open,
  onClose,
  holidays,
  onAdd,
  onDelete,
}) => {
  const [date, setDate] = useState('2027-01-20');
  const [name, setName] = useState('');
  const [type, setType] = useState<HolidayRecord['type']>('catatan');
  const [filterYear, setFilterYear] = useState('2027');
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const filtered = holidays.filter((h) => !filterYear || h.date.startsWith(filterYear));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !name.trim()) return;
    setSaving(true);
    try {
      await onAdd({ date, name: name.trim(), type });
      setName('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B1B18]/45 p-4">
      <div className="w-full max-w-2xl max-h-[85vh] flex flex-col bg-[#FAF8F4] border border-[#D8D2C7] shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#D8D2C7]">
          <div>
            <h2 className="text-base font-semibold text-[#1B1B18]">
              Hari Libur Nasional &amp; Catatan Kalender
            </h2>
            <p className="text-xs text-[#5C5A54] mt-0.5">
              Tambahkan cuti bersama atau tanggal penting untuk langsung tampil pada grid kalender.
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 text-[#5C5A54] hover:text-[#1B1B18]">
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-4 border-b border-[#D8D2C7] grid grid-cols-1 sm:grid-cols-[150px_1fr_130px_auto] gap-2"
        >
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            className="px-2.5 py-2 text-xs font-mono bg-white border border-[#D8D2C7] text-[#1B1B18] focus:outline-none focus:border-[#1F4E46]"
          />
          <input
            type="text"
            placeholder="Keterangan libur / catatan penting"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="px-2.5 py-2 text-xs bg-white border border-[#D8D2C7] text-[#1B1B18] focus:outline-none focus:border-[#1F4E46]"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value as HolidayRecord['type'])}
            className="px-2.5 py-2 text-xs bg-white border border-[#D8D2C7] text-[#1B1B18] focus:outline-none focus:border-[#1F4E46]"
          >
            <option value="nasional">Libur Nasional</option>
            <option value="cuti">Cuti Bersama</option>
            <option value="catatan">Catatan Penting</option>
          </select>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#1F4E46] text-[#FAF8F4] hover:bg-[#173c36] whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
            Tambah
          </button>
        </form>

        <div className="px-4 py-2.5 border-b border-[#D8D2C7] flex items-center justify-between bg-[#F3EFE8]">
          <span className="text-xs text-[#5C5A54]">
            Menampilkan {filtered.length} tanggal terdaftar
          </span>
          <div className="flex items-center gap-1.5">
            {['', '2026', '2027'].map((yr) => (
              <button
                key={yr || 'all'}
                onClick={() => setFilterYear(yr)}
                className={`px-2.5 py-1 text-xs font-mono border transition-colors ${
                  filterYear === yr
                    ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46]'
                    : 'bg-white text-[#5C5A54] border-[#D8D2C7] hover:text-[#1B1B18]'
                }`}
              >
                {yr || 'Semua'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-auto studio-scroll divide-y divide-[#E4DED4]">
          {filtered.map((h) => (
            <div
              key={h.id}
              className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-white transition-colors"
            >
              <div className="min-w-0 flex items-center gap-3">
                <span className="font-mono text-xs tabular-nums text-[#1B1B18] shrink-0">
                  {h.date}
                </span>
                <span className="text-xs text-[#1B1B18] truncate">{h.name}</span>
                <span className="text-[11px] text-[#5C5A54] shrink-0">
                  · {h.type === 'nasional' ? 'Nasional' : h.type === 'cuti' ? 'Cuti' : 'Catatan'}
                </span>
              </div>
              <button
                onClick={() => onDelete(h.id)}
                className="p-1.5 text-[#5C5A54] hover:text-[#B84A39] shrink-0"
                title="Hapus tanggal"
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="p-6 text-center text-xs text-[#5C5A54]">
              Belum ada hari libur atau catatan pada tahun ini.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
