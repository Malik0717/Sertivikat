export type DocCategory = 'sertifikat' | 'flyer' | 'banner' | 'kalender';
export type UnitType = 'mm' | 'cm' | 'px';
export type DpiValue = 150 | 300;
export type CalendarVariant =
  | 'wall-12'
  | 'wall-6'
  | 'wall-4'
  | 'wall-3'
  | 'wall-1'
  | 'desk'
  | 'desk-tent-port'
  | 'pocket'
  | 'magnet'
  | 'planner';
export type ActiveSide = 'front' | 'back';
export type FrameStyle = 'classic-ornament' | 'minimal-double' | 'geometric-corners';
export type ShapeKind = 'rect' | 'circle' | 'line' | 'ribbon';
export type ElementType =
  | 'text'
  | 'image'
  | 'frame'
  | 'shape'
  | 'signature'
  | 'qr'
  | 'calendar'
  | 'table';

export interface DocumentSpec {
  presetId: string;
  presetName: string;
  category: DocCategory;
  /** Physical width in mm (used as canonical coordinate space for canvas) */
  widthMm: number;
  /** Physical height in mm (used as canonical coordinate space for canvas) */
  heightMm: number;
  /** Display unit selected by user */
  unit: UnitType;
  /** Export DPI */
  dpi: DpiValue;
  /** Background color hex */
  backgroundColor: string;
  /** Optional bleed margin in mm (typically 3 mm) */
  bleedMm: number;
  /** Optional orientation tag */
  orientation: 'landscape' | 'portrait';
}

export interface ElementShadow {
  color: string;
  blur: number;
  offsetX: number;
  offsetY: number;
}

export interface CalendarConfig {
  variant: CalendarVariant;
  year: number;
  /** 1-12 for wall-12/desk, or start month for wall-4 (1, 5, 9) */
  month: number;
  /** 0 = Sunday (Minggu), 1 = Monday (Senin) */
  weekStartsOn: 0 | 1;
  showPasaran: boolean;
  showHolidayNotes: boolean;
  accentColor: string;
  holidayColor: string;
  headerBgColor: string;
  headerTextColor: string;
  bodyTextColor: string;
  gridBorderColor: string;
  fontFamily: string;
  gridStyle?: 'editorial' | 'academic' | 'minimal' | 'bordered' | 'pill';
}

export interface TableConfig {
  mode: 'grid' | 'columns';
  headers: string[];
  rows: string[][];
  columnTitles?: string[];
  columnBodies?: string[];
  columnAccent?: string;
  headerBgColor: string;
  headerTextColor: string;
  borderColor: string;
  stripedBgColor: string;
  bodyBgColor: string;
  bodyTextColor: string;
  fontSize: number;
  fontFamily: string;
  textAlign: 'left' | 'center' | 'right';
  showHeader?: boolean;
  gapMm?: number;
  borderRadiusMm?: number;
  /** Optional relative column widths (ratio weights) for grid and columns modes */
  colWidths?: number[];
  /** Optional relative row heights (ratio weights) for grid mode (includes header row if shown) */
  rowHeights?: number[];
  /** Optional custom sheet/table title */
  sheetName?: string;
}

export interface StudioElement {
  id: string;
  type: ElementType;
  name: string;
  /** Position in mm relative to document top-left */
  x: number;
  y: number;
  /** Dimensions in mm */
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  visible: boolean;
  locked: boolean;
  // Text properties
  text?: string;
  variableKey?: string;
  fontFamily?: string;
  /** Font size in pt (1 pt = 0.352778 mm) or scaled document units */
  fontSize?: number;
  fontWeight?: 'normal' | 'bold' | '600' | '700';
  fontStyle?: 'normal' | 'italic';
  underline?: boolean;
  letterSpacing?: number;
  lineHeight?: number;
  textAlign?: 'left' | 'center' | 'right';
  color?: string;
  autoShrink?: boolean;
  minFontSize?: number;
  // Shape / frame / border properties
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  borderRadius?: number;
  frameStyle?: FrameStyle;
  shapeKind?: ShapeKind;
  // Image / signature properties
  src?: string;
  originalSrc?: string;
  fit?: 'cover' | 'contain';
  // QR code properties
  qrValue?: string;
  qrColor?: string;
  qrBgColor?: string;
  qrCaption?: string;
  // Shadow
  shadow?: ElementShadow;
  // Calendar grid configuration
  calendarConfig?: CalendarConfig;
  // Table & Multi-Column Card configuration
  tableConfig?: TableConfig;
}

export interface DocumentSlide {
  id: string;
  name: string;
  backgroundColor?: string;
  elements: StudioElement[];
}

export interface StudioDocument {
  spec: DocumentSpec;
  elements: StudioElement[];
  /** Optional multi-slide pages (e.g. Flyer brosur/carousel multi-halaman) */
  slides?: DocumentSlide[];
  /** Optional double-sided (bolak-balik) support for all document categories */
  doubleSided?: boolean;
  backElements?: StudioElement[];
  backBackgroundColor?: string;
}

export interface TemplateRecord {
  id: string;
  name: string;
  category: DocCategory;
  description: string;
  isSystem: boolean;
  doc: StudioDocument;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectRecord {
  id: string;
  name: string;
  category: DocCategory;
  templateId?: string | null;
  doc: StudioDocument;
  createdAt: string;
  updatedAt: string;
}

export interface HolidayRecord {
  id: string;
  date: string; // YYYY-MM-DD
  name: string;
  type: 'nasional' | 'cuti' | 'catatan';
  isCustom?: boolean;
}

export interface BulkRow {
  _id: string;
  [key: string]: string;
}

export interface CertificateRecord {
  id: string;
  batchId?: string | null;
  verifyCode: string;
  certNumber: string;
  recipientName: string;
  role: string;
  organization: string;
  issuedDate: string;
  eventTitle: string;
  extraData: Record<string, string>;
  downloadCount: number;
  createdAt: string;
}

export interface BulkBatchRecord {
  id: string;
  projectName: string;
  numberPattern: string;
  totalRecords: number;
  exportFormat: string;
  docSnapshot: StudioDocument;
  createdAt: string;
}

export interface AuthState {
  mode: 'local' | 'authenticated';
  token: string | null;
  user: { id: string; username: string; displayName: string; role: string } | null;
  needsSetup: boolean;
  passcodeOverride: boolean;
}

export type ActiveTab = 'gallery' | 'editor' | 'bulk' | 'portal';
export type MobileSheet = 'none' | 'elements' | 'layers' | 'properties' | 'templates';
