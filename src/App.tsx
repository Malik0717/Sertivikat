import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignCenterHorizontal,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Bold,
  Bookmark,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsDown,
  ChevronsUp,
  Circle,
  Columns3,
  Copy,
  CopyPlus,
  Crop,
  Download,
  Eraser,
  Eye,
  EyeOff,
  Frame,
  Grid,
  Image as ImageIcon,
  Italic,
  Layers,
  LayoutGrid,
  Loader2,
  Lock,
  Maximize2,
  Minus,
  Palette,
  PenTool,
  Plus,
  PlusSquare,
  Printer,
  QrCode,
  Redo2,
  Ruler,
  Save,
  Scissors,
  SlidersHorizontal,
  Smartphone,
  Square,
  Stamp,
  Table2,
  Trash2,
  Type,
  Underline,
  Undo2,
  Unlock,
  Upload,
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
  TableConfig,
  TemplateRecord,
} from './types/studio';
import { SEED_TEMPLATES } from './data/seedTemplates';
import { buildMatchingBackSide } from './lib/backSideBuilder';
import { RICH_PALETTES } from './lib/artworkLibrary';
import { DEFAULT_INDONESIAN_HOLIDAYS } from './lib/calendar';
import {
  CALENDAR_VARIANT_LABELS,
  DOCUMENT_FONTS,
  DOCUMENT_PRESETS,
  DYNAMIC_VARIABLES,
  formatDimension,
  TEXT_STYLE_PRESETS,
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
import { ExcelTableModal } from './components/ExcelTableModal';
import { RemoveBgModal } from './components/RemoveBgModal';
import { StampWatermarkModal } from './components/StampWatermarkModal';
import { ImageCropFilterModal } from './components/ImageCropFilterModal';
import { StudioHeader } from './components/StudioHeader';
import { SlideBar } from './components/SlideBar';
import { MobileBottomBar } from './components/MobileBottomBar';
import { useAuth } from './hooks/useAuth';
import {
  cloneStudioDoc as cloneDoc,
  MAX_EDITOR_HISTORY as MAX_HISTORY,
  useEditorHistory,
} from './hooks/useEditorHistory';

function makeElId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('gallery');
  const [leftTab, setLeftTab] = useState<LeftPanelTab>('templates');
  const [mobileSheet, setMobileSheet] = useState<MobileSheet>('none');

  const [templates, setTemplates] = useState<TemplateRecord[]>(SEED_TEMPLATES);
  const [galleryRefreshKey, setGalleryRefreshKey] = useState(0);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [holidays, setHolidays] = useState<HolidayRecord[]>(DEFAULT_INDONESIAN_HOLIDAYS);

  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [projectName, setProjectName] = useState<string>(SEED_TEMPLATES[0].name);
  const {
    doc,
    setDoc,
    past,
    setPast,
    future,
    setFuture,
    commitDoc,
    undo: handleUndo,
    redo: handleRedo,
  } = useEditorHistory(SEED_TEMPLATES[0].doc);
  const [activeSide, setActiveSide] = useState<ActiveSide>('front');
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Canvas view aids
  const [zoom, setZoom] = useState(0.75);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [showBleed, setShowBleed] = useState(true);
  const [showSafeArea, setShowSafeArea] = useState(false);
  const [showRulers, setShowRulers] = useState(true);

  // Modals & notifications
  const [signatureOpen, setSignatureOpen] = useState(false);
  const [holidayOpen, setHolidayOpen] = useState(false);
  const [quickEditOpen, setQuickEditOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [layerMenuOpen, setLayerMenuOpen] = useState(false);
  const [textModelMenuOpen, setTextModelMenuOpen] = useState(false);
  const [deleteMenuOpen, setDeleteMenuOpen] = useState(false);
  const [uploadMenuOpen, setUploadMenuOpen] = useState(false);
  const [topUploading, setTopUploading] = useState(false);
  const [deleteMenuFilter, setDeleteMenuFilter] = useState<
    'all' | 'text' | 'media' | 'shape' | 'other'
  >('all');
  const [deleteMenuQuery, setDeleteMenuQuery] = useState('');
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const [excelModalState, setExcelModalState] = useState<{
    open: boolean;
    editingElementId: string | null;
    editingElementName: string | null;
    initialConfig: TableConfig | null;
    initialMode: 'grid' | 'columns';
  }>({
    open: false,
    editingElementId: null,
    editingElementName: null,
    initialConfig: null,
    initialMode: 'grid',
  });
  const [removeBgTargetId, setRemoveBgTargetId] = useState<string | null>(null);
  const [cropFilterTargetId, setCropFilterTargetId] = useState<string | null>(null);
  const [stampModalState, setStampModalState] = useState<{
    open: boolean;
    tab: 'stamp' | 'watermark';
  }>({ open: false, tab: 'stamp' });
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'account' | 'apk'>('account');
  const [portalCode, setPortalCode] = useState('');
  const [toast, setToast] = useState<{ msg: string; isError?: boolean } | null>(null);

  const { auth, applyAuthStatus, handleAuthSuccess, handleLogout } = useAuth();

  const exportMenuRef = useRef<HTMLDivElement>(null);
  const themeMenuRef = useRef<HTMLDivElement>(null);
  const layerMenuRef = useRef<HTMLDivElement>(null);
  const textModelMenuRef = useRef<HTMLDivElement>(null);
  const deleteMenuRef = useRef<HTMLDivElement>(null);
  const uploadMenuRef = useRef<HTMLDivElement>(null);
  const topUploadNormalRef = useRef<HTMLInputElement>(null);
  const topUploadBgRef = useRef<HTMLInputElement>(null);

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
      applyAuthStatus(authStatus);
      if (tplList.length > 0) setTemplates(tplList);
      setProjects(prjList);
      if (holList.length > 0) setHolidays(holList);
    };
    void bootstrap();
  }, [applyAuthStatus]);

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

  // Close layer shortcut menu when clicking outside
  useEffect(() => {
    if (!layerMenuOpen) return;
    const handler = (e: MouseEvent) => {
      if (layerMenuRef.current && !layerMenuRef.current.contains(e.target as Node)) {
        setLayerMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [layerMenuOpen]);

  // Close text model shortcut menu when clicking outside
  useEffect(() => {
    if (!textModelMenuOpen) return;
    const handler = (e: MouseEvent) => {
      if (textModelMenuRef.current && !textModelMenuRef.current.contains(e.target as Node)) {
        setTextModelMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [textModelMenuOpen]);

  // Close delete shortcut menu when clicking outside
  useEffect(() => {
    if (!deleteMenuOpen) {
      setConfirmBulkDelete(false);
      return;
    }
    const handler = (e: MouseEvent) => {
      if (deleteMenuRef.current && !deleteMenuRef.current.contains(e.target as Node)) {
        setDeleteMenuOpen(false);
        setConfirmBulkDelete(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [deleteMenuOpen]);

  // Close upload shortcut menu when clicking outside
  useEffect(() => {
    if (!uploadMenuOpen) return;
    const handler = (e: MouseEvent) => {
      if (uploadMenuRef.current && !uploadMenuRef.current.contains(e.target as Node)) {
        setUploadMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [uploadMenuOpen]);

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

  const handleBulkDeleteIds = useCallback(
    (ids: string[], label: string) => {
      if (ids.length === 0) return;
      const idSet = new Set(ids);
      commitDoc(
        (prev) =>
          updateSideElements(prev, activeSide, (els) => els.filter((el) => !idSet.has(el.id))),
        true
      );
      setSelectedId((prev) => (prev && idSet.has(prev) ? null : prev));
      setConfirmBulkDelete(false);
      notify(`${ids.length} ${label} dihapus (Ctrl+Z untuk batalkan).`);
    },
    [commitDoc, updateSideElements, activeSide, notify]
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

  const handleTopMenuUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    asBackground: boolean
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setTopUploading(true);
    try {
      const url = await studioApi.uploadImage(file);
      handleAddImage(url, asBackground);
      notify(
        asBackground
          ? 'Gambar background penuh berhasil diunggah.'
          : 'Gambar / logo berhasil diunggah ke kanvas.'
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal mengunggah gambar.', true);
    } finally {
      setTopUploading(false);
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
        const matched = buildMatchingBackSide(prev, (p) => makeElId(p), projectName, 2027);
        return {
          ...prev,
          doubleSided: true,
          backBackgroundColor: matched.backBackgroundColor,
          backElements: matched.backElements,
        };
      }, true);
      notify('Mode 2 sisi aktif. Model belakang disamakan dengan depan dengan isi berbeda.');
    } else {
      commitDoc((prev) => ({ ...prev, doubleSided: false }), true);
      setActiveSide('front');
      setSelectedId(null);
      notify('Mode satu sisi aktif.');
    }
  };

  const handleDeleteBackSide = () => {
    commitDoc(
      (prev) => ({
        ...prev,
        doubleSided: false,
        backBackgroundColor: undefined,
        backElements: undefined,
      }),
      true
    );
    setActiveSide('front');
    setSelectedId(null);
    notify('Sisi belakang dihapus. Sekarang hanya sisi depan (1 sisi).');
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
      const matched = buildMatchingBackSide(prev, (p) => makeElId(p), projectName, 2027);
      return {
        ...prev,
        doubleSided: true,
        backBackgroundColor: matched.backBackgroundColor,
        backElements: matched.backElements,
      };
    }, true);
    setActiveSide('back');
    setSelectedId(null);
    notify('Desain belakang dibuat senada dengan depan.');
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

  const handleOpenExcelTableNew = useCallback((mode: 'grid' | 'columns' = 'grid') => {
    setLayerMenuOpen(false);
    setExcelModalState({
      open: true,
      editingElementId: null,
      editingElementName: null,
      initialConfig: null,
      initialMode: mode,
    });
  }, []);

  const handleOpenExcelTableEdit = useCallback((el: StudioElement) => {
    if (el.type !== 'table' || !el.tableConfig) return;
    setExcelModalState({
      open: true,
      editingElementId: el.id,
      editingElementName: el.name,
      initialConfig: JSON.parse(JSON.stringify(el.tableConfig)) as TableConfig,
      initialMode: el.tableConfig.mode,
    });
  }, []);

  const handleOpenExcelTableById = useCallback(
    (id: string) => {
      const target = activeElements.find((e) => e.id === id);
      if (target) handleOpenExcelTableEdit(target);
    },
    [activeElements, handleOpenExcelTableEdit]
  );

  const handleConfirmExcelTables = useCallback(
    (
      sheets: { name: string; config: TableConfig }[],
      editingElementId?: string | null
    ) => {
      if (sheets.length === 0) {
        setExcelModalState((prev) => ({ ...prev, open: false }));
        return;
      }

      let firstIdxForNew = 0;
      if (editingElementId) {
        const first = sheets[0];
        handleUpdateElement(
          editingElementId,
          { name: first.name, tableConfig: first.config },
          true
        );
        firstIdxForNew = 1;
      }

      const toAdd = sheets.slice(firstIdxForNew);
      if (toAdd.length > 0) {
        const pad = Math.max(8, doc.spec.widthMm * 0.08);
        const w = Number((doc.spec.widthMm - pad * 2).toFixed(1));
        const newElements: StudioElement[] = toAdd.map((sh, i) => {
          const isCols = sh.config.mode === 'columns';
          const rowCount = isCols ? 3 : Math.max(2, sh.config.rows.length + (sh.config.showHeader !== false ? 1 : 0));
          const suggestedH = isCols
            ? doc.spec.heightMm * 0.24
            : Math.min(doc.spec.heightMm * 0.55, Math.max(doc.spec.heightMm * 0.16, rowCount * 7.5));
          const h = Number(suggestedH.toFixed(1));
          const offsetY = i * 10;
          const baseY = Math.max(6, (doc.spec.heightMm - h) / 2 + offsetY);
          const clampedY = Math.min(Math.max(4, baseY), Math.max(4, doc.spec.heightMm - h - 4));
          return {
            id: makeElId('tbl'),
            type: 'table',
            name: sh.name || (isCols ? 'Kotak Kolom' : 'Tabel Excel'),
            x: Number(pad.toFixed(1)),
            y: Number(clampedY.toFixed(1)),
            width: w,
            height: h,
            rotation: 0,
            opacity: 1,
            visible: true,
            locked: false,
            tableConfig: sh.config,
          };
        });

        commitDoc(
          (prev) =>
            updateSideElements(prev, activeSide, (els) => [...els, ...newElements]),
          true
        );
        setSelectedId(newElements[newElements.length - 1].id);
      }

      setExcelModalState((prev) => ({ ...prev, open: false }));
      notify(
        editingElementId
          ? toAdd.length > 0
            ? `Tabel diperbarui & ${toAdd.length} tabel baru ditambahkan.`
            : 'Perubahan tabel Excel disimpan.'
          : sheets.length > 1
            ? `${sheets.length} tabel Excel berhasil dimasukkan ke kanvas.`
            : `Tabel "${sheets[0].name}" dimasukkan ke kanvas.`
      );
    },
    [activeSide, commitDoc, doc.spec.heightMm, doc.spec.widthMm, handleUpdateElement, notify, updateSideElements]
  );

  const handleApplyOrInsertTextPreset = useCallback(
    (preset: TextStylePreset, forceInsert = false) => {
      setTextModelMenuOpen(false);
      if (!forceInsert && selectedElement && selectedElement.type === 'text') {
        handleUpdateElement(
          selectedElement.id,
          {
            fontFamily: preset.fontFamily,
            fontSize: Math.round(
              preset.fontSize * Math.min(1.4, Math.max(0.85, doc.spec.widthMm / 210))
            ),
            fontWeight: preset.fontWeight,
            fontStyle: preset.fontStyle,
            underline: Boolean(preset.underline),
            letterSpacing: preset.letterSpacing,
            lineHeight: preset.lineHeight,
            textAlign: preset.textAlign,
            color: preset.color,
          },
          true
        );
        notify(`Model teks "${preset.label}" diterapkan ke teks terpilih.`);
      } else {
        handleAddTextPreset(preset);
      }
    },
    [doc.spec.widthMm, handleAddTextPreset, handleUpdateElement, notify, selectedElement]
  );

  const handleTopBarImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    asBackground: boolean
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setLayerMenuOpen(false);
    try {
      const url = await studioApi.uploadImage(file);
      handleAddImage(url, asBackground);
      notify(asBackground ? 'Foto latar berhasil ditambahkan.' : 'Gambar berhasil ditambahkan.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal mengunggah gambar.', true);
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#E8E4DC] text-[#1B1B18]">
      <StudioHeader
        activeTab={activeTab}
        onTabChange={setActiveTab}
        exportMenuOpen={exportMenuOpen}
        onToggleExportMenu={() => setExportMenuOpen((v) => !v)}
        onCloseExportMenu={() => setExportMenuOpen(false)}
        exportMenuRef={exportMenuRef}
        calendarSlideCount={calendarSlides.length}
        docSlideCount={docSlides.length}
        onOpenQuickEdit={() => setQuickEditOpen(true)}
        onOpenPreview={() => setPreviewOpen(true)}
        onQuickExport={(format) => handleQuickExport(format)}
        onExportCalendarZip={(format) => void handleExportCalendarZip(format)}
        onExportDocSlidesZip={(format) => void handleExportDocSlidesZip(format)}
      />

      {/* Secondary Studio Toolbar (Editor only) — organized into clean segmented groups */}
      {activeTab === 'editor' && (
        <div className="relative z-20 shrink-0 bg-[#F3EFE8] border-b border-[#D8D2C7] px-3 md:px-4 py-1.5 flex flex-wrap items-center justify-between gap-2">
          {/* Left Cluster: Dokumen & Aksi Cepat */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 min-w-0 max-w-full">
            <div className="flex items-center border border-[#D8D2C7] bg-white h-7 divide-x divide-[#E4DED4] min-w-0">
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                aria-label="Nama proyek"
                className="px-2.5 h-full text-xs font-medium bg-white text-[#1B1B18] w-32 sm:w-40 md:w-44 min-w-[104px] truncate focus:outline-none focus:bg-[#FAF8F4]"
              />
              <button
                onClick={handleSaveProject}
                className="h-full flex items-center gap-1 px-2.5 text-xs font-medium bg-[#1F4E46] text-[#FAF8F4] hover:bg-[#173c36] whitespace-nowrap shrink-0 transition-colors"
                title="Simpan desain"
              >
                <Save className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
                Simpan
              </button>
              <button
                onClick={handleDuplicateCurrentDoc}
                className="h-full px-2 text-[#5C5A54] hover:text-[#1F4E46] hover:bg-[#FAF8F4] shrink-0 transition-colors"
                title="Salin / Duplikasi desain untuk nama lain"
                aria-label="Duplikasi desain"
              >
                <CopyPlus className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex items-center border border-[#D8D2C7] bg-white h-7 divide-x divide-[#E4DED4] shrink-0">
              <button
                onClick={() => setQuickEditOpen(true)}
                className="h-full flex items-center gap-1 px-2.5 text-[11.5px] font-semibold text-[#1F4E46] hover:bg-[#1F4E46] hover:text-[#FAF8F4] transition-colors whitespace-nowrap shrink-0"
                title="Jalan pintas ganti nama & semua teks di dokumen"
              >
                <Type className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
                Isi Cepat
              </button>
              <button
                onClick={() => setPreviewOpen(true)}
                className="h-full flex items-center gap-1 px-2 text-[11.5px] font-medium text-[#1B1B18] hover:bg-[#FAF8F4] whitespace-nowrap shrink-0 transition-colors"
                title="Pratinjau hasil cetak bersih tanpa garis bantu"
              >
                <Eye className="w-3.5 h-3.5 shrink-0 text-[#5C5A54]" strokeWidth={1.5} />
                <span className="hidden lg:inline">Pratinjau</span>
              </button>
            </div>

            {doc.doubleSided ? (
              <div className="flex items-center border border-[#D8D2C7] bg-white h-7 divide-x divide-[#E4DED4] shrink-0">
                <button
                  onClick={() => {
                    setActiveSide('front');
                    setSelectedId(null);
                  }}
                  className={`h-full px-2.5 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    activeSide === 'front'
                      ? 'bg-[#1F4E46] text-[#FAF8F4]'
                      : 'text-[#5C5A54] hover:text-[#1B1B18] hover:bg-[#FAF8F4]'
                  }`}
                >
                  Depan
                </button>
                <button
                  onClick={() => {
                    setActiveSide('back');
                    setSelectedId(null);
                  }}
                  className={`h-full px-2.5 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    activeSide === 'back'
                      ? 'bg-[#1F4E46] text-[#FAF8F4]'
                      : 'text-[#5C5A54] hover:text-[#1B1B18] hover:bg-[#FAF8F4]'
                  }`}
                >
                  Belakang
                </button>
                <button
                  onClick={handleDeleteBackSide}
                  className="h-full px-2 text-[#B84A39] hover:bg-[#B84A39]/10 whitespace-nowrap shrink-0 transition-colors flex items-center"
                  title="Hapus sisi belakang (hanya sisi depan)"
                  aria-label="Hapus sisi belakang"
                >
                  <Trash2 className="w-3 h-3" strokeWidth={1.65} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  handleToggleDoubleSided(true);
                  setActiveSide('back');
                  setSelectedId(null);
                }}
                className="h-7 px-2.5 text-[11px] font-medium bg-white border border-[#D8D2C7] text-[#1F4E46] hover:border-[#1F4E46] whitespace-nowrap shrink-0 transition-colors"
                title="Aktifkan desain bolak-balik (2 sisi)"
              >
                + 2 Sisi
              </button>
            )}
          </div>

          {/* Right Cluster: Ukuran, Tema, Riwayat, Panduan Cetak, Zoom & Akun */}
          <div className="flex items-center gap-1.5 max-w-full overflow-x-auto sm:overflow-visible studio-scroll shrink-0">
            {/* Group: Desain Cepat */}
            <div className="flex items-center border border-[#D8D2C7] bg-white h-7 divide-x divide-[#E4DED4] shrink-0">
              <select
                value={doc.spec.presetId}
                onChange={(e) => handleApplyPreset(e.target.value)}
                aria-label="Ganti ukuran cepat"
                title="Ganti ukuran kertas / banner cepat"
                className="hidden xl:block h-full px-2 text-[11px] bg-white text-[#1B1B18] max-w-[132px] focus:outline-none focus:bg-[#FAF8F4] shrink-0"
              >
                {DOCUMENT_PRESETS.filter((p) => p.category === doc.spec.category).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <div className="relative h-full shrink-0" ref={themeMenuRef}>
                <button
                  onClick={() => setThemeMenuOpen((v) => !v)}
                  className={`h-full px-2 flex items-center justify-center transition-colors ${
                    themeMenuOpen ? 'bg-[#1F4E46]/10' : 'hover:bg-[#FAF8F4]'
                  }`}
                  title="Ganti tema warna cepat"
                  aria-label="Ganti tema warna"
                >
                  <Palette className="w-3.5 h-3.5 text-[#1F4E46]" strokeWidth={1.6} />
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
                className="h-full px-2 text-[#1B1B18] hover:bg-[#FAF8F4] shrink-0 transition-colors"
                title="Rata tengah horizontal elemen terpilih"
                aria-label="Rata tengah horizontal"
              >
                <AlignCenterHorizontal className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            </div>

            {/* Group: Riwayat */}
            <div className="flex items-center border border-[#D8D2C7] bg-white h-7 divide-x divide-[#E4DED4] shrink-0">
              <button
                onClick={handleUndo}
                disabled={past.length === 0}
                className="h-full px-2 text-[#1B1B18] hover:bg-[#FAF8F4] disabled:opacity-30 shrink-0 transition-colors"
                title="Undo (Ctrl+Z)"
              >
                <Undo2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
              <button
                onClick={handleRedo}
                disabled={future.length === 0}
                className="h-full px-2 text-[#1B1B18] hover:bg-[#FAF8F4] disabled:opacity-30 shrink-0 transition-colors"
                title="Redo (Ctrl+Y)"
              >
                <Redo2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            </div>

            {/* Group: Garis Bantu Cetak */}
            <div className="flex items-center border border-[#D8D2C7] bg-white h-7 divide-x divide-[#E4DED4] shrink-0">
              <button
                onClick={() => setSnapToGrid((v) => !v)}
                className={`h-full px-2 shrink-0 transition-colors ${
                  snapToGrid
                    ? 'bg-[#1F4E46] text-[#FAF8F4]'
                    : 'text-[#5C5A54] hover:bg-[#FAF8F4] hover:text-[#1B1B18]'
                }`}
                title="Snap ke Grid"
              >
                <Grid className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
              <button
                onClick={() => setShowBleed((v) => !v)}
                className={`h-full px-2 shrink-0 transition-colors ${
                  showBleed
                    ? 'bg-[#B84A39] text-[#FAF8F4]'
                    : 'text-[#5C5A54] hover:bg-[#FAF8F4] hover:text-[#1B1B18]'
                }`}
                title={`Bleed Margin ${doc.spec.bleedMm} mm`}
              >
                <Scissors className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
              <button
                onClick={() => setShowSafeArea((v) => !v)}
                className={`h-full px-2 shrink-0 transition-colors ${
                  showSafeArea
                    ? 'bg-[#1F4E46] text-[#FAF8F4]'
                    : 'text-[#5C5A54] hover:bg-[#FAF8F4] hover:text-[#1B1B18]'
                }`}
                title="Batas Area Aman"
              >
                <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
              <button
                onClick={() => setShowRulers((v) => !v)}
                className={`h-full px-2 shrink-0 transition-colors ${
                  showRulers
                    ? 'bg-[#1F4E46] text-[#FAF8F4]'
                    : 'text-[#5C5A54] hover:bg-[#FAF8F4] hover:text-[#1B1B18]'
                }`}
                title="Penggaris mm/cm & Garis Panduan Pintar"
              >
                <Ruler className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            </div>

            {/* Group: Zoom */}
            <div className="flex items-center border border-[#D8D2C7] bg-white h-7 divide-x divide-[#E4DED4] shrink-0">
              <button
                onClick={() => setZoom((z) => Math.max(0.15, Number((z - 0.1).toFixed(2))))}
                className="h-full px-1.5 text-[#1B1B18] hover:bg-[#FAF8F4] shrink-0 transition-colors"
                title="Perkecil"
              >
                <ZoomOut className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
              <span className="px-1.5 text-[10.5px] font-mono tabular-nums w-11 text-center text-[#1B1B18] shrink-0 select-none">
                {Math.round(zoom * 100)}%
              </span>
              <button
                onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.1).toFixed(2))))}
                className="h-full px-1.5 text-[#1B1B18] hover:bg-[#FAF8F4] shrink-0 transition-colors"
                title="Perbesar"
              >
                <ZoomIn className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            </div>

            {/* Group: APK & Akun */}
            <div className="flex items-center border border-[#D8D2C7] bg-white h-7 divide-x divide-[#E4DED4] shrink-0">
              <button
                onClick={() => {
                  setAuthModalTab('apk');
                  setAuthModalOpen(true);
                }}
                className="hidden md:flex h-full items-center gap-1 px-2 text-[11px] text-[#5C5A54] hover:text-[#1B1B18] hover:bg-[#FAF8F4] whitespace-nowrap shrink-0 transition-colors"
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
                className="h-full flex items-center gap-1 px-2 text-[11px] text-[#1B1B18] hover:bg-[#FAF8F4] whitespace-nowrap shrink-0 transition-colors"
                title="Akun Admin / Mode Lokal"
              >
                <UserCircle2 className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.5} />
                {auth.mode === 'authenticated' ? auth.user?.username : 'Lokal'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top-Bar Quick Shortcuts: Fixed Main Menus | Contextual Tools | Right Layer Actions */}
      {activeTab === 'editor' && (
        <div className="relative z-20 shrink-0 bg-[#FAF8F4] border-b border-[#D8D2C7] px-3 md:px-4 py-1.5 flex flex-wrap items-center gap-2 text-[11px]">
          {/* Shortcut 1: Manual Layer Menu Dropdown */}
          <div className="relative shrink-0" ref={layerMenuRef}>
            <button
              type="button"
              onClick={() => {
                setLayerMenuOpen((v) => !v);
                setTextModelMenuOpen(false);
                setDeleteMenuOpen(false);
                setUploadMenuOpen(false);
              }}
              className="h-7 flex items-center gap-1 px-2.5 font-semibold bg-[#1F4E46] text-[#FAF8F4] hover:bg-[#173c36] whitespace-nowrap transition-colors"
              title="Jalan pintas semua menu Tambah Layer Manual"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
              Layer
              <ChevronDown className="w-3 h-3 opacity-80 shrink-0" strokeWidth={1.75} />
            </button>
            {layerMenuOpen && (
              <div className="absolute left-0 mt-1 w-72 bg-[#FAF8F4] border border-[#D8D2C7] shadow-xl p-2 z-50 space-y-2 max-h-[75vh] overflow-y-auto studio-scroll">
                <div className="flex items-center justify-between border-b border-[#E4DED4] pb-1">
                  <span className="text-[10px] font-semibold text-[#5C5A54] uppercase tracking-wider">
                    Tambah Layer Manual
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setLeftTab('layers');
                      setLayerMenuOpen(false);
                    }}
                    className="text-[10px] text-[#1F4E46] font-medium hover:underline"
                  >
                    Panel Layers ({activeElements.length})
                  </button>
                </div>

                {/* Text & Variables */}
                <div className="space-y-1">
                  <p className="text-[9.5px] font-semibold text-[#5C5A54] uppercase">Teks &amp; Variabel</p>
                  <div className="grid grid-cols-2 gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        handleAddText('heading');
                        setLayerMenuOpen(false);
                      }}
                      className="px-2 py-1.5 bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-left flex items-center gap-1.5"
                    >
                      <Type className="w-3 h-3 text-[#1F4E46]" strokeWidth={1.5} />
                      Judul Besar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleAddText('paragraph');
                        setLayerMenuOpen(false);
                      }}
                      className="px-2 py-1.5 bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-left flex items-center gap-1.5"
                    >
                      <Type className="w-3 h-3 text-[#5C5A54]" strokeWidth={1.5} />
                      Paragraf
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {DYNAMIC_VARIABLES.map((v) => (
                      <button
                        key={v.key}
                        type="button"
                        onClick={() => {
                          handleAddText('variable', v.token, v.label);
                          setLayerMenuOpen(false);
                        }}
                        className="px-1.5 py-1 text-[10px] font-mono bg-white border border-[#D8D2C7] hover:border-[#1F4E46] hover:text-[#1F4E46] truncate"
                        title={`Sisipkan ${v.label}`}
                      >
                        {v.token}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Media, Signature & QR */}
                <div className="space-y-1">
                  <p className="text-[9.5px] font-semibold text-[#5C5A54] uppercase">Gambar, TTD &amp; QR</p>
                  <div className="grid grid-cols-2 gap-1">
                    <label className="px-2 py-1.5 bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-left flex items-center gap-1.5 cursor-pointer">
                      <ImageIcon className="w-3 h-3 text-[#1F4E46]" strokeWidth={1.5} />
                      Gambar
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => void handleTopBarImageUpload(e, false)}
                      />
                    </label>
                    <label className="px-2 py-1.5 bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-left flex items-center gap-1.5 cursor-pointer">
                      <ImageIcon className="w-3 h-3 text-[#5C5A54]" strokeWidth={1.5} />
                      Foto Latar
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => void handleTopBarImageUpload(e, true)}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setLayerMenuOpen(false);
                        setSignatureOpen(true);
                      }}
                      className="px-2 py-1.5 bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-left flex items-center gap-1.5"
                    >
                      <PenTool className="w-3 h-3 text-[#1F4E46]" strokeWidth={1.5} />
                      Tanda Tangan
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleAddQr();
                        setLayerMenuOpen(false);
                      }}
                      className="px-2 py-1.5 bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-left flex items-center gap-1.5"
                    >
                      <QrCode className="w-3 h-3 text-[#1F4E46]" strokeWidth={1.5} />
                      QR Code
                    </button>
                  </div>
                </div>

                {/* Shapes & Frames */}
                <div className="space-y-1">
                  <p className="text-[9.5px] font-semibold text-[#5C5A54] uppercase">Bentuk &amp; Bingkai</p>
                  <div className="grid grid-cols-4 gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        handleAddShape('rect');
                        setLayerMenuOpen(false);
                      }}
                      className="py-1.5 px-1 bg-white border border-[#D8D2C7] hover:border-[#1F4E46] flex flex-col items-center gap-0.5 text-[10px]"
                    >
                      <Square className="w-3 h-3 text-[#1F4E46]" strokeWidth={1.5} />
                      Kotak
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleAddShape('circle');
                        setLayerMenuOpen(false);
                      }}
                      className="py-1.5 px-1 bg-white border border-[#D8D2C7] hover:border-[#1F4E46] flex flex-col items-center gap-0.5 text-[10px]"
                    >
                      <Circle className="w-3 h-3 text-[#1F4E46]" strokeWidth={1.5} />
                      Bulat
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleAddShape('line');
                        setLayerMenuOpen(false);
                      }}
                      className="py-1.5 px-1 bg-white border border-[#D8D2C7] hover:border-[#1F4E46] flex flex-col items-center gap-0.5 text-[10px]"
                    >
                      <Minus className="w-3 h-3 text-[#1F4E46]" strokeWidth={1.5} />
                      Garis
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleAddShape('ribbon');
                        setLayerMenuOpen(false);
                      }}
                      className="py-1.5 px-1 bg-white border border-[#D8D2C7] hover:border-[#1F4E46] flex flex-col items-center gap-0.5 text-[10px]"
                    >
                      <Bookmark className="w-3 h-3 text-[#B84A39]" strokeWidth={1.5} />
                      Pita
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {[
                      { id: 'classic-ornament' as const, label: 'Klasik' },
                      { id: 'minimal-double' as const, label: 'Ganda' },
                      { id: 'geometric-corners' as const, label: 'Geometris' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          handleAddFrame(f.id);
                          setLayerMenuOpen(false);
                        }}
                        className="px-1.5 py-1 bg-white border border-[#D8D2C7] hover:border-[#1F4E46] flex items-center justify-center gap-1 text-[10px]"
                      >
                        <Frame className="w-3 h-3 text-[#1F4E46]" strokeWidth={1.5} />
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tables & Calendar */}
                <div className="space-y-1">
                  <p className="text-[9.5px] font-semibold text-[#5C5A54] uppercase">Tabel, Kolom &amp; Kalender</p>
                  <div className="grid grid-cols-2 gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenExcelTableNew('grid')}
                      className="px-2 py-1.5 font-semibold bg-[#1F4E46] text-[#FAF8F4] hover:bg-[#173c36] flex items-center gap-1.5"
                    >
                      <Table2 className="w-3 h-3 shrink-0" strokeWidth={1.5} />
                      Tabel Excel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenExcelTableNew('columns')}
                      className="px-2 py-1.5 font-semibold bg-white border border-[#1F4E46] text-[#1F4E46] hover:bg-[#1F4E46]/5 flex items-center gap-1.5"
                    >
                      <Columns3 className="w-3 h-3 shrink-0" strokeWidth={1.5} />
                      Kotak Kolom
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleAddCalendar('desk');
                        setLayerMenuOpen(false);
                      }}
                      className="col-span-2 px-2 py-1.5 bg-white border border-[#D8D2C7] hover:border-[#1F4E46] flex items-center gap-1.5"
                    >
                      <Calendar className="w-3 h-3 text-[#B84A39]" strokeWidth={1.5} />
                      Tabel Kalender Duduk
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStampModalState({ open: true, tab: 'stamp' });
                        setLayerMenuOpen(false);
                      }}
                      className="px-2 py-1.5 bg-white border border-[#D8D2C7] hover:border-[#B84A39] text-[#B84A39] flex items-center gap-1.5 font-medium"
                    >
                      <Stamp className="w-3 h-3 shrink-0" strokeWidth={1.6} />
                      Stempel Digital
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStampModalState({ open: true, tab: 'watermark' });
                        setLayerMenuOpen(false);
                      }}
                      className="px-2 py-1.5 bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-[#1F4E46] flex items-center gap-1.5 font-medium"
                    >
                      <Layers className="w-3 h-3 shrink-0" strokeWidth={1.6} />
                      Watermark
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Shortcut 2: Model Pilihan Teks Dropdown */}
          <div className="relative shrink-0" ref={textModelMenuRef}>
            <button
              type="button"
              onClick={() => {
                setTextModelMenuOpen((v) => !v);
                setLayerMenuOpen(false);
                setDeleteMenuOpen(false);
                setUploadMenuOpen(false);
              }}
              className="h-7 flex items-center gap-1 px-2.5 font-medium bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-[#1B1B18] whitespace-nowrap transition-colors"
              title="Jalan pintas pilihan model gaya teks"
            >
              <Type className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.75} />
              Model Teks
              <ChevronDown className="w-3 h-3 text-[#5C5A54] shrink-0" strokeWidth={1.75} />
            </button>
            {textModelMenuOpen && (
              <div className="absolute left-0 mt-1 w-72 bg-[#FAF8F4] border border-[#D8D2C7] shadow-xl p-2 z-50 space-y-1.5 max-h-[75vh] overflow-y-auto studio-scroll">
                <div className="flex items-center justify-between border-b border-[#E4DED4] pb-1">
                  <span className="text-[10px] font-semibold text-[#5C5A54] uppercase tracking-wider">
                    {selectedElement?.type === 'text'
                      ? 'Terapkan / Sisipkan Model Teks'
                      : 'Pilih Model Teks Siap Pakai'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1 pb-1 border-b border-[#E4DED4]">
                  <button
                    type="button"
                    onClick={() => {
                      handleAddText('heading');
                      setTextModelMenuOpen(false);
                    }}
                    className="px-2 py-1 text-[11px] bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-left font-semibold"
                  >
                    + Judul Besar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleAddText('paragraph');
                      setTextModelMenuOpen(false);
                    }}
                    className="px-2 py-1 text-[11px] bg-white border border-[#D8D2C7] hover:border-[#1F4E46] text-left"
                  >
                    + Paragraf
                  </button>
                </div>
                <div className="space-y-1">
                  {TEXT_STYLE_PRESETS.map((tp) => (
                    <div
                      key={tp.id}
                      className="flex items-stretch bg-white border border-[#D8D2C7] hover:border-[#1F4E46] transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => handleApplyOrInsertTextPreset(tp, false)}
                        className="flex-1 min-w-0 px-2.5 py-1.5 text-left"
                        title={
                          selectedElement?.type === 'text'
                            ? `Terapkan gaya "${tp.label}" ke teks terpilih`
                            : `Sisipkan "${tp.label}"`
                        }
                      >
                        <div
                          className="truncate leading-tight"
                          style={{
                            fontFamily: tp.fontFamily,
                            fontWeight: tp.fontWeight,
                            fontStyle: tp.fontStyle,
                            fontSize: tp.id === 'script-name' ? 16 : 12.5,
                            color: tp.color,
                            letterSpacing: `${Math.min(0.12, (tp.letterSpacing || 0) / 1000)}em`,
                            textDecoration: tp.underline ? 'underline' : 'none',
                          }}
                        >
                          {tp.preview}
                        </div>
                        <div className="text-[9.5px] text-[#5C5A54] truncate">
                          {tp.label}
                          {selectedElement?.type === 'text' ? ' · Terapkan' : ''}
                        </div>
                      </button>
                      {selectedElement?.type === 'text' && (
                        <button
                          type="button"
                          onClick={() => handleApplyOrInsertTextPreset(tp, true)}
                          className="px-2 border-l border-[#E4DED4] text-[#1F4E46] hover:bg-[#1F4E46]/10 flex items-center"
                          title={`Sisipkan "${tp.label}" sebagai teks baru`}
                        >
                          <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Shortcut 3: Direct Excel-like Unlimited Table & Columns Button */}
          <button
            type="button"
            onClick={() =>
              selectedElement?.type === 'table'
                ? handleOpenExcelTableEdit(selectedElement)
                : handleOpenExcelTableNew('grid')
            }
            className={`h-7 flex items-center gap-1 px-2.5 font-medium border whitespace-nowrap shrink-0 transition-colors ${
              selectedElement?.type === 'table'
                ? 'bg-[#B84A39] text-[#FAF8F4] border-[#B84A39] hover:bg-[#9c3d2f]'
                : 'bg-white border-[#D8D2C7] text-[#1B1B18] hover:border-[#1F4E46]'
            }`}
            title="Buka editor tabel & kolom ala Excel (baris, kolom, dan jumlah tabel tak terbatas)"
          >
            <Table2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
            {selectedElement?.type === 'table' ? 'Edit Tabel Excel' : 'Tabel Excel'}
          </button>

          {/* Shortcut 3a: Stempel Digital & Watermark */}
          <button
            type="button"
            onClick={() => {
              setLayerMenuOpen(false);
              setTextModelMenuOpen(false);
              setDeleteMenuOpen(false);
              setUploadMenuOpen(false);
              setStampModalState({ open: true, tab: 'stamp' });
            }}
            className="h-7 flex items-center gap-1 px-2.5 font-medium border whitespace-nowrap shrink-0 bg-white border-[#D8D2C7] text-[#1B1B18] hover:border-[#1F4E46] transition-colors"
            title="Buat stempel digital atau watermark otomatis (tanpa AI)"
          >
            <Stamp className="w-3.5 h-3.5 shrink-0 text-[#B84A39]" strokeWidth={1.6} />
            Stempel
          </button>

          {/* Shortcut 3a-2: Direct Upload Split Button & Menu */}
          <div className="relative shrink-0 flex items-center" ref={uploadMenuRef}>
            <input
              ref={topUploadNormalRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => void handleTopMenuUpload(e, false)}
            />
            <input
              ref={topUploadBgRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => void handleTopMenuUpload(e, true)}
            />
            <div className="flex items-center h-7 border border-[#D8D2C7] bg-white divide-x divide-[#E4DED4]">
              <button
                type="button"
                disabled={topUploading}
                onClick={() => {
                  setLayerMenuOpen(false);
                  setTextModelMenuOpen(false);
                  setDeleteMenuOpen(false);
                  setUploadMenuOpen(false);
                  topUploadNormalRef.current?.click();
                }}
                className="h-full flex items-center gap-1 px-2.5 font-medium text-[#1B1B18] hover:bg-[#FAF8F4] hover:text-[#1F4E46] disabled:opacity-50 whitespace-nowrap transition-colors"
                title="Upload gambar atau logo langsung dari perangkat (JPG, JPEG, PNG, WEBP)"
              >
                {topUploading ? (
                  <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin text-[#1F4E46]" />
                ) : (
                  <Upload className="w-3.5 h-3.5 shrink-0 text-[#1F4E46]" strokeWidth={1.65} />
                )}
                {topUploading ? 'Mengunggah...' : 'Upload'}
              </button>
              <button
                type="button"
                disabled={topUploading}
                onClick={() => {
                  setUploadMenuOpen((v) => !v);
                  setLayerMenuOpen(false);
                  setTextModelMenuOpen(false);
                  setDeleteMenuOpen(false);
                }}
                className={`h-full px-1.5 flex items-center transition-colors disabled:opacity-50 ${
                  uploadMenuOpen
                    ? 'bg-[#1F4E46] text-[#FAF8F4]'
                    : 'text-[#5C5A54] hover:bg-[#FAF8F4] hover:text-[#1B1B18]'
                }`}
                title="Pilihan upload lainnya"
                aria-label="Pilihan upload lainnya"
              >
                <ChevronDown className="w-3 h-3 shrink-0" strokeWidth={1.75} />
              </button>
            </div>
            {uploadMenuOpen && (
              <div className="absolute left-0 top-full mt-1 w-56 bg-[#FAF8F4] border border-[#D8D2C7] shadow-xl p-1.5 z-50 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    topUploadNormalRef.current?.click();
                    setUploadMenuOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-2 bg-white border border-[#D8D2C7] hover:border-[#1F4E46] flex items-start gap-2 transition-colors"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#1F4E46] mt-0.5 shrink-0" strokeWidth={1.65} />
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-[#1B1B18]">Upload Gambar / Logo</div>
                    <div className="text-[9.5px] text-[#5C5A54]">Sisipkan di tengah kanvas</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    topUploadBgRef.current?.click();
                    setUploadMenuOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-2 bg-white border border-[#D8D2C7] hover:border-[#1F4E46] flex items-start gap-2 transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-[#1F4E46] mt-0.5 shrink-0" strokeWidth={1.65} />
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-[#1B1B18]">Upload sebagai Background</div>
                    <div className="text-[9.5px] text-[#5C5A54]">Pas memenuhi 1 lembar penuh</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUploadMenuOpen(false);
                    setSignatureOpen(true);
                  }}
                  className="w-full text-left px-2.5 py-2 bg-white border border-[#D8D2C7] hover:border-[#B84A39] flex items-start gap-2 transition-colors"
                >
                  <PenTool className="w-3.5 h-3.5 text-[#B84A39] mt-0.5 shrink-0" strokeWidth={1.65} />
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-[#1B1B18]">Gambar / Upload TTD</div>
                    <div className="text-[9.5px] text-[#5C5A54]">Gores langsung atau impor PNG</div>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* Shortcut 3b: Direct Delete Menu Dropdown (no need to open Layers panel) */}
          <div className="relative shrink-0" ref={deleteMenuRef}>
            <button
              type="button"
              onClick={() => {
                setDeleteMenuOpen((v) => !v);
                setLayerMenuOpen(false);
                setTextModelMenuOpen(false);
                setUploadMenuOpen(false);
                setConfirmBulkDelete(false);
              }}
              className={`h-7 flex items-center gap-1 px-2.5 font-medium border whitespace-nowrap transition-colors ${
                deleteMenuOpen
                  ? 'bg-[#B84A39] text-[#FAF8F4] border-[#B84A39]'
                  : 'bg-white border-[#D8D2C7] text-[#B84A39] hover:border-[#B84A39] hover:bg-[#B84A39]/5'
              }`}
              title="Hapus teks, gambar, bentuk, tabel, atau elemen lain langsung dari menu atas tanpa buka panel Layer"
            >
              <Trash2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.65} />
              Hapus
              <ChevronDown className="w-3 h-3 opacity-80 shrink-0" strokeWidth={1.75} />
            </button>
            {deleteMenuOpen && (() => {
              const matchesFilter = (el: StudioElement, filter: typeof deleteMenuFilter) => {
                if (filter === 'all') return true;
                if (filter === 'text') return el.type === 'text';
                if (filter === 'media') return el.type === 'image' || el.type === 'signature';
                if (filter === 'shape') return el.type === 'shape' || el.type === 'frame';
                return el.type === 'table' || el.type === 'calendar' || el.type === 'qr';
              };
              const counts = {
                all: activeElements.length,
                text: activeElements.filter((el) => matchesFilter(el, 'text')).length,
                media: activeElements.filter((el) => matchesFilter(el, 'media')).length,
                shape: activeElements.filter((el) => matchesFilter(el, 'shape')).length,
                other: activeElements.filter((el) => matchesFilter(el, 'other')).length,
              };
              const q = deleteMenuQuery.trim().toLowerCase();
              const filteredEls = [...activeElements]
                .reverse()
                .filter((el) => matchesFilter(el, deleteMenuFilter))
                .filter((el) => {
                  if (!q) return true;
                  return (
                    el.name.toLowerCase().includes(q) ||
                    (el.text || '').toLowerCase().includes(q)
                  );
                });
              const bulkIds = filteredEls.map((el) => el.id);
              const filterLabel =
                deleteMenuFilter === 'text'
                  ? 'teks'
                  : deleteMenuFilter === 'media'
                    ? 'gambar/TTD'
                    : deleteMenuFilter === 'shape'
                      ? 'bentuk/bingkai'
                      : deleteMenuFilter === 'other'
                        ? 'tabel/kalender/QR'
                        : 'elemen';
              const renderTypeIcon = (type: StudioElement['type']) => {
                switch (type) {
                  case 'text':
                    return <Type className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.6} />;
                  case 'image':
                    return <ImageIcon className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.6} />;
                  case 'signature':
                    return <PenTool className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.6} />;
                  case 'frame':
                    return <Frame className="w-3.5 h-3.5 text-[#B84A39] shrink-0" strokeWidth={1.6} />;
                  case 'shape':
                    return <Square className="w-3.5 h-3.5 text-[#5C5A54] shrink-0" strokeWidth={1.6} />;
                  case 'table':
                    return <Table2 className="w-3.5 h-3.5 text-[#1F4E46] shrink-0" strokeWidth={1.6} />;
                  case 'calendar':
                    return <Calendar className="w-3.5 h-3.5 text-[#B84A39] shrink-0" strokeWidth={1.6} />;
                  case 'qr':
                    return <QrCode className="w-3.5 h-3.5 text-[#1B1B18] shrink-0" strokeWidth={1.6} />;
                  default:
                    return <Layers className="w-3.5 h-3.5 text-[#5C5A54] shrink-0" strokeWidth={1.6} />;
                }
              };

              return (
                <div className="absolute left-0 mt-1 w-80 max-w-[calc(100vw-24px)] bg-[#FAF8F4] border border-[#D8D2C7] shadow-xl p-2 z-50 space-y-2 max-h-[75vh] flex flex-col">
                  <div className="flex items-center justify-between border-b border-[#E4DED4] pb-1 shrink-0">
                    <span className="text-[10px] font-semibold text-[#5C5A54] uppercase tracking-wider">
                      Hapus Elemen Langsung ({activeElements.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setDeleteMenuOpen(false)}
                      className="text-[#5C5A54] hover:text-[#1B1B18] p-0.5"
                      aria-label="Tutup menu hapus"
                    >
                      <X className="w-3 h-3" strokeWidth={1.8} />
                    </button>
                  </div>

                  {selectedElement && (
                    <button
                      type="button"
                      onClick={() => {
                        const label = selectedElement.text
                          ? selectedElement.text.slice(0, 26)
                          : selectedElement.name;
                        handleDeleteElement(selectedElement.id);
                        notify(`"${label}" dihapus (Ctrl+Z untuk batalkan).`);
                      }}
                      className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 text-[11px] font-semibold bg-[#B84A39] text-[#FAF8F4] hover:bg-[#9c3d2f] shrink-0"
                    >
                      <span className="truncate flex items-center gap-1.5 min-w-0">
                        <Trash2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                        Hapus Terpilih: {selectedElement.name}
                      </span>
                    </button>
                  )}

                  {/* Category tabs */}
                  <div className="flex items-center gap-1 flex-wrap shrink-0">
                    {(
                      [
                        { id: 'all', label: `Semua (${counts.all})` },
                        { id: 'text', label: `Teks (${counts.text})` },
                        { id: 'media', label: `Gambar (${counts.media})` },
                        { id: 'shape', label: `Bentuk (${counts.shape})` },
                        ...(counts.other > 0 ? [{ id: 'other', label: `Lain (${counts.other})` }] : []),
                      ] as Array<{ id: typeof deleteMenuFilter; label: string }>
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setDeleteMenuFilter(tab.id);
                          setConfirmBulkDelete(false);
                        }}
                        className={`px-1.5 py-0.5 text-[10px] font-medium border transition-colors ${
                          deleteMenuFilter === tab.id
                            ? 'bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46]'
                            : 'bg-white text-[#5C5A54] border-[#D8D2C7] hover:border-[#1F4E46]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {activeElements.length > 6 && (
                    <input
                      type="text"
                      value={deleteMenuQuery}
                      onChange={(e) => {
                        setDeleteMenuQuery(e.target.value);
                        setConfirmBulkDelete(false);
                      }}
                      placeholder="Cari nama atau isi teks..."
                      className="w-full px-2 py-1 text-[11px] bg-white border border-[#D8D2C7] focus:outline-none focus:border-[#1F4E46] shrink-0"
                    />
                  )}

                  {/* Direct list of elements with 1-click delete */}
                  <div className="overflow-y-auto studio-scroll space-y-1 min-h-0 max-h-64 pr-0.5">
                    {filteredEls.length === 0 ? (
                      <p className="text-[11px] text-[#5C5A54] text-center py-4">
                        Tidak ada elemen pada filter ini.
                      </p>
                    ) : (
                      filteredEls.map((el) => {
                        const isSel = selectedId === el.id;
                        const textSnippet =
                          el.type === 'text' && el.text
                            ? el.text.replace(/\s+/g, ' ').trim()
                            : '';
                        return (
                          <div
                            key={el.id}
                            className={`flex items-center gap-1.5 px-2 py-1.5 border transition-colors ${
                              isSel
                                ? 'bg-[#1F4E46]/10 border-[#1F4E46]'
                                : 'bg-white border-[#D8D2C7] hover:border-[#1F4E46]'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedId(el.id)}
                              className="flex-1 min-w-0 flex items-center gap-2 text-left"
                              title="Klik untuk menyorot elemen di kanvas"
                            >
                              {renderTypeIcon(el.type)}
                              <div className="min-w-0 flex-1">
                                <div className="text-[11px] font-medium text-[#1B1B18] truncate leading-tight">
                                  {el.name}
                                </div>
                                {textSnippet && (
                                  <div className="text-[9.5px] text-[#5C5A54] truncate leading-tight">
                                    “{textSnippet}”
                                  </div>
                                )}
                              </div>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                handleDeleteElement(el.id);
                                notify(
                                  `"${textSnippet ? textSnippet.slice(0, 24) : el.name}" dihapus (Ctrl+Z untuk batalkan).`
                                );
                              }}
                              className="p-1.5 text-[#B84A39] hover:bg-[#B84A39] hover:text-[#FAF8F4] border border-[#B84A39]/30 transition-colors shrink-0"
                              title={`Hapus "${el.name}"`}
                              aria-label={`Hapus ${el.name}`}
                            >
                              <Trash2 className="w-3 h-3" strokeWidth={1.75} />
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Safe 2-step bulk delete footer */}
                  {bulkIds.length > 1 && (
                    <div className="pt-1.5 border-t border-[#E4DED4] shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          if (!confirmBulkDelete) {
                            setConfirmBulkDelete(true);
                            return;
                          }
                          handleBulkDeleteIds(bulkIds, filterLabel);
                        }}
                        className={`w-full px-2.5 py-1.5 text-[10.5px] font-semibold border transition-colors ${
                          confirmBulkDelete
                            ? 'bg-[#B84A39] text-[#FAF8F4] border-[#B84A39]'
                            : 'bg-white text-[#B84A39] border-[#B84A39]/40 hover:bg-[#B84A39]/5'
                        }`}
                      >
                        {confirmBulkDelete
                          ? `Yakin? Klik lagi untuk hapus ${bulkIds.length} ${filterLabel}`
                          : `Hapus semua ${filterLabel} yang tampil (${bulkIds.length})`}
                      </button>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Contextual Middle Area: Hapus BG (image/sig), Text Format Controls, or Quick-Add Strip */}
          <div className="flex items-center gap-1.5 min-w-0 overflow-x-auto studio-scroll">
            {selectedElement &&
              (selectedElement.type === 'image' || selectedElement.type === 'signature') &&
              selectedElement.src && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setRemoveBgTargetId(selectedElement.id)}
                    className="h-7 flex items-center gap-1 px-2.5 font-medium border whitespace-nowrap shrink-0 bg-[#1F4E46] text-[#FAF8F4] border-[#1F4E46] hover:bg-[#173b35] transition-colors"
                    title="Hapus background polos (bisa pilih beberapa warna sekaligus, tanpa AI)"
                  >
                    <Eraser className="w-3.5 h-3.5 shrink-0" strokeWidth={1.7} />
                    Hapus BG
                  </button>
                  <button
                    type="button"
                    onClick={() => setCropFilterTargetId(selectedElement.id)}
                    className="h-7 flex items-center gap-1 px-2.5 font-medium border whitespace-nowrap shrink-0 bg-white text-[#1F4E46] border-[#1F4E46] hover:bg-[#1F4E46]/5 transition-colors"
                    title="Crop bentuk (persegi/bulat/oval) dan atur filter gambar tanpa AI"
                  >
                    <Crop className="w-3.5 h-3.5 shrink-0" strokeWidth={1.7} />
                    Crop &amp; Filter
                  </button>
                </div>
              )}

            {selectedElement && selectedElement.type === 'text' && (
              <div className="flex items-center gap-1.5 shrink-0">
                <div className="flex items-center border border-[#D8D2C7] bg-white h-7 divide-x divide-[#E4DED4]">
                  <select
                    value={selectedElement.fontFamily || '"Plus Jakarta Sans", system-ui, sans-serif'}
                    onChange={(e) =>
                      handleUpdateElement(selectedElement.id, { fontFamily: e.target.value }, true)
                    }
                    aria-label="Font cepat"
                    className="h-full px-2 text-[11px] bg-white text-[#1B1B18] max-w-[132px] focus:outline-none"
                  >
                    {DOCUMENT_FONTS.map((f) => (
                      <option key={f.label} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={5}
                    max={400}
                    step={1}
                    value={selectedElement.fontSize || 14}
                    onChange={(e) =>
                      handleUpdateElement(
                        selectedElement.id,
                        { fontSize: Math.max(5, Number(e.target.value) || 14) },
                        true
                      )
                    }
                    aria-label="Ukuran font cepat"
                    title="Ukuran teks (pt)"
                    className="w-12 h-full px-1.5 text-[11px] font-mono tabular-nums bg-white focus:outline-none"
                  />
                </div>

                <div className="flex items-center border border-[#D8D2C7] bg-white h-7 divide-x divide-[#E4DED4]">
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdateElement(
                        selectedElement.id,
                        {
                          fontWeight:
                            selectedElement.fontWeight === 'bold' || selectedElement.fontWeight === '700'
                              ? 'normal'
                              : '700',
                        },
                        true
                      )
                    }
                    className={`h-full px-2 transition-colors ${
                      selectedElement.fontWeight === 'bold' || selectedElement.fontWeight === '700'
                        ? 'bg-[#1F4E46] text-white'
                        : 'hover:bg-[#FAF8F4]'
                    }`}
                    title="Tebal (Bold)"
                  >
                    <Bold className="w-3 h-3" strokeWidth={2} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdateElement(
                        selectedElement.id,
                        { fontStyle: selectedElement.fontStyle === 'italic' ? 'normal' : 'italic' },
                        true
                      )
                    }
                    className={`h-full px-2 transition-colors ${
                      selectedElement.fontStyle === 'italic'
                        ? 'bg-[#1F4E46] text-white'
                        : 'hover:bg-[#FAF8F4]'
                    }`}
                    title="Miring (Italic)"
                  >
                    <Italic className="w-3 h-3" strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdateElement(
                        selectedElement.id,
                        { underline: !selectedElement.underline },
                        true
                      )
                    }
                    className={`h-full px-2 transition-colors ${
                      selectedElement.underline
                        ? 'bg-[#1F4E46] text-white'
                        : 'hover:bg-[#FAF8F4]'
                    }`}
                    title="Garis Bawah (Underline)"
                  >
                    <Underline className="w-3 h-3" strokeWidth={1.75} />
                  </button>
                </div>

                <div className="flex items-center border border-[#D8D2C7] bg-white h-7 divide-x divide-[#E4DED4]">
                  {[
                    { a: 'left' as const, icon: AlignLeft, t: 'Rata Kiri' },
                    { a: 'center' as const, icon: AlignCenter, t: 'Rata Tengah' },
                    { a: 'right' as const, icon: AlignRight, t: 'Rata Kanan' },
                  ].map(({ a, icon: Icon, t }) => (
                    <button
                      key={a}
                      type="button"
                      onClick={() => handleUpdateElement(selectedElement.id, { textAlign: a }, true)}
                      className={`h-full px-2 transition-colors ${
                        selectedElement.textAlign === a
                          ? 'bg-[#1F4E46] text-white'
                          : 'hover:bg-[#FAF8F4]'
                      }`}
                      title={t}
                    >
                      <Icon className="w-3 h-3" strokeWidth={1.75} />
                    </button>
                  ))}
                </div>

                <input
                  type="color"
                  value={selectedElement.color || '#1B1B18'}
                  onChange={(e) =>
                    handleUpdateElement(selectedElement.id, { color: e.target.value }, true)
                  }
                  title="Warna teks"
                  className="w-7 h-7 border border-[#D8D2C7] bg-white cursor-pointer shrink-0 p-0.5"
                />
              </div>
            )}

            {!selectedElement && (
              <div className="hidden lg:flex items-center border border-[#D8D2C7] bg-white h-7 divide-x divide-[#E4DED4]">
                <button
                  type="button"
                  onClick={() => handleAddText('heading')}
                  className="h-full px-2 hover:bg-[#FAF8F4] text-[#1B1B18] whitespace-nowrap transition-colors"
                >
                  + Judul
                </button>
                <button
                  type="button"
                  onClick={() => handleAddText('paragraph')}
                  className="h-full px-2 hover:bg-[#FAF8F4] text-[#1B1B18] whitespace-nowrap transition-colors"
                >
                  + Teks
                </button>
                <button
                  type="button"
                  onClick={() => handleAddText('variable', '{{nama}}', 'Nama Penerima')}
                  className="h-full px-2 font-mono text-[10px] hover:bg-[#FAF8F4] text-[#1F4E46] whitespace-nowrap transition-colors"
                >
                  + {`{{nama}}`}
                </button>
                <button
                  type="button"
                  onClick={() => handleAddFrame('classic-ornament')}
                  className="h-full px-2 hover:bg-[#FAF8F4] text-[#1B1B18] whitespace-nowrap transition-colors"
                >
                  + Bingkai
                </button>
                <button
                  type="button"
                  onClick={() => setSignatureOpen(true)}
                  className="h-full px-2 hover:bg-[#FAF8F4] text-[#1B1B18] whitespace-nowrap transition-colors"
                >
                  + TTD
                </button>
                <button
                  type="button"
                  onClick={handleAddQr}
                  className="h-full px-2 hover:bg-[#FAF8F4] text-[#1B1B18] whitespace-nowrap transition-colors"
                >
                  + QR
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenExcelTableNew('columns')}
                  className="h-full px-2 hover:bg-[#FAF8F4] text-[#1B1B18] whitespace-nowrap transition-colors"
                >
                  + Kolom
                </button>
                <button
                  type="button"
                  onClick={() => setStampModalState({ open: true, tab: 'watermark' })}
                  className="h-full px-2 hover:bg-[#FAF8F4] text-[#1B1B18] whitespace-nowrap transition-colors"
                >
                  + Watermark
                </button>
              </div>
            )}
          </div>

          {/* Right Cluster: Segmented Quick Layer Actions OR Layers Toggle */}
          {selectedElement ? (
            <div className="flex items-center gap-1.5 shrink-0 ml-auto">
              <span className="hidden xl:inline text-[10px] font-medium text-[#5C5A54] bg-[#F3EFE8] border border-[#D8D2C7] px-2 h-7 leading-[26px] max-w-[130px] truncate">
                {selectedElement.name}
              </span>
              <div className="flex items-center border border-[#D8D2C7] bg-white h-7 divide-x divide-[#E4DED4]">
                <button
                  type="button"
                  onClick={() => handleReorderZ(selectedElement.id, 'back')}
                  className="h-full px-1.5 hover:bg-[#FAF8F4] text-[#1B1B18]"
                  title="Kirim paling belakang"
                >
                  <ChevronsDown className="w-3 h-3" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={() => handleMoveLayer(selectedElement.id, 'down')}
                  className="h-full px-1.5 hover:bg-[#FAF8F4] text-[#1B1B18]"
                  title="Turunkan 1 layer"
                >
                  <ArrowDown className="w-3 h-3" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={() => handleMoveLayer(selectedElement.id, 'up')}
                  className="h-full px-1.5 hover:bg-[#FAF8F4] text-[#1B1B18]"
                  title="Naikkan 1 layer"
                >
                  <ArrowUp className="w-3 h-3" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={() => handleReorderZ(selectedElement.id, 'front')}
                  className="h-full px-1.5 hover:bg-[#FAF8F4] text-[#1B1B18]"
                  title="Bawa paling depan"
                >
                  <ChevronsUp className="w-3 h-3" strokeWidth={1.5} />
                </button>
              </div>
              <div className="flex items-center border border-[#D8D2C7] bg-white h-7 divide-x divide-[#E4DED4]">
                <button
                  type="button"
                  onClick={() => handleDuplicateElement(selectedElement.id)}
                  className="h-full px-1.5 hover:bg-[#FAF8F4] text-[#1B1B18]"
                  title="Duplikasi layer"
                >
                  <Copy className="w-3 h-3" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleLayerProp(selectedElement.id, 'visible')}
                  className="h-full px-1.5 hover:bg-[#FAF8F4] text-[#1B1B18]"
                  title={selectedElement.visible ? 'Sembunyikan layer' : 'Tampilkan layer'}
                >
                  {selectedElement.visible ? (
                    <Eye className="w-3 h-3" strokeWidth={1.5} />
                  ) : (
                    <EyeOff className="w-3 h-3 text-[#B84A39]" strokeWidth={1.5} />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleLayerProp(selectedElement.id, 'locked')}
                  className="h-full px-1.5 hover:bg-[#FAF8F4] text-[#1B1B18]"
                  title={selectedElement.locked ? 'Buka kunci layer' : 'Kunci layer'}
                >
                  {selectedElement.locked ? (
                    <Lock className="w-3 h-3 text-[#B84A39]" strokeWidth={1.5} />
                  ) : (
                    <Unlock className="w-3 h-3" strokeWidth={1.5} />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteElement(selectedElement.id)}
                  className="h-full px-1.5 hover:bg-[#B84A39] text-[#B84A39] hover:text-[#FAF8F4] transition-colors"
                  title="Hapus layer terpilih"
                >
                  <Trash2 className="w-3 h-3" strokeWidth={1.6} />
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setLeftTab('layers')}
              className="hidden md:flex h-7 ml-auto px-2.5 bg-[#F3EFE8] border border-[#D8D2C7] hover:border-[#1F4E46] text-[#5C5A54] hover:text-[#1B1B18] whitespace-nowrap items-center gap-1.5 shrink-0 transition-colors"
            >
              <Layers className="w-3 h-3" strokeWidth={1.5} />
              Layers ({activeElements.length})
            </button>
          )}
        </div>
      )}

      {activeTab === 'editor' && (
        <SlideBar
          doc={doc}
          calendarSlides={calendarSlides}
          activeCalConfig={activeCalConfig}
          activeCalMonth={activeCalMonth}
          activeSlideIndex={activeSlideIndex}
          docSlides={docSlides}
          safeFlyerSlideIdx={safeFlyerSlideIdx}
          onSelectCalendarSlide={handleSelectCalendarSlide}
          onSwitchFlyerSlide={handleSwitchFlyerSlide}
          onAddFlyerSlide={handleAddFlyerSlide}
          onDuplicateFlyerSlide={handleDuplicateFlyerSlide}
          onDeleteFlyerSlide={handleDeleteFlyerSlide}
        />
      )}

      {/* Main Content Area */}
      <main className="flex-1 min-h-0 flex overflow-hidden pb-14 md:pb-0">
        {activeTab === 'gallery' && (
          <TemplateGalleryView
            holidays={holidays}
            refreshKey={galleryRefreshKey}
            onUseTemplate={(tpl) => {
              handleLoadTemplate(tpl);
              setActiveTab('editor');
            }}
            onDuplicateTemplate={async (tpl) => {
              await handleDuplicateTemplate(tpl);
              setGalleryRefreshKey((k) => k + 1);
            }}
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
                onOpenExcelTable={handleOpenExcelTableNew}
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
                showRulers={showRulers}
                holidays={holidays}
                onEditTable={handleOpenExcelTableById}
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
                onDeleteBackSide={handleDeleteBackSide}
                onApplyPreset={handleApplyPreset}
                onUpdateElement={handleUpdateElement}
                onReorderZ={handleReorderZ}
                onDuplicateElement={handleDuplicateElement}
                onDeleteElement={handleDeleteElement}
                onOpenHolidayModal={() => setHolidayOpen(true)}
                onOpenExcelTable={handleOpenExcelTableEdit}
                onOpenRemoveBg={(el) => setRemoveBgTargetId(el.id)}
                onOpenCropFilter={(el) => setCropFilterTargetId(el.id)}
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

      <MobileBottomBar
        activeTab={activeTab}
        leftTab={leftTab}
        mobileSheet={mobileSheet}
        doc={doc}
        activeSide={activeSide}
        activeElements={activeElements}
        selectedElement={selectedElement}
        selectedId={selectedId}
        templates={templates}
        holidays={holidays}
        projects={projects}
        onSetActiveTab={setActiveTab}
        onSetLeftTab={setLeftTab}
        onSetMobileSheet={setMobileSheet}
        onSelectElement={setSelectedId}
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
        onDeleteBackSide={handleDeleteBackSide}
        onApplyPreset={handleApplyPreset}
        onUpdateElement={handleUpdateElement}
        onReorderZ={handleReorderZ}
        onDuplicateElement={handleDuplicateElement}
        onDeleteElement={handleDeleteElement}
        onOpenHolidayModal={() => setHolidayOpen(true)}
        onOpenExcelTableEdit={handleOpenExcelTableEdit}
        onOpenExcelTableNew={handleOpenExcelTableNew}
        onOpenRemoveBg={(el) => setRemoveBgTargetId(el.id)}
        onOpenCropFilter={(el) => setCropFilterTargetId(el.id)}
        onOpenSignatureModal={() => setSignatureOpen(true)}
        onLoadTemplate={handleLoadTemplate}
        onDuplicateTemplate={handleDuplicateTemplate}
        onDeleteTemplate={handleDeleteTemplate}
        onLoadProject={handleLoadProject}
        onAddText={handleAddText}
        onAddTextPreset={handleAddTextPreset}
        onAddShape={handleAddShape}
        onAddFrame={handleAddFrame}
        onAddImage={handleAddImage}
        onAddQr={handleAddQr}
        onAddCalendar={handleAddCalendar}
        onAddTable={handleAddTable}
        onMoveLayer={handleMoveLayer}
        onToggleLayerProp={handleToggleLayerProp}
        onRenameElement={handleRenameElement}
        onError={(msg) => notify(msg, true)}
      />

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

      <ExcelTableModal
        open={excelModalState.open}
        editingElementId={excelModalState.editingElementId}
        editingElementName={excelModalState.editingElementName}
        initialConfig={excelModalState.initialConfig}
        initialMode={excelModalState.initialMode}
        onClose={() => setExcelModalState((prev) => ({ ...prev, open: false }))}
        onConfirm={handleConfirmExcelTables}
      />

      <RemoveBgModal
        open={Boolean(removeBgTargetId)}
        element={
          removeBgTargetId
            ? activeElements.find((el) => el.id === removeBgTargetId) || null
            : null
        }
        onClose={() => setRemoveBgTargetId(null)}
        onApply={(patch, message) => {
          if (!removeBgTargetId) return;
          handleUpdateElement(removeBgTargetId, patch, true);
          notify(message);
        }}
      />

      <StampWatermarkModal
        open={stampModalState.open}
        initialTab={stampModalState.tab}
        docWidthMm={doc.spec.widthMm}
        docHeightMm={doc.spec.heightMm}
        onClose={() => setStampModalState((prev) => ({ ...prev, open: false }))}
        onInsertStamp={(url, name, widthMm, heightMm) => {
          addElement({
            id: makeElId('stamp'),
            type: 'image',
            name,
            x: Number(((doc.spec.widthMm - widthMm) / 2).toFixed(1)),
            y: Number(((doc.spec.heightMm - heightMm) / 2).toFixed(1)),
            width: Number(widthMm.toFixed(1)),
            height: Number(heightMm.toFixed(1)),
            rotation: 0,
            opacity: 1,
            visible: true,
            locked: false,
            src: url,
            fit: 'contain',
          });
          notify(`${name} berhasil ditambahkan ke kanvas.`);
        }}
        onInsertWatermark={(url, name) => {
          addElement({
            id: makeElId('wm'),
            type: 'image',
            name,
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
          });
          notify(`${name} berhasil ditambahkan ke kanvas.`);
        }}
      />

      <ImageCropFilterModal
        open={Boolean(cropFilterTargetId)}
        element={
          cropFilterTargetId
            ? activeElements.find((el) => el.id === cropFilterTargetId) || null
            : null
        }
        onClose={() => setCropFilterTargetId(null)}
        onApply={(patch, message) => {
          if (!cropFilterTargetId) return;
          handleUpdateElement(cropFilterTargetId, patch, true);
          notify(message);
        }}
      />

      <AuthModal
        open={authModalOpen}
        initialTab={authModalTab}
        auth={auth}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={(token, user) => {
          handleAuthSuccess(token, user);
          void studioApi.listProjects().then(setProjects);
          notify(`Masuk sebagai ${user.displayName}. Sinkronisasi SQLite aktif.`);
        }}
        onLogout={() => {
          void handleLogout().then(() => {
            void studioApi.listProjects().then(setProjects);
            notify('Beralih ke mode akses cepat lokal.');
          });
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
