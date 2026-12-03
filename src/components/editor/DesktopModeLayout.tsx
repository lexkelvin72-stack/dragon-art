import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HexColorPicker } from 'react-colorful';
import {
  Hand, BoxSelect, Pencil, Eraser, PaintBucket, Pipette, Shapes, Type, Droplets, Droplet, Fingerprint, 
  SprayCan, Eye, EyeOff, Lock, Unlock, Trash2, Plus, Copy, Settings,
  ZoomIn, ZoomOut, Maximize, RotateCcw, RotateCw, Grid, SplitSquareHorizontal, SplitSquareVertical,
  X, Check, ChevronDown, Monitor, Download, Image as ImageIcon, Layers as LayersIcon, 
  Palette, History, SlidersHorizontal, Square, Circle, Minus, Play, Pause, Film, Box,
  Wand2, Layers, RefreshCw, ChevronLeft, ChevronRight, Maximize2, Minimize2, Eye as OnionEye, Scissors, Merge, Star, Bookmark, Sparkles, PenTool
} from 'lucide-react';
import { MiniCanvas } from './FramePanel';
import {
  PixelPencilIcon,
  PixelEraserIcon,
  PixelBucketIcon,
  PixelPipetteIcon,
  PixelGradientIcon,
  PixelContourIcon,
  PixelShapeIcon,
  PixelSelectIcon,
  PixelTextIcon,
  PixelBlurIcon,
  PixelSmudgeIcon,
  PixelSprayIcon,
  PixelHandIcon,
  PixelGridIcon,
} from '../PixelIcons';

export type Tool = 'pencil' | 'eraser' | 'fill' | 'erase-fill' | 'picker' | 'shape' | 'select' | 'hand' | 'text' | 'blur' | 'smudge' | 'airbrush' | 'batch' | 'gradient' | 'contour-fill' | 'trace';
export type ShapeType = 'line' | 'rect' | 'circle' | 'rope';
export type BrushType = 'solid-square' | 'solid-circle' | 'soft' | 'spray' | 'dither' | 'cross' | 'diagonal' | 'horizontal' | 'vertical' | 'noise' | 'gradient' | 'hatch-right' | 'hatch-left' | 'hatch-cross' | 'dots-dense' | 'dots-sparse' | 'checker' | 'zigzag' | 'weave' | 'bricks' | 'stars' | 'diamond' | 'star' | 'heart' | 'hexagon' | 'triangle' | 'cross-thick' | 'ring' | 'dots-random' | 'splatter' | 'marker' | 'grid' | 'grid-diagonal' | 'waves' | 'scales' | 'wood' | 'marble' | 'clouds' | 'leaves' | 'hatch-diagonal-right' | 'hatch-diagonal-left';

export interface Layer {
  id: string;
  name: string;
  data: string[];
  visible: boolean;
  locked?: boolean;
  alphaLock?: boolean;
  opacity?: number;
}

export interface Frame {
  id: string;
  layers: Layer[];
  texts?: any[];
}

export interface DesktopModeLayoutProps {
  children: React.ReactNode;
  
  // Tools
  currentTool: Tool;
  selectTool: (tool: Tool) => void;
  currentShape: ShapeType;
  setCurrentShape: (shape: ShapeType) => void;
  
  // Drawing settings
  brushSize: number;
  setBrushSize: (size: number) => void;
  brushOpacity: number;
  setBrushOpacity: (opacity: number) => void;
  brushType: BrushType;
  setBrushType: (type: BrushType) => void;
  brushSpacing: number;
  setBrushSpacing: (spacing: number) => void;
  perfectStrokeEnabled: boolean;
  setPerfectStrokeEnabled: (v: boolean) => void;
  eraserSize: number;
  setEraserSize: (size: number) => void;
  
  // Pen Pressure & Sensitivity
  sizePressureEnabled?: boolean;
  setSizePressureEnabled?: (v: boolean) => void;
  opacityPressureEnabled?: boolean;
  setOpacityPressureEnabled?: (v: boolean) => void;
  penSensitivity?: number;
  setPenSensitivity?: (v: number) => void;
  
  // Colors
  currentColor: string;
  setCurrentColor: (color: string) => void;
  palette: string[];
  
  // Layers
  layers: Layer[];
  currentLayer: number;
  setCurrentLayer: (index: number) => void;
  addLayer: () => void;
  deleteLayer: (index: number) => void;
  toggleLayerVisibility: (index: number) => void;
  toggleLayerLock: (index: number) => void;
  reorderLayers: (layers: Layer[]) => void;
  renameLayer: (index: number, name: string) => void;
  duplicateLayer: (index: number) => void;
  updateLayerOpacity: (index: number, opacity: number) => void;
  
  // Canvas & Environment
  width: number;
  height: number;
  zoom: number;
  setZoom?: (zoom: number | ((z: number) => number)) => void;
  handleZoomIn: () => void;
  handleZoomOut: () => void;
  handleResetView: () => void;
  transparentBackground?: boolean;
  setTransparentBackground?: (v: boolean) => void;
  canvasBackgroundColor?: string;
  setCanvasBackgroundColor?: (color: string) => void;
  is3D?: boolean;
  setIs3D?: (v: boolean | ((prev: boolean) => boolean)) => void;

  // Animation / Frames
  frames?: Frame[];
  setFrames?: (frames: Frame[]) => void;
  currentFrame?: number;
  setCurrentFrame?: (idx: number) => void;
  addFrame?: () => void;
  deleteFrame?: (idx: number) => void;
  duplicateFrame?: () => void;
  isPlaying?: boolean;
  setIsPlaying?: (v: boolean | ((prev: boolean) => boolean)) => void;
  fps?: number;
  setFps?: (v: number) => void;
  onionSkin?: boolean;
  setOnionSkin?: (v: boolean) => void;
  onionSkinPast?: number;
  setOnionSkinPast?: (v: number) => void;
  onionSkinFuture?: number;
  setOnionSkinFuture?: (v: number) => void;

  // History
  history?: any[];
  historyIndex?: number;
  setHistoryIndex?: (idx: number) => void;
  handleUndo: () => void;
  handleRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  
  // Symmetry & Perspective
  symmetryX: boolean;
  setSymmetryX: (v: boolean | ((prev: boolean) => boolean)) => void;
  symmetryY: boolean;
  setSymmetryY: (v: boolean | ((prev: boolean) => boolean)) => void;
  symmetryDiag1?: boolean;
  setSymmetryDiag1?: (v: boolean | ((prev: boolean) => boolean)) => void;
  symmetryDiag2?: boolean;
  setSymmetryDiag2?: (v: boolean | ((prev: boolean) => boolean)) => void;
  guideLines?: any[];
  setGuideLines?: (lines: any[] | ((prev: any[]) => any[])) => void;
  guideLinesVisible?: boolean;
  setGuideLinesVisible?: (visible: boolean | ((prev: boolean) => boolean)) => void;
  saveProject?: () => void;
  
  // Grid
  showGrid: boolean;
  setShowGrid: (v: boolean | ((prev: boolean) => boolean)) => void;
  showGridSettings?: boolean;
  setShowGridSettings?: (v: boolean) => void;
  gridSize?: number;
  setGridSize?: (v: number) => void;
  gridMode?: 'lines' | 'dots' | 'checkerboard';
  setGridMode?: (v: 'lines' | 'dots' | 'checkerboard') => void;
  gridOpacity?: number;
  setGridOpacity?: (v: number) => void;
  
  // Navigation
  onBack: () => void;
  setDesktopMode: (v: boolean) => void;
  
  // Sound
  sound: { playClick: () => void };
  
  // Export
  setShowExportModal: (v: boolean) => void;
  
  // Misc
  clearCurrentLayer: () => void;
  isPro: boolean;
  setShowUpgradeModal: (v: boolean) => void;
  handleImportReference?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  referenceImages?: any[];
  setReferenceImages?: (images: any[] | ((prev: any[]) => any[])) => void;
  isProcessRecording?: boolean;
  startProcessRecording?: () => void;
  stopProcessRecording?: () => void;
  setAjustesInitialTab?: (tab: 'tela' | 'ambiente') => void;
  copySelection?: () => void;
  cutSelection?: () => void;
  handlePaste?: () => void;
  clearSelectionMask?: () => void;
  invertSelectionMask?: () => void;
  selectMode?: string;
  setSelectMode?: (mode: any) => void;
  zenMode?: boolean;
  setZenMode?: (v: boolean | ((prev: boolean) => boolean)) => void;
  showRightPanel?: boolean;
  setShowRightPanel?: (v: boolean | ((prev: boolean) => boolean)) => void;
  showLeftTools?: boolean;
  setShowLeftTools?: (v: boolean | ((prev: boolean) => boolean)) => void;
  selectType?: string;
  setSelectType?: (type: any) => void;
  selection?: any;
  selectionMask?: any;
  onOpenExtractor?: () => void;
  seamlessMode?: boolean;
  setSeamlessMode?: (v: boolean | ((prev: boolean) => boolean)) => void;
  exportSeamlessTexture?: (multiplier?: number) => void;
  savedUserColors?: string[];
  setSavedUserColors?: React.Dispatch<React.SetStateAction<string[]>>;
  saveColorToFavorites?: (color: string) => void;
  removeColorFromFavorites?: (color: string) => void;
  
  // Active panel
  activePanel: string | null;
  togglePanel: (panel: string) => void;
  
  // Cursor position for status bar
  cursorCanvasPos: { x: number; y: number } | null;
}

// Utility hook for click outside
function useOnClickOutside(ref: React.RefObject<HTMLElement>, handler: () => void) {
  useEffect(() => {
    const listener = (event: MouseEvent | TouchEvent) => {
      if (!ref.current || ref.current.contains(event.target as Node)) {
        return;
      }
      handler();
    };
    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);
    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [ref, handler]);
}

// Lista de Pincéis Disponíveis
const BRUSH_TYPES: { id: BrushType; label: string; desc: string }[] = [
  { id: "solid-square", label: "Quadrado Sólido", desc: "Pixel art clássico sharp" },
  { id: "solid-circle", label: "Círculo Sólido", desc: "Ponto redondo suave" },
  { id: "dots-sparse", label: "Dither 25% (Sombra Leve)", desc: "Pontilhado leve retrô" },
  { id: "dither", label: "Dither 50% (Xadrez Médio)", desc: "Textura retrô 50%" },
  { id: "dots-dense", label: "Dither 75% (Sombra Densa)", desc: "Pontilhado denso fechado" },
  { id: "soft", label: "Suave / Aerógrafo", desc: "Pincel macio degradê" },
  { id: "spray", label: "Spray / Grafite", desc: "Partículas dispersas" },
  { id: "cross", label: "Textura Cruzada", desc: "Trama de pontos" },
  { id: "diagonal", label: "Hachura Diagonal", desc: "Linhas inclinadas" },
  { id: "noise", label: "Ruído Digital", desc: "Granulação aleatória" },
  { id: "marker", label: "Marcador / Caneta", desc: "Traço constante" },
  { id: "splatter", label: "Respingo", desc: "Manchas de tinta" },
  { id: "checker", label: "Xadrez / Checkers", desc: "Padrão de xadrez" },
  { id: "stars", label: "Estrelas Pixel", desc: "Efeito brilhante" },
];

// Paletas de Cores com Gradientes Profissionais
const GRADIENT_PALETTES = [
  { name: "Neon Cyber", colors: ["#ff0055", "#ff5000", "#ffcc00", "#00ffcc", "#0099ff", "#7a00ff"] },
  { name: "Pôr do Sol", colors: ["#2d112c", "#530031", "#820233", "#ca2e40", "#ff7a00", "#ffc800"] },
  { name: "Vaporwave", colors: ["#2b0938", "#5b146f", "#b83280", "#e860a3", "#fc9bc2", "#fcd5e5"] },
  { name: "Floresta Mística", colors: ["#0b2319", "#174734", "#266d51", "#429b75", "#70c79f", "#abedcd"] },
  { name: "Tons de Pele & Terra", colors: ["#3b2219", "#5c3826", "#8c5638", "#b87c53", "#d9a073", "#f2c6a0"] },
  { name: "GameBoy Classic", colors: ["#0f380f", "#306230", "#8bac0f", "#9bbc0f"] },
];

