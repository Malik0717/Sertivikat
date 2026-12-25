import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlignCenterHorizontal,
  ChevronLeft,
  ChevronRight,
  Copy,
  CopyPlus,
  Download,
  Eye,
  Grid,
  Layers,
  LayoutGrid,
  Maximize2,
  Palette,
  Plus,
  PlusSquare,
  Printer,
  Redo2,
  Save,
  Scissors,
  SlidersHorizontal,
  Smartphone,
  Trash2,
  Type,
  Undo2,
  UserCircle2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ActiveSide,
  ActiveTab,
  AuthState,
  CalendarVariant,
  FrameStyle,
  HolidayRecord,
  MobileSheet,
  ProjectRecord,
  ShapeKind,
  StudioDocument,
  StudioElement,
  TemplateRecord,
} from './types/studio';
import { SEED_TEMPLATES } from './data/seedTemplates';
import { getBackSideElements } from './data/templateLibrary';
import { RICH_PALETTES } from './lib/artworkLibrary';
import { DEFAULT_INDONESIAN_HOLIDAYS } from './lib/calendar';
import {
  CALENDAR_VARIANT_LABELS,
  DOCUMENT_PRESETS,
  formatDimension,
  TextStylePreset,
} from './data/presets';
import { setAuthToken, studioApi } from './lib/api';
import {
  exportCalendarSlidesZip,
  exportDocSlidesZip,
  exportSingleDocument,
  getDocumentCalendarConfig,
  getDocumentCalendarSlidePlan,
} from './lib/bulkExport';
import { LeftPanelTab, LeftSidebar } from './components/LeftSidebar';
import { PropertiesPanel } from './components/PropertiesPanel';
import { CanvasEditor } from './components/CanvasEditor';
import { BulkPrintView } from './components/BulkPrintView';
import { VerifyPortalView } from './components/VerifyPortalView';
import { TemplateGalleryView } from './components/TemplateGalleryView';
import { SignatureModal } from './components/SignatureModal';
import { CalendarHolidayModal } from './components/CalendarHolidayModal';
import { AuthModal } from './components/AuthModal';
import { QuickEditTextModal } from './components/QuickEditTextModal';
import { PrintPreviewModal } from './components/PrintPreviewModal';

const MAX_HISTORY = 40;

function cloneDoc(doc: StudioDocument): StudioDocument {
  return JSON.parse(JSON.stringify(doc)) as StudioDocument;
}

