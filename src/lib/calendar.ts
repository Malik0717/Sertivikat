import { HolidayRecord } from '../types/studio';

export const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export interface CalendarSlide {
  index: number;
  startMonth: number;
  endMonth: number;
  label: string;
  shortLabel: string;
}

/**
 * Menghasilkan daftar lembar/slide kalender lengkap 1 tahun penuh (Januari – Desember)
 * sesuai model kalender yang dipilih.
 */
export function getCalendarSlidePlan(variant: string): CalendarSlide[] {
  const step =
    variant === 'wall-1' || variant === 'pocket'
      ? 12
      : variant === 'wall-3'
        ? 4
        : variant === 'wall-4'
          ? 3
          : variant === 'wall-6'
            ? 2
            : 1;

  const slides: CalendarSlide[] = [];
  for (let start = 1; start <= 12; start += step) {
    const end = Math.min(12, start + step - 1);
    const label =
      start === end
        ? MONTH_NAMES_ID[start - 1]
        : step === 12
          ? 'Januari – Desember'
          : `${MONTH_NAMES_ID[start - 1]} – ${MONTH_NAMES_ID[end - 1]}`;
    const shortLabel =
      start === end
        ? MONTH_NAMES_ID[start - 1].slice(0, 3)
        : step === 12
          ? 'Jan–Des'
          : `${MONTH_NAMES_ID[start - 1].slice(0, 3)}–${MONTH_NAMES_ID[end - 1].slice(0, 3)}`;
    slides.push({
      index: slides.length,
      startMonth: start,
      endMonth: end,
      label,
      shortLabel,
    });
  }
  return slides;
}

export const DAY_NAMES_SUNDAY_FIRST = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
export const DAY_NAMES_MONDAY_FIRST = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

/**
 * Pasaran Jawa siklus 5 hari: Legi, Pahing, Pon, Wage, Kliwon.
 * Tanggal referensi terverifikasi: 1 Januari 1970 = Kamis Wage (index 3).
 * Rumus modulo 5 positif dari selisih hari UTC.
 */
export const PASARAN_NAMES = ['Legi', 'Pahing', 'Pon', 'Wage', 'Kliwon'] as const;
const REF_UTC_DAY = Date.UTC(1970, 0, 1) / 86400000;
const REF_PASARAN_INDEX = 3; // 1 Jan 1970 = Wage

export function getJavanesePasaran(year: number, monthIndex0: number, day: number): string {
  const targetUtcDay = Date.UTC(year, monthIndex0, day) / 86400000;
  const diffDays = Math.round(targetUtcDay - REF_UTC_DAY);
  const idx = ((REF_PASARAN_INDEX + diffDays) % 5 + 5) % 5;
  return PASARAN_NAMES[idx];
}

export interface CalendarCell {
  dateStr: string;
  day: number;
  inCurrentMonth: boolean;
  isSunday: boolean;
  isSaturday: boolean;
  pasaran: string;
  holidays: HolidayRecord[];
}

export function buildMonthGrid(
  year: number,
  month1Based: number,
  weekStartsOn: 0 | 1,
  holidays: HolidayRecord[]
): CalendarCell[][] {
  const month0 = month1Based - 1;
  const firstDayDate = new Date(year, month0, 1);
  const firstWeekday = firstDayDate.getDay(); // 0=Sun..6=Sat
  const offset = weekStartsOn === 1 ? (firstWeekday === 0 ? 6 : firstWeekday - 1) : firstWeekday;
  const daysInMonth = new Date(year, month0 + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month0, 0).getDate();

  const holidayMap = new Map<string, HolidayRecord[]>();
  for (const h of holidays) {
    const existing = holidayMap.get(h.date) ?? [];
    existing.push(h);
    holidayMap.set(h.date, existing);
  }

  const cells: CalendarCell[] = [];

  for (let i = offset - 1; i >= 0; i--) {
    const d = daysInPrevMonth - i;
    const prevMonthDate = new Date(year, month0 - 1, d);
    const y = prevMonthDate.getFullYear();
    const m = prevMonthDate.getMonth();
    const dateStr = formatDateKey(y, m + 1, d);
    const wd = prevMonthDate.getDay();
    cells.push({
      dateStr,
      day: d,
      inCurrentMonth: false,
      isSunday: wd === 0,
      isSaturday: wd === 6,
      pasaran: getJavanesePasaran(y, m, d),
      holidays: holidayMap.get(dateStr) ?? [],
    });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const wd = new Date(year, month0, d).getDay();
    const dateStr = formatDateKey(year, month1Based, d);
    cells.push({
      dateStr,
      day: d,
      inCurrentMonth: true,
      isSunday: wd === 0,
      isSaturday: wd === 6,
      pasaran: getJavanesePasaran(year, month0, d),
      holidays: holidayMap.get(dateStr) ?? [],
    });
  }

  const totalCells = cells.length <= 35 ? 35 : 42;
  const remaining = totalCells - cells.length;
  for (let d = 1; d <= remaining; d++) {
    const nextDate = new Date(year, month0 + 1, d);
    const y = nextDate.getFullYear();
    const m = nextDate.getMonth();
    const dateStr = formatDateKey(y, m + 1, d);
    const wd = nextDate.getDay();
    cells.push({
      dateStr,
      day: d,
      inCurrentMonth: false,
      isSunday: wd === 0,
      isSaturday: wd === 6,
      pasaran: getJavanesePasaran(y, m, d),
      holidays: holidayMap.get(dateStr) ?? [],
    });
  }

  const weeks: CalendarCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}

