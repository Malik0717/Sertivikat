/**
 * Membangun sisi belakang yang desain/modelnya SENADA dengan sisi depan
 * (latar, ornamen, bingkai, palet warna, dan jenis huruf tetap sama),
 * namun dengan isi konten khusus sisi belakang yang berbeda.
 *
 * Bekerja untuk semua 2.300+ template (Asli, PRO, MAG) maupun dokumen kustom
 * tanpa mengubah atau menghapus template apa pun di koleksi.
 */
import { StudioDocument, StudioElement } from '../types/studio';

function luma(hex?: string): number {
  if (!hex) return 0.9;
  const h = hex.trim().replace('#', '');
  if (h.length === 3) {
    const r = parseInt(h[0] + h[0], 16) / 255;
    const g = parseInt(h[1] + h[1], 16) / 255;
    const b = parseInt(h[2] + h[2], 16) / 255;
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  if (h.length !== 6) return 0.9;
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function isFullBleed(el: StudioElement, W: number, H: number): boolean {
  return el.width >= W * 0.72 && el.height >= H * 0.72;
}

function isDecorativeShellElement(el: StudioElement, W: number, H: number): boolean {
  if (!el.visible) return false;

  // Keep full-bleed SVG/artwork backgrounds and soft decorative photos
  if (el.type === 'image') {
    const nameLower = (el.name || '').toLowerCase();
    const isSeal = /medali|segel|seal|badge|rosette|stempel|ttd|tanda tangan|logo/.test(nameLower);
    if (isSeal) return false;
    if (isFullBleed(el, W, H)) return true;
    // Keep wide top/bottom decorative strips (ribbons, wave headers, corner ornaments)
    const isSvg = typeof el.src === 'string' && el.src.startsWith('data:image/svg+xml');
    if (isSvg && (el.width >= W * 0.45 || el.height >= H * 0.45)) return true;
    return false;
  }

  // Keep structural shapes: borders, frames, ribbons, corner accents, sidebars, bands
  if (el.type === 'shape') {
    const nameLower = (el.name || '').toLowerCase();
    const isQrBox = /qr|ttd|tanda tangan/.test(nameLower);
    if (isQrBox) return false;
    const area = el.width * el.height;
    const canvasArea = W * H;
    // Borders / full frames
    if (el.strokeWidth && el.strokeWidth > 0 && area >= canvasArea * 0.35) return true;
    // Large structural panels / stripes / headers / footers / side bars
    if (el.width >= W * 0.55 || el.height >= H * 0.55) return true;
    // Corner decorative shapes near canvas edges
    const nearLeft = el.x <= W * 0.14;
    const nearRight = el.x + el.width >= W * 0.86;
    const nearTop = el.y <= H * 0.14;
    const nearBottom = el.y + el.height >= H * 0.86;
    if ((nearLeft || nearRight) && (nearTop || nearBottom)) return true;
    // Keep thin horizontal/vertical decorative lines
    if (el.height <= Math.max(2, H * 0.015) || el.width <= Math.max(2, W * 0.015)) return true;
    return false;
  }

  return false;
}

interface ExtractedStyle {
  dark: boolean;
  headingFont: string;
  bodyFont: string;
  titleColor: string;
  bodyColor: string;
  mutedColor: string;
  accentColor: string;
  cardFill: string;
  cardStroke: string;
  qrColor: string;
  qrBg: string;
  orgText: string;
  eventText: string;
}

function extractFrontStyle(doc: StudioDocument, fallbackTitle: string): ExtractedStyle {
  const { spec, elements } = doc;
  const bgLuma = luma(spec.backgroundColor);

  const textEls = elements.filter((e) => e.type === 'text' && e.visible && (e.text || '').trim().length > 0);
  const largestText = [...textEls].sort((a, b) => (b.fontSize || 0) - (a.fontSize || 0))[0];

  // Detect dark canvas from BOTH backgroundColor AND front text color polarity
  // (some PRO/MAG dark templates draw dark full-bleed SVGs over a light paper spec)
  const sampleTitle =
    textEls.find((e) => /judul|title|heading|header/i.test(e.name || '')) || largestText;
  const titleLuma = luma(sampleTitle?.color);
  const dark = bgLuma < 0.42 || (textEls.length >= 2 && titleLuma > 0.72 && elements.some((e) => e.type === 'image' && isFullBleed(e, spec.widthMm, spec.heightMm)));

  const headingFont = sampleTitle?.fontFamily || '"Cinzel", Georgia, serif';
  const bodySample = textEls.find((e) => /keterangan|desc|isi|body|lokasi|jadwal/i.test(e.name || ''));
  const bodyFont =
    bodySample?.fontFamily && !/great vibes|cursive|script/i.test(bodySample.fontFamily)
      ? bodySample.fontFamily
      : '"Plus Jakarta Sans", system-ui, sans-serif';

  // Extract accent color from decorative line/border/kicker
  const accentEl =
    elements.find((e) => e.type === 'shape' && /garis|line|border|bingkai|aksen|frame|divider/i.test(e.name || '') && (e.stroke || e.fill)) ||
    textEls.find((e) => /kicker|label|subjudul/i.test(e.name || '') && e.color);
  const rawAccent = accentEl?.stroke || accentEl?.fill || accentEl?.color || '#C9A227';
  const accentColor =
    dark && luma(rawAccent) < 0.35
      ? '#E4BA58'
      : !dark && luma(rawAccent) > 0.86
        ? '#9E741E'
        : rawAccent;

  const rawTitle = sampleTitle?.color || (dark ? '#F8E39A' : '#1B1B18');
  const titleColor =
    dark && luma(rawTitle) < 0.48
      ? '#F8E39A'
      : !dark && luma(rawTitle) > 0.85
        ? '#1B1B18'
        : rawTitle;

  const bodyColor = dark ? '#F2ECE0' : '#1E1D1A';
  const mutedColor = dark ? '#CFC6B4' : '#57534A';
  const cardFill = dark ? 'rgba(12, 16, 20, 0.56)' : 'rgba(255, 255, 255, 0.86)';
  const cardStroke = accentColor;

  const orgEl = textEls.find((e) => /instansi|org|penyelenggara|brand|panitia/i.test(e.name || ''));
  const eventEl = textEls.find((e) => /kegiatan|event|acara|judul/i.test(e.name || ''));

  return {
    dark,
    headingFont,
    bodyFont,
    titleColor,
    bodyColor,
    mutedColor,
    accentColor,
    cardFill,
    cardStroke,
    qrColor: dark ? '#F8E39A' : '#1B1B18',
    qrBg: dark ? 'rgba(255,255,255,0.08)' : '#FFFFFF',
    orgText: (orgEl?.text || 'CetakStudio').replace(/\n/g, ' ').trim(),
    eventText: (eventEl?.text || fallbackTitle).replace(/\n/g, ' ').trim(),
  };
}

export function buildMatchingBackSide(
  doc: StudioDocument,
  makeId: (prefix: string) => string,
  projectName: string,
  year = 2027
): { backBackgroundColor: string; backElements: StudioElement[] } {
  const { widthMm: W, heightMm: H, category } = doc.spec;
  const st = extractFrontStyle(doc, projectName);
  const s = Math.min(W, H) / (category === 'banner' ? 1000 : category === 'flyer' ? 148 : 210);

  // 1. Clone matching decorative shell from front side (keeps same background/ornament/frame)
  const shell: StudioElement[] = doc.elements
    .filter((el) => isDecorativeShellElement(el, W, H))
    .map((el) => {
      const cloned: StudioElement = JSON.parse(JSON.stringify(el));
      cloned.id = makeId('bk-bg');
      // Soften large photo backgrounds so back-side text remains ultra legible
      if (
        cloned.type === 'image' &&
        typeof cloned.src === 'string' &&
        !cloned.src.startsWith('data:image/svg+xml') &&
        isFullBleed(cloned, W, H)
      ) {
        cloned.opacity = Math.min(cloned.opacity ?? 1, 0.22);
      }
      return cloned;
    });

  // Safe inner inset margins that respect decorative corners/borders on certificates
  const mx = category === 'banner' ? W * 0.09 : Math.max(18 * s, W * 0.11);
  const contentW = W - mx * 2;
  const innerElements: StudioElement[] = [];

  if (category === 'sertifikat') {
    const isPort = H > W;
    const headerY = Math.max(18 * s, H * 0.125);
    const cardY = headerY + (isPort ? 28 * s : 24 * s);
    const cardH = H - cardY - (isPort ? 50 * s : 44 * s);

    innerElements.push(
      {
        id: makeId('bk-org'),
        type: 'text',
        name: 'Instansi Belakang',
        x: mx,
        y: headerY - 8.5 * s,
        width: contentW,
        height: 7.5 * s,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text: st.orgText.toUpperCase(),
        fontFamily: st.bodyFont,
        fontSize: 8.5 * s,
        fontWeight: '600',
        letterSpacing: 200,
        lineHeight: 1.2,
        textAlign: 'center',
        color: st.mutedColor,
      },
      {
        id: makeId('bk-ttl'),
        type: 'text',
        name: 'Judul Belakang',
        x: mx,
        y: headerY,
        width: contentW,
        height: 12 * s,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text: 'TRANSKRIP / DAFTAR MATERI',
        fontFamily: st.headingFont,
        fontSize: 15.5 * s,
        fontWeight: '700',
        letterSpacing: 120,
        lineHeight: 1.15,
        textAlign: 'center',
        color: st.titleColor,
      },
      {
        id: makeId('bk-div'),
        type: 'shape',
        name: 'Garis Pembatas Belakang',
        x: W * 0.36,
        y: headerY + 11.5 * s,
        width: W * 0.28,
        height: Math.max(0.5, 0.7 * s),
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        shapeKind: 'line',
        fill: st.accentColor,
        stroke: st.accentColor,
        strokeWidth: 0.7 * s,
      },
      {
        id: makeId('bk-meta'),
        type: 'text',
        name: 'Identitas Peserta',
        x: mx,
        y: headerY + 14.5 * s,
        width: contentW,
        height: 8.5 * s,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text: 'Peserta: {{nama}}   ·   Nomor: {{nomor}}   ·   Instansi: {{instansi}}',
        fontFamily: st.bodyFont,
        fontSize: 8.8 * s,
        fontWeight: '600',
        lineHeight: 1.35,
        textAlign: 'center',
        color: st.bodyColor,
      },
      {
        id: makeId('bk-card'),
        type: 'shape',
        name: 'Kotak Daftar Materi',
        x: mx,
        y: cardY,
        width: contentW,
        height: Math.max(30 * s, cardH),
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        shapeKind: 'rect',
        fill: st.cardFill,
        stroke: st.cardStroke,
        strokeWidth: 0.5 * s,
        borderRadius: 2.5 * s,
      },
      {
        id: makeId('bk-lst'),
        type: 'text',
        name: 'Rincian Materi / JP',
        x: mx + 8 * s,
        y: cardY + 7 * s,
        width: contentW - 16 * s,
        height: Math.max(20 * s, cardH - 14 * s),
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text:
          '1. Pengantar & Fondasi Program ............................ 4 JP   (Sangat Baik)\n' +
          '2. Praktik Terapan & Studi Kasus .......................... 8 JP   (Sangat Baik)\n' +
          '3. Lokakarya Kolaborasi & Evaluasi .................... 6 JP   (Baik)\n' +
          '4. Ujian Kompetensi / Proyek Akhir ...................... 6 JP   (Lulus)\n\n' +
          'Total Beban Belajar: 24 Jam Pelajaran (JP)\n' +
          'Catatan: Klik dua kali teks ini untuk mengedit materi, nilai, atau kurikulum.',
        fontFamily: st.bodyFont,
        fontSize: (isPort ? 10 : 10.6) * s,
        lineHeight: 1.85,
        textAlign: 'left',
        color: st.bodyColor,
      },
      {
        id: makeId('bk-qr'),
        type: 'qr',
        name: 'QR Verifikasi Belakang',
        x: mx,
        y: cardY + cardH + 4 * s,
        width: 20 * s,
        height: 20 * s,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        qrValue: 'https://cetakstudio.local/verify/{{kode}}',
        qrColor: st.qrColor,
        qrBgColor: st.qrBg,
        qrCaption: '{{kode}}',
      },
      {
        id: makeId('bk-sg'),
        type: 'text',
        name: 'Pengesahan Belakang',
        x: W - mx - 76 * s,
        y: cardY + cardH + 5 * s,
        width: 76 * s,
        height: 20 * s,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text: `Ditetapkan, {{tanggal}}\nKoordinator Program\n\n______________________`,
        fontFamily: st.bodyFont,
        fontSize: 8.2 * s,
        lineHeight: 1.5,
        textAlign: 'center',
        color: st.mutedColor,
      }
    );
  } else if (category === 'flyer') {
    const headerY = Math.max(16 * s, H * 0.12);
    const cardY = headerY + 22 * s;
    const cardH = H * 0.48;
    innerElements.push(
      {
        id: makeId('bk-ttl'),
        type: 'text',
        name: 'Judul Belakang Flyer',
        x: mx,
        y: headerY,
        width: contentW,
        height: 11 * s,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text: 'INFORMASI & AGENDA LENGKAP',
        fontFamily: st.headingFont,
        fontSize: 12 * s,
        fontWeight: '700',
        letterSpacing: 110,
        lineHeight: 1.2,
        textAlign: 'center',
        color: st.titleColor,
      },
      {
        id: makeId('bk-sub'),
        type: 'text',
        name: 'Subjudul Belakang',
        x: mx,
        y: headerY + 11 * s,
        width: contentW,
        height: 7 * s,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text: st.eventText,
        fontFamily: st.bodyFont,
        fontSize: 8.8 * s,
        fontWeight: '600',
        textAlign: 'center',
        color: st.accentColor,
      },
      {
        id: makeId('bk-card'),
        type: 'shape',
        name: 'Kotak Agenda',
        x: mx,
        y: cardY,
        width: contentW,
        height: cardH,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        shapeKind: 'rect',
        fill: st.cardFill,
        stroke: st.cardStroke,
        strokeWidth: 0.45 * s,
        borderRadius: 2.5 * s,
      },
      {
        id: makeId('bk-body'),
        type: 'text',
        name: 'Jadwal & Fasilitas',
        x: mx + 6 * s,
        y: cardY + 6 * s,
        width: contentW - 12 * s,
        height: cardH - 12 * s,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text:
          'RUNDOWN KEGIATAN:\n' +
          '• 08.30 – 09.00  Registrasi & Coffee Break\n' +
          '• 09.00 – 12.00  Sesi Utama & Praktik Langsung\n' +
          '• 13.00 – 15.30  Workshop & Diskusi Panel\n' +
          '• 15.30 – 16.00  Penyerahan Sertifikat & Penutup\n\n' +
          'FASILITAS PESERTA:\n' +
          'Modul cetak, kit peserta, konsumsi, dan e-sertifikat resmi.',
        fontFamily: st.bodyFont,
        fontSize: 8.4 * s,
        lineHeight: 1.72,
        textAlign: 'left',
        color: st.bodyColor,
      },
      {
        id: makeId('bk-ct'),
        type: 'text',
        name: 'Kontak & Lokasi',
        x: mx,
        y: H - 38 * s,
        width: contentW - 26 * s,
        height: 24 * s,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text: `${st.orgText}\nTelepon / WA: 0812-0000-2027\nEmail: halo@cetakstudio.id\nAlamat: Klik dua kali untuk mengisi alamat lengkap`,
        fontFamily: st.bodyFont,
        fontSize: 7.6 * s,
        fontWeight: '600',
        lineHeight: 1.55,
        textAlign: 'left',
        color: st.bodyColor,
      },
      {
        id: makeId('bk-qr'),
        type: 'qr',
        name: 'QR Pendaftaran',
        x: W - mx - 22 * s,
        y: H - 39 * s,
        width: 22 * s,
        height: 22 * s,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        qrValue: 'https://cetakstudio.local/daftar',
        qrColor: st.qrColor,
        qrBgColor: st.qrBg,
        qrCaption: 'Peta / Daftar',
      }
    );
  } else if (category === 'banner') {
    const isLand = W >= H;
    const qrSz = Math.min(W, H) * 0.22;
    innerElements.push(
      {
        id: makeId('bk-card'),
        type: 'shape',
        name: 'Panel Info Belakang',
        x: mx,
        y: H * 0.16,
        width: contentW,
        height: H * 0.68,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        shapeKind: 'rect',
        fill: st.cardFill,
        stroke: st.cardStroke,
        strokeWidth: Math.max(0.8, Math.min(W, H) * 0.004),
        borderRadius: Math.min(W, H) * 0.015,
      },
      {
        id: makeId('bk-ttl'),
        type: 'text',
        name: 'Judul Belakang Banner',
        x: mx + W * 0.04,
        y: isLand ? H * 0.24 : H * 0.24,
        width: contentW - W * 0.08,
        height: H * 0.2,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text: 'INFORMASI & LAYANAN',
        fontFamily: st.headingFont,
        fontSize: isLand ? H * 0.11 : W * 0.085,
        fontWeight: '700',
        lineHeight: 1.15,
        textAlign: 'center',
        color: st.titleColor,
      },
      {
        id: makeId('bk-ct'),
        type: 'text',
        name: 'Info Kontak Belakang',
        x: mx + W * 0.04,
        y: isLand ? H * 0.44 : H * 0.42,
        width: contentW - W * 0.08,
        height: H * 0.14,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text: `${st.orgText}   ·   Telp / WA: 0812-0000-2027\nKlik dua kali untuk menambahkan jadwal, lokasi, atau media sosial.`,
        fontFamily: st.bodyFont,
        fontSize: isLand ? H * 0.05 : W * 0.036,
        fontWeight: '600',
        lineHeight: 1.45,
        textAlign: 'center',
        color: st.bodyColor,
      },
      {
        id: makeId('bk-qr'),
        type: 'qr',
        name: 'QR Info Belakang',
        x: W / 2 - qrSz / 2,
        y: isLand ? H * 0.58 : H * 0.56,
        width: qrSz,
        height: qrSz,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        qrValue: 'https://cetakstudio.local/info',
        qrColor: st.qrColor,
        qrBgColor: st.qrBg,
        qrCaption: 'Info Lengkap',
      }
    );
  } else {
    // Kalender back side: matching frame + yearly notes & targets
    const headerY = Math.max(14 * s, H * 0.12);
    const cardY = headerY + 18 * s;
    const cardH = Math.max(30 * s, H - cardY - 22 * s);
    innerElements.push(
      {
        id: makeId('bk-ttl'),
        type: 'text',
        name: 'Judul Belakang Kalender',
        x: mx,
        y: headerY,
        width: contentW,
        height: 12 * s,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text: `CATATAN & TARGET TAHUN ${year}`,
        fontFamily: st.headingFont,
        fontSize: Math.max(6, Math.min(W, H) * 0.056),
        fontWeight: '700',
        letterSpacing: 110,
        lineHeight: 1.2,
        textAlign: 'center',
        color: st.titleColor,
      },
      {
        id: makeId('bk-card'),
        type: 'shape',
        name: 'Kotak Catatan Tahunan',
        x: mx,
        y: cardY,
        width: contentW,
        height: cardH,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        shapeKind: 'rect',
        fill: st.cardFill,
        stroke: st.cardStroke,
        strokeWidth: 0.45 * s,
        borderRadius: 2.5 * s,
      },
      {
        id: makeId('bk-nt'),
        type: 'text',
        name: 'Area Catatan',
        x: mx + 7 * s,
        y: cardY + 7 * s,
        width: contentW - 14 * s,
        height: cardH - 14 * s,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text:
          'AGENDA & TARGET PENTING:\n\n' +
          '• _________________________________________\n' +
          '• _________________________________________\n' +
          '• _________________________________________\n' +
          '• _________________________________________\n' +
          '• _________________________________________\n\n' +
          `Kontak: ${st.orgText}`,
        fontFamily: st.bodyFont,
        fontSize: Math.max(5.5, Math.min(W, H) * 0.044),
        lineHeight: 1.85,
        textAlign: 'left',
        color: st.bodyColor,
      }
    );
  }

  return {
    backBackgroundColor: doc.spec.backgroundColor,
    backElements: [...shell, ...innerElements],
  };
}