function makeElId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('gallery');
  const [leftTab, setLeftTab] = useState<LeftPanelTab>('templates');
  const [mobileSheet, setMobileSheet] = useState<MobileSheet>('none');

  const [templates, setTemplates] = useState<TemplateRecord[]>(SEED_TEMPLATES);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [holidays, setHolidays] = useState<HolidayRecord[]>(DEFAULT_INDONESIAN_HOLIDAYS);

  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [projectName, setProjectName] = useState<string>(SEED_TEMPLATES[0].name);
  const [doc, setDoc] = useState<StudioDocument>(() => cloneDoc(SEED_TEMPLATES[0].doc));
  const [activeSide, setActiveSide] = useState<ActiveSide>('front');
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Undo / Redo stacks (minimum 30 steps; set to 40)
  const [past, setPast] = useState<StudioDocument[]>([]);
  const [future, setFuture] = useState<StudioDocument[]>([]);

  // Canvas view aids
  const [zoom, setZoom] = useState(0.75);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [showBleed, setShowBleed] = useState(true);
  const [showSafeArea, setShowSafeArea] = useState(false);

  // Modals & notifications
  const [signatureOpen, setSignatureOpen] = useState(false);
  const [holidayOpen, setHolidayOpen] = useState(false);
  const [quickEditOpen, setQuickEditOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'account' | 'apk'>('account');
  const [portalCode, setPortalCode] = useState('');
  const [toast, setToast] = useState<{ msg: string; isError?: boolean } | null>(null);

  const [auth, setAuth] = useState<AuthState>({
    mode: 'local',
    token: null,
    user: null,
    needsSetup: false,
    passcodeOverride: false,
  });

  const exportMenuRef = useRef<HTMLDivElement>(null);
  const themeMenuRef = useRef<HTMLDivElement>(null);

  const notify = useCallback((msg: string, isError = false) => {
    setToast({ msg, isError });
    window.setTimeout(() => {
      setToast((prev) => (prev?.msg === msg ? null : prev));
    }, 3600);
  }, []);

  // Load initial data + check ?verify= query param
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const verifyParam = params.get('verify');
    if (verifyParam) {
      setPortalCode(verifyParam);
      setActiveTab('portal');
    }

    const bootstrap = async () => {
      const [authStatus, tplList, prjList, holList] = await Promise.all([
        studioApi.getAuthStatus(),
        studioApi.listTemplates(),
        studioApi.listProjects(),
        studioApi.listHolidays(),
      ]);
      setAuth((prev) => ({
        ...prev,
        needsSetup: authStatus.needsSetup,
        passcodeOverride: authStatus.passcodeOverride,
        mode: authStatus.authenticated ? 'authenticated' : 'local',
        user: authStatus.user,
      }));
      if (tplList.length > 0) setTemplates(tplList);
      setProjects(prjList);
      if (holList.length > 0) setHolidays(holList);
    };
    void bootstrap();
  }, []);

  // Close export popover when clicking outside
  useEffect(() => {
    if (!exportMenuOpen) return;
    const handler = (e: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [exportMenuOpen]);

  // Close theme popover when clicking outside
  useEffect(() => {
    if (!themeMenuOpen) return;
    const handler = (e: MouseEvent) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target as Node)) {
        setThemeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [themeMenuOpen]);

  const commitDoc = useCallback((updater: (prev: StudioDocument) => StudioDocument, recordHistory = true) => {
    setDoc((prev) => {
      const next = updater(prev);
      if (recordHistory) {
        setPast((h) => [...h.slice(-(MAX_HISTORY - 1)), cloneDoc(prev)]);
        setFuture([]);
      }
      return next;
    });
  }, []);

  const handleUndo = useCallback(() => {
    setPast((prevPast) => {
      if (prevPast.length === 0) return prevPast;
      const previous = prevPast[prevPast.length - 1];
      setFuture((f) => [cloneDoc(doc), ...f.slice(0, MAX_HISTORY - 1)]);
      setDoc(previous);
      return prevPast.slice(0, -1);
    });
  }, [doc]);

  const handleRedo = useCallback(() => {
    setFuture((prevFuture) => {
      if (prevFuture.length === 0) return prevFuture;
      const next = prevFuture[0];
      setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), cloneDoc(doc)]);
      setDoc(next);
      return prevFuture.slice(1);
    });
  }, [doc]);

  const activeElements = activeSide === 'back' ? (doc.backElements ?? []) : doc.elements;

  const updateSideElements = useCallback(
    (
      prev: StudioDocument,
      side: ActiveSide,
      updater: (els: StudioElement[]) => StudioElement[]
    ): StudioDocument => {
      if (side === 'back') {
        return {
          ...prev,
          doubleSided: true,
          backElements: updater(prev.backElements ?? []),
        };
      }
      const nextElements = updater(prev.elements);
      if (prev.slides && prev.slides.length > 0) {
        const safeIdx = Math.min(activeSlideIdx, prev.slides.length - 1);
        const nextSlides = prev.slides.map((sl, i) =>
          i === safeIdx ? { ...sl, elements: nextElements } : sl
        );
        return {
          ...prev,
          elements: nextElements,
          slides: nextSlides,
        };
      }
      return {
        ...prev,
        elements: nextElements,
      };
    },
    [activeSlideIdx]
  );

  const handleUpdateElement = useCallback(
    (id: string, patch: Partial<StudioElement>, recordHistory = false) => {
      commitDoc(
        (prev) =>
          updateSideElements(prev, activeSide, (els) =>
            els.map((el) => (el.id === id ? { ...el, ...patch } : el))
          ),
        recordHistory
      );
    },
    [commitDoc, updateSideElements, activeSide]
  );

  const handleRenameElement = useCallback(
    (id: string, newName: string) => {
      const trimmed = newName.trim();
      if (!trimmed) return;
      handleUpdateElement(id, { name: trimmed }, true);
    },
    [handleUpdateElement]
  );

  const handleDeleteElement = useCallback(
    (id: string) => {
      commitDoc(
        (prev) =>
          updateSideElements(prev, activeSide, (els) => els.filter((el) => el.id !== id)),
        true
      );
      setSelectedId((prev) => (prev === id ? null : prev));
    },
    [commitDoc, updateSideElements, activeSide]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isEditingInput || activeTab !== 'editor') return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        e.preventDefault();
        handleDeleteElement(selectedId);
      } else if (
        ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key) &&
        selectedId
      ) {
        e.preventDefault();
        const step = e.shiftKey ? 5 : 1;
        const targetEl = activeElements.find((el) => el.id === selectedId);
        if (!targetEl || targetEl.locked) return;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        handleUpdateElement(selectedId, { x: targetEl.x + dx, y: targetEl.y + dy }, true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, selectedId, activeElements, handleUndo, handleRedo, handleDeleteElement, handleUpdateElement]);

  const handleLoadTemplate = (tpl: TemplateRecord) => {
    setPast([]);
    setFuture([]);
    setCurrentProjectId(null);
    setProjectName(tpl.name);
    setDoc(cloneDoc(tpl.doc));
    setActiveSide('front');
    setActiveSlideIdx(0);
    setSelectedId(null);
    setMobileSheet('none');
    notify(`Template "${tpl.name}" dimuat.`);
  };

  const handleDuplicateTemplate = async (tpl: TemplateRecord) => {
    try {
      const { record, savedToServer } = await studioApi.duplicateTemplate(tpl);
      setTemplates((prev) => [record, ...prev]);
      notify(
        savedToServer
          ? 'Template berhasil diduplikasi ke SQLite.'
          : 'Template diduplikasi di penyimpanan lokal.'
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menduplikasi template.', true);
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    try {
      await studioApi.deleteTemplate(id);
      setTemplates((prev) => prev.filter((t) => t.id !== id));
      notify('Template dihapus.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menghapus template.', true);
    }
  };

  const handleSaveProject = async () => {
    try {
      const { record, savedToServer } = await studioApi.saveProject({
        id: currentProjectId || undefined,
        name: projectName,
        category: doc.spec.category,
        doc,
      });
      setCurrentProjectId(record.id);
      setProjects((prev) => [record, ...prev.filter((p) => p.id !== record.id)]);
      notify(
        savedToServer
          ? `Proyek "${record.name}" tersimpan di SQLite.`
          : `Proyek "${record.name}" tersimpan lokal (IndexedDB).`
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menyimpan proyek.', true);
    }
  };

  const handleLoadProject = (prj: ProjectRecord) => {
    setPast([]);
    setFuture([]);
    setCurrentProjectId(prj.id);
    setProjectName(prj.name);
    setDoc(cloneDoc(prj.doc));
    setActiveSide('front');
    setActiveSlideIdx(0);
    setSelectedId(null);
    setMobileSheet('none');
    notify(`Proyek "${prj.name}" dibuka.`);
  };

  const addElement = (el: StudioElement, sendToBack = false) => {
    commitDoc(
      (prev) =>
        updateSideElements(prev, activeSide, (els) =>
          sendToBack ? [el, ...els] : [...els, el]
        ),
      true
    );
    setSelectedId(el.id);
    setMobileSheet('none');
  };

  const handleAddText = (
    preset: 'heading' | 'paragraph' | 'variable',
    token?: string,
    label?: string
  ) => {
    const cx = Math.max(10, doc.spec.widthMm * 0.2);
    const cy = Math.max(10, doc.spec.heightMm * 0.42);
    const scaleFactor = Math.max(1, doc.spec.widthMm / 297);
    const el: StudioElement = {
      id: makeElId('txt'),
      type: 'text',
      name:
        preset === 'variable'
          ? `Variabel ${label || token}`
          : preset === 'heading'
            ? 'Judul Baru'
            : 'Paragraf Baru',
      x: Number(cx.toFixed(1)),
      y: Number(cy.toFixed(1)),
      width: Number((doc.spec.widthMm * 0.6).toFixed(1)),
      height: preset === 'heading' ? 18 * scaleFactor : 16 * scaleFactor,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      text:
        preset === 'variable'
          ? token || '{{nama}}'
          : preset === 'heading'
            ? 'Judul Utama Dokumen'
            : 'Klik dua kali untuk mengedit teks ini langsung di kanvas.',
      variableKey: preset === 'variable' ? (token || '').replace(/[{}\s]/g, '') : undefined,
      fontFamily:
        preset === 'heading'
          ? '"Playfair Display", Georgia, serif'
          : '"Times New Roman", Times, serif',
      fontSize:
        preset === 'heading'
          ? Math.round(28 * scaleFactor)
          : preset === 'variable'
            ? Math.round(24 * scaleFactor)
            : Math.round(12 * scaleFactor),
      fontWeight: preset === 'heading' ? '700' : 'normal',
      fontStyle: 'normal',
      letterSpacing: 0,
      lineHeight: 1.3,
      textAlign: 'center',
      color: preset === 'variable' ? '#1F4E46' : '#1B1B18',
      autoShrink: preset === 'variable',
    };
    addElement(el);
  };

  const handleAddTextPreset = (preset: TextStylePreset) => {
    const scaleFactor = Math.max(1, doc.spec.widthMm / 210);
    const w = doc.spec.widthMm * 0.72;
    const h = Math.max(12, preset.fontSize * 0.55 * scaleFactor);
    const el: StudioElement = {
      id: makeElId('txt'),
      type: 'text',
      name: preset.label,
      x: Number(((doc.spec.widthMm - w) / 2).toFixed(1)),
      y: Number(((doc.spec.heightMm - h) / 2).toFixed(1)),
      width: Number(w.toFixed(1)),
      height: Number(h.toFixed(1)),
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      text: preset.defaultText,
      fontFamily: preset.fontFamily,
      fontSize: Math.round(preset.fontSize * Math.min(1.4, Math.max(0.85, doc.spec.widthMm / 210))),
      fontWeight: preset.fontWeight,
      fontStyle: preset.fontStyle,
      underline: Boolean(preset.underline),
      letterSpacing: preset.letterSpacing,
      lineHeight: preset.lineHeight,
      textAlign: preset.textAlign,
      color: preset.color,
      autoShrink: preset.id === 'script-name',
    };
    addElement(el);
    notify(`Model teks "${preset.label}" ditambahkan.`);
  };

  const handleAddShape = (kind: ShapeKind) => {
    const w = kind === 'line' ? doc.spec.widthMm * 0.45 : doc.spec.widthMm * 0.22;
    const h = kind === 'line' ? 2 : kind === 'ribbon' ? doc.spec.heightMm * 0.08 : doc.spec.heightMm * 0.16;
    addElement({
      id: makeElId('shp'),
      type: 'shape',
      name:
        kind === 'rect'
          ? 'Persegi'
          : kind === 'circle'
            ? 'Lingkaran'
            : kind === 'line'
              ? 'Garis Lurus'
              : 'Pita Aksen',
      x: Number(((doc.spec.widthMm - w) / 2).toFixed(1)),
      y: Number(((doc.spec.heightMm - h) / 2).toFixed(1)),
      width: Number(w.toFixed(1)),
      height: Number(h.toFixed(1)),
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      shapeKind: kind,
      fill: kind === 'ribbon' ? '#B84A39' : '#1F4E46',
      stroke: kind === 'line' ? '#1B1B18' : 'transparent',
      strokeWidth: kind === 'line' ? 0.6 : 0,
      borderRadius: 0,
    });
  };

  const handleAddFrame = (style: FrameStyle) => {
    const margin = Math.max(8, Math.min(doc.spec.widthMm, doc.spec.heightMm) * 0.045);
    addElement({
      id: makeElId('frm'),
      type: 'frame',
      name:
        style === 'classic-ornament'
          ? 'Bingkai Ornamen Klasik'
          : style === 'minimal-double'
            ? 'Bingkai Garis Ganda'
            : 'Bingkai Sudut Geometris',
      x: Number(margin.toFixed(1)),
      y: Number(margin.toFixed(1)),
      width: Number((doc.spec.widthMm - margin * 2).toFixed(1)),
      height: Number((doc.spec.heightMm - margin * 2).toFixed(1)),
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      frameStyle: style,
      stroke: '#1F4E46',
      strokeWidth: Math.max(0.7, doc.spec.widthMm * 0.003),
      fill: 'transparent',
    });
  };

  const handleAddImage = (url: string, asBackground: boolean) => {
    if (asBackground) {
      addElement(
        {
          id: makeElId('bg'),
          type: 'image',
          name: 'Foto Latar Penuh',
          x: 0,
          y: 0,
          width: doc.spec.widthMm,
          height: doc.spec.heightMm,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          src: url,
          fit: 'cover',
        },
        true
      );
    } else {
      const s = Math.min(doc.spec.widthMm, doc.spec.heightMm) * 0.28;
      addElement({
        id: makeElId('img'),
        type: 'image',
        name: 'Gambar / Logo',
        x: Number(((doc.spec.widthMm - s) / 2).toFixed(1)),
        y: Number(((doc.spec.heightMm - s) / 2).toFixed(1)),
        width: Number(s.toFixed(1)),
        height: Number(s.toFixed(1)),
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        src: url,
        fit: 'contain',
      });
    }
  };

  const handleAddSignature = (dataUrl: string) => {
    const w = doc.spec.widthMm * 0.22;
    const h = w * 0.42;
    addElement({
      id: makeElId('sig'),
      type: 'signature',
      name: 'Tanda Tangan',
      x: Number((doc.spec.widthMm * 0.62).toFixed(1)),
      y: Number((doc.spec.heightMm * 0.72).toFixed(1)),
      width: Number(w.toFixed(1)),
      height: Number(h.toFixed(1)),
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      src: dataUrl,
      fit: 'contain',
    });
  };

  const handleAddQr = () => {
    const size = Math.max(20, Math.min(doc.spec.widthMm, doc.spec.heightMm) * 0.14);
    addElement({
      id: makeElId('qr'),
      type: 'qr',
      name: 'QR Code Verifikasi',
      x: Number((doc.spec.widthMm * 0.1).toFixed(1)),
      y: Number((doc.spec.heightMm * 0.72).toFixed(1)),
      width: Number(size.toFixed(1)),
      height: Number(size.toFixed(1)),
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      qrValue: 'https://cetakstudio.local/verify/{{kode}}',
      qrColor: '#1B1B18',
      qrBgColor: '#FAF8F4',
      qrCaption: '{{kode}}',
    });
  };

  const handleAddCalendar = (variant: CalendarVariant) => {
    const pad = Math.max(8, doc.spec.widthMm * 0.05);
    addElement({
      id: makeElId('cal'),
      type: 'calendar',
      name: CALENDAR_VARIANT_LABELS[variant] || 'Kalender',
      x: Number(pad.toFixed(1)),
      y: Number((doc.spec.heightMm * 0.34).toFixed(1)),
      width: Number((doc.spec.widthMm - pad * 2).toFixed(1)),
      height: Number((doc.spec.heightMm * 0.6).toFixed(1)),
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      calendarConfig: {
        variant,
        year: 2027,
        month: 1,
        weekStartsOn: 1,
        showPasaran: true,
        showHolidayNotes: true,
        accentColor: '#1F4E46',
        holidayColor: '#B84A39',
        headerBgColor: '#1F4E46',
        headerTextColor: '#FAF8F4',
        bodyTextColor: '#1B1B18',
        gridBorderColor: '#D8D2C7',
        fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
      },
    });
  };

  const handleAddTable = (preset: 'table-3x4' | 'table-4x5' | 'cols-2' | 'cols-3' | 'cols-4') => {
    const pad = Math.max(8, doc.spec.widthMm * 0.08);
    const w = Number((doc.spec.widthMm - pad * 2).toFixed(1));
    const isCols = preset.startsWith('cols-');
    const h = Number((doc.spec.heightMm * (isCols ? 0.28 : 0.26)).toFixed(1));
    const colCount = preset === 'cols-2' ? 2 : preset === 'cols-4' ? 4 : 3;

    const tableConfig: NonNullable<StudioElement['tableConfig']> = isCols
      ? {
          mode: 'columns',
          headers: [],
          rows: [],
          columnTitles:
            colCount === 2
              ? ['Paket Reguler', 'Paket Prioritas']
              : colCount === 4
                ? ['Cepat', 'Presisi', 'Lengkap', 'Resmi']
                : ['Dasar', 'Profesional', 'Eksklusif'],
          columnBodies:
            colCount === 2
              ? [
                  'Cocok untuk kebutuhan cetak satuan dan promosi harian.\nRp 150.000',
                  'Termasuk proofing warna, kertas premium & kirim prioritas.\nRp 295.000',
                ]
              : colCount === 4
                ? [
                    'Proses cetak selesai tepat jadwal.',
                    'Resolusi 300 DPI siap potong.',
                    'Tersedia puluhan bahan kertas.',
                    'Dilengkapi kode verifikasi QR.',
                  ]
                : [
                    'Desain bersih siap pakai untuk acara komunitas.\nMulai Rp 99.000',
                    'Full kustom teks, logo, tabel & cetak bolak-balik.\nMulai Rp 199.000',
                    'Layanan prioritas cetak massal & bundling rapi.\nMulai Rp 349.000',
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
        }
      : preset === 'table-4x5'
        ? {
            mode: 'grid',
            headers: ['No', 'Program / Layanan', 'Jadwal', 'Biaya'],
            rows: [
              ['1', 'Sesi Orientasi & Materi', '08.30 WIB', 'Termasuk'],
              ['2', 'Praktik & Studi Kasus', '10.00 WIB', 'Termasuk'],
              ['3', 'Modul Cetak Lengkap', 'H-1 Acara', 'Rp 75.000'],
              ['4', 'Sertifikat Ber-QR Resmi', 'Penutup', 'Gratis'],
            ],
            headerBgColor: '#1F4E46',
            headerTextColor: '#FAF8F4',
            borderColor: '#D8D2C7',
            stripedBgColor: '#F3EFE8',
            bodyBgColor: '#FFFFFF',
            bodyTextColor: '#1B1B18',
            fontSize: 9.5,
            fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
            textAlign: 'left',
            showHeader: true,
          }
        : {
            mode: 'grid',
            headers: ['Item / Keterangan', 'Spesifikasi', 'Harga'],
            rows: [
              ['Cetak Brosur A5', 'Art Paper 150 gsm', 'Rp 185.000'],
              ['Sertifikat Resmi', 'Linen Jepang 260 gsm', 'Rp 240.000'],
              ['Banner Roll-Up', 'Albatros Laminasi Doff', 'Rp 275.000'],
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
          };

    addElement({
      id: makeElId('tbl'),
      type: 'table',
      name: isCols
        ? `Kotak ${colCount} Kolom`
        : preset === 'table-4x5'
          ? 'Tabel Jadwal / Biaya (4×5)'
          : 'Tabel Data (3×4)',
      x: Number(pad.toFixed(1)),
      y: Number(((doc.spec.heightMm - h) / 2).toFixed(1)),
      width: w,
      height: h,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      tableConfig,
    });
    notify(isCols ? `Kotak ${colCount} kolom ditambahkan.` : 'Tabel data ditambahkan.');
  };

  const handleMoveLayer = (id: string, dir: 'up' | 'down') => {
    commitDoc(
      (prev) =>
        updateSideElements(prev, activeSide, (els) => {
          const idx = els.findIndex((e) => e.id === id);
          if (idx === -1) return els;
          const arr = [...els];
          const target = dir === 'up' ? idx + 1 : idx - 1;
          if (target < 0 || target >= arr.length) return els;
          [arr[idx], arr[target]] = [arr[target], arr[idx]];
          return arr;
        }),
      true
    );
  };

  const handleReorderZ = (id: string, action: 'front' | 'back' | 'forward' | 'backward') => {
    commitDoc(
      (prev) =>
        updateSideElements(prev, activeSide, (els) => {
          const idx = els.findIndex((e) => e.id === id);
          if (idx === -1) return els;
          const arr = [...els];
          const [item] = arr.splice(idx, 1);
          if (action === 'front') arr.push(item);
          else if (action === 'back') arr.unshift(item);
          else if (action === 'forward') arr.splice(Math.min(arr.length, idx + 1), 0, item);
          else arr.splice(Math.max(0, idx - 1), 0, item);
          return arr;
        }),
      true
    );
  };

  const handleDuplicateElement = (id: string) => {
    const src = activeElements.find((e) => e.id === id);
    if (!src) return;
    const copy: StudioElement = {
      ...JSON.parse(JSON.stringify(src)),
      id: makeElId(src.type.slice(0, 3)),
      name: `${src.name} (Salinan)`,
      x: src.x + 8,
      y: src.y + 8,
    };
    addElement(copy);
  };

  const handleToggleLayerProp = (id: string, prop: 'visible' | 'locked') => {
    const target = activeElements.find((e) => e.id === id);
    if (!target) return;
    handleUpdateElement(id, { [prop]: !target[prop] }, true);
  };

  const handleToggleDoubleSided = (enabled: boolean) => {
    if (enabled) {
      commitDoc((prev) => {
        if (prev.backElements && prev.backElements.length > 0) {
          return { ...prev, doubleSided: true };
        }
        const palette = RICH_PALETTES[0];
        const generated = getBackSideElements(
          prev.spec.category,
          palette,
          prev.spec.widthMm,
          prev.spec.heightMm,
          makeElId('bk'),
          projectName,
          'CetakStudio',
          2027
        );
        return {
          ...prev,
          doubleSided: true,
          backBackgroundColor: palette.paper,
          backElements: generated,
        };
      }, true);
      notify('Mode bolak-balik (2 sisi) diaktifkan.');
    } else {
      commitDoc((prev) => ({ ...prev, doubleSided: false }), true);
      setActiveSide('front');
      setSelectedId(null);
      notify('Mode satu sisi aktif.');
    }
  };

  const handleCopyFrontToBack = () => {
    commitDoc((prev) => {
      const cloned: StudioElement[] = (JSON.parse(JSON.stringify(prev.elements)) as StudioElement[]).map(
        (el) => ({ ...el, id: makeElId('bk') })
      );
      return {
        ...prev,
        doubleSided: true,
        backBackgroundColor: prev.spec.backgroundColor,
        backElements: cloned,
      };
    }, true);
    setActiveSide('back');
    setSelectedId(null);
    notify('Tata letak depan disalin ke sisi belakang.');
  };

  const handleSwapSides = () => {
    commitDoc((prev) => {
      const frontEls = prev.elements;
      const backEls = prev.backElements ?? [];
      const frontBg = prev.spec.backgroundColor;
      const backBg = prev.backBackgroundColor ?? frontBg;
      return {
        ...prev,
        doubleSided: true,
        spec: { ...prev.spec, backgroundColor: backBg },
        elements: backEls,
        backBackgroundColor: frontBg,
        backElements: frontEls,
      };
    }, true);
    setSelectedId(null);
    notify('Sisi depan dan sisi belakang ditukar.');
  };

  const handleApplyBackPreset = () => {
    commitDoc((prev) => {
      const palette = RICH_PALETTES[0];
      const generated = getBackSideElements(
        prev.spec.category,
        palette,
        prev.spec.widthMm,
        prev.spec.heightMm,
        makeElId('bk'),
        projectName,
        'CetakStudio',
        2027
      );
      return {
        ...prev,
        doubleSided: true,
        backBackgroundColor: palette.paper,
        backElements: generated,
      };
    }, true);
    setActiveSide('back');
    setSelectedId(null);
    notify('Tata letak sisi belakang otomatis diterapkan.');
  };

  const handleUpdateBackBackground = (color: string) => {
    commitDoc(
      (prev) => ({
        ...prev,
        doubleSided: true,
        backBackgroundColor: color,
      }),
      true
    );
  };

  const handleQuickEditText = useCallback(
    (id: string, text: string, side: ActiveSide) => {
      commitDoc(
        (prev) =>
          updateSideElements(prev, side, (els) =>
            els.map((el) => (el.id === id ? { ...el, text } : el))
          ),
        false
      );
    },
    [commitDoc, updateSideElements]
  );

  const handleFillSampleName = useCallback(() => {
    commitDoc((prev) => {
      const replaceName = (els: StudioElement[]) =>
        els.map((el) => {
          if (el.type !== 'text') return el;
          const isNameEl =
            el.variableKey === 'nama' ||
            (el.text || '').includes('{{nama}}') ||
            el.id.endsWith('-nm');
          if (!isNameEl) return el;
          const nextText = (el.text || '').includes('{{nama}}')
            ? (el.text || '').replace(/\{\{\s*nama\s*\}\}/g, 'Fathian Raffasaya')
            : 'Fathian Raffasaya';
          return { ...el, text: nextText, variableKey: 'nama' };
        });
      return {
        ...prev,
        elements: replaceName(prev.elements),
        backElements: prev.backElements ? replaceName(prev.backElements) : prev.backElements,
      };
    }, true);
    notify('Nama contoh "Fathian Raffasaya" diisi ke dokumen.');
  }, [commitDoc, notify]);

  const handleRestoreVariables = useCallback(() => {
    commitDoc((prev) => {
      const restore = (els: StudioElement[]) =>
        els.map((el) => {
          if (el.type !== 'text') return el;
          if (el.variableKey === 'nama' || el.id.endsWith('-nm')) {
            return { ...el, text: '{{nama}}', variableKey: 'nama' };
          }
          return el;
        });
      return {
        ...prev,
        elements: restore(prev.elements),
        backElements: prev.backElements ? restore(prev.backElements) : prev.backElements,
      };
    }, true);
    notify('Field nama dikembalikan ke {{nama}} (siap Cetak Massal).');
  }, [commitDoc, notify]);

  const handleDuplicateCurrentDoc = useCallback(() => {
    setCurrentProjectId(null);
    setProjectName((prev) => (prev.includes('(Salinan)') ? `${prev}` : `${prev} (Salinan)`));
    notify('Salinan baru siap diedit — klik Simpan untuk menyimpan terpisah.');
  }, [notify]);

  const handleCenterSelected = useCallback(() => {
    if (!selectedId) {
      notify('Pilih satu elemen di kanvas terlebih dahulu.', true);
      return;
    }
    const el = activeElements.find((item) => item.id === selectedId);
    if (!el || el.locked) return;
    const centeredX = Number(((doc.spec.widthMm - el.width) / 2).toFixed(2));
    handleUpdateElement(el.id, { x: centeredX }, true);
    notify(`"${el.name}" diratakan ke tengah horizontal.`);
  }, [selectedId, activeElements, doc.spec.widthMm, handleUpdateElement, notify]);

  const handleApplyQuickPalette = useCallback(
    (paletteIndex: number) => {
      const p = RICH_PALETTES[paletteIndex];
      if (!p) return;
      commitDoc((prev) => {
        const recolor = (els: StudioElement[]) =>
          els.map((el) => {
            if (el.type === 'shape' && el.fill && el.fill !== 'transparent') {
              return { ...el, fill: p.primary, stroke: el.stroke ? p.gold : el.stroke };
            }
            if (el.type === 'frame') {
              return { ...el, stroke: p.gold };
            }
            if (el.type === 'calendar' && el.calendarConfig) {
              return {
                ...el,
                calendarConfig: {
                  ...el.calendarConfig,
                  headerBgColor: p.primary,
                  accentColor: p.primary,
                  holidayColor: p.accent,
                },
              };
            }
            return el;
          });
        return {
          ...prev,
          elements: recolor(prev.elements),
          backElements: prev.backElements ? recolor(prev.backElements) : prev.backElements,
        };
      }, true);
      setThemeMenuOpen(false);
      notify(`Tema warna "${p.label}" diterapkan.`);
    },
    [commitDoc, notify]
  );

  const handleApplyPreset = (presetId: string) => {
    const preset = DOCUMENT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    commitDoc(
      (prev) => ({
        ...prev,
        spec: {
          ...prev.spec,
          presetId: preset.id,
          presetName: preset.name,
          category: preset.category,
          widthMm: preset.widthMm,
          heightMm: preset.heightMm,
          unit: preset.defaultUnit,
          orientation: preset.orientation,
          bleedMm: preset.defaultBleedMm,
        },
      }),
      true
    );
  };

  const calendarSlides = getDocumentCalendarSlidePlan(doc);
  const activeCalConfig = getDocumentCalendarConfig(doc);
  const activeCalMonth = activeCalConfig?.month || 1;
  const activeSlideIndex = Math.max(
    0,
    calendarSlides.findIndex((s) => s.startMonth === activeCalMonth)
  );

  const handleSelectCalendarSlide = useCallback(
    (startMonth: number) => {
      commitDoc((prev) => {
        const updateCal = (els: StudioElement[]) =>
          els.map((el) =>
            el.type === 'calendar' && el.calendarConfig
              ? { ...el, calendarConfig: { ...el.calendarConfig, month: startMonth } }
              : el
          );
        return {
          ...prev,
          elements: updateCal(prev.elements),
          backElements: prev.backElements ? updateCal(prev.backElements) : prev.backElements,
        };
      }, false);
    },
    [commitDoc]
  );

  const docSlides = doc.slides && doc.slides.length > 0 ? doc.slides : [];
  const safeFlyerSlideIdx = docSlides.length > 0 ? Math.min(activeSlideIdx, docSlides.length - 1) : 0;

  const getFlushedDoc = useCallback(
    (sourceDoc: StudioDocument = doc): StudioDocument => {
      if (!sourceDoc.slides || sourceDoc.slides.length === 0) return sourceDoc;
      const idx = Math.min(activeSlideIdx, sourceDoc.slides.length - 1);
      return {
        ...sourceDoc,
        slides: sourceDoc.slides.map((sl, i) =>
          i === idx
            ? {
                ...sl,
                backgroundColor: sourceDoc.spec.backgroundColor,
                elements: JSON.parse(JSON.stringify(sourceDoc.elements)) as StudioElement[],
              }
            : sl
        ),
      };
    },
    [doc, activeSlideIdx]
  );

  const handleSwitchFlyerSlide = (nextIdx: number) => {
    if (!doc.slides || nextIdx < 0 || nextIdx >= doc.slides.length || nextIdx === safeFlyerSlideIdx) {
      return;
    }
    const flushed = getFlushedDoc(doc);
    const target = flushed.slides![nextIdx];
    setDoc({
      ...flushed,
      spec: {
        ...flushed.spec,
        backgroundColor: target.backgroundColor || flushed.spec.backgroundColor,
      },
      elements: JSON.parse(JSON.stringify(target.elements)) as StudioElement[],
    });
    setActiveSide('front');
    setActiveSlideIdx(nextIdx);
    setSelectedId(null);
  };

  const handleAddFlyerSlide = () => {
    const flushed = getFlushedDoc(doc);
    const baseSlides =
      flushed.slides && flushed.slides.length > 0
        ? flushed.slides
        : [
            {
              id: makeElId('sld'),
              name: 'Slide 1',
              backgroundColor: flushed.spec.backgroundColor,
              elements: JSON.parse(JSON.stringify(flushed.elements)) as StudioElement[],
            },
          ];
    const newNum = baseSlides.length + 1;
    const palette = RICH_PALETTES[newNum % RICH_PALETTES.length];
    const w = flushed.spec.widthMm;
    const h = flushed.spec.heightMm;
    const starterElements: StudioElement[] = [
      {
        id: makeElId('shp'),
        type: 'shape',
        name: 'Aksen Atas Slide',
        x: 0,
        y: 0,
        width: w,
        height: Number((h * 0.04).toFixed(1)),
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        shapeKind: 'rect',
        fill: palette.primary,
        stroke: 'transparent',
        strokeWidth: 0,
      },
      {
        id: makeElId('txt'),
        type: 'text',
        name: `Judul Slide ${newNum}`,
        x: Number((w * 0.08).toFixed(1)),
        y: Number((h * 0.14).toFixed(1)),
        width: Number((w * 0.84).toFixed(1)),
        height: Number((h * 0.14).toFixed(1)),
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text: `JUDUL SLIDE ${newNum}`,
        fontFamily: '"Oswald", system-ui, sans-serif',
        fontSize: Math.round(Math.max(16, w * 0.14)),
        fontWeight: '700',
        fontStyle: 'normal',
        letterSpacing: 60,
        lineHeight: 1.15,
        textAlign: 'left',
        color: palette.primary,
      },
      {
        id: makeElId('txt'),
        type: 'text',
        name: `Isi Slide ${newNum}`,
        x: Number((w * 0.08).toFixed(1)),
        y: Number((h * 0.3).toFixed(1)),
        width: Number((w * 0.84).toFixed(1)),
        height: Number((h * 0.25).toFixed(1)),
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text: 'Tambahkan poin informasi, jadwal, harga promo, atau impor gambar JPG / PNG di slide ini.',
        fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
        fontSize: Math.round(Math.max(9, w * 0.062)),
        fontWeight: 'normal',
        fontStyle: 'normal',
        letterSpacing: 0,
        lineHeight: 1.45,
        textAlign: 'left',
        color: '#1B1B18',
      },
      {
        id: makeElId('txt'),
        type: 'text',
        name: 'Nomor Halaman',
        x: Number((w * 0.72).toFixed(1)),
        y: Number((h * 0.92).toFixed(1)),
        width: Number((w * 0.2).toFixed(1)),
        height: Number((h * 0.05).toFixed(1)),
        rotation: 0,
        opacity: 0.75,
        visible: true,
        locked: false,
        text: `${newNum} / ${newNum}`,
        fontFamily: '"JetBrains Mono", monospace',
        fontSize: 8,
        fontWeight: '600',
        fontStyle: 'normal',
        letterSpacing: 40,
        lineHeight: 1.2,
        textAlign: 'right',
        color: '#5C5A54',
      },
    ];
    const newSlide = {
      id: makeElId('sld'),
      name: `Slide ${newNum}`,
      backgroundColor: '#FAF8F4',
      elements: starterElements,
    };
    const nextSlides = [...baseSlides, newSlide];
    setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), cloneDoc(doc)]);
    setFuture([]);
    setDoc({
      ...flushed,
      spec: { ...flushed.spec, backgroundColor: newSlide.backgroundColor },
      elements: starterElements,
      slides: nextSlides,
    });
    setActiveSide('front');
    setActiveSlideIdx(nextSlides.length - 1);
    setSelectedId(null);
    notify(`Slide ${newNum} ditambahkan.`);
  };

  const handleDuplicateFlyerSlide = () => {
    const flushed = getFlushedDoc(doc);
    const baseSlides =
      flushed.slides && flushed.slides.length > 0
        ? flushed.slides
        : [
            {
              id: makeElId('sld'),
              name: 'Slide 1',
              backgroundColor: flushed.spec.backgroundColor,
              elements: JSON.parse(JSON.stringify(flushed.elements)) as StudioElement[],
            },
          ];
    const src = baseSlides[Math.min(activeSlideIdx, baseSlides.length - 1)];
    const clonedEls = (JSON.parse(JSON.stringify(src.elements)) as StudioElement[]).map((el) => ({
      ...el,
      id: makeElId(el.type.slice(0, 3)),
    }));
    const insertAt = Math.min(activeSlideIdx, baseSlides.length - 1) + 1;
    const copy = {
      id: makeElId('sld'),
      name: `Slide ${insertAt + 1}`,
      backgroundColor: src.backgroundColor || flushed.spec.backgroundColor,
      elements: clonedEls,
    };
    const nextSlides = [
      ...baseSlides.slice(0, insertAt),
      copy,
      ...baseSlides.slice(insertAt),
    ].map((s, i) => ({ ...s, name: `Slide ${i + 1}` }));
    setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), cloneDoc(doc)]);
    setFuture([]);
    setDoc({
      ...flushed,
      spec: { ...flushed.spec, backgroundColor: copy.backgroundColor || flushed.spec.backgroundColor },
      elements: clonedEls,
      slides: nextSlides,
    });
    setActiveSide('front');
    setActiveSlideIdx(insertAt);
    setSelectedId(null);
    notify(`Slide diduplikasi menjadi Slide ${insertAt + 1}.`);
  };

  const handleDeleteFlyerSlide = (idx: number) => {
    if (!doc.slides || doc.slides.length <= 1) return;
    const flushed = getFlushedDoc(doc);
    const remaining = flushed.slides!
      .filter((_, i) => i !== idx)
      .map((s, i) => ({ ...s, name: `Slide ${i + 1}` }));
    const nextIdx = Math.min(idx, remaining.length - 1);
    const target = remaining[nextIdx];
    setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), cloneDoc(doc)]);
    setFuture([]);
    setDoc({
      ...flushed,
      spec: { ...flushed.spec, backgroundColor: target.backgroundColor || flushed.spec.backgroundColor },
      elements: JSON.parse(JSON.stringify(target.elements)) as StudioElement[],
      slides: remaining,
    });
    setActiveSlideIdx(nextIdx);
    setSelectedId(null);
    notify(`Slide dihapus. Tersisa ${remaining.length} slide.`);
  };

  const handleQuickExport = async (format: 'pdf' | 'png' | 'jpg') => {
    setExportMenuOpen(false);
    try {
      const exportDoc = getFlushedDoc(doc);
      await exportSingleDocument(exportDoc, format, holidays, null, projectName, true, activeSide);
      const slideCount = exportDoc.slides?.length || 0;
      notify(
        format === 'pdf' && calendarSlides.length > 1
          ? `PDF kalender 1 tahun penuh (${calendarSlides.length} lembar Jan–Des) berhasil diunduh.`
          : format === 'pdf' && slideCount > 1
            ? `PDF ${slideCount} slide berhasil diunduh.`
            : `Dokumen ${format.toUpperCase()} berhasil dibuat.`
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal mengekspor dokumen.', true);
    }
  };

  const handleExportCalendarZip = async (format: 'png' | 'jpg' = 'png') => {
    setExportMenuOpen(false);
    try {
      notify(`Menyiapkan ZIP ${calendarSlides.length} lembar kalender (${format.toUpperCase()})...`);
      const count = await exportCalendarSlidesZip(doc, holidays, projectName, undefined, format);
      notify(`ZIP kalender 1 tahun penuh (${count} lembar ${format.toUpperCase()}) berhasil diunduh.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal mengekspor ZIP kalender.', true);
    }
  };

  const handleExportDocSlidesZip = async (format: 'png' | 'jpg' = 'png') => {
    setExportMenuOpen(false);
    try {
      const exportDoc = getFlushedDoc(doc);
      const total = exportDoc.slides?.length || 1;
      notify(`Menyiapkan ZIP ${total} slide (${format.toUpperCase()})...`);
      const count = await exportDocSlidesZip(exportDoc, holidays, format, projectName);
      notify(`ZIP ${count} slide (${format.toUpperCase()}) berhasil diunduh.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal mengekspor ZIP slide.', true);
    }
  };

  const handleAddHoliday = async (payload: {
    date: string;
    name: string;
    type: HolidayRecord['type'];
  }) => {
    try {
      const rec = await studioApi.saveHoliday(payload);
      setHolidays((prev) => [...prev, rec].sort((a, b) => a.date.localeCompare(b.date)));
      notify(`Tanggal "${rec.name}" ditambahkan ke kalender.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menyimpan hari libur.', true);
    }
  };

  const handleDeleteHoliday = async (id: string) => {
    try {
      await studioApi.deleteHoliday(id);
      setHolidays((prev) => prev.filter((h) => h.id !== id));
      notify('Tanggal dihapus dari kalender.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menghapus tanggal.', true);
    }
  };

  const selectedElement = activeElements.find((e) => e.id === selectedId) ?? null;

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#E8E4DC] text-[#1B1B18]">
      {/* Top Bar Contract: 3 clean non-overlapping zones */}
      <header className="relative h-14 shrink-0 bg-[#FAF8F4] border-b border-[#D8D2C7] px-3 sm:px-5 lg:px-6 flex items-center justify-between gap-3 md:gap-6 z-40">
        {/* Zone 1: Wordmark */}
        <button
          onClick={() => setActiveTab('editor')}
          className="text-base sm:text-lg font-bold tracking-tight text-[#1B1B18] whitespace-nowrap shrink-0"
        >
          CetakStudio
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden sm:flex items-center gap-3 md:gap-6 text-xs md:text-sm font-medium min-w-0 overflow-x-auto studio-scroll">
          {[
            { id: 'gallery' as const, label: 'Galeri' },
            { id: 'editor' as const, label: 'Editor' },
            { id: 'bulk' as const, label: 'Cetak Massal' },
            { id: 'portal' as const, label: 'Verifikasi QR' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === item.id
                  ? 'border-[#1F4E46] text-[#1F4E46]'
                  : 'border-transparent text-[#5C5A54] hover:text-[#1B1B18]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="relative shrink-0" ref={exportMenuRef}>
          <button
            onClick={() => setExportMenuOpen((v) => !v)}
            className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 text-xs font-medium bg-[#B84A39] text-[#FAF8F4] hover:bg-[#9c3d2f] transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
            Ekspor
          </button>

          {exportMenuOpen && (
            <div className="absolute right-0 mt-1.5 w-64 bg-[#FAF8F4] border border-[#D8D2C7] shadow-lg py-1 z-50">
              <button
                onClick={() => {
                  setExportMenuOpen(false);
                  setQuickEditOpen(true);
                }}
                className="w-full px-3.5 py-2 text-left text-xs text-[#1B1B18] hover:bg-white flex items-center gap-2 border-b border-[#E4DED4]"
              >
                <Type className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
                Isi Cepat Nama &amp; Teks
              </button>
              <button
                onClick={() => {
                  setExportMenuOpen(false);
                  setPreviewOpen(true);
                }}
                className="w-full px-3.5 py-2 text-left text-xs text-[#1B1B18] hover:bg-white flex items-center gap-2 border-b border-[#E4DED4]"
              >
                <Eye className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
                Pratinjau Hasil Cetak
              </button>
              <button
                onClick={() => handleQuickExport('pdf')}
                className="w-full px-3.5 py-2 text-left text-xs text-[#1B1B18] hover:bg-white flex items-center gap-2"
              >
                <Printer className="w-3.5 h-3.5 text-[#B84A39] shrink-0" strokeWidth={1.5} />
                {calendarSlides.length > 1
                  ? `Unduh PDF Setahun (${calendarSlides.length} Lembar)`
                  : docSlides.length > 1
                    ? `Unduh PDF Semua Slide (${docSlides.length} Hal.)`
                    : 'Unduh PDF Siap Cetak'}
              </button>
              <button
                onClick={() => handleQuickExport('png')}
                className="w-full px-3.5 py-2 text-left text-xs text-[#1B1B18] hover:bg-white flex items-center gap-2"
              >
                <Download className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
                {calendarSlides.length > 1
                  ? 'Unduh Lembar Aktif (PNG)'
                  : docSlides.length > 1
                    ? 'Unduh Slide Aktif (PNG)'
                    : 'Unduh Gambar PNG'}
              </button>
              <button
                onClick={() => handleQuickExport('jpg')}
                className="w-full px-3.5 py-2 text-left text-xs text-[#1B1B18] hover:bg-white flex items-center gap-2"
              >
                <Download className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
                {calendarSlides.length > 1
                  ? 'Unduh Lembar Aktif (JPG)'
                  : docSlides.length > 1
                    ? 'Unduh Slide Aktif (JPG)'
                    : 'Unduh Gambar JPG'}
              </button>
              {calendarSlides.length > 1 && (
                <>
                  <button
                    onClick={() => void handleExportCalendarZip('png')}
                    className="w-full px-3.5 py-2 text-left text-xs text-[#1B1B18] hover:bg-white flex items-center gap-2"
                  >
                    <Download className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
                    ZIP Semua Lembar (PNG)
                  </button>
                  <button
                    onClick={() => void handleExportCalendarZip('jpg')}
                    className="w-full px-3.5 py-2 text-left text-xs text-[#1B1B18] hover:bg-white flex items-center gap-2"
                  >
                    <Download className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
                    ZIP Semua Lembar (JPG)
                  </button>
                </>
              )}
              {docSlides.length > 1 && calendarSlides.length <= 1 && (
                <>
                  <button
                    onClick={() => void handleExportDocSlidesZip('png')}
                    className="w-full px-3.5 py-2 text-left text-xs text-[#1B1B18] hover:bg-white flex items-center gap-2"
                  >
                    <Download className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
                    ZIP Semua Slide (PNG)
                  </button>
                  <button
                    onClick={() => void handleExportDocSlidesZip('jpg')}
                    className="w-full px-3.5 py-2 text-left text-xs text-[#1B1B18] hover:bg-white flex items-center gap-2"
                  >
                    <Download className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
                    ZIP Semua Slide (JPG)
                  </button>
                </>
              )}
              <button
                onClick={() => {
                  setExportMenuOpen(false);
                  setActiveTab('bulk');
                }}
                className="w-full px-3.5 py-2 text-left text-xs text-[#1B1B18] hover:bg-white border-t border-[#E4DED4]"
              >
                Buka Cetak Massal (CSV/Excel)
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Secondary Studio Toolbar (Editor only) — wraps cleanly into 2 tidy rows on narrow viewports */}
      {activeTab === 'editor' && (
        <div className="relative z-20 shrink-0 bg-[#F3EFE8] border-b border-[#D8D2C7] px-3 md:px-4 py-1.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
          {/* Group 1: Document name, Save, Duplicate, Quick Text Edit, Double-sided switcher */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:gap-2 min-w-0 max-w-full">
            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              aria-label="Nama proyek"
              className="px-2 py-1 text-xs font-medium bg-white border border-[#D8D2C7] text-[#1B1B18] w-32 sm:w-40 md:w-44 min-w-[110px] max-w-full truncate focus:outline-none focus:border-[#1F4E46]"
            />
            <button
              onClick={handleSaveProject}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-[#1F4E46] text-[#FAF8F4] hover:bg-[#173c36] whitespace-nowrap shrink-0"
            >
              <Save className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
              Simpan
            </button>
            <button
              onClick={handleDuplicateCurrentDoc}
              className="p-1.5 bg-white border border-[#D8D2C7] text-[#5C5A54] hover:text-[#1F4E46] hover:border-[#1F4E46] shrink-0"
              title="Salin / Duplikasi desain untuk nama lain"
              aria-label="Duplikasi desain"
            >
              <CopyPlus className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
            <button
              onClick={() => setQuickEditOpen(true)}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-white border border-[#1F4E46] text-[#1F4E46] hover:bg-[#1F4E46] hover:text-[#FAF8F4] transition-colors whitespace-nowrap shrink-0"
              title="Jalan pintas ganti nama & semua teks di dokumen"
            >
              <Type className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
              Isi Cepat
            </button>
            <button
              onClick={() => setPreviewOpen(true)}
              className="flex items-center gap-1 px-2 py-1 text-xs font-medium bg-white border border-[#D8D2C7] text-[#1B1B18] hover:border-[#1F4E46] whitespace-nowrap shrink-0"
              title="Pratinjau hasil cetak bersih tanpa garis bantu"
            >
              <Eye className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
              <span className="hidden lg:inline">Pratinjau</span>
            </button>
            <span className="hidden sm:block w-px h-4 bg-[#D8D2C7] shrink-0" />
            {doc.doubleSided ? (
              <div className="flex items-center border border-[#D8D2C7] bg-white p-0.5 shrink-0">
                <button
                  onClick={() => {
                    setActiveSide('front');
                    setSelectedId(null);
                  }}
                  className={`px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shrink-0 ${
                    activeSide === 'front'
                      ? 'bg-[#1F4E46] text-[#FAF8F4]'
                      : 'text-[#5C5A54] hover:text-[#1B1B18]'
                  }`}
                >
                  Depan
                </button>
                <button
                  onClick={() => {
                    setActiveSide('back');
                    setSelectedId(null);
                  }}
                  className={`px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shrink-0 ${
                    activeSide === 'back'
                      ? 'bg-[#1F4E46] text-[#FAF8F4]'
                      : 'text-[#5C5A54] hover:text-[#1B1B18]'
                  }`}
                >
                  Belakang
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  handleToggleDoubleSided(true);
                  setActiveSide('back');
                  setSelectedId(null);
                }}
                className="px-2 py-1 text-[11px] font-medium bg-white border border-[#D8D2C7] text-[#1F4E46] hover:border-[#1F4E46] whitespace-nowrap shrink-0"
                title="Aktifkan desain bolak-balik (2 sisi)"
              >
                + 2 Sisi
              </button>
            )}
          </div>

          {/* Group 2: Quick Size, Theme, Align, History, Guides, Zoom, APK & Account */}
          <div className="flex items-center gap-1 max-w-full overflow-x-auto sm:overflow-visible studio-scroll shrink-0">
            <select
              value={doc.spec.presetId}
              onChange={(e) => handleApplyPreset(e.target.value)}
              aria-label="Ganti ukuran cepat"
              title="Ganti ukuran kertas / banner cepat"
              className="hidden xl:block px-1.5 py-1 text-[11px] bg-white border border-[#D8D2C7] text-[#1B1B18] max-w-[132px] focus:outline-none focus:border-[#1F4E46] shrink-0"
            >
              {DOCUMENT_PRESETS.filter((p) => p.category === doc.spec.category).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <div className="relative shrink-0" ref={themeMenuRef}>
              <button
                onClick={() => setThemeMenuOpen((v) => !v)}
                className="p-1.5 text-[#1B1B18] hover:bg-white border border-transparent hover:border-[#D8D2C7] shrink-0"
                title="Ganti tema warna cepat"
                aria-label="Ganti tema warna"
              >
                <Palette className="w-3.5 h-3.5 text-[#1F4E46]" strokeWidth={1.5} />
              </button>
              {themeMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-52 bg-[#FAF8F4] border border-[#D8D2C7] shadow-lg p-1.5 z-50 space-y-0.5 max-h-64 overflow-y-auto studio-scroll">
                  <p className="px-2 py-1 text-[10px] font-semibold text-[#5C5A54] uppercase tracking-wider">
                    Ganti Warna Cepat
                  </p>
                  {RICH_PALETTES.slice(0, 12).map((p, idx) => (
                    <button
                      key={p.label}
                      onClick={() => handleApplyQuickPalette(idx)}
                      className="w-full px-2 py-1.5 text-left text-[11px] text-[#1B1B18] hover:bg-white flex items-center gap-2"
                    >
                      <span className="flex items-center gap-0.5 shrink-0">
                        <span
                          className="w-3 h-3 border border-[#1B1B18]/15"
                          style={{ backgroundColor: p.primary }}
                        />
                        <span
                          className="w-2.5 h-3 border border-[#1B1B18]/15"
                          style={{ backgroundColor: p.gold }}
                        />
                      </span>
                      <span className="truncate">{p.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={handleCenterSelected}
              className="p-1.5 text-[#1B1B18] hover:bg-white border border-transparent hover:border-[#D8D2C7] shrink-0"
              title="Rata tengah horizontal elemen terpilih"
              aria-label="Rata tengah horizontal"
            >
              <AlignCenterHorizontal className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
            <span className="w-px h-4 bg-[#D8D2C7] mx-0.5 shrink-0" />
            <button
              onClick={handleUndo}
              disabled={past.length === 0}
              className="p-1.5 text-[#1B1B18] hover:bg-white border border-transparent hover:border-[#D8D2C7] disabled:opacity-35 shrink-0"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
            <button
              onClick={handleRedo}
              disabled={future.length === 0}
              className="p-1.5 text-[#1B1B18] hover:bg-white border border-transparent hover:border-[#D8D2C7] disabled:opacity-35 shrink-0"
              title="Redo (Ctrl+Y)"
            >
              <Redo2 className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
            <span className="w-px h-4 bg-[#D8D2C7] mx-1 shrink-0" />
            <button
              onClick={() => setSnapToGrid((v) => !v)}
              className={`p-1.5 border shrink-0 ${
                snapToGrid
                  ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46]'
                  : 'text-[#5C5A54] border-transparent hover:bg-white'
              }`}
              title="Snap ke Grid"
            >
              <Grid className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
            <button
              onClick={() => setShowBleed((v) => !v)}
              className={`p-1.5 border shrink-0 ${
                showBleed
                  ? 'bg-[#B84A39] text-[#FAF8F4] border-[#B84A39]'
                  : 'text-[#5C5A54] border-transparent hover:bg-white'
              }`}
              title={`Bleed Margin ${doc.spec.bleedMm} mm`}
            >
              <Scissors className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
            <button
              onClick={() => setShowSafeArea((v) => !v)}
              className={`p-1.5 border shrink-0 ${
                showSafeArea
                  ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46]'
                  : 'text-[#5C5A54] border-transparent hover:bg-white'
              }`}
              title="Batas Area Aman"
            >
              <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
            <span className="w-px h-4 bg-[#D8D2C7] mx-1 shrink-0" />
            <button
              onClick={() => setZoom((z) => Math.max(0.15, Number((z - 0.1).toFixed(2))))}
              className="p-1.5 text-[#1B1B18] hover:bg-white shrink-0"
              title="Perkecil"
            >
              <ZoomOut className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
            <span className="text-[11px] font-mono tabular-nums w-11 text-center text-[#1B1B18] shrink-0">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.1).toFixed(2))))}
              className="p-1.5 text-[#1B1B18] hover:bg-white shrink-0"
              title="Perbesar"
            >
              <ZoomIn className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
            <span className="w-px h-4 bg-[#D8D2C7] mx-1 shrink-0" />
            <button
              onClick={() => {
                setAuthModalTab('apk');
                setAuthModalOpen(true);
              }}
              className="hidden md:flex items-center gap-1 px-2 py-1 text-[11px] text-[#5C5A54] hover:text-[#1B1B18] hover:bg-white whitespace-nowrap shrink-0"
              title="Panduan Build APK Android"
            >
              <Smartphone className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
              APK
            </button>
            <button
              onClick={() => {
                setAuthModalTab('account');
                setAuthModalOpen(true);
              }}
              className="flex items-center gap-1 px-2 py-1 text-[11px] text-[#1B1B18] hover:bg-white whitespace-nowrap shrink-0"
              title="Akun Admin / Mode Lokal"
            >
              <UserCircle2 className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
              {auth.mode === 'authenticated' ? auth.user?.username : 'Lokal'}
            </button>
          </div>
        </div>
      )}

      {/* Calendar Full-Year Slide Bar (Januari – Desember) */}
      {activeTab === 'editor' && calendarSlides.length > 1 && (
        <div className="relative z-10 shrink-0 bg-[#FAF8F4] border-b border-[#D8D2C7] px-3 md:px-4 py-1.5 flex items-center gap-1.5 overflow-x-auto studio-scroll">
          <span className="text-[11px] font-semibold text-[#1B1B18] whitespace-nowrap shrink-0 mr-1">
            Lembar {activeCalConfig?.year ?? 2027} (Jan–Des):
          </span>
          <button
            onClick={() => {
              const prevSlide = calendarSlides[Math.max(0, activeSlideIndex - 1)];
              if (prevSlide) handleSelectCalendarSlide(prevSlide.startMonth);
            }}
            disabled={activeSlideIndex <= 0}
            className="p-1 border border-[#D8D2C7] bg-white text-[#1B1B18] hover:border-[#1F4E46] disabled:opacity-35 shrink-0"
            title="Lembar sebelumnya"
            aria-label="Lembar sebelumnya"
          >
            <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
          <div className="flex items-center gap-1 shrink-0">
            {calendarSlides.map((sl) => {
              const isActive = sl.startMonth === activeCalMonth;
              return (
                <button
                  key={sl.startMonth}
                  onClick={() => handleSelectCalendarSlide(sl.startMonth)}
                  className={`px-2 py-1 text-[11px] font-mono border whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46] font-semibold'
                      : 'bg-white text-[#5C5A54] border-[#D8D2C7] hover:border-[#1F4E46] hover:text-[#1B1B18]'
                  }`}
                  title={`Lembar ${sl.index + 1}: ${sl.label}`}
                >
                  {sl.index + 1} {sl.shortLabel}
                </button>
              );
            })}
          </div>
          <button
            onClick={() => {
              const nextSlide = calendarSlides[Math.min(calendarSlides.length - 1, activeSlideIndex + 1)];
              if (nextSlide) handleSelectCalendarSlide(nextSlide.startMonth);
            }}
            disabled={activeSlideIndex >= calendarSlides.length - 1}
            className="p-1 border border-[#D8D2C7] bg-white text-[#1B1B18] hover:border-[#1F4E46] disabled:opacity-35 shrink-0"
            title="Lembar berikutnya"
            aria-label="Lembar berikutnya"
          >
            <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
          <span className="ml-auto hidden lg:inline text-[10px] font-mono text-[#5C5A54] whitespace-nowrap shrink-0 pl-2">
            {calendarSlides[activeSlideIndex]?.label} · Ekspor PDF otomatis {calendarSlides.length} hal.
          </span>
        </div>
      )}

      {/* Flyer / Multi-Slide Document Bar */}
      {activeTab === 'editor' &&
        calendarSlides.length <= 1 &&
        (doc.spec.category === 'flyer' || docSlides.length > 0) && (
          <div className="relative z-10 shrink-0 bg-[#FAF8F4] border-b border-[#D8D2C7] px-3 md:px-4 py-1.5 flex items-center gap-1.5 overflow-x-auto studio-scroll">
            <span className="text-[11px] font-semibold text-[#1B1B18] whitespace-nowrap shrink-0 mr-1">
              Slide ({Math.max(1, docSlides.length)}):
            </span>
            <div className="flex items-center gap-1 shrink-0">
              {(docSlides.length > 0
                ? docSlides
                : [{ id: 'single-1', name: 'Slide 1', elements: doc.elements }]
              ).map((sl, idx) => {
                const isActive = idx === safeFlyerSlideIdx;
                return (
                  <button
                    key={sl.id}
                    type="button"
                    onClick={() => handleSwitchFlyerSlide(idx)}
                    className={`px-2.5 py-1 text-[11px] font-mono border whitespace-nowrap shrink-0 transition-colors ${
                      isActive
                        ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46] font-semibold'
                        : 'bg-white text-[#5C5A54] border-[#D8D2C7] hover:border-[#1F4E46] hover:text-[#1B1B18]'
                    }`}
                  >
                    {sl.name || `Slide ${idx + 1}`}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={handleAddFlyerSlide}
              className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-white border border-[#1F4E46] text-[#1F4E46] hover:bg-[#1F4E46] hover:text-[#FAF8F4] whitespace-nowrap shrink-0 transition-colors"
              title="Tambah slide baru ke Flyer ini"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
              Tambah Slide
            </button>
            <button
              type="button"
              onClick={handleDuplicateFlyerSlide}
              className="flex items-center gap-1 px-2 py-1 text-[11px] bg-white border border-[#D8D2C7] text-[#5C5A54] hover:border-[#1F4E46] hover:text-[#1B1B18] whitespace-nowrap shrink-0"
              title="Duplikasi slide aktif"
            >
              <Copy className="w-3 h-3" strokeWidth={1.5} />
              <span className="hidden sm:inline">Duplikasi</span>
            </button>
            {docSlides.length > 1 && (
              <button
                type="button"
                onClick={() => handleDeleteFlyerSlide(safeFlyerSlideIdx)}
                className="flex items-center gap-1 px-2 py-1 text-[11px] bg-white border border-[#D8D2C7] text-[#5C5A54] hover:border-[#B84A39] hover:text-[#B84A39] whitespace-nowrap shrink-0"
                title="Hapus slide aktif"
              >
                <Trash2 className="w-3 h-3" strokeWidth={1.5} />
                <span className="hidden sm:inline">Hapus</span>
              </button>
            )}
            <span className="ml-auto hidden lg:inline text-[10px] font-mono text-[#5C5A54] whitespace-nowrap shrink-0 pl-2">
              {docSlides.length > 1
                ? `Ekspor PDF otomatis ${docSlides.length} hal. · ZIP PNG/JPG`
                : 'Klik "+ Tambah Slide" untuk flyer banyak halaman / carousel'}
            </span>
          </div>
        )}

      {/* Main Content Area */}
      <main className="flex-1 min-h-0 flex overflow-hidden pb-14 md:pb-0">
        {activeTab === 'gallery' && (
          <TemplateGalleryView
            templates={templates}
            holidays={holidays}
            onUseTemplate={(tpl) => {
              handleLoadTemplate(tpl);
              setActiveTab('editor');
            }}
            onDuplicateTemplate={handleDuplicateTemplate}
          />
        )}

        {activeTab === 'editor' && (
          <>
            {/* Desktop Left Sidebar */}
            <div className="hidden md:flex h-full">
              <LeftSidebar
                activeTab={leftTab}
                onTabChange={setLeftTab}
                templates={templates}
                holidays={holidays}
                projects={projects}
                elements={activeElements}
                selectedId={selectedId}
                onSelectElement={setSelectedId}
                onLoadTemplate={handleLoadTemplate}
                onDuplicateTemplate={handleDuplicateTemplate}
                onDeleteTemplate={handleDeleteTemplate}
                onLoadProject={handleLoadProject}
                onAddText={handleAddText}
                onAddTextPreset={handleAddTextPreset}
                onAddShape={handleAddShape}
                onAddFrame={handleAddFrame}
                onAddImage={handleAddImage}
                onOpenSignatureModal={() => setSignatureOpen(true)}
                onAddQr={handleAddQr}
                onAddCalendar={handleAddCalendar}
                onAddTable={handleAddTable}
                onMoveLayer={handleMoveLayer}
                onToggleLayerProp={handleToggleLayerProp}
                onDuplicateElement={handleDuplicateElement}
                onRenameElement={handleRenameElement}
                onDeleteElement={handleDeleteElement}
                onError={(msg) => notify(msg, true)}
              />
            </div>

            {/* Interactive Canvas Viewport */}
            <div className="flex-1 min-w-0 h-full">
              <CanvasEditor
                doc={doc}
                side={activeSide}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onUpdateElement={handleUpdateElement}
                zoom={zoom}
                onZoomChange={setZoom}
                snapToGrid={snapToGrid}
                showBleed={showBleed}
                showSafeArea={showSafeArea}
                holidays={holidays}
              />
            </div>

            {/* Desktop Right Properties Panel */}
            <div className="hidden md:flex h-full">
              <PropertiesPanel
                doc={doc}
                side={activeSide}
                selected={selectedElement}
                onUpdateSpec={(patch) =>
                  commitDoc((prev) => {
                    const nextSpec = { ...prev.spec, ...patch };
                    if (patch.backgroundColor && prev.slides && prev.slides.length > 0) {
                      const idx = Math.min(activeSlideIdx, prev.slides.length - 1);
                      return {
                        ...prev,
                        spec: nextSpec,
                        slides: prev.slides.map((sl, i) =>
                          i === idx ? { ...sl, backgroundColor: patch.backgroundColor } : sl
                        ),
                      };
                    }
                    return { ...prev, spec: nextSpec };
                  }, true)
                }
                onUpdateBackBackground={handleUpdateBackBackground}
                onToggleDoubleSided={handleToggleDoubleSided}
                onCopyFrontToBack={handleCopyFrontToBack}
                onSwapSides={handleSwapSides}
                onApplyBackPreset={handleApplyBackPreset}
                onApplyPreset={handleApplyPreset}
                onUpdateElement={handleUpdateElement}
                onReorderZ={handleReorderZ}
                onDuplicateElement={handleDuplicateElement}
                onDeleteElement={handleDeleteElement}
                onOpenHolidayModal={() => setHolidayOpen(true)}
              />
            </div>
          </>
        )}

        {activeTab === 'bulk' && (
          <BulkPrintView
            doc={doc}
            projectName={projectName}
            holidays={holidays}
            isAuthenticated={auth.mode === 'authenticated'}
            onRequestLogin={() => {
              setAuthModalTab('account');
              setAuthModalOpen(true);
            }}
            onOpenPortalWithCode={(code) => {
              setPortalCode(code);
              setActiveTab('portal');
            }}
            onNotify={notify}
          />
        )}

        {activeTab === 'portal' && (
          <VerifyPortalView
            initialCode={portalCode}
            holidays={holidays}
            onNotify={notify}
          />
        )}
      </main>

      {/* Mobile Bottom Toolbar (Capacitor Android APK ergonomic navigation) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-[#FAF8F4] border-t border-[#D8D2C7] grid grid-cols-5 items-center pb-safe">
        <button
          onClick={() => {
            setMobileSheet('none');
            setActiveTab('gallery');
          }}
          className={`flex flex-col items-center justify-center h-full text-[10px] font-medium ${
            activeTab === 'gallery' ? 'text-[#1F4E46]' : 'text-[#5C5A54]'
          }`}
        >
          <LayoutGrid className="w-4 h-4 mb-0.5" strokeWidth={1.5} />
          Galeri
        </button>
        <button
          onClick={() => {
            setActiveTab('editor');
            setLeftTab('elements');
            setMobileSheet(mobileSheet === 'elements' ? 'none' : 'elements');
          }}
          className={`flex flex-col items-center justify-center h-full text-[10px] font-medium ${
            mobileSheet === 'elements' ? 'text-[#1F4E46]' : 'text-[#5C5A54]'
          }`}
        >
          <PlusSquare className="w-4 h-4 mb-0.5" strokeWidth={1.5} />
          Elemen
        </button>
        <button
          onClick={() => {
            setActiveTab('editor');
            setLeftTab('layers');
            setMobileSheet(mobileSheet === 'layers' ? 'none' : 'layers');
          }}
          className={`flex flex-col items-center justify-center h-full text-[10px] font-medium ${
            mobileSheet === 'layers' ? 'text-[#1F4E46]' : 'text-[#5C5A54]'
          }`}
        >
          <Layers className="w-4 h-4 mb-0.5" strokeWidth={1.5} />
          Layers
        </button>
        <button
          onClick={() => {
            setActiveTab('editor');
            setMobileSheet(mobileSheet === 'properties' ? 'none' : 'properties');
          }}
          className={`flex flex-col items-center justify-center h-full text-[10px] font-medium ${
            mobileSheet === 'properties' ? 'text-[#1F4E46]' : 'text-[#5C5A54]'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4 mb-0.5" strokeWidth={1.5} />
          Properti
        </button>
        <button
          onClick={() => {
            setMobileSheet('none');
            setActiveTab('bulk');
          }}
          className={`flex flex-col items-center justify-center h-full text-[10px] font-medium ${
            activeTab === 'bulk' ? 'text-[#B84A39]' : 'text-[#5C5A54]'
          }`}
        >
          <Printer className="w-4 h-4 mb-0.5" strokeWidth={1.5} />
          Massal
        </button>
      </nav>

      {/* Mobile Bottom Sheet Drawer */}
      {mobileSheet !== 'none' && (
        <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end bg-[#1B1B18]/40">
          <div className="h-[72vh] bg-[#FAF8F4] border-t border-[#D8D2C7] flex flex-col">
            <div className="px-4 py-2.5 border-b border-[#D8D2C7] flex items-center justify-between bg-[#F3EFE8]">
              <span className="text-xs font-semibold text-[#1B1B18]">
                {mobileSheet === 'properties'
                  ? 'Properti Elemen'
                  : mobileSheet === 'layers'
                    ? 'Susunan Layers'
                    : 'Tambah Elemen & Template'}
              </span>
              <button
                onClick={() => setMobileSheet('none')}
                className="p-1 text-[#5C5A54]"
                aria-label="Tutup panel"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              {mobileSheet === 'properties' ? (
                <PropertiesPanel
                  doc={doc}
                  side={activeSide}
                  selected={selectedElement}
                  onUpdateSpec={(patch) =>
                    commitDoc((prev) => {
                      const nextSpec = { ...prev.spec, ...patch };
                      if (patch.backgroundColor && prev.slides && prev.slides.length > 0) {
                        const idx = Math.min(activeSlideIdx, prev.slides.length - 1);
                        return {
                          ...prev,
                          spec: nextSpec,
                          slides: prev.slides.map((sl, i) =>
                            i === idx ? { ...sl, backgroundColor: patch.backgroundColor } : sl
                          ),
                        };
                      }
                      return { ...prev, spec: nextSpec };
                    }, true)
                  }
                  onUpdateBackBackground={handleUpdateBackBackground}
                  onToggleDoubleSided={handleToggleDoubleSided}
                  onCopyFrontToBack={handleCopyFrontToBack}
                  onSwapSides={handleSwapSides}
                  onApplyBackPreset={handleApplyBackPreset}
                  onApplyPreset={handleApplyPreset}
                  onUpdateElement={handleUpdateElement}
                  onReorderZ={handleReorderZ}
                  onDuplicateElement={handleDuplicateElement}
                  onDeleteElement={handleDeleteElement}
                  onOpenHolidayModal={() => setHolidayOpen(true)}
                />
              ) : (
                <LeftSidebar
                  activeTab={mobileSheet === 'layers' ? 'layers' : leftTab}
                  onTabChange={setLeftTab}
                  templates={templates}
                  holidays={holidays}
                  projects={projects}
                  elements={activeElements}
                  selectedId={selectedId}
                  onSelectElement={setSelectedId}
                  onLoadTemplate={handleLoadTemplate}
                  onDuplicateTemplate={handleDuplicateTemplate}
                  onDeleteTemplate={handleDeleteTemplate}
                  onLoadProject={handleLoadProject}
                  onAddText={handleAddText}
                  onAddTextPreset={handleAddTextPreset}
                  onAddShape={handleAddShape}
                  onAddFrame={handleAddFrame}
                  onAddImage={handleAddImage}
                  onOpenSignatureModal={() => {
                    setMobileSheet('none');
                    setSignatureOpen(true);
                  }}
                  onAddQr={handleAddQr}
                  onAddCalendar={handleAddCalendar}
                  onAddTable={handleAddTable}
                  onMoveLayer={handleMoveLayer}
                  onToggleLayerProp={handleToggleLayerProp}
                  onDuplicateElement={handleDuplicateElement}
                  onRenameElement={handleRenameElement}
                  onDeleteElement={handleDeleteElement}
                  onError={(msg) => notify(msg, true)}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <SignatureModal
        open={signatureOpen}
        onClose={() => setSignatureOpen(false)}
        onConfirm={handleAddSignature}
      />

      <CalendarHolidayModal
        open={holidayOpen}
        onClose={() => setHolidayOpen(false)}
        holidays={holidays}
        onAdd={handleAddHoliday}
        onDelete={handleDeleteHoliday}
      />

      <QuickEditTextModal
        open={quickEditOpen}
        doc={doc}
        side={activeSide}
        onSideChange={(s) => {
          setActiveSide(s);
          setSelectedId(null);
        }}
        onUpdateText={handleQuickEditText}
        onFillSampleName={handleFillSampleName}
        onRestoreVariables={handleRestoreVariables}
        onSelectOnCanvas={(id) => setSelectedId(id)}
        onClose={() => setQuickEditOpen(false)}
      />

      <PrintPreviewModal
        open={previewOpen}
        doc={getFlushedDoc(doc)}
        projectName={projectName}
        initialSide={activeSide}
        holidays={holidays}
        onExportPdf={() => void handleQuickExport('pdf')}
        onExportPng={() => void handleQuickExport('png')}
        onExportJpg={() => void handleQuickExport('jpg')}
        onClose={() => setPreviewOpen(false)}
      />

      <AuthModal
        open={authModalOpen}
        initialTab={authModalTab}
        auth={auth}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={(token, user) => {
          setAuthToken(token);
          setAuth((prev) => ({
            ...prev,
            mode: 'authenticated',
            token,
            user,
            needsSetup: false,
          }));
          notify(`Masuk sebagai ${user.displayName}. Sinkronisasi SQLite aktif.`);
        }}
        onLogout={() => {
          setAuthToken(null);
          setAuth((prev) => ({ ...prev, mode: 'local', token: null, user: null }));
          notify('Beralih ke mode akses cepat lokal.');
        }}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-16 md:bottom-5 left-1/2 -translate-x-1/2 z-[60] px-4 py-2 text-xs font-medium shadow-lg border ${
            toast.isError
              ? 'bg-[#B84A39] text-[#FAF8F4] border-[#9c3d2f]'
              : 'bg-[#1B1B18] text-[#FAF8F4] border-[#1B1B18]'
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