export function formatDateKey(year: number, month1Based: number, day: number): string {
  const m = String(month1Based).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export const DEFAULT_INDONESIAN_HOLIDAYS: HolidayRecord[] = [
  // 2026 Hari Libur Nasional & Cuti Bersama Indonesia
  { id: 'hol-2026-01-01', date: '2026-01-01', name: 'Tahun Baru 2026 Masehi', type: 'nasional' },
  { id: 'hol-2026-01-16', date: '2026-01-16', name: 'Isra Mikraj Nabi Muhammad SAW', type: 'nasional' },
  { id: 'hol-2026-02-17', date: '2026-02-17', name: 'Tahun Baru Imlek 2577 Kongzili', type: 'nasional' },
  { id: 'hol-2026-03-19', date: '2026-03-19', name: 'Hari Suci Nyepi 1948 Saka', type: 'nasional' },
  { id: 'hol-2026-03-20', date: '2026-03-20', name: 'Cuti Bersama Idulfitri 1447 H', type: 'cuti' },
  { id: 'hol-2026-03-21', date: '2026-03-21', name: 'Hari Raya Idulfitri 1447 H', type: 'nasional' },
  { id: 'hol-2026-03-22', date: '2026-03-22', name: 'Hari Raya Idulfitri 1447 H', type: 'nasional' },
  { id: 'hol-2026-03-23', date: '2026-03-23', name: 'Cuti Bersama Idulfitri 1447 H', type: 'cuti' },
  { id: 'hol-2026-04-03', date: '2026-04-03', name: 'Wafat Yesus Kristus', type: 'nasional' },
  { id: 'hol-2026-04-05', date: '2026-04-05', name: 'Kebangkitan Yesus Kristus (Paskah)', type: 'nasional' },
  { id: 'hol-2026-05-01', date: '2026-05-01', name: 'Hari Buruh Internasional', type: 'nasional' },
  { id: 'hol-2026-05-14', date: '2026-05-14', name: 'Kenaikan Yesus Kristus', type: 'nasional' },
  { id: 'hol-2026-05-27', date: '2026-05-27', name: 'Hari Raya Iduladha 1447 H', type: 'nasional' },
  { id: 'hol-2026-05-31', date: '2026-05-31', name: 'Hari Raya Waisak 2570 BE', type: 'nasional' },
  { id: 'hol-2026-06-01', date: '2026-06-01', name: 'Hari Lahir Pancasila', type: 'nasional' },
  { id: 'hol-2026-06-16', date: '2026-06-16', name: 'Tahun Baru Islam 1448 H', type: 'nasional' },
  { id: 'hol-2026-08-17', date: '2026-08-17', name: 'Hari Kemerdekaan RI ke-81', type: 'nasional' },
  { id: 'hol-2026-08-25', date: '2026-08-25', name: 'Maulid Nabi Muhammad SAW', type: 'nasional' },
  { id: 'hol-2026-12-24', date: '2026-12-24', name: 'Cuti Bersama Natal', type: 'cuti' },
  { id: 'hol-2026-12-25', date: '2026-12-25', name: 'Hari Raya Natal', type: 'nasional' },

  // 2027 Hari Libur Nasional Indonesia
  { id: 'hol-2027-01-01', date: '2027-01-01', name: 'Tahun Baru 2027 Masehi', type: 'nasional' },
  { id: 'hol-2027-01-05', date: '2027-01-05', name: 'Isra Mikraj Nabi Muhammad SAW', type: 'nasional' },
  { id: 'hol-2027-02-06', date: '2027-02-06', name: 'Tahun Baru Imlek 2578 Kongzili', type: 'nasional' },
  { id: 'hol-2027-03-09', date: '2027-03-09', name: 'Hari Suci Nyepi 1949 Saka', type: 'nasional' },
  { id: 'hol-2027-03-10', date: '2027-03-10', name: 'Hari Raya Idulfitri 1448 H', type: 'nasional' },
  { id: 'hol-2027-03-11', date: '2027-03-11', name: 'Hari Raya Idulfitri 1448 H', type: 'nasional' },
  { id: 'hol-2027-03-26', date: '2027-03-26', name: 'Wafat Yesus Kristus', type: 'nasional' },
  { id: 'hol-2027-05-01', date: '2027-05-01', name: 'Hari Buruh Internasional', type: 'nasional' },
  { id: 'hol-2027-05-06', date: '2027-05-06', name: 'Kenaikan Yesus Kristus', type: 'nasional' },
  { id: 'hol-2027-05-16', date: '2027-05-16', name: 'Hari Raya Iduladha 1448 H', type: 'nasional' },
  { id: 'hol-2027-05-20', date: '2027-05-20', name: 'Hari Raya Waisak 2571 BE', type: 'nasional' },
  { id: 'hol-2027-06-01', date: '2027-06-01', name: 'Hari Lahir Pancasila', type: 'nasional' },
  { id: 'hol-2027-06-06', date: '2027-06-06', name: 'Tahun Baru Islam 1449 H', type: 'nasional' },
  { id: 'hol-2027-08-15', date: '2027-08-15', name: 'Maulid Nabi Muhammad SAW', type: 'nasional' },
  { id: 'hol-2027-08-17', date: '2027-08-17', name: 'Hari Kemerdekaan RI ke-82', type: 'nasional' },
  { id: 'hol-2027-12-25', date: '2027-12-25', name: 'Hari Raya Natal', type: 'nasional' },
];
