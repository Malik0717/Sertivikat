import React from 'react';
import {
  Layers,
  LayoutGrid,
  PlusSquare,
  Printer,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  ActiveSide,
  ActiveTab,
  CalendarVariant,
  FrameStyle,
  HolidayRecord,
  MobileSheet,
  ProjectRecord,
  ShapeKind,
  StudioDocument,
  StudioElement,
  TemplateRecord,
} from '../types/studio';
import { TextStylePreset } from '../data/presets';
import { LeftPanelTab, LeftSidebar } from './LeftSidebar';
import { PropertiesPanel } from './PropertiesPanel';

interface MobileBottomBarProps {
  activeTab: ActiveTab;
  leftTab: LeftPanelTab;
  mobileSheet: MobileSheet;
  doc: StudioDocument;
  activeSide: ActiveSide;
  activeElements: StudioElement[];
  selectedElement: StudioElement | null;
  selectedId: string | null;
  templates: TemplateRecord[];
  holidays: HolidayRecord[];
  projects: ProjectRecord[];
  onSetActiveTab: (tab: ActiveTab) => void;
  onSetLeftTab: (tab: LeftPanelTab) => void;
  onSetMobileSheet: (sheet: MobileSheet) => void;
  onSelectElement: (id: string | null) => void;
  onUpdateSpec: (patch: Partial<StudioDocument['spec']>) => void;
  onUpdateBackBackground: (color: string) => void;
  onToggleDoubleSided: (enabled: boolean) => void;
  onCopyFrontToBack: () => void;
  onSwapSides: () => void;
  onApplyBackPreset: () => void;
  onDeleteBackSide: () => void;
  onApplyPreset: (presetId: string) => void;
  onUpdateElement: (id: string, patch: Partial<StudioElement>, record?: boolean) => void;
  onReorderZ: (id: string, action: 'front' | 'back' | 'forward' | 'backward') => void;
  onDuplicateElement: (id: string) => void;
  onDeleteElement: (id: string) => void;
  onOpenHolidayModal: () => void;
  onOpenExcelTableEdit: (el: StudioElement) => void;
  onOpenExcelTableNew: (mode?: 'grid' | 'columns') => void;
  onOpenRemoveBg: (el: StudioElement) => void;
  onOpenCropFilter: (el: StudioElement) => void;
  onOpenSignatureModal: () => void;
  onLoadTemplate: (tpl: TemplateRecord) => void;
  onDuplicateTemplate: (tpl: TemplateRecord) => void;
  onDeleteTemplate: (id: string) => void;
  onLoadProject: (prj: ProjectRecord) => void;
  onAddText: (preset: 'heading' | 'paragraph' | 'variable', token?: string, label?: string) => void;
  onAddTextPreset: (preset: TextStylePreset) => void;
  onAddShape: (kind: ShapeKind) => void;
  onAddFrame: (style: FrameStyle) => void;
  onAddImage: (url: string, asBackground: boolean) => void;
  onAddQr: () => void;
  onAddCalendar: (variant: CalendarVariant) => void;
  onAddTable: (preset: 'table-3x4' | 'table-4x5' | 'cols-2' | 'cols-3' | 'cols-4') => void;
  onMoveLayer: (id: string, dir: 'up' | 'down') => void;
  onToggleLayerProp: (id: string, prop: 'visible' | 'locked') => void;
  onRenameElement: (id: string, name: string) => void;
  onError: (msg: string) => void;
}