// --- Menu Popover de Perspectiva / Guias 3D e Simetria ---
const DesktopPerspectiveMenu: React.FC<{ props: DesktopModeLayoutProps }> = ({ props }) => {
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  useOnClickOutside(menuRef, () => setShowMenu(false));

  const isPerspectiveActive = props.symmetryX || props.symmetryY || props.symmetryDiag1 || props.symmetryDiag2 || props.guideLinesVisible;

  return (
    <div className="relative shrink-0 select-none" ref={menuRef}>
      <button
        onClick={() => {
          props.sound.playClick();
          setShowMenu(prev => !prev);
        }}
        className={`px-2.5 h-[22px] rounded text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer border ${
          isPerspectiveActive 
            ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]' 
            : 'bg-[#2a1d14] text-[#d8c29d] border-[#523722] hover:text-[#fff6e3] hover:bg-[#38271c]'
        }`}
        title="Perspectiva, Simetria (Vertical, Horizontal, Diagonais) e Guias 3D"
      >
        <SplitSquareHorizontal size={12} />
        <span>Perspectiva</span>
        <ChevronDown size={11} className={`transition-transform duration-200 ${showMenu ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {showMenu && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute top-8 right-0 w-72 pixel-floating-panel rounded-lg z-50 p-3 flex flex-col gap-3 text-[#f6ead3]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#523722] pb-1.5">
              <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                <SplitSquareHorizontal size={14} className="text-[#f5c258]" /> Guias de Perspectiva & Simetria
              </span>
              <button onClick={() => setShowMenu(false)} className="text-[#d8c29d] hover:text-[#fff6e3]">
                <X size={14} />
              </button>
            </div>

            {/* Linhas de Simetria Espelhada */}
            <div className="flex flex-col gap-1.5">
              <span className="text-[10px] font-bold text-[#cbb292] uppercase tracking-wider">Simetria Espelhada:</span>
              <div className="grid grid-cols-2 gap-1.5">
                {/* Vertical Y */}
                <button
                  onClick={() => {
                    props.sound.playClick();
                    props.setSymmetryX(prev => !prev);
                  }}
                  className={`py-1.5 px-2 rounded-md text-[10px] font-bold flex items-center gap-1.5 transition-all border-2 ${
                    props.symmetryX
                      ? 'bg-[var(--accent-color)] border-[#f0c46c] text-[#140d08] shadow-[0_2px_0_#090503]'
                      : 'bg-[#1b120c] border-[#523722] text-[#cbb292] hover:text-[#f6ead3]'
                  }`}
                >
                  <Merge size={12} /> Vertical (Em pé)
                </button>

                {/* Horizontal X */}
                <button
                  onClick={() => {
                    props.sound.playClick();
                    props.setSymmetryY(prev => !prev);
                  }}
                  className={`py-1.5 px-2 rounded-md text-[10px] font-bold flex items-center gap-1.5 transition-all border-2 ${
                    props.symmetryY
                      ? 'bg-[var(--accent-color)] border-[#f0c46c] text-[#140d08] shadow-[0_2px_0_#090503]'
                      : 'bg-[#1b120c] border-[#523722] text-[#cbb292] hover:text-[#f6ead3]'
                  }`}
                >
                  <Merge size={12} className="rotate-90" /> Horizontal (Deitada)
                </button>

                {/* Diagonal 1 (45°) */}
                <button
                  onClick={() => {
                    props.sound.playClick();
                    if (props.setSymmetryDiag1) props.setSymmetryDiag1(prev => !prev);
                  }}
                  className={`py-1.5 px-2 rounded-md text-[10px] font-bold flex items-center gap-1.5 transition-all border-2 ${
                    props.symmetryDiag1
                      ? 'bg-[var(--accent-color)] border-[#f0c46c] text-[#140d08] shadow-[0_2px_0_#090503]'
                      : 'bg-[#1b120c] border-[#523722] text-[#cbb292] hover:text-[#f6ead3]'
                  }`}
                >
                  <Merge size={12} className="rotate-45" /> Diagonal 1 (45°)
                </button>

                {/* Diagonal 2 (-45°) */}
                <button
                  onClick={() => {
                    props.sound.playClick();
                    if (props.setSymmetryDiag2) props.setSymmetryDiag2(prev => !prev);
                  }}
                  className={`py-1.5 px-2 rounded-md text-[10px] font-bold flex items-center gap-1.5 transition-all border-2 ${
                    props.symmetryDiag2
                      ? 'bg-[var(--accent-color)] border-[#f0c46c] text-[#140d08] shadow-[0_2px_0_#090503]'
                      : 'bg-[#1b120c] border-[#523722] text-[#cbb292] hover:text-[#f6ead3]'
                  }`}
                >
                  <Merge size={12} className="-rotate-45" /> Diagonal 2 (-45°)
                </button>
              </div>
            </div>

            {/* Linhas de Perspectiva 3D / Ponto de Fuga */}
            {props.setGuideLines && (
              <div className="flex flex-col gap-1.5 border-t-2 border-[#523722] pt-2">
                <div className="flex justify-between items-center text-[10px] font-bold text-[#cbb292] uppercase">
                  <span>Pontos de Fuga / Perspectiva 3D:</span>
                  {props.setGuideLinesVisible && (
                    <button
                      onClick={() => {
                        props.sound.playClick();
                        props.setGuideLinesVisible!(prev => !prev);
                      }}
                      className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase transition-all ${
                        props.guideLinesVisible ? 'bg-[var(--accent-color)]/20 text-[#f0c46c] border border-[#f0c46c]/40' : 'text-[#9c8262] hover:text-[#f6ead3]'
                      }`}
                    >
                      {props.guideLinesVisible ? 'Exibir ON' : 'Exibir OFF'}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-1">
                  <button
                    onClick={() => {
                      props.sound.playClick();
                      if (props.setGuideLinesVisible) props.setGuideLinesVisible(true);
                      props.setGuideLines!(prev => [...prev, { id: Date.now().toString(), type: 'horizontal', position: 50, color: '#f0c46c' }]);
                    }}
                    className="py-1 rounded bg-[#1b120c] hover:bg-[#362417] hover:text-[#f6ead3] text-[#cbb292] text-[9px] font-bold border border-[#523722] transition-all flex items-center justify-center gap-1"
                  >
                    <Plus size={10} /> Guia Horiz.
                  </button>

                  <button
                    onClick={() => {
                      props.sound.playClick();
                      if (props.setGuideLinesVisible) props.setGuideLinesVisible(true);
                      props.setGuideLines!(prev => [...prev, { id: Date.now().toString(), type: 'vertical', position: 50, color: '#f0c46c' }]);
                    }}
                    className="py-1 rounded bg-[#1b120c] hover:bg-[#362417] hover:text-[#f6ead3] text-[#cbb292] text-[9px] font-bold border border-[#523722] transition-all flex items-center justify-center gap-1"
                  >
                    <Plus size={10} /> Guia Vert.
                  </button>

                  <button
                    onClick={() => {
                      props.sound.playClick();
                      if (props.setGuideLinesVisible) props.setGuideLinesVisible(true);
                      props.setGuideLines!(prev => [...prev, { id: Date.now().toString(), type: 'angle', position: 45, color: '#f0c46c', originX: 50, originY: 50 }]);
                    }}
                    className="py-1 rounded bg-[#1b120c] hover:bg-[#362417] hover:text-[#f6ead3] text-[#cbb292] text-[9px] font-bold border border-[#523722] transition-all flex items-center justify-center gap-1"
                  >
                    <Plus size={10} /> Ponto Fuga
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Menu Bar ---
const DesktopMenuBar: React.FC<{ props: DesktopModeLayoutProps }> = ({ props }) => {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [showRefSettings, setShowRefSettings] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const refSettingsRef = useRef<HTMLDivElement>(null);
  
  useOnClickOutside(menuRef, () => setActiveMenu(null));
  useOnClickOutside(refSettingsRef, () => setShowRefSettings(false));

  const menus = [
    {
      id: 'arquivo', label: 'Arquivo', items: [
        { label: 'Novo Projeto', shortcut: 'Ctrl+N', action: props.onBack },
        { label: 'Importar Imagem', action: () => document.getElementById('desktop-import-image')?.click() },
        { label: 'Salvar / Exportar', shortcut: 'Ctrl+S', action: () => props.setShowExportModal(true) },
        { label: 'Baixar Textura PNG (3x3)', action: () => props.exportSeamlessTexture?.(3) },
        { label: 'Salvar e Sair', shortcut: 'Ctrl+Q', action: () => { if (props.saveProject) props.saveProject(); props.onBack(); } },
        { divider: true },
        { label: 'Sair do Modo Desktop', action: () => props.setDesktopMode(false) },
      ]
    },
    {
      id: 'editar', label: 'Editar', items: [
        { label: 'Desfazer', shortcut: 'Ctrl+Z', action: props.handleUndo, disabled: !props.canUndo },
        { label: 'Refazer', shortcut: 'Ctrl+Y', action: props.handleRedo, disabled: !props.canRedo },
        { divider: true },
        { label: 'Limpar Camada', shortcut: 'Del', action: props.clearCurrentLayer },
      ]
    },
    {
      id: 'imagem', label: 'Imagem', items: [
        { label: 'Redimensionar Folha', action: () => props.togglePanel('resize') },
        { label: 'Alternar Visão 3D', action: () => props.setIs3D && props.setIs3D(prev => !prev) },
        { label: 'Extrair Paleta por Foto', action: () => props.onOpenExtractor?.() },
      ]
    },
    {
      id: 'camada', label: 'Camada', items: [
        { label: 'Nova Camada', shortcut: 'Shift+N', action: props.addLayer },
        { label: 'Duplicar Camada', action: () => props.duplicateLayer(props.currentLayer) },
        { label: 'Excluir Camada', action: () => props.deleteLayer(props.currentLayer) },
        { divider: true },
        { label: 'Bloquear / Destravar', action: () => props.toggleLayerLock(props.currentLayer) },
      ]
    },
    {
      id: 'visualizar', label: 'Visualizar', items: [
        { label: 'Alternar Grade', shortcut: 'G', action: () => props.setShowGrid(!props.showGrid) },
        { label: 'Alternar Modo Tilemap (3x3)', action: () => props.setSeamlessMode?.(prev => !prev) },
        { label: 'Baixar Textura Montada PNG', action: () => props.exportSeamlessTexture?.(3) },
        { divider: true },
        { label: 'Zoom In', shortcut: 'Ctrl++', action: props.handleZoomIn },
        { label: 'Zoom Out', shortcut: 'Ctrl--', action: props.handleZoomOut },
        { label: 'Redefinir Zoom', shortcut: 'Ctrl+0', action: props.handleResetView },
        { divider: true },
        { label: 'Simetria Horizontal (X)', action: () => props.setSymmetryX(!props.symmetryX) },
        { label: 'Simetria Vertical (Y)', action: () => props.setSymmetryY(!props.symmetryY) },
      ]
    }
  ];

  const handleMenuClick = (menuId: string) => {
    props.sound.playClick();
    setActiveMenu(activeMenu === menuId ? null : menuId);
  };

  const handleItemClick = (action: () => void) => {
    props.sound.playClick();
    action();
    setActiveMenu(null);
  };

  return (
    <div className="flex items-center h-[32px] sm:h-[28px] bg-[#1d140e] border-b-2 border-[#523722] px-1 sm:px-2 relative z-50 shrink-0 overflow-x-auto hide-scrollbar w-full" ref={menuRef}>
      
      <div className="flex items-center shrink-0">
        {menus.map(menu => (
          <div key={menu.id} className="relative">
            <button 
              onClick={() => handleMenuClick(menu.id)}
              className={`px-2 sm:px-3 h-[28px] text-[11px] sm:text-xs transition-colors flex items-center font-medium
                ${activeMenu === menu.id ? 'bg-[#362417] text-[#fff6e3] border-l border-r border-t border-[#8b5a2b] rounded-t-sm' : 'text-[#d8c29d] hover:bg-[#2a1d14] hover:text-[#fff6e3] border border-transparent'}
              `}
            >
              {menu.label}
            </button>
            
            <AnimatePresence>
              {activeMenu === menu.id && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.1 }}
                  className="absolute top-[28px] left-0 w-56 bg-[#241811] border-2 border-[#120a06] shadow-[inset_0_0_0_1px_#8b5a2b,0_4px_0_#090503] rounded-b-md z-50 py-1"
                >
                  {menu.items.map((item, idx) => {
                    if (item.divider) {
                      return <div key={`div-${idx}`} className="h-px bg-[#523722] my-1 mx-2" />;
                    }
                    return (
                      <button
                        key={idx}
                        onClick={() => !item.disabled && handleItemClick(item.action!)}
                        disabled={item.disabled}
                        className={`w-full px-3 h-[28px] flex items-center justify-between text-xs
                          ${item.disabled ? 'text-[#6e563f] cursor-not-allowed' : 'text-[#f6ead3] hover:bg-[var(--accent-color)] hover:text-[#fff6e3] cursor-pointer'}
                        `}
                      >
                        <span>{item.label}</span>
                        {item.shortcut && <span className="text-[10px] opacity-75 ml-4 font-mono">{item.shortcut}</span>}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      {/* Ícones Rápidos na Barra Superior (Perspectiva, 3D, Imagens, Modo Zen) */}
      <div className="ml-auto flex items-center gap-1 sm:gap-1.5 shrink-0 pl-2">
        {/* Modo Zen (Ocultar toda Interface / Tecla Tab) */}
        {props.setZenMode && (
          <button
            onClick={() => {
              props.sound.playClick();
              props.setZenMode!(prev => !prev);
            }}
            className="px-2.5 h-[22px] rounded text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all bg-[#7c4816] hover:bg-[#9c5a16] text-[#fff6e3] border border-[#f0c46c] shadow-[0_2px_0_#090503] cursor-pointer shrink-0"
            title="Ocultar toda a Interface para Desenhar Limpo (Pressione a tecla Tab)"
          >
            <EyeOff size={12} />
            <span className="hidden sm:inline">Modo Limpo (Tab)</span>
          </button>
        )}

        {/* Alternar Painel Lateral Right Panel */}
        {props.setShowRightPanel && (
          <button
            onClick={() => {
              props.sound.playClick();
              props.setShowRightPanel!(prev => !prev);
            }}
            className={`px-2.5 h-[22px] rounded text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all shrink-0 cursor-pointer border ${
              props.showRightPanel !== false
                ? 'bg-[#362417] text-[#fff6e3] border-[#8b5a2b]'
                : 'bg-[#2a1d14] text-[#9c8262] border-[#523722] hover:text-[#fff6e3]'
            }`}
            title="Mostrar ou Ocultar Painel Lateral de Camadas e Cores"
          >
            <LayersIcon size={12} />
            <span className="hidden sm:inline">Painel</span>
          </button>
        )}

        {/* Simetria / Perspectiva com menu completo de modos */}
        <DesktopPerspectiveMenu props={props} />

        {/* Importar Imagem / Referências */}
        {props.handleImportReference && (
          <div className="relative" ref={refSettingsRef}>
            <input 
              id="desktop-import-image" 
              type="file" 
              accept="image/*" 
              className="hidden" 
              onChange={props.handleImportReference} 
            />
            <button
              onClick={() => {
                props.sound.playClick();
                if (props.referenceImages && props.referenceImages.length > 0) {
                  setShowRefSettings(!showRefSettings);
                } else {
                  document.getElementById('desktop-import-image')?.click();
                }
              }}
              className={`px-2.5 h-[22px] rounded text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                props.referenceImages?.some(r => r.visible) || showRefSettings ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30' : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
              }`}
              title="Importar Imagem (Referência)"
            >
              <ImageIcon size={12} /> {props.referenceImages && props.referenceImages.length > 0 ? 'Referências' : 'Importar Imagem'}
            </button>

            {/* Modal Flutuante de Configuração das Referências */}
            <AnimatePresence>
              {showRefSettings && props.referenceImages && props.referenceImages.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-8 right-0 w-64 bg-[#241811] border-2 border-[#6e4826] shadow-[0_10px_30px_rgba(0,0,0,0.85)] rounded-lg z-50 overflow-hidden"
                >
                  <div className="p-2.5 border-b-2 border-[#523722] flex justify-between items-center bg-[#362417]">
                    <span className="text-[10px] font-bold uppercase text-[#f6ead3] tracking-widest">Imagens Fixadas</span>
                    <button 
                      onClick={() => document.getElementById('desktop-import-image')?.click()}
                      className="p-1 bg-[var(--accent-color)] hover:brightness-110 text-[#140d08] rounded border border-[#f5d799]/50 transition-colors"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <div className="max-h-64 overflow-y-auto custom-scrollbar p-2 space-y-2">
                    {props.referenceImages.map((ref) => (
                      <div key={ref.id} className="p-2 bg-[#1b120c] rounded-md border-2 border-[#523722] space-y-2">
                        <div className="flex items-center gap-2">
                          <img src={ref.url} alt="Ref" className="w-10 h-10 object-cover rounded border border-[#523722] bg-[#140d08]" />
                          <div className="flex-1 flex gap-1 justify-end">
                            <button
                              onClick={() => props.setReferenceImages && props.setReferenceImages((prev: any[]) => prev.map(r => r.id === ref.id ? { ...r, visible: !r.visible } : r))}
                              className={`p-1.5 rounded transition-all ${ref.visible ? 'text-[#f5c258] bg-[#362417] border border-[#6e4826]' : 'text-[#9c8262] hover:text-[#f6ead3] bg-[#2a1c13]'}`}
                            >
                              {ref.visible ? <Eye size={12} /> : <EyeOff size={12} />}
                            </button>
                            <button
                              onClick={() => {
                                props.setReferenceImages && props.setReferenceImages((prev: any[]) => prev.filter(r => r.id !== ref.id));
                                if (props.referenceImages!.length <= 1) setShowRefSettings(false);
                              }}
                              className="p-1.5 text-[#9c8262] hover:text-[#fca5a5] hover:bg-[#3d1a16] rounded transition-all"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </div>
                        {/* Opacity Slider */}
                        <div className="flex items-center gap-2 mt-2 pt-2 border-t border-[#402b1c]">
                          <span className="text-[9px] text-gray-500 uppercase font-bold tracking-widest">Opacidade</span>
                          <input
                            type="range"
                            min="0.05" max="1" step="0.05"
                            value={ref.opacity}
                            onChange={(e) => {
                              props.setReferenceImages && props.setReferenceImages((prev: any[]) => prev.map(r => r.id === ref.id ? { ...r, opacity: parseFloat(e.target.value) } : r));
                            }}
                            className="flex-1 h-1 bg-[#111] rounded-full appearance-none cursor-pointer accent-blue-500"
                          />
                          <span className="text-[9px] text-blue-400 w-6 text-right font-mono">{Math.round(ref.opacity * 100)}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Gravação de Tela (Galeria + REC) */}
        <button
          onClick={() => {
            props.sound.playClick();
            props.togglePanel('timelapse');
          }}
          className={`px-2.5 h-[22px] rounded text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all border ${
            props.isProcessRecording 
              ? 'bg-[#8c2d23] text-[#fff6e3] border-[#ea7865]' 
              : props.activePanel === 'timelapse'
              ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c]'
              : 'bg-[#2a1d14] text-[#d8c29d] border-[#523722] hover:text-[#fff6e3] hover:bg-[#38271c]'
          }`}
          title="Galeria e Gravação de Tela"
        >
          <Film size={12} /> {props.isProcessRecording ? 'Gravando...' : 'Vídeos'}
        </button>

        {/* Fundo da Folha (Apenas Seleção de Fundos) */}
        <button
          onClick={() => { 
            props.sound.playClick(); 
            props.setAjustesInitialTab?.('ambiente'); 
            props.togglePanel('resize'); 
          }}
          className="px-2.5 h-[22px] rounded text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all bg-[#2a1d14] text-[#d8c29d] border border-[#523722] hover:text-[#fff6e3] hover:bg-[#38271c]"
          title="Escolher Fundo da Cena"
        >
          <Monitor size={12} /> Fundo
        </button>

        {/* Redimensionar Folha */}
        <button
          onClick={() => { 
            props.sound.playClick(); 
            props.setAjustesInitialTab?.('tela'); 
            props.togglePanel('resize'); 
          }}
          className="px-2.5 h-[22px] rounded text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all bg-[#2a1d14] text-[#d8c29d] border border-[#523722] hover:text-[#fff6e3] hover:bg-[#38271c]"
          title="Redimensionar Folha"
        >
          <Maximize2 size={12} /> Dimensão
        </button>

        {/* Visão 3D */}
        {props.setIs3D && (
          <button
            onClick={() => { props.sound.playClick(); props.setIs3D!(prev => !prev); }}
            className={`px-2.5 h-[22px] rounded text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all border ${
              props.is3D ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]' : 'bg-[#2a1d14] text-[#d8c29d] border-[#523722] hover:text-[#fff6e3] hover:bg-[#38271c]'
            }`}
          >
            <Box size={12} /> {props.is3D ? 'Visão 3D ON' : 'Modo 3D'}
          </button>
        )}
      </div>
    </div>
  );
};

// --- Toolbar ---
const DesktopToolbar: React.FC<{ props: DesktopModeLayoutProps }> = ({ props }) => {
  const [showBrushDropdown, setShowBrushDropdown] = useState(false);
  const brushRef = useRef<HTMLDivElement>(null);
  useOnClickOutside(brushRef, () => setShowBrushDropdown(false));

  const [showGridMenu, setShowGridMenu] = useState(false);
  const gridMenuRef = useRef<HTMLDivElement>(null);
  useOnClickOutside(gridMenuRef, () => setShowGridMenu(false));

  const getToolName = (tool: Tool) => {
    const names: Record<Tool, string> = {
      pencil: 'Lápis', eraser: 'Borracha', fill: 'Balde de Tinta', 'erase-fill': 'Apagar Preenchimento',
      picker: 'Conta-gotas', shape: 'Formas', select: 'Seleção', hand: 'Mover', text: 'Texto',
      blur: 'Desfoque', smudge: 'Borrar', airbrush: 'Spray', batch: 'Lote',
      gradient: 'Gradiente', 'contour-fill': 'Contorno', trace: 'Traçar'
    };
    return names[tool] || tool;
  };

  const activeBrushObj = BRUSH_TYPES.find(b => b.id === props.brushType) || BRUSH_TYPES[0];

  return (
    <div className="flex items-center h-[36px] bg-[#241811] border-b-2 border-[#523722] px-2.5 overflow-x-auto select-none gap-3 shrink-0 scrollbar-none flex-nowrap w-full">
      {/* Nome da Ferramenta */}
      <div className="flex items-center pr-3 border-r border-[#523722] shrink-0">
        <span className="text-[#f6ead3] text-xs font-semibold">{getToolName(props.currentTool)}</span>
      </div>

      {/* Seletor de Tipo de Pincel (disponível para Lápis/Spray/Desfoque) */}
      {(props.currentTool === 'pencil' || props.currentTool === 'airbrush' || props.currentTool === 'blur') && (
        <div className="relative shrink-0" ref={brushRef}>
          <button
            onClick={() => setShowBrushDropdown(!showBrushDropdown)}
            className="flex items-center gap-1.5 bg-[#1b120c] hover:bg-[#332318] text-[#f6ead3] text-xs px-2.5 py-1 rounded border border-[#523722] transition-all"
          >
            <PixelPencilIcon size={14} className="text-[#f5c258]" />
            <span className="font-medium">{activeBrushObj.label}</span>
            <ChevronDown size={12} className="text-[#9c8262] ml-1" />
          </button>

          <AnimatePresence>
            {showBrushDropdown && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="absolute top-8 left-0 w-64 pixel-floating-panel rounded-lg z-50 p-1 space-y-1 max-h-72 overflow-y-auto custom-scrollbar"
              >
                <div className="text-[10px] font-bold text-[#9c8262] uppercase tracking-widest px-2 py-1 border-b border-[#523722]">
                  Estilos de Pincel
                </div>
                {BRUSH_TYPES.map(brush => (
                  <button
                    key={brush.id}
                    onClick={() => {
                      props.sound.playClick();
                      props.setBrushType(brush.id);
                      setShowBrushDropdown(false);
                    }}
                    className={`w-full flex flex-col items-start px-2.5 py-1.5 rounded text-left transition-all ${
                      props.brushType === brush.id
                        ? 'bg-[var(--accent-color)] text-[#fff6e3]'
                        : 'text-[#d8c29d] hover:bg-[#332318] hover:text-[#fff6e3]'
                    }`}
                  >
                    <span className="text-xs font-bold">{brush.label}</span>
                    <span className="text-[9px] opacity-75">{brush.desc}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Controles Dinâmicos baseados na ferramenta */}
      <div className="flex items-center space-x-4 flex-nowrap shrink-0">
        {(props.currentTool === 'pencil' || props.currentTool === 'eraser' || props.currentTool === 'airbrush' || props.currentTool === 'blur' || props.currentTool === 'smudge') && (
          <>
            <div className="flex items-center space-x-2">
              <span className="text-[#d8c29d] text-xs font-medium">Tamanho:</span>
              <input 
                type="number" 
                value={props.currentTool === 'eraser' ? props.eraserSize : props.brushSize}
                onChange={(e) => {
                  const val = Math.max(1, Math.min(100, parseInt(e.target.value) || 1));
                  if (props.currentTool === 'eraser') props.setEraserSize(val);
                  else props.setBrushSize(val);
                }}
                className="w-12 bg-[#1b120c] text-[#f6ead3] text-xs border border-[#523722] rounded px-1.5 h-6 focus:outline-none focus:border-[#f0c46c] text-center font-bold"
              />
              <input
                type="range"
                min="1" max="100"
                value={props.currentTool === 'eraser' ? props.eraserSize : props.brushSize}
                onChange={(e) => {
                  if (props.currentTool === 'eraser') props.setEraserSize(Number(e.target.value));
                  else props.setBrushSize(Number(e.target.value));
                }}
                className="w-24 h-1.5 bg-[#1b120c] rounded appearance-none cursor-pointer accent-[var(--accent-color)]"
              />
            </div>
            
            {props.currentTool !== 'eraser' && (
              <>
                <div className="w-px h-5 bg-[#523722]" />
                <div className="flex items-center space-x-2">
                  <span className="text-[#d8c29d] text-xs font-medium">Opacidade:</span>
                  <input 
                    type="number" 
                    value={Math.round(props.brushOpacity * 100)}
                    onChange={(e) => {
                      const val = Math.max(1, Math.min(100, parseInt(e.target.value) || 100));
                      props.setBrushOpacity(val / 100);
                    }}
                    className="w-12 bg-[#1b120c] text-[#f6ead3] text-xs border border-[#523722] rounded px-1.5 h-6 focus:outline-none focus:border-[#f0c46c] text-center font-bold"
                  />
                  <span className="text-[#d8c29d] text-xs">%</span>
                </div>

                <div className="w-px h-5 bg-[#333]" />
                <label className="flex items-center space-x-1.5 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={props.perfectStrokeEnabled}
                    onChange={(e) => props.setPerfectStrokeEnabled(e.target.checked)}
                    className="w-3.5 h-3.5 accent-blue-500 cursor-pointer rounded"
                  />
                  <span className="text-[#cbb292] text-xs font-medium">Estabilizador Traço</span>
                </label>

                {/* Controles da Caneta Stylus na Barra Superior */}
                <div className="w-px h-5 bg-[#523722]" />
                <div className="flex items-center gap-1.5">
                  {props.setSizePressureEnabled && (
                    <button
                      onClick={() => { props.sound.playClick(); props.setSizePressureEnabled!(!props.sizePressureEnabled); }}
                      className={`px-2 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-all border ${
                        props.sizePressureEnabled ? 'bg-[var(--accent-color)] border-[#f5d799]/50 text-[#140d08]' : 'bg-[#1b120c] text-[#cbb292] border-[#523722] hover:text-[#f6ead3]'
                      }`}
                      title="Ativar Pressão no Tamanho da Caneta"
                    >
                      <Maximize2 size={13} /> Pressão Tamanho
                    </button>
                  )}

                  {props.setOpacityPressureEnabled && (
                    <button
                      onClick={() => { props.sound.playClick(); props.setOpacityPressureEnabled!(!props.opacityPressureEnabled); }}
                      className={`px-2 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-all border ${
                        props.opacityPressureEnabled ? 'bg-[var(--accent-color)] border-[#f5d799]/50 text-[#140d08]' : 'bg-[#1b120c] text-[#cbb292] border-[#523722] hover:text-[#f6ead3]'
                      }`}
                      title="Ativar Pressão na Opacidade da Caneta"
                    >
                      <Droplet size={13} /> Pressão Opacidade
                    </button>
                  )}

                  {/* Slider de Precisão / Sensibilidade da Caneta */}
                  {props.setPenSensitivity && (
                    <>
                      <div className="w-px h-5 bg-[#523722]" />
                      <div className="flex items-center gap-1.5">
                        <span className="text-[#cbb292] text-xs font-medium">Precisão:</span>
                        <input
                          type="range"
                          min="0.3" max="2.5" step="0.1"
                          value={props.penSensitivity || 1.0}
                          onChange={(e) => props.setPenSensitivity!(parseFloat(e.target.value))}
                          className="w-20 h-1.5 bg-[#1b120c] rounded-lg appearance-none cursor-pointer accent-[var(--accent-color)]"
                        />
                        <span className="text-[#f6ead3] text-xs font-mono font-bold w-10 text-right">
                          {Math.round((props.penSensitivity || 1.0) * 100)}%
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </>
            )}
          </>
        )}

        {/* Shape Controls */}
        {props.currentTool === 'shape' && (
          <div className="flex items-center space-x-2">
            <span className="text-[#cbb292] text-xs font-medium">Forma:</span>
            <div className="flex bg-[#1b120c] rounded border-2 border-[#523722] overflow-hidden p-0.5">
              {[
                { type: 'line', icon: Minus, label: 'Linha' },
                { type: 'rect', icon: Square, label: 'Retângulo' },
                { type: 'circle', icon: Circle, label: 'Círculo' },
              ].map(shape => (
                <button
                  key={shape.type}
                  onClick={() => props.setCurrentShape(shape.type as ShapeType)}
                  className={`p-1 rounded-sm ${props.currentShape === shape.type ? 'bg-[var(--accent-color)] text-[#140d08]' : 'text-[#cbb292] hover:text-[#f6ead3]'}`}
                  title={shape.label}
                >
                  <shape.icon size={14} />
                </button>
              ))}
            </div>
            
            <div className="w-px h-5 bg-[#523722] mx-2" />
            <span className="text-[#cbb292] text-xs font-medium">Espessura:</span>
            <input 
              type="number" 
              value={props.brushSize}
              onChange={(e) => {
                const val = Math.max(1, Math.min(100, parseInt(e.target.value) || 1));
                props.setBrushSize(val);
              }}
              className="w-12 bg-[#1b120c] text-[#f6ead3] text-xs border-2 border-[#523722] rounded px-1.5 h-6 focus:outline-none focus:border-[var(--accent-color)] text-center font-bold"
            />
          </div>
        )}

        {/* Selection Controls - Professional */}
        {props.currentTool === 'select' && (
          <div className="flex items-center space-x-3">
            {/* Tipo: Retângulo vs Varinha vs Laço */}
            <div className="flex items-center gap-1 bg-[#1b120c] p-0.5 rounded border-2 border-[#523722]">
              <button
                onClick={() => { props.sound.playClick(); props.setSelectType?.('rect'); }}
                className={`px-2 py-0.5 rounded text-xs font-bold transition-all flex items-center gap-1 ${
                  (props.selectType === 'rect' || !props.selectType) ? 'bg-[var(--accent-color)] text-[#140d08]' : 'text-[#cbb292] hover:text-[#f6ead3]'
                }`}
              >
                <Square size={12} /> Retângulo
              </button>
              <button
                onClick={() => { props.sound.playClick(); props.setSelectType?.('magic-wand'); }}
                className={`px-2 py-0.5 rounded text-xs font-bold transition-all flex items-center gap-1 ${
                  props.selectType === 'magic-wand' ? 'bg-[var(--accent-color)] text-[#140d08]' : 'text-[#cbb292] hover:text-[#f6ead3]'
                }`}
              >
                <Wand2 size={12} /> Varinha
              </button>
              <button
                onClick={() => { props.sound.playClick(); props.setSelectType?.('lasso'); }}
                className={`px-2 py-0.5 rounded text-xs font-bold transition-all flex items-center gap-1 ${
                  props.selectType === 'lasso' ? 'bg-[var(--accent-color)] text-[#140d08]' : 'text-[#cbb292] hover:text-[#f6ead3]'
                }`}
              >
                <Scissors size={12} /> Laço
              </button>
            </div>

            <div className="w-px h-5 bg-[#523722]" />

            {/* Modos: Novo, Adicionar, Subtrair */}
            <div className="flex items-center gap-1 bg-[#1b120c] p-0.5 rounded border-2 border-[#523722]">
              {[
                { id: 'replace', label: 'Novo' },
                { id: 'add', label: '+' },
                { id: 'subtract', label: '-' }
              ].map(m => (
                <button
                  key={m.id}
                  onClick={() => { props.sound.playClick(); props.setSelectMode?.(m.id); }}
                  className={`px-2 py-0.5 rounded text-xs font-bold transition-all ${
                    (props.selectMode || 'replace') === m.id ? 'bg-[var(--accent-color)] text-[#140d08]' : 'text-[#cbb292] hover:text-[#f6ead3]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="w-px h-5 bg-[#523722]" />

            {/* Ações de Seleção */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => { props.sound.playClick(); props.copySelection?.(); }}
                disabled={!props.selection && !props.selectionMask}
                className="px-2.5 py-1 bg-[#1b120c] hover:bg-[#362417] text-[#f6ead3] text-xs font-bold rounded border-2 border-[#523722] disabled:opacity-30 disabled:pointer-events-none transition-all flex items-center gap-1"
                title="Copiar Seleção"
              >
                <Copy size={12} /> Copiar
              </button>

              <button
                onClick={() => { props.sound.playClick(); props.handlePaste?.(); }}
                className="px-2.5 py-1 bg-[#1b120c] hover:bg-[#1e3a28] text-[#f6ead3] text-xs font-bold rounded border-2 border-[#523722] transition-all flex items-center gap-1"
                title="Colar Seleção"
              >
                <Download size={12} /> Colar
              </button>

              <button
                onClick={() => { props.sound.playClick(); props.cutSelection?.(); }}
                disabled={!props.selection && !props.selectionMask}
                className="px-2.5 py-1 bg-[#1b120c] hover:bg-[#3d2514] text-[#f6ead3] text-xs font-bold rounded border-2 border-[#523722] disabled:opacity-30 disabled:pointer-events-none transition-all flex items-center gap-1"
                title="Cortar Seleção"
              >
                <Scissors size={12} /> Cortar
              </button>

              <button
                onClick={() => { props.sound.playClick(); props.invertSelectionMask?.(); }}
                disabled={!props.selectionMask}
                className="px-2 py-1 bg-[#1b120c] hover:bg-[#362417] text-[#cbb292] hover:text-[#f6ead3] text-xs font-bold rounded border-2 border-[#523722] disabled:opacity-30 disabled:pointer-events-none transition-all"
                title="Inverter Seleção"
              >
                Inverter
              </button>

              <button
                onClick={() => { props.sound.playClick(); props.clearSelectionMask?.(); }}
                disabled={!props.selectionMask && !props.selection}
                className="px-2 py-1 bg-[#3d1a16] hover:bg-[#52221c] text-[#fca5a5] text-xs font-bold rounded border-2 border-[#7f1d1d] disabled:opacity-30 disabled:pointer-events-none transition-all flex items-center gap-1"
                title="Deselecionar Tudo"
              >
                <Trash2 size={12} /> Limpar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const GradientIcon: React.FC<{ className?: string; size?: number }> = ({ className = '', size = 18 }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <rect x="3" y="3" width="18" height="18" rx="3.5" stroke="currentColor" strokeWidth="2" />
    <rect x="5.5" y="5.5" width="4.5" height="13" fill="currentColor" />
    <rect x="11" y="5.5" width="2" height="13" fill="currentColor" opacity="0.85" />
    <rect x="14" y="6" width="2" height="2.5" fill="currentColor" opacity="0.75" />
    <rect x="14" y="10.5" width="2" height="2.5" fill="currentColor" opacity="0.75" />
    <rect x="14" y="15" width="2" height="2.5" fill="currentColor" opacity="0.75" />
    <rect x="17" y="7" width="1.8" height="1.8" fill="currentColor" opacity="0.45" />
    <rect x="17" y="12" width="1.8" height="1.8" fill="currentColor" opacity="0.45" />
    <rect x="17" y="16" width="1.8" height="1.8" fill="currentColor" opacity="0.45" />
  </svg>
);

// --- Ícone Customizado de Xadrez 2x2 ---
const CheckerboardIcon: React.FC<{ className?: string; size?: number }> = ({ className = '', size = 16 }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 16 16" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <rect x="1" y="1" width="14" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
    <rect x="2.5" y="2.5" width="5.5" height="5.5" fill="currentColor" />
    <rect x="8" y="8" width="5.5" height="5.5" fill="currentColor" />
  </svg>
);

// --- Widget do Xadrez no Canto Lateral Direito ---
const DesktopGridWidget: React.FC<{ props: DesktopModeLayoutProps }> = ({ props }) => {
  const [showGridMenu, setShowGridMenu] = useState(false);
  const widgetRef = useRef<HTMLDivElement>(null);
  useOnClickOutside(widgetRef, () => setShowGridMenu(false));

  return (
    <div className="relative shrink-0 select-none" ref={widgetRef}>
      <button
        onClick={() => {
          props.sound.playClick();
          setShowGridMenu(prev => !prev);
          if (!props.showGrid) {
            props.setShowGrid(true);
          }
        }}
        className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-2 cursor-pointer border-2 shadow-[0_3px_0_#090503] ${
          props.showGrid 
            ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c]' 
            : 'bg-[#241811] text-[#d8c29d] border-[#523722] hover:text-[#fff6e3] hover:bg-[#332318]'
        }`}
        title="Clique para abrir a barra de ajustes do Xadrez da Folha (Calibre, Estilos, Visibilidade)"
      >
        <CheckerboardIcon size={14} className={props.showGrid ? 'text-[#fff6e3]' : 'text-[#f5c258]'} />
        <span>Xadrez da Folha</span>
        <span className="text-[10px] font-mono opacity-90 bg-[#140d08] px-1.5 py-0.5 rounded border border-[#523722]">
          {props.gridSize || 16}px
        </span>
        <ChevronDown size={12} className={`transition-transform duration-200 ${showGridMenu ? 'rotate-180' : ''}`} />
      </button>

      {props.setSeamlessMode && (
        <button
          onClick={() => {
            props.sound.playClick();
            props.setSeamlessMode?.(prev => !prev);
          }}
          className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border-2 shadow-[0_3px_0_#090503] ${
            props.seamlessMode 
              ? 'bg-[#d98a26] text-[#140d08] font-black border-[#f0c46c]' 
              : 'bg-[#241811] text-[#d8c29d] border-[#523722] hover:text-[#fff6e3] hover:bg-[#332318]'
          }`}
          title="Modo Textura Contínua (Seamless Tilemap 3x3)"
        >
          <Grid size={14} className={props.seamlessMode ? 'text-[#140d08]' : 'text-[#f5c258]'} />
          <span>Tilemap 3x3</span>
        </button>
      )}

      {/* Menu / Barra que aparece PARA BAIXO no Canto Lateral Direito */}
      <AnimatePresence>
        {showGridMenu && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute top-10 right-0 w-72 pixel-floating-panel rounded-lg z-50 p-3.5 flex flex-col gap-3.5 text-[#f6ead3]"
          >
            {/* Top Header */}
            <div className="flex items-center justify-between border-b border-[#523722] pb-2">
              <div className="flex items-center gap-2">
                <CheckerboardIcon size={16} className="text-[#f5c258]" />
                <span className="text-xs font-bold uppercase tracking-wider">Ajustes do Xadrez / Malha</span>
              </div>
              <button 
                onClick={() => setShowGridMenu(false)}
                className="text-[#d8c29d] hover:text-[#fff6e3] p-1 rounded hover:bg-[#332318] transition-colors"
              >
                <X size={14} />
              </button>
            </div>

            {/* Botão de Ligar / Desligar Xadrez */}
            <div 
              onClick={() => { 
                props.sound.playClick(); 
                props.setShowGrid(!props.showGrid); 
              }}
              className={`flex items-center justify-between p-2.5 rounded-md cursor-pointer transition-all border-2 ${
                props.showGrid
                  ? 'bg-[#362417] border-[#f0c46c] text-[#fff6e3]' 
                  : 'bg-[#1b120c] border-[#523722] text-[#d8c29d] hover:bg-[#2a1d14]'
              }`}
            >
              <span className="text-xs font-bold uppercase tracking-wider">Exibir Xadrez na Folha</span>
              <div className={`w-8 h-4.5 rounded p-0.5 border border-[#120a06] transition-colors ${props.showGrid ? 'bg-[var(--accent-color)]' : 'bg-[#38271c]'}`}>
                <div className={`w-3.5 h-3.5 rounded-[2px] bg-[#f6ead3] transition-transform ${props.showGrid ? 'translate-x-3.5' : 'translate-x-0'}`} />
              </div>
            </div>

            {/* BARRA DE AUMENTAR E DIMINUIR TAMANHO/CALIBRE DO XADREZ */}
            <div className="flex flex-col gap-1.5 bg-[#1b120c] p-3 rounded-md border-2 border-[#523722]">
              <div className="flex justify-between items-center text-[10px] font-bold text-[#d8c29d] uppercase">
                <span>Calibre / Tamanho:</span>
                <span className="text-[#f5c258] font-mono font-bold text-xs bg-[#241811] px-2 py-0.5 rounded border border-[#523722]">
                  {props.gridSize || 16}px
                </span>
              </div>
              
              <div className="flex items-center gap-2 mt-1">
                <button
                  onClick={() => {
                    props.sound.playClick();
                    if (props.setGridSize) {
                      props.setGridSize(Math.max(1, (props.gridSize || 16) - 1));
                    }
                  }}
                  className="w-8 h-8 bg-[#2a1d14] hover:bg-[var(--accent-color)] text-[#f6ead3] font-bold text-base rounded border border-[#523722] flex items-center justify-center transition-all active:scale-95 shrink-0"
                  title="Diminuir calibre (-1px)"
                >
                  -
                </button>

                <input 
                  type="range" 
                  min="1" max="128" step="1"
                  value={props.gridSize || 16}
                  onChange={(e) => {
                    if (props.setGridSize) props.setGridSize(parseInt(e.target.value) || 1);
                  }}
                  className="w-full h-2 bg-[#2e1f15] rounded appearance-none cursor-pointer accent-[var(--accent-color)]"
                  title="Arrastar para aumentar ou diminuir a grade"
                />

                <button
                  onClick={() => {
                    props.sound.playClick();
                    if (props.setGridSize) {
                      props.setGridSize(Math.min(128, (props.gridSize || 16) + 1));
                    }
                  }}
                  className="w-8 h-8 bg-[#2a1d14] hover:bg-[var(--accent-color)] text-[#f6ead3] font-bold text-base rounded border border-[#523722] flex items-center justify-center transition-all active:scale-95 shrink-0"
                  title="Aumentar calibre (+1px)"
                >
                  +
                </button>
              </div>
            </div>

            {/* Formato: Xadrez, Linhas, Pontos */}
            <div className="flex flex-col gap-1.5">
              <span className="text-[10px] font-bold text-[#9c8262] uppercase tracking-wider">Estilo / Formato:</span>
              <div className="grid grid-cols-3 gap-1.5 bg-[#1b120c] p-1 rounded-md border-2 border-[#523722]">
                {[
                  { id: 'checkerboard', label: 'Xadrez' },
                  { id: 'lines', label: 'Linhas' },
                  { id: 'dots', label: 'Pontos' }
                ].map(m => (
                  <button
                    key={m.id}
                    onClick={() => {
                      props.sound.playClick();
                      if (props.setGridMode) props.setGridMode(m.id as any);
                    }}
                    className={`py-1.5 rounded text-[10px] font-bold transition-all ${
                      (props.gridMode || 'checkerboard') === m.id
                        ? 'bg-[var(--accent-color)] text-[#fff6e3] shadow-[0_2px_0_#090503]'
                        : 'text-[#d8c29d] hover:text-[#fff6e3] hover:bg-[#2a1d14]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Opacidade Slider */}
            {props.setGridOpacity && (
              <div className="flex flex-col gap-1.5 bg-[#1b120c] p-3 rounded-md border-2 border-[#523722]">
                <div className="flex justify-between items-center text-[10px] font-bold text-[#d8c29d] uppercase">
                  <span>Transparência:</span>
                  <span className="text-[#f5c258] font-mono font-bold text-xs">
                    {Math.round((props.gridOpacity || 0.4) * 100)}%
                  </span>
                </div>
                <input 
                  type="range" 
                  min="0.05" max="1" step="0.05"
                  value={props.gridOpacity || 0.4}
                  onChange={(e) => {
                    if (props.setGridOpacity) props.setGridOpacity(parseFloat(e.target.value) || 0.4);
                  }}
                  className="w-full h-1.5 bg-[#2e1f15] rounded appearance-none cursor-pointer accent-[var(--accent-color)]"
                />
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Tool Panel ---
const DesktopToolPanel: React.FC<{ props: DesktopModeLayoutProps }> = ({ props }) => {
  const [showBrushMenu, setShowBrushMenu] = useState(false);
  const brushPanelRef = useRef<HTMLDivElement>(null);
  useOnClickOutside(brushPanelRef, () => setShowBrushMenu(false));

  const [cycleIndex, setCycleIndex] = useState(0);

  useEffect(() => {
    if (!props.savedUserColors || props.savedUserColors.length === 0) return;
    const interval = setInterval(() => {
      setCycleIndex(prev => (prev + 1) % props.savedUserColors!.length);
    }, 2500);
    return () => clearInterval(interval);
  }, [props.savedUserColors]);

  const secondaryColor = props.savedUserColors && props.savedUserColors.length > 0 
    ? props.savedUserColors[cycleIndex] 
    : 'white';
  const toolGroups = [
    [
      { id: 'hand', icon: PixelHandIcon, label: 'Mover (H)' },
      { id: 'select', icon: PixelSelectIcon, label: 'Seleção (M)' }
    ],
    [
      { id: 'pencil', icon: PixelPencilIcon, label: 'Lápis (B)', hasSubmenu: true },
      { id: 'eraser', icon: PixelEraserIcon, label: 'Borracha (E)' },
      { id: 'fill', icon: PixelBucketIcon, label: 'Preencher (G)' },
      { id: 'picker', icon: PixelPipetteIcon, label: 'Conta-gotas (I)' }
    ],
    [
      { id: 'gradient', icon: PixelGradientIcon, label: 'Gradiente Dither (Degradê)' },
      { id: 'contour-fill', icon: PixelContourIcon, label: 'Contorno Preenchido' },
      { id: 'shape', icon: PixelShapeIcon, label: 'Formas (U)' },
      { id: 'text', icon: PixelTextIcon, label: 'Texto (T)' }
    ],
    [
      { id: 'blur', icon: PixelBlurIcon, label: 'Desfoque' },
      { id: 'smudge', icon: PixelSmudgeIcon, label: 'Borrar' },
      { id: 'airbrush', icon: PixelSprayIcon, label: 'Spray' }
    ]
  ];

  return (
    <div className="w-[42px] sm:w-[48px] bg-[#241811] border-r-2 border-[#523722] flex flex-col items-center py-1.5 h-full max-h-full overflow-y-auto hide-scrollbar z-20 shrink-0 gap-1 justify-start sm:justify-center my-auto select-none">
      {toolGroups.map((group, groupIdx) => (
        <React.Fragment key={groupIdx}>
          {groupIdx > 0 && <div className="w-5 sm:w-6 h-[2px] bg-[#523722] my-0.5 shrink-0" />}
          {group.map((tool) => {
            const isActive = props.currentTool === tool.id;
            const Icon = tool.icon;
            return (
              <div key={tool.id} className="relative group mb-0.5 shrink-0" ref={tool.id === 'pencil' ? brushPanelRef : undefined}>
                <button
                  onClick={() => {
                    props.sound.playClick();
                    props.selectTool(tool.id as Tool);
                    if (tool.id === 'pencil') {
                      setShowBrushMenu(!showBrushMenu);
                    }
                  }}
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-md flex items-center justify-center transition-all duration-100 relative border-2
                    ${isActive 
                      ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]' 
                      : 'text-[#d8c29d] border-transparent hover:bg-[#332318] hover:border-[#6e4826] hover:text-[#fff6e3]'
                    }
                  `}
                >
                  {isActive && <div className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#ffe29a]" />}
                  <Icon size={17} className="sm:w-[19px] sm:h-[19px]" />
                </button>

                {/* Submenu Popover de Pincéis abaixo do Lápis */}
                {tool.id === 'pencil' && showBrushMenu && (
                  <AnimatePresence>
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      className="absolute left-12 top-0 w-60 pixel-floating-panel rounded-lg z-50 p-2 space-y-1 custom-scrollbar max-h-80 overflow-y-auto"
                    >
                      <div className="text-[10px] font-bold text-[#9c8262] uppercase tracking-widest px-2 py-1 border-b border-[#523722] flex items-center justify-between">
                        <span>Pincéis do Lápis</span>
                        <X size={12} className="cursor-pointer hover:text-[#fff6e3]" onClick={() => setShowBrushMenu(false)} />
                      </div>
                      {BRUSH_TYPES.map(brush => (
                        <button
                          key={brush.id}
                          onClick={() => {
                            props.sound.playClick();
                            props.setBrushType(brush.id);
                            setShowBrushMenu(false);
                          }}
                          className={`w-full flex flex-col items-start px-2 py-1.5 rounded text-left transition-all ${
                            props.brushType === brush.id
                              ? 'bg-[var(--accent-color)] text-[#fff6e3] font-bold'
                              : 'text-[#d8c29d] hover:bg-[#332318] hover:text-[#fff6e3]'
                          }`}
                        >
                          <span className="text-xs">{brush.label}</span>
                          <span className="text-[9px] opacity-70">{brush.desc}</span>
                        </button>
                      ))}
                    </motion.div>
                  </AnimatePresence>
                )}

                {/* Tooltip */}
                <div className="absolute left-12 top-1/2 -translate-y-1/2 bg-[#140d08] border border-[#8b5a2b] text-[#f6ead3] text-xs py-1 px-2 rounded opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 shadow-[0_2px_0_#090503]">
                  {tool.label}
                </div>
              </div>
            );
          })}
        </React.Fragment>
      ))}
      
      {/* Swatch de Cor Atual */}
      <div className="mt-auto mb-2 flex flex-col items-center gap-2">
        <div className="relative w-8 h-8 cursor-pointer group" onClick={() => props.togglePanel('color')}>
          <div 
            className="absolute bottom-0 right-0 w-6 h-6 rounded-sm border-2 border-[#120a06] shadow-sm z-0 transition-colors duration-1000" 
            style={{ backgroundColor: secondaryColor }}
          />
          <div 
            className="absolute top-0 left-0 w-6 h-6 rounded-sm border-2 border-[#f0c46c] shadow-sm z-10"
            style={{ backgroundColor: props.currentColor }}
          />
          <div className="absolute left-12 top-1/2 -translate-y-1/2 bg-[#140d08] border border-[#8b5a2b] text-[#f6ead3] text-xs py-1 px-2 rounded opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
            Aba de Cores
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Right Panel ---
const DesktopRightPanel: React.FC<{ props: DesktopModeLayoutProps }> = ({ props }) => {
  const [activeTab, setActiveTab] = useState<'colors' | 'layers' | 'history'>('colors');

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 0, g: 0, b: 0 };
  };

  const rgbToHex = (r: number, g: number, b: number) => {
    return "#" + (1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1);
  };

  const rgb = hexToRgb(props.currentColor);

  const handleRgbChange = (channel: 'r' | 'g' | 'b', value: number) => {
    const newRgb = { ...rgb, [channel]: value };
    props.setCurrentColor(rgbToHex(newRgb.r, newRgb.g, newRgb.b));
  };

  const tabs = [
    { id: 'colors', label: '🎨 Cores', icon: Palette },
    { id: 'layers', label: '📑 Camadas', icon: LayersIcon },
    { id: 'history', label: '⏪ Histórico', icon: History }
  ] as const;

  return (
    <div className="w-[240px] sm:w-[260px] max-w-[85vw] bg-[#241811] border-l-2 border-[#523722] flex flex-col h-full z-10 text-sm shrink-0 shadow-[inset_1px_0_0_rgba(255,224,178,0.08)]">
      {/* Abas */}
      <div className="flex items-center h-[36px] bg-[#1b120c] border-b-2 border-[#523722]">
        <div className="flex-1 flex h-full">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => { props.sound.playClick(); setActiveTab(tab.id); }}
              className={`flex-1 h-full flex items-center justify-center text-xs font-semibold transition-colors relative
                ${activeTab === tab.id ? 'text-[#f6ead3] bg-[#2e1f15]' : 'text-[#9c8262] hover:text-[#f6ead3] bg-[#1b120c]'}
              `}
            >
              {activeTab === tab.id && <div className="absolute top-0 left-0 right-0 h-0.5 bg-[#f0c46c]" />}
              {tab.label}
            </button>
          ))}
        </div>
        {props.setShowRightPanel && (
          <button
            onClick={() => { props.sound.playClick(); props.setShowRightPanel!(false); }}
            className="w-8 h-full flex items-center justify-center text-[#9c8262] hover:text-[#fff6e3] hover:bg-[#38271c] transition-colors border-l border-[#523722]"
            title="Ocultar Painel Lateral"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Conteúdo das Abas */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-3 custom-scrollbar">
        {/* ABA DE CORES */}
        {activeTab === 'colors' && (
          <div className="flex flex-col gap-4">
            {/* Roda de Cores HSV Profissional */}
            <div className="flex flex-col items-center">
              <div className="w-full h-44 rounded-md overflow-hidden border-2 border-[#523722] custom-color-picker">
                <HexColorPicker 
                  color={props.currentColor} 
                  onChange={props.setCurrentColor}
                  style={{ width: '100%', height: '100%' }}
                />
              </div>
            </div>

            {/* Input HEX & Preview & Salvar */}
            <div className="flex items-center gap-2">
              <div 
                className="w-10 h-10 rounded border-2 border-[#523722] shrink-0"
                style={{ backgroundColor: props.currentColor }}
              />
              <div className="flex flex-col flex-1">
                <label className="text-[#9c8262] text-[9px] font-bold uppercase tracking-wider mb-0.5">HEX</label>
                <input 
                  type="text" 
                  value={props.currentColor.toUpperCase()}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (/^#[0-9A-F]{0,6}$/i.test(val)) props.setCurrentColor(val);
                  }}
                  className="bg-[#1b120c] border border-[#523722] rounded px-2 py-1 text-[#f6ead3] text-xs font-mono font-bold w-full focus:border-[#f0c46c] focus:outline-none uppercase"
                />
              </div>
              {props.saveColorToFavorites && (
                <button
                  onClick={() => { props.sound.playClick(); props.saveColorToFavorites?.(props.currentColor); }}
                  className={`p-2.5 rounded border transition-all flex items-center justify-center shrink-0 active:translate-y-0.5 ${
                    props.savedUserColors?.some(c => c.toLowerCase() === props.currentColor.toLowerCase())
                      ? 'bg-[#d98a26] text-[#140d08] border-[#f0c46c]'
                      : 'bg-[#1b120c] hover:bg-[#38271c] text-[#f5c258] border-[#523722]'
                  }`}
                  title="Salvar esta cor nas Cores Salvas"
                >
                  <Star size={16} className={props.savedUserColors?.some(c => c.toLowerCase() === props.currentColor.toLowerCase()) ? 'fill-black' : ''} />
                </button>
              )}
            </div>

            {props.onOpenExtractor && (
              <button
                onClick={() => { props.sound.playClick(); props.onOpenExtractor?.(); }}
                className="w-full py-2.5 px-3 bg-[#1b120c] hover:bg-[#332318] text-[#f6ead3] font-black text-xs uppercase tracking-wider rounded border-2 border-[#523722] transition-all flex items-center justify-center gap-2 active:translate-y-0.5 my-1"
              >
                <Palette size={14} />
                <span>Extrair Paleta por Foto</span>
              </button>
            )}

            {/* Sliders RGB */}
            <div className="flex flex-col gap-2 pt-1 border-t border-white/5">
              <span className="text-[#888] text-[10px] font-bold uppercase tracking-wider">Canais RGB</span>
              {[
                { channel: 'r' as const, label: 'R', color: '#ff4444', value: rgb.r },
                { channel: 'g' as const, label: 'G', color: '#44ff44', value: rgb.g },
                { channel: 'b' as const, label: 'B', color: '#4444ff', value: rgb.b }
              ].map(c => (
                <div key={c.channel} className="flex items-center gap-2">
                  <span className="text-xs text-[#888] w-3 font-bold">{c.label}</span>
                  <input 
                    type="range" 
                    min="0" max="255" 
                    value={c.value}
                    onChange={(e) => handleRgbChange(c.channel, Number(e.target.value))}
                    className="w-full h-1 bg-[#1a1a1f] rounded appearance-none cursor-pointer accent-blue-500"
                  />
                  <input 
                    type="number"
                    value={c.value}
                    onChange={(e) => handleRgbChange(c.channel, Math.max(0, Math.min(255, Number(e.target.value))))}
                    className="w-10 bg-[#1a1a1f] border border-[#444] rounded text-white text-xs text-center font-bold px-1 h-5 hide-arrows"
                  />
                </div>
              ))}
            </div>

            {/* Paletas Temáticas e Gradientes com Cores Visíveis */}
            <div className="mt-2 pt-2 border-t border-white/5 space-y-3">
              <span className="text-[#888] text-[10px] font-bold uppercase tracking-wider block">Paletas & Gradientes</span>
              {GRADIENT_PALETTES.map((pal, pIdx) => (
                <div key={pIdx} className="space-y-1">
                  <span className="text-[10px] text-gray-300 font-semibold">{pal.name}</span>
                  <div className="flex rounded-lg overflow-hidden border border-[#555] h-6 cursor-pointer shadow-md">
                    {pal.colors.map((col, cIdx) => (
                      <div
                        key={cIdx}
                        role="button"
                        onClick={() => { props.sound.playClick(); props.setCurrentColor(col); }}
                        className="flex-1 h-full transition-all cursor-pointer hover:scale-110 hover:z-10 focus:outline-none"
                        style={{ backgroundColor: col || "transparent", minHeight: '24px' }}
                        title={col}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ABA DE CAMADAS */}
        {activeTab === 'layers' && (
          <div className="flex flex-col h-full space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[#888] text-xs font-bold uppercase tracking-wider">Camadas</span>
              <button 
                onClick={() => { props.sound.playClick(); props.addLayer(); }}
                className="px-2 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-bold flex items-center gap-1 transition-all"
                title="Nova Camada"
              >
                <Plus size={14} /> Nova
              </button>
            </div>

            {/* Configurações de Fundo do Canvas */}
            <div className="bg-[#1b120c] p-2.5 rounded-md border-2 border-[#523722] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-[#cbb292] uppercase tracking-wider">Fundo da Folha</span>
                {props.setTransparentBackground && (
                  <button
                    onClick={() => { props.sound.playClick(); props.setTransparentBackground!(!props.transparentBackground); }}
                    className={`px-2 py-0.5 rounded border text-[9px] font-bold uppercase ${
                      props.transparentBackground ? 'bg-[var(--accent-color)] border-[#f5d799]/50 text-[#140d08]' : 'bg-[#2a1c13] border-[#523722] text-[#cbb292]'
                    }`}
                  >
                    {props.transparentBackground ? 'Transparente (PNG)' : 'Sólido'}
                  </button>
                )}
              </div>
              {props.setCanvasBackgroundColor && !props.transparentBackground && (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-[#cbb292]">Cor Fundo:</span>
                  <input
                    type="color"
                    value={props.canvasBackgroundColor || "#ffffff"}
                    onChange={(e) => props.setCanvasBackgroundColor!(e.target.value)}
                    className="w-6 h-6 rounded cursor-pointer border-2 border-[#6e4826] bg-transparent"
                  />
                  <span className="text-xs font-mono font-bold text-[#f6ead3]">{props.canvasBackgroundColor || "#ffffff"}</span>
                </div>
              )}
            </div>

            {/* Lista de Camadas */}
            <div className="flex-1 overflow-y-auto bg-[#1b120c] rounded-md border-2 border-[#523722] custom-scrollbar max-h-60">
              {[...props.layers].reverse().map((layer, reverseIndex) => {
                const actualIndex = props.layers.length - 1 - reverseIndex;
                const isSelected = props.currentLayer === actualIndex;
                
                return (
                  <div 
                    key={layer.id}
                    onClick={() => props.setCurrentLayer(actualIndex)}
                    className={`flex items-center gap-2 p-2 border-b border-[#402b1c] cursor-pointer group transition-colors
                      ${isSelected ? 'bg-[#362417] border-l-4 border-l-[#f5c258]' : 'hover:bg-[#2a1c13]'}
                    `}
                  >
                    {/* Visibilidade */}
                    <button 
                      onClick={(e) => { e.stopPropagation(); props.toggleLayerVisibility(actualIndex); }}
                      className={`p-1 rounded ${layer.visible ? 'text-white' : 'text-gray-600'} hover:bg-black/20`}
                    >
                      {layer.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                    </button>

                    {/* Bloqueio de Camada */}
                    <button
                      onClick={(e) => { e.stopPropagation(); props.toggleLayerLock(actualIndex); }}
                      className={`p-1 rounded ${layer.locked ? 'text-yellow-400' : 'text-gray-600'} hover:bg-black/20`}
                      title={layer.locked ? "Camada Bloqueada" : "Bloquear Camada"}
                    >
                      {layer.locked ? <Lock size={14} /> : <Unlock size={14} />}
                    </button>
                    
                    {/* Thumbnail */}
                    <div className="w-7 h-7 bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAMUlEQVQ4T2NkYGAQYcAP3uCTZhw1gGGYhAGBZIA/ENF5gO6f6Hw4agDDMAkDAh3/BwCz4gYf6J4+aQAAAABJRU5ErkJggg==')] rounded border border-[#444] flex-shrink-0" />
                    
                    {/* Nome da Camada */}
                    <div className="flex-1 overflow-hidden">
                      <div 
                        className={`text-xs truncate font-medium ${isSelected ? 'text-white font-bold' : 'text-gray-300'}`}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          const newName = prompt('Nome da camada:', layer.name);
                          if (newName) props.renameLayer(actualIndex, newName);
                        }}
                      >
                        {layer.name}
                      </div>
                    </div>

                    {/* Duplicar & Excluir */}
                    <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={(e) => { e.stopPropagation(); props.duplicateLayer(actualIndex); }}
                        className="p-1 text-gray-400 hover:text-white"
                        title="Duplicar"
                      >
                        <Copy size={13} />
                      </button>
                      {props.layers.length > 1 && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); props.deleteLayer(actualIndex); }}
                          className="p-1 text-gray-400 hover:text-red-400"
                          title="Excluir"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* Opacidade da Camada Selecionada */}
            {props.layers[props.currentLayer] && (
              <div className="flex items-center gap-2 p-2 bg-[#1b120c] rounded-md border-2 border-[#523722]">
                <span className="text-[#cbb292] text-xs font-medium">Opacidade:</span>
                <input 
                  type="range" 
                  min="0" max="100" 
                  value={Math.round((props.layers[props.currentLayer].opacity ?? 1) * 100)}
                  onChange={(e) => props.updateLayerOpacity(props.currentLayer, Number(e.target.value) / 100)}
                  className="flex-1 h-1.5 bg-[#140d08] rounded appearance-none cursor-pointer accent-[var(--accent-color)]"
                />
                <span className="text-xs text-[#f6ead3] font-mono font-bold w-8 text-right">
                  {Math.round((props.layers[props.currentLayer].opacity ?? 1) * 100)}%
                </span>
              </div>
            )}
          </div>
        )}

        {/* ABA DE HISTÓRICO FUNCIONAL */}
        {activeTab === 'history' && (
          <div className="flex flex-col gap-3">
            <div className="flex gap-2">
              <button 
                onClick={props.handleUndo}
                disabled={!props.canUndo}
                className={`flex-1 py-1.5 rounded text-xs font-bold flex items-center justify-center gap-1.5 border-2 transition-all
                  ${props.canUndo ? 'bg-[var(--accent-color)] border-[#f5d799]/50 text-[#140d08] hover:brightness-110' : 'bg-[#1b120c] border-[#3d281a] text-[#7a6045] cursor-not-allowed'}
                `}
              >
                <RotateCcw size={13} /> Desfazer
              </button>
              <button 
                onClick={props.handleRedo}
                disabled={!props.canRedo}
                className={`flex-1 py-1.5 rounded text-xs font-bold flex items-center justify-center gap-1.5 border-2 transition-all
                  ${props.canRedo ? 'bg-[var(--accent-color)] border-[#f5d799]/50 text-[#140d08] hover:brightness-110' : 'bg-[#1b120c] border-[#3d281a] text-[#7a6045] cursor-not-allowed'}
                `}
              >
                <RotateCw size={13} /> Refazer
              </button>
            </div>

            <div className="text-[10px] font-bold text-[#cbb292] uppercase tracking-wider pt-2 border-t border-[#402b1c]">
              Linha do Tempo de Ações
            </div>

            {/* Lista Dinâmica de Histórico */}
            <div className="bg-[#1b120c] rounded-md border-2 border-[#523722] p-1 custom-scrollbar max-h-72 overflow-y-auto space-y-1">
              {props.history && props.history.length > 0 ? (
                props.history.map((step: any, idx: number) => {
                  const isCurrent = props.historyIndex === idx;
                  const isFuture = props.historyIndex !== undefined && idx > props.historyIndex;
                  return (
                    <button
                      key={idx}
                      onClick={() => props.setHistoryIndex && props.setHistoryIndex(idx)}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-xs text-left transition-all ${
                        isCurrent 
                          ? 'bg-[var(--accent-color)] text-[#140d08] font-bold' 
                          : isFuture 
                          ? 'text-[#7a6045] hover:bg-[#2a1c13]' 
                          : 'text-[#e8d5b7] hover:bg-[#2a1c13]'
                      }`}
                    >
                      <span className="truncate">Passo #{idx + 1}</span>
                      {isCurrent && <span className="text-[9px] bg-white/20 px-1.5 py-0.5 rounded uppercase">Atual</span>}
                    </button>
                  );
                })
              ) : (
                <div className="p-4 text-center text-xs text-gray-500 italic">
                  As ações executadas no canvas aparecerão aqui.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Status & Animation Bar (TOTALMENTE RESPONSIVA E ADAPTÁVEL AO ZOOM DO BROWSER) ---
const DesktopStatusBar: React.FC<{ props: DesktopModeLayoutProps }> = ({ props }) => {
  const [showAnimationTimeline, setShowAnimationTimeline] = useState(true);
  const [isTimelineExpanded, setIsTimelineExpanded] = useState(false);

  const getToolName = (tool: Tool) => {
    const names: Record<Tool, string> = {
      pencil: 'Lápis', eraser: 'Borracha', fill: 'Balde de Tinta', 'erase-fill': 'Apagar Preenchimento',
      picker: 'Conta-gotas', shape: 'Formas', select: 'Seleção', hand: 'Mover', text: 'Texto',
      blur: 'Desfoque', smudge: 'Borrar', airbrush: 'Spray', batch: 'Lote',
      gradient: 'Gradiente', 'contour-fill': 'Contorno', trace: 'Traçar'
    };
    return names[tool] || tool;
  };

  const frames = props.frames || [];
  const currentFrame = props.currentFrame ?? 0;

  // Função para mover frame para a esquerda/direita
  const moveFrame = (idx: number, direction: 'left' | 'right') => {
    if (!props.setFrames || !props.frames) return;
    props.sound.playClick();
    const newFrames = [...props.frames];
    const targetIdx = direction === 'left' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= newFrames.length) return;
    
    const temp = newFrames[idx];
    newFrames[idx] = newFrames[targetIdx];
    newFrames[targetIdx] = temp;
    props.setFrames(newFrames);
    if (props.setCurrentFrame) {
      if (currentFrame === idx) props.setCurrentFrame(targetIdx);
      else if (currentFrame === targetIdx) props.setCurrentFrame(idx);
    }
  };

  return (
    <div className="flex flex-col bg-[#16161a] border-t border-[#333] text-[11px] text-[#999] select-none shrink-0 min-h-0">
      {/* PAINEL DE ANIMAÇÃO / TIMELINE DE FRAMES NA BARRA INFERIOR */}
      {showAnimationTimeline && (
        <div className={`flex flex-col bg-[#18181c] border-b border-[#333] px-3 py-2 transition-all duration-300 overflow-hidden ${
          isTimelineExpanded ? 'h-40 min-h-[140px]' : 'h-16 min-h-[64px]'
        }`}>
          {/* Barra de Ferramentas da Timeline - Estilo Aseprite Flat */}
          <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-[#333] shrink-0">
            <div className="flex items-center gap-3">
              {/* Controles de Playback */}
              <div className="flex items-center gap-1.5 pr-3 border-r border-[#333]">
                {props.setIsPlaying && (
                  <button
                    onClick={() => props.setIsPlaying!(prev => !prev)}
                    className={`px-3 py-1 rounded-none text-white text-xs font-bold transition-all flex items-center gap-1 ${
                      props.isPlaying ? 'bg-amber-500 hover:bg-amber-600' : 'bg-[var(--accent-color)] hover:brightness-110 shadow'
                    }`}
                    title={props.isPlaying ? "Pausar Animação" : "Reproduzir Animação"}
                  >
                    {props.isPlaying ? <Pause size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}
                    <span>{props.isPlaying ? 'Pausar' : 'Play'}</span>
                  </button>
                )}

                {props.addFrame && (
                  <button
                    onClick={() => { props.sound.playClick(); props.addFrame!(); }}
                    className="px-2.5 py-1 bg-[var(--accent-color)] hover:brightness-110 text-white rounded-none transition-all flex items-center gap-1 text-[10px] font-bold shadow"
                    title="Adicionar Novo Quadro"
                  >
                    <Plus size={12} /> Novo Quadro
                  </button>
                )}
              </div>

              {/* Controles de Passado & Futuro (Onion Skin) */}
              <div className="flex items-center gap-2">
                {props.setOnionSkin && (
                  <button
                    onClick={() => { props.sound.playClick(); props.setOnionSkin!(!props.onionSkin); }}
                    className={`px-2.5 py-1 rounded border text-[10px] font-bold flex items-center gap-1 transition-all ${
                      props.onionSkin ? 'bg-[#163a24] text-[#86efac] border-[#2f6f44]' : 'bg-[#2a1c13] text-[#cbb292] border-[#523722] hover:text-[#f6ead3]'
                    }`}
                    title="Onion Skin (Rastro de Quadros Passados e Futuros)"
                  >
                    <Layers size={12} /> Cebola (Onion) {props.onionSkin ? 'ON' : 'OFF'}
                  </button>
                )}

                {props.onionSkin && props.setOnionSkinPast && props.setOnionSkinFuture && (
                  <div className="flex items-center gap-3 ml-2 pl-3 border-l border-[#333]">
                    <div className="flex flex-col gap-0.5 w-16">
                      <div className="flex justify-between text-[9px] font-bold text-gray-400 uppercase">
                        <span>Passado</span>
                        <span className="text-cyan-400">{props.onionSkinPast || 0}</span>
                      </div>
                      <input
                        type="range"
                        min="0" max="5"
                        value={props.onionSkinPast || 0}
                        onChange={(e) => props.setOnionSkinPast!(parseInt(e.target.value) || 0)}
                        className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-cyan-500"
                      />
                    </div>
                    <div className="flex flex-col gap-0.5 w-16">
                      <div className="flex justify-between text-[9px] font-bold text-gray-400 uppercase">
                        <span>Futuro</span>
                        <span className="text-green-400">{props.onionSkinFuture || 0}</span>
                      </div>
                      <input
                        type="range"
                        min="0" max="5"
                        value={props.onionSkinFuture || 0}
                        onChange={(e) => props.setOnionSkinFuture!(parseInt(e.target.value) || 0)}
                        className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-green-500"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Expansão do Painel */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsTimelineExpanded(!isTimelineExpanded)}
                className="px-2 py-1 text-[#cbb292] hover:text-[#f6ead3] bg-[#2a1c13] border border-[#523722] rounded transition-all flex items-center gap-1 text-[10px] font-bold uppercase"
              >
                {isTimelineExpanded ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
                <span>{isTimelineExpanded ? 'Recolher' : 'Expandir'}</span>
              </button>
            </div>
          </div>

          {/* Lista de Quadros em Estilo Flat Aseprite (Folhas 100% Quadradas com Cantos Retos) */}
          <div className="flex-1 flex items-center gap-2 overflow-x-auto custom-scrollbar py-1">
            {frames.map((frame, idx) => {
              const isActive = currentFrame === idx;
              return (
                <div
                  key={frame.id || idx}
                  className={`relative flex flex-col items-center group shrink-0 transition-all border-2 rounded-sm p-0 bg-white ${
                    isActive
                      ? 'border-[#f5c258] ring-2 ring-[#f5c258]'
                      : 'border-[#523722] hover:border-[#b58450]'
                  }`}
                >
                  {/* Container da Prévias Brancas do Quadro sem arredondamento (1:1 Quadrado Perfeito) */}
                  <div
                    role="button"
                    onClick={() => { props.sound.playClick(); props.setCurrentFrame && props.setCurrentFrame(idx); }}
                    className={`relative overflow-hidden bg-white rounded-none flex items-center justify-center transition-transform cursor-pointer ${
                      isTimelineExpanded ? 'w-24 h-24' : 'w-14 h-14'
                    }`}
                  >
                    <MiniCanvas frame={frame} width={props.width} height={props.height} isActive={isActive} />
                    <span className={`absolute top-0 left-0 text-[9px] font-mono font-bold px-1 rounded-none z-10 ${
                      isActive ? 'bg-[#c9721c] text-[#140d08]' : 'bg-[#140d08]/90 text-[#e8d5b7]'
                    }`}>
                      #{idx + 1}
                    </span>
                  </div>

                  {/* Controles para Mover / Duplicar / Excluir Quadro */}
                  <div className="flex items-center justify-center gap-1 w-full mt-1 opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 p-0.5 border-t border-[#333]">
                    <button
                      disabled={idx === 0}
                      onClick={() => moveFrame(idx, 'left')}
                      className="p-0.5 text-gray-400 hover:text-white disabled:opacity-20"
                      title="Mover para esquerda"
                    >
                      <ChevronLeft size={10} />
                    </button>
                    <button
                      disabled={idx === frames.length - 1}
                      onClick={() => moveFrame(idx, 'right')}
                      className="p-0.5 text-gray-400 hover:text-white disabled:opacity-20"
                      title="Mover para direita"
                    >
                      <ChevronRight size={10} />
                    </button>
                    {props.deleteFrame && frames.length > 1 && (
                      <button
                        onClick={() => { props.sound.playClick(); props.deleteFrame!(idx); }}
                        className="p-0.5 text-gray-400 hover:text-red-400"
                        title="Excluir Quadro"
                      >
                        <Trash2 size={10} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Linha Principal da Barra de Status (Ajustada, Centralizada Verticalmente sem Cortar Elementos) */}
      <div className="flex items-center justify-between h-[30px] min-h-[30px] px-2 sm:px-3.5 py-1 bg-[#141418] border-t border-white/5 text-[10px] sm:text-[11px] text-gray-300 font-medium shrink-0 select-none overflow-x-auto hide-scrollbar gap-2">
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <span className="font-bold text-white flex items-center gap-1 sm:gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
            <span className="truncate max-w-[80px] sm:max-w-none">{getToolName(props.currentTool)}</span>
          </span>
          <span className="text-gray-400 font-mono text-[9px] sm:text-[10px] shrink-0">{props.width}×{props.height}px</span>
          
          <button
            onClick={() => setShowAnimationTimeline(!showAnimationTimeline)}
            className="flex items-center gap-1 sm:gap-1.5 text-[9px] sm:text-[10px] text-blue-400 font-bold hover:text-blue-300 transition-colors bg-blue-500/10 px-1.5 sm:px-2 py-0.5 rounded border border-blue-500/20 shrink-0"
          >
            <Film size={11} /> <span className="hidden sm:inline">{showAnimationTimeline ? 'Ocultar Timeline' : 'Timeline Animação'}</span><span className="sm:hidden">Quadros</span>
          </button>
        </div>
        
        <div className="flex items-center gap-2 sm:gap-4 font-mono text-[9px] sm:text-[10px] text-gray-400 shrink-0">
          {props.cursorCanvasPos && (
            <span className="bg-[#1e1e24] px-1.5 sm:px-2 py-0.5 rounded border border-white/5 hidden xs:inline">
              X:{Math.floor(props.cursorCanvasPos.x)} Y:{Math.floor(props.cursorCanvasPos.y)}
            </span>
          )}
          <div className="flex items-center gap-1 cursor-pointer hover:text-white bg-[#1e1e24] px-1.5 sm:px-2 py-0.5 rounded border border-white/5 transition-colors" onClick={props.handleResetView}>
            <span>{Math.round(props.zoom * 100)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Componente Principal de Layout (RESPONSIVO AO ZOOM, TAB CONTA-GOTAS & MODO ZEN LIMPO) ---
export const DesktopModeLayout: React.FC<DesktopModeLayoutProps> = (props) => {
  const [zenModeState, setZenModeState] = useState(false);
  const [showRightPanelState, setShowRightPanelState] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 768);
  const [showLeftToolsState, setShowLeftToolsState] = useState(true);

  const zenMode = props.zenMode !== undefined ? props.zenMode : zenModeState;
  const setZenMode = props.setZenMode || setZenModeState;

  const showRightPanel = props.showRightPanel !== undefined ? props.showRightPanel : showRightPanelState;
  const setShowRightPanel = props.setShowRightPanel || setShowRightPanelState;

  const showLeftTools = props.showLeftTools !== undefined ? props.showLeftTools : showLeftToolsState;
  const setShowLeftTools = props.setShowLeftTools || setShowLeftToolsState;

  // Keyboard shortcut listener for Tab key to toggle Zen Mode (Hide UI)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        const target = e.target as HTMLElement;
        if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
        e.preventDefault();
        setZenMode(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setZenMode]);

  const propsWithUI = {
    ...props,
    zenMode,
    setZenMode,
    showRightPanel,
    setShowRightPanel,
    showLeftTools,
    setShowLeftTools,
  };

  // MODO ZEN LIMPO (Oculta toda a interface, deixando 100% da folha e referências limpos na tela)
  if (zenMode) {
    return (
      <div className="fixed inset-0 bg-[#121214] text-white flex flex-col overflow-hidden w-screen h-screen">
        <div className="absolute inset-0 z-10 overflow-hidden">
          {props.children}
        </div>

        {/* Botão Flutuante Discreto para Restaurar Interface */}
        <button
          onClick={() => setZenMode(false)}
          className="fixed top-3 right-3 z-[999999] bg-[#241811] border-2 border-[#f0c46c] text-[#f5c258] hover:text-[#fff6e3] px-3.5 py-1.5 rounded-md shadow-[0_3px_0_#090503] flex items-center gap-2 text-xs font-black transition-all active:translate-y-0.5 cursor-pointer"
          title="Restaurar Interface Completa (Pressione a tecla Tab)"
        >
          <EyeOff size={16} />
          <span>Restaurar Interface (Tab)</span>
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-[#140e0a] text-[#f6ead3] flex flex-col overflow-hidden max-h-screen w-screen">
      {/* 1. TOPO: Menu Bar + Toolbar (Fixo e com rolagem horizontal em telas pequenas) */}
      <div className="flex flex-col shrink-0 overflow-x-auto hide-scrollbar">
        <DesktopMenuBar props={propsWithUI} />
        <DesktopToolbar props={propsWithUI} />
      </div>
      
      {/* 2. CENTRO: Ferramentas + Canvas + Painéis */}
      <div className="flex-1 flex min-h-0 relative overflow-hidden">
        {showLeftTools && <DesktopToolPanel props={propsWithUI} />}
        
        <div className="flex-1 relative overflow-hidden bg-[#140d08] shadow-inner min-w-0 min-h-0">
          <div className="absolute inset-0 pixel-grid-bg opacity-45 pointer-events-none" />
          
          <div className="absolute inset-0 z-10 overflow-hidden">
            {props.children}
          </div>

          {/* Botão Flutuante do Xadrez no Canto Lateral Direito */}
          <div className="absolute right-4 top-4 z-20">
            <DesktopGridWidget props={propsWithUI} />
          </div>

          {/* Botão de abrir/fechar Painel Lateral quando estiver colapsado */}
          {!showRightPanel && (
            <button
              onClick={() => setShowRightPanel(true)}
              className="absolute right-3 top-16 z-30 bg-[#241811] border-2 border-[#8b5a2b] text-[#f5c258] hover:text-[#fff6e3] p-2 rounded-md shadow-[0_3px_0_#090503] flex items-center gap-1.5 text-xs font-bold transition-all active:translate-y-0.5"
              title="Abrir Painel de Camadas e Cores"
            >
              <LayersIcon size={16} />
              <span className="hidden sm:inline">Camadas & Cores</span>
            </button>
          )}

          {/* Vertical Zoom Bar */}
          {props.setZoom && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2 z-20 flex flex-col items-center pixel-floating-panel rounded-lg p-2 gap-3">
              <button 
                onClick={() => props.handleZoomIn()} 
                className="text-[#d8c29d] hover:text-[#fff6e3] p-1.5 bg-[#1b120c] hover:bg-[#38271c] border border-[#523722] rounded transition-colors flex items-center justify-center"
                title="Aumentar Zoom"
              >
                <Plus size={14} strokeWidth={3} />
              </button>
              
              <div className="h-32 w-1.5 bg-[#140d08] rounded border border-[#523722] relative flex justify-center">
                <input
                  type="range"
                  min="0.5"
                  max="10"
                  step="0.1"
                  value={props.zoom}
                  onChange={(e) => props.setZoom!(parseFloat(e.target.value))}
                  className="w-32 h-6 absolute origin-center cursor-ns-resize z-10 opacity-0"
                  style={{ transform: 'rotate(-90deg)', top: '50%', marginTop: '-12px' }}
                />
                
                {/* Track Activo Visual */}
                <div 
                  className="absolute bottom-0 w-full bg-[var(--accent-color)] rounded pointer-events-none transition-all duration-75"
                  style={{ height: `${Math.min(100, Math.max(0, ((props.zoom - 0.5) / 9.5) * 100))}%` }}
                />

                {/* Thumb Visual (Simulado) */}
                <div 
                  className="absolute w-3 h-3 bg-[#f6ead3] rounded-[2px] border-2 border-[#120a06] pointer-events-none transition-all duration-75 -ml-[3px]"
                  style={{ bottom: `calc(${Math.min(100, Math.max(0, ((props.zoom - 0.5) / 9.5) * 100))}% - 6px)` }}
                />
              </div>

              <button 
                onClick={() => props.handleZoomOut()} 
                className="text-[#d8c29d] hover:text-[#fff6e3] p-1.5 bg-[#1b120c] hover:bg-[#38271c] border border-[#523722] rounded transition-colors flex items-center justify-center"
                title="Diminuir Zoom"
              >
                <Minus size={14} strokeWidth={3} />
              </button>

              <button 
                onClick={() => props.handleResetView()} 
                className="text-gray-400 hover:text-white p-1 mt-1 border-t border-white/10 pt-2 transition-colors flex flex-col items-center gap-0.5"
                title="Resetar Zoom"
              >
                <span className="text-[8px] font-bold">{Math.round(props.zoom * 100)}%</span>
              </button>
            </div>
          )}
        </div>
        
        {/* Painel Lateral Direito (Desktop em coluna fixo / Celular em gaveta flutuante) */}
        {showRightPanel && (
          <div className="md:relative absolute right-0 top-0 bottom-0 z-40 md:z-20 shadow-2xl md:shadow-none">
            <DesktopRightPanel props={propsWithUI} />
          </div>
        )}
      </div>
      
      {/* 3. RODAPÉ: StatusBar + Painel de Animação */}
      <div className="shrink-0 z-30">
        <DesktopStatusBar props={propsWithUI} />
      </div>
      
      {/* Scrollbar estilizada */}
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #140d08; 
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #6e4826; 
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #8b5a2b; 
        }
        .hide-arrows::-webkit-outer-spin-button,
        .hide-arrows::-webkit-inner-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        .hide-arrows {
          -moz-appearance: textfield;
        }
      `}} />
    </div>
  );
};