export const MobileBottomBar: React.FC<MobileBottomBarProps> = ({
  activeTab,
  leftTab,
  mobileSheet,
  doc,
  activeSide,
  activeElements,
  selectedElement,
  selectedId,
  templates,
  holidays,
  projects,
  onSetActiveTab,
  onSetLeftTab,
  onSetMobileSheet,
  onSelectElement,
  onUpdateSpec,
  onUpdateBackBackground,
  onToggleDoubleSided,
  onCopyFrontToBack,
  onSwapSides,
  onApplyBackPreset,
  onDeleteBackSide,
  onApplyPreset,
  onUpdateElement,
  onReorderZ,
  onDuplicateElement,
  onDeleteElement,
  onOpenHolidayModal,
  onOpenExcelTableEdit,
  onOpenExcelTableNew,
  onOpenRemoveBg,
  onOpenCropFilter,
  onOpenSignatureModal,
  onLoadTemplate,
  onDuplicateTemplate,
  onDeleteTemplate,
  onLoadProject,
  onAddText,
  onAddTextPreset,
  onAddShape,
  onAddFrame,
  onAddImage,
  onAddQr,
  onAddCalendar,
  onAddTable,
  onMoveLayer,
  onToggleLayerProp,
  onRenameElement,
  onError,
}) => {
  return (
    <>
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-[#FAF8F4] border-t border-[#D8D2C7] grid grid-cols-5 items-center pb-safe">
        <button
          onClick={() => {
            onSetMobileSheet('none');
            onSetActiveTab('gallery');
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
            onSetActiveTab('editor');
            onSetLeftTab('elements');
            onSetMobileSheet(mobileSheet === 'elements' ? 'none' : 'elements');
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
            onSetActiveTab('editor');
            onSetLeftTab('layers');
            onSetMobileSheet(mobileSheet === 'layers' ? 'none' : 'layers');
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
            onSetActiveTab('editor');
            onSetMobileSheet(mobileSheet === 'properties' ? 'none' : 'properties');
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
            onSetMobileSheet('none');
            onSetActiveTab('bulk');
          }}
          className={`flex flex-col items-center justify-center h-full text-[10px] font-medium ${
            activeTab === 'bulk' ? 'text-[#B84A39]' : 'text-[#5C5A54]'
          }`}
        >
          <Printer className="w-4 h-4 mb-0.5" strokeWidth={1.5} />
          Massal
        </button>
      </nav>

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
                onClick={() => onSetMobileSheet('none')}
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
                  onUpdateSpec={onUpdateSpec}
                  onUpdateBackBackground={onUpdateBackBackground}
                  onToggleDoubleSided={onToggleDoubleSided}
                  onCopyFrontToBack={onCopyFrontToBack}
                  onSwapSides={onSwapSides}
                  onApplyBackPreset={onApplyBackPreset}
                  onDeleteBackSide={onDeleteBackSide}
                  onApplyPreset={onApplyPreset}
                  onUpdateElement={onUpdateElement}
                  onReorderZ={onReorderZ}
                  onDuplicateElement={onDuplicateElement}
                  onDeleteElement={onDeleteElement}
                  onOpenHolidayModal={onOpenHolidayModal}
                  onOpenExcelTable={(el) => {
                    onSetMobileSheet('none');
                    onOpenExcelTableEdit(el);
                  }}
                  onOpenRemoveBg={(el) => {
                    onSetMobileSheet('none');
                    onOpenRemoveBg(el);
                  }}
                  onOpenCropFilter={(el) => {
                    onSetMobileSheet('none');
                    onOpenCropFilter(el);
                  }}
                />
              ) : (
                <LeftSidebar
                  activeTab={mobileSheet === 'layers' ? 'layers' : leftTab}
                  onTabChange={onSetLeftTab}
                  templates={templates}
                  holidays={holidays}
                  projects={projects}
                  elements={activeElements}
                  selectedId={selectedId}
                  onSelectElement={onSelectElement}
                  onLoadTemplate={onLoadTemplate}
                  onDuplicateTemplate={onDuplicateTemplate}
                  onDeleteTemplate={onDeleteTemplate}
                  onLoadProject={onLoadProject}
                  onAddText={onAddText}
                  onAddTextPreset={onAddTextPreset}
                  onAddShape={onAddShape}
                  onAddFrame={onAddFrame}
                  onAddImage={onAddImage}
                  onOpenSignatureModal={() => {
                    onSetMobileSheet('none');
                    onOpenSignatureModal();
                  }}
                  onAddQr={onAddQr}
                  onAddCalendar={onAddCalendar}
                  onAddTable={onAddTable}
                  onOpenExcelTable={(mode) => {
                    onSetMobileSheet('none');
                    onOpenExcelTableNew(mode);
                  }}
                  onMoveLayer={onMoveLayer}
                  onToggleLayerProp={onToggleLayerProp}
                  onDuplicateElement={onDuplicateElement}
                  onRenameElement={onRenameElement}
                  onDeleteElement={onDeleteElement}
                  onError={onError}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
