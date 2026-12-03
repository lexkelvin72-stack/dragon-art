import React from 'react';
import { X, Plus, Lock, Unlock, FlipHorizontal, FlipVertical, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ToolButton } from './ToolButton';
import { useFluidDrag } from '../../utils/useFluidDrag';

const FluidTopModal: React.FC<{
  wrapperClassName?: string;
  className?: string;
  syncKey?: string;
  children: React.ReactNode;
}> = ({ wrapperClassName = 'fixed inset-0 z-[101] pointer-events-none flex items-center justify-center p-2', className = '', syncKey, children }) => {
  const { panelRef, isDragging, startDrag } = useFluidDrag({
    syncKey,
    threshold: 5,
    keepHeaderVisibleMargin: 40,
  });
  return (
    <div className={wrapperClassName}>
      <div
        ref={panelRef}
        onPointerDown={(e) => {
          e.stopPropagation();
          startDrag(e);
        }}
        style={{
          touchAction: 'manipulation',
          cursor: isDragging ? 'grabbing' : 'grab',
        }}
        className={`pointer-events-auto ${className}`}
      >
        {children}
      </div>
    </div>
  );
};
import {
  PixelEyeIcon,
  PixelEyeOffIcon,
  PixelHomeIcon,
  PixelUndoIcon,
  PixelRedoIcon,
  PixelLayersIcon,
  PixelFramesIcon,
  PixelPlayIcon,
  PixelPauseIcon,
  PixelGridIcon,
  PixelCube3DIcon,
  PixelCompassIcon,
  PixelImageRefIcon,
  PixelSettingsIcon,
  PixelTrashIcon,
} from '../PixelIcons';

interface TopBarProps {
  shortcuts: Record<string, string>;
  activePanel: string | null;
  togglePanel: (panel: string) => void;
  handleUndo: () => void;
  handleRedo: () => void;
  uiVisible: boolean;
  setUiVisible: (visible: boolean) => void;
  showGrid: boolean;
  setShowGrid: (show: boolean) => void;
  showGridSettings: boolean;
  setShowGridSettings: (show: boolean) => void;
  gridSize: number;
  setGridSize: (size: number) => void;
  gridOpacity: number;
  setGridOpacity: (opacity: number) => void;
  isGridLongPress: React.MutableRefObject<boolean>;
  longPressTimer: React.MutableRefObject<NodeJS.Timeout | null>;
  handleToolPointerUp: () => void;
  setShowTutorials: (show: boolean) => void;
  uiScale: number;
  isPlaying?: boolean;
  setIsPlaying?: (playing: boolean | ((prev: boolean) => boolean)) => void;
  is3D?: boolean;
  setIs3D?: (v: boolean | ((prev: boolean) => boolean)) => void;
  show3DSettings: boolean;
  setShow3DSettings: (show: boolean) => void;
  rotation: number;
  setRotation: (r: number) => void;
  rotationX: number;
  setRotationX: (r: number) => void;
  rotationY: number;
  setRotationY: (r: number) => void;
  autoRotate3D?: boolean;
  setAutoRotate3D?: (v: boolean | ((prev: boolean) => boolean)) => void;
  autoRotateSpeed?: number;
  setAutoRotateSpeed?: (v: number) => void;
  onBack?: () => void;
  showUiToggle?: boolean;
  gridMode: 'lines' | 'dots' | 'checkerboard';
  setGridMode: (v: 'lines' | 'dots' | 'checkerboard') => void;
  gridOnlyOnZoom: boolean;
  setGridOnlyOnZoom: (v: boolean) => void;
  sound: { playClick: () => void };
  referenceImages: ({
    id: string;
    url: string;
    x: number;
    y: number;
    width: number;
    height: number;
    opacity: number;
    visible: boolean;
    selected: boolean;
    locked?: boolean;
    flipX?: boolean;
    flipY?: boolean;
  })[];
  setReferenceImages: (images: any[] | ((prev: any[]) => any[])) => void;
  handleImportReference: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onImportPhotoToCanvas?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onConvertRefToCanvas?: (url: string) => void;
  guideLines: any[];
  setGuideLines: (lines: any[] | ((prev: any[]) => any[])) => void;
  showGuidePanel: boolean;
  setShowGuidePanel: (show: boolean) => void;
  guideLinesVisible: boolean;
  setGuideLinesVisible: (visible: boolean) => void;
  guideColor: string;
  setGuideColor: (color: string) => void;
  guideOpacity: number;
  setGuideOpacity: (opacity: number) => void;
  guideGroups: any[];
  setGuideGroups: (groups: any[] | ((prev: any[]) => any[])) => void;
  deleteAllFrames: () => void;
  showBatchActions: boolean;
  setShowBatchActions: (show: boolean) => void;
  toggleBatchActions?: () => void;
  onOpenAudioFx?: () => void;
  audioClipsCount?: number;
  onOpenTrash?: () => void;
  trashCount?: number;
  onOpenVoxel3D?: () => void;
}

export const TopBar: React.FC<TopBarProps> = React.memo(({
  shortcuts,
  activePanel,
  togglePanel,
  handleUndo,
  handleRedo,
  uiVisible,
  setUiVisible,
  showGrid,
  setShowGrid,
  showGridSettings,
  setShowGridSettings,
  gridSize,
  setGridSize,
  gridOpacity,
  setGridOpacity,
  isGridLongPress,
  longPressTimer,
  handleToolPointerUp,
  setShowTutorials,
  uiScale,
  isPlaying,
  setIsPlaying,
  is3D,
  setIs3D,
  show3DSettings,
  setShow3DSettings,
  rotation,
  setRotation,
  rotationX,
  setRotationX,
  rotationY,
  setRotationY,
  onBack,
  showUiToggle = true,
  gridMode,
  setGridMode,
  gridOnlyOnZoom,
  setGridOnlyOnZoom,
  sound,
  referenceImages,
  setReferenceImages,
  handleImportReference,
  onImportPhotoToCanvas,
  onConvertRefToCanvas,
  autoRotate3D,
  setAutoRotate3D,
  autoRotateSpeed,
  setAutoRotateSpeed,
  guideLines,
  setGuideLines,
  showGuidePanel,
  setShowGuidePanel,
  guideLinesVisible,
  setGuideLinesVisible,
  guideColor,
  setGuideColor,
  guideOpacity,
  setGuideOpacity,
  guideGroups,
  setGuideGroups,
  deleteAllFrames,
  showBatchActions,
  setShowBatchActions,
  onOpenAudioFx,
  audioClipsCount = 0,
  onOpenTrash,
  trashCount = 0,
  onOpenVoxel3D,
}) => {
  const [showRefSettings, setShowRefSettings] = React.useState(false);
  const [showViewMenu, setShowViewMenu] = React.useState(false);
  const [viewAnchor, setViewAnchor] = React.useState<{ top: number; left: number; isLandscape: boolean } | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const topBarBoxRef = React.useRef<HTMLDivElement>(null);
  const dragBoundsRef = React.useRef(typeof document !== 'undefined' ? document.body : null);

  const openOrToggleViewMenu = (e: React.MouseEvent<HTMLButtonElement>) => {
    sound.playClick();
    if (showViewMenu) {
      setShowViewMenu(false);
      return;
    }
    const barRect = topBarBoxRef.current?.getBoundingClientRect();
    const btnRect = e.currentTarget.getBoundingClientRect();
    const isLandscape = window.innerWidth > window.innerHeight && window.innerWidth >= 560;
    if (barRect) {
      if (isLandscape) {
        setViewAnchor({
          isLandscape: true,
          left: Math.min(window.innerWidth - 96, Math.round(barRect.right + 10)),
          top: Math.max(12, Math.min(window.innerHeight - 280, Math.round(btnRect.top - 40))),
        });
      } else {
        setViewAnchor({
          isLandscape: false,
          left: Math.round(window.innerWidth / 2),
          top: Math.min(window.innerHeight - 100, Math.round(barRect.bottom + 8)),
        });
      }
    } else {
      setViewAnchor(null);
    }
    setShowViewMenu(true);
  };

  return (
    <>
      <div className={`top-bar fixed top-2 left-1/2 -translate-x-1/2 landscape:left-2.5 landscape:top-1/2 landscape:-translate-y-1/2 landscape:translate-x-0 landscape:h-auto landscape:max-h-[92vh] landscape:w-auto bg-transparent p-0.5 z-50 max-w-[96vw] transition-all duration-150 pointer-events-none`}>
        <div
          ref={topBarBoxRef}
          className="flex items-center landscape:grid landscape:grid-cols-2 gap-1 sm:gap-1.5 relative p-1.5 sm:p-2 pixel-floating-panel rounded-lg max-w-full overflow-x-auto landscape:overflow-x-visible landscape:max-h-[88vh] landscape:overflow-y-auto hide-scrollbar touch-pan-x select-none pointer-events-auto"
        >
            {/* UI Toggle Button - Always Visible and Clickable */}
            {showUiToggle && (
              <ToolButton 
                id="uiToggle" 
                icon={uiVisible ? <PixelEyeOffIcon size={18} /> : <PixelEyeIcon size={18} />} 
                label={uiVisible ? "Ocultar UI" : "Mostrar UI"} 
                tooltip="Esconda ou mostre todos os botões da interface para ver melhor a sua arte."
                active={!uiVisible}
                onClick={() => setUiVisible(!uiVisible)} 
                className={`transition-all duration-150 ${!uiVisible ? 'bg-[var(--accent-color)] text-[#fff6e3]' : ''}`}
              />
            )}

            {/* Action Buttons Group - These hide with uiVisible */}
            <div className={`transition-all duration-150 ${!uiVisible ? 'hidden' : 'flex flex-nowrap items-center gap-1 sm:gap-1.5 landscape:contents'}`}>
                {onBack && (
                  <ToolButton id="back" icon={<PixelHomeIcon size={18} />} label="Menu" tooltip="Voltar para o menu inicial." onClick={onBack} />
                )}
                <ToolButton id="undo" shortcutKey={`Ctrl+${shortcuts.undo.toUpperCase()}`} icon={<PixelUndoIcon size={18} />} label="Desfazer" tooltip="Volte a ação anterior no histórico de edição." onClick={handleUndo} />
                <ToolButton id="redo" shortcutKey={`Ctrl+${shortcuts.redo.toUpperCase()}`} icon={<PixelRedoIcon size={18} />} label="Refazer" tooltip="Avance para a próxima ação no histórico." onClick={handleRedo} />
                <ToolButton id="layers" icon={<PixelLayersIcon size={18} />} label="Camadas" tooltip="Organize seu desenho em camadas independentes. Trabalhe no fundo sem afetar a frente." active={activePanel === 'layers'} onClick={() => togglePanel('layers')} />
                <ToolButton id="frames" icon={<PixelFramesIcon size={18} />} label="Quadros" tooltip="Crie sequências de quadros para montar animações pixel a pixel." active={activePanel === 'frames'} onClick={() => togglePanel('frames')} />
                {setIsPlaying && (
                  <ToolButton 
                    id="playPause" 
                    icon={isPlaying ? <PixelPauseIcon size={18} /> : <PixelPlayIcon size={18} />} 
                    label={isPlaying ? "Pausar" : "Tocar"} 
                    tooltip="Visualize a animação rodando diretamente na folha de desenho."
                    active={isPlaying} 
                    onClick={() => setIsPlaying(prev => !prev)} 
                  />
                )}
                {onOpenAudioFx && (
                  <ToolButton
                    id="audioFx"
                    icon={<Volume2 size={18} />}
                    label={audioClipsCount > 0 ? `FX (${audioClipsCount})` : "Áudio FX"}
                    tooltip="Adicione efeitos sonoros (soco, explosão, etc.) e músicas às animações."
                    active={audioClipsCount > 0}
                    onClick={onOpenAudioFx}
                  />
                )}
                {onOpenTrash && (
                  <ToolButton
                    id="trashHistory"
                    icon={<PixelTrashIcon size={18} />}
                    label={trashCount > 0 ? `Lixeira (${trashCount})` : "Lixeira"}
                    tooltip="Veja tudo que foi deletado ou desfeito neste projeto para restaurar ou limpar."
                    active={trashCount > 0}
                    onClick={onOpenTrash}
                  />
                )}
                {onOpenVoxel3D && (
                  <ToolButton
                    id="voxelStudio3D"
                    icon={<PixelCube3DIcon size={18} />}
                    label="Voxel 3D"
                    tooltip="Abra o Estúdio Voxel 3D para desenhar com profundidade, girar, esticar, afundar e separar peças."
                    active={false}
                    onClick={onOpenVoxel3D}
                  />
                )}
                {/* Botão Expansível de Visão (Malha, 3D, Guias, Referências) */}
                <ToolButton 
                  id="viewMenu" 
                  icon={<PixelGridIcon size={18} />} 
                  label="Visão" 
                  tooltip="Ative a Malha (Grid), Modo 3D, Guias de Perspectiva ou Imagem de Referência." 
                  active={showGrid || is3D || guideLinesVisible || referenceImages.some(r => r.visible) || showViewMenu} 
                  onClick={openOrToggleViewMenu} 
                />

                {/* Ajustes Globais */}
                <ToolButton id="resize" icon={<PixelSettingsIcon size={18} />} label="Ajustes" tooltip="Altere tamanho da folha, imagem de fundo e música." active={activePanel === 'resize'} onClick={() => togglePanel('resize')} />
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImportReference} />
                {onImportPhotoToCanvas && (
                  <input id="photo-to-canvas-input" type="file" className="hidden" accept="image/*" onChange={onImportPhotoToCanvas} />
                )}
            </div>

        </div>
      </div>

      {/* Popover Visão renderizado fora do container com transform/overflow para NUNCA cortar ou sobrepor */}
      <AnimatePresence>
        {showViewMenu && (
          <>
            <div className="fixed inset-0 z-[990]" onClick={() => setShowViewMenu(false)} />
            <motion.div 
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.12 }}
              style={
                viewAnchor
                  ? viewAnchor.isLandscape
                    ? { left: viewAnchor.left, top: viewAnchor.top }
                    : { top: viewAnchor.top, left: '50%', transform: 'translateX(-50%)' }
                  : undefined
              }
              className={`fixed pixel-floating-panel p-2 rounded-lg z-[1000] flex ${
                viewAnchor?.isLandscape ? 'flex-col' : 'flex-row'
              } items-center gap-1.5 max-w-[92vw] max-h-[82vh] overflow-y-auto overflow-x-auto hide-scrollbar pointer-events-auto`}
            >
              {/* 1. Malha (Grid) */}
              <ToolButton 
                id="gridToggle" 
                shortcutKey={shortcuts.grid}
                icon={<PixelGridIcon size={18} />} 
                label="Malha" 
                tooltip="Toque para alternar a malha pixel a pixel."
                active={showGrid || showGridSettings} 
                onClick={() => {
                  sound.playClick();
                  if (!showGrid) {
                    setShowGrid(true);
                    setShowGridSettings(false);
                  } else if (showGrid && !showGridSettings) {
                    setShowGridSettings(true);
                  } else {
                    setShowGridSettings(false);
                    setShowGrid(false);
                  }
                }}
              />

              {/* 2. Modo 3D */}
              {setIs3D && (
                <ToolButton 
                  id="3dtoggle" 
                  icon={<PixelCube3DIcon size={18} />} 
                  label="Modo 3D" 
                  tooltip="Alterne a perspectiva 3D."
                  active={is3D || show3DSettings} 
                  onClick={() => {
                    sound.playClick();
                    if (!is3D) {
                      setIs3D(true);
                    } else if (is3D && !show3DSettings) {
                      setShow3DSettings(true);
                    } else {
                      setIs3D(false);
                      setShow3DSettings(false);
                    }
                  }} 
                />
              )}

              {/* 3. Guias de Perspectiva */}
              <ToolButton 
                id="guideLines" 
                icon={<PixelCompassIcon size={18} />} 
                label="Guias" 
                tooltip="Linhas de ajuda para proporção e perspectiva."
                active={showGuidePanel || guideLinesVisible} 
                onClick={() => {
                  sound.playClick();
                  if (!guideLinesVisible) {
                    setGuideLinesVisible(true);
                    setShowGuidePanel(false);
                  } else if (guideLinesVisible && !showGuidePanel) {
                    setShowGuidePanel(true);
                  } else {
                    setShowGuidePanel(false);
                    setGuideLinesVisible(false);
                  }
                }}
              />

              {/* 4. Fotos & Referência */}
              <ToolButton 
                id="reference" 
                icon={<PixelImageRefIcon size={18} />} 
                label="Fotos" 
                tooltip="Adicione fotos de referência ou coloque uma foto direto na folha." 
                active={referenceImages.some(r => r.visible) || showRefSettings} 
                onClick={() => {
                  sound.playClick();
                  setShowViewMenu(false);
                  setShowRefSettings(!showRefSettings);
                }} 
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* 3D Settings Modal */}
      {show3DSettings && (
        <FluidTopModal
          syncKey="3d-settings"
          wrapperClassName="fixed inset-0 z-[101] pointer-events-none flex items-start justify-center pt-20 landscape:items-center landscape:pt-0 p-2"
          className="pixel-floating-panel rounded-lg p-5 w-[280px] max-w-[92vw] flex flex-col gap-5 text-[var(--text-primary)] shadow-[0_14px_36px_rgba(0,0,0,0.8)]"
        >
            <div className="flex items-center justify-between border-b-2 border-[#523722] pb-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#1b120c] border border-[#523722] rounded text-[var(--accent-color)]">
                  <PixelCube3DIcon size={20} />
                </div>
                <h3 className="font-pixel text-[11px] text-[#f6ead3] tracking-wide uppercase">Visão 3D</h3>
              </div>
              <button 
                onClick={() => setShow3DSettings(false)}
                className="p-1.5 text-[#d8c29d] hover:text-[#fff6e3] bg-[#1b120c] hover:bg-[#38271c] border border-[#523722] rounded transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex flex-col gap-4">
              
              {/* Toggle Rotação Automática */}
              <div 
                className={`flex items-center justify-between p-3 rounded-md cursor-pointer transition-all border-2 ${autoRotate3D ? 'bg-[#362417] border-[#f0c46c]' : 'bg-[#1b120c] border-[#523722] hover:border-[#8b5a2b]'}`}
                onClick={() => {
                  sound.playClick();
                  const newValue = !autoRotate3D;
                  if (setAutoRotate3D) setAutoRotate3D(newValue);
                  if (newValue) {
                    setRotation(0);
                    setRotationX(0);
                    // O Y vai começar a girar automaticamente a partir da posição atual
                  }
                }}
              >
                <span className={`text-xs font-bold uppercase tracking-wider ${autoRotate3D ? 'text-[#fff6e3]' : 'text-[#d8c29d]'}`}>Giro Automático</span>
                <div className={`w-10 h-6 rounded p-1 border border-[#120a06] transition-colors ${autoRotate3D ? 'bg-[var(--accent-color)]' : 'bg-[#38271c]'}`}>
                  <div className={`bg-[#f6ead3] w-4 h-3.5 rounded-[2px] border border-[#120a06] transform transition-transform ${autoRotate3D ? 'translate-x-4' : 'translate-x-0'}`} />
                </div>
              </div>

              {/* Slider de Velocidade */}
              <div className={`flex flex-col gap-3 transition-opacity ${autoRotate3D ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
                <div className="flex justify-between items-center px-1">
                  <span className="text-[10px] font-bold text-[#9c8262] uppercase tracking-widest">Velocidade</span>
                  <span className="text-[#f5c258] bg-[#1b120c] px-2 py-0.5 rounded border border-[#523722] text-[10px] font-bold">{autoRotateSpeed}x</span>
                </div>
                <input 
                  type="range" 
                  min="1" 
                  max="10" 
                  value={autoRotateSpeed} 
                  onChange={(e) => setAutoRotateSpeed?.(Number(e.target.value))} 
                  className="w-full accent-[var(--accent-color)]" 
                />
              </div>
              
              <button 
                onClick={() => { setRotation(0); setRotationX(50); setRotationY(-30); setAutoRotate3D?.(false); }}
                className="mt-1 text-[10px] uppercase font-bold tracking-wider py-2.5 bg-[#1b120c] hover:bg-[#38271c] rounded-md transition-all border-2 border-[#120a06] shadow-[inset_0_0_0_1px_#523722,0_2px_0_#090503] active:translate-y-0.5 text-[#f3e3c6]"
              >
                Resetar Posição
              </button>
            </div>
        </FluidTopModal>
      )}

      {/* Grid Settings Modal - Centered globally */}
      {showGridSettings && (
        <>
          <div
            onClick={() => setShowGridSettings(false)}
            className="fixed inset-0 bg-black/75 z-[100]"
          />
          <FluidTopModal
            syncKey="grid-settings"
            wrapperClassName="fixed inset-0 z-[101] pointer-events-none flex items-center justify-center p-2"
            className="pixel-floating-panel rounded-lg p-6 w-85 max-w-[94vw] flex flex-col gap-6 text-[var(--text-primary)] shadow-[0_14px_36px_rgba(0,0,0,0.8)]"
          >
              <div className="flex items-center justify-between border-b-2 border-[#523722] pb-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-[#1b120c] border border-[#523722] rounded text-[var(--accent-color)]">
                    <PixelGridIcon size={22} />
                  </div>
                <div>
                  <h4 className="font-pixel text-sm uppercase tracking-tight leading-none text-[#f6ead3]">Malha Pro</h4>
                  <span className="text-[9px] text-[#9c8262] font-bold uppercase tracking-[0.2em]">Configuração de Grid</span>
                </div>
              </div>
              <button onClick={() => setShowGridSettings(false)} className="text-[#d8c29d] hover:text-[#fff6e3] p-1.5 bg-[#1b120c] hover:bg-[#38271c] border border-[#523722] rounded transition-all">
                <X size={18} />
              </button>
            </div>

            {/* Grid ON/OFF Toggle */}
            <div 
              className={`flex items-center justify-between p-3 rounded-md cursor-pointer transition-all border-2 ${showGrid ? 'bg-[#362417] border-[#f0c46c]' : 'bg-[#1b120c] border-[#523722] hover:border-[#8b5a2b]'}`}
              onClick={() => { sound.playClick(); setShowGrid(!showGrid); }}
            >
              <span className={`text-xs font-bold uppercase tracking-wider ${showGrid ? 'text-[#fff6e3]' : 'text-[#d8c29d]'}`}>Malha Ativa</span>
              <div className={`w-10 h-6 rounded p-1 border border-[#120a06] transition-colors ${showGrid ? 'bg-[var(--accent-color)]' : 'bg-[#38271c]'}`}>
                <div className={`bg-[#f6ead3] w-4 h-3.5 rounded-[2px] border border-[#120a06] transform transition-transform ${showGrid ? 'translate-x-4' : 'translate-x-0'}`} />
              </div>
            </div>

            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-2.5">
                <div className="text-[10px] font-black text-[#9c8262] uppercase tracking-[0.2em]">Estilo da Malha</div>
                <div className="grid grid-cols-3 gap-2 p-1 bg-[#1b120c] rounded-md border-2 border-[#523722]">
                  {[
                    { id: 'lines', label: 'Linhas' },
                    { id: 'dots', label: 'Pontos' },
                    { id: 'checkerboard', label: 'Xadrez' }
                  ].map(mode => (
                    <button
                      key={mode.id}
                      onClick={() => { sound.playClick(); setGridMode(mode.id as any); }}
                      className={`py-2 rounded text-[9px] font-black uppercase transition-all border ${gridMode === mode.id ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]' : 'border-transparent text-[#9c8262] hover:text-[#f6ead3]'}`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between text-[10px] font-black text-[#9c8262] uppercase tracking-[0.2em]">
                  <span>Calibre</span>
                  <span className="text-[#f5c258] bg-[#1b120c] px-2.5 py-0.5 rounded border border-[#523722]">{gridSize}px</span>
                </div>
                <input 
                  type="range" 
                  min="1" max="128" step="1"
                  value={gridSize} 
                  onChange={e => setGridSize(parseInt(e.target.value))}
                  className="w-full accent-[var(--accent-color)] h-1.5 bg-[#1b120c] rounded appearance-none cursor-pointer"
                />
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between text-[10px] font-black text-[#9c8262] uppercase tracking-[0.2em]">
                  <span>Visibilidade</span>
                  <span className="text-[#f6ead3] bg-[#1b120c] px-2.5 py-0.5 rounded border border-[#523722]">{Math.round(gridOpacity * 100)}%</span>
                </div>
                <input 
                  type="range" 
                  min="0.1" max="1" step="0.05"
                  value={gridOpacity} 
                  onChange={e => setGridOpacity(parseFloat(e.target.value))}
                  className="w-full accent-[var(--accent-color)] h-1.5 bg-[#1b120c] rounded appearance-none cursor-pointer"
                />
              </div>

              <button 
                onClick={() => setShowGridSettings(false)}
                className="w-full py-3.5 bg-[var(--accent-color)] text-[#fff6e3] rounded-md border-2 border-[#120a06] shadow-[inset_0_0_0_1px_#f0c46c,0_3px_0_#090503] font-black uppercase tracking-[0.2em] hover:brightness-110 active:translate-y-0.5 transition-all text-xs"
              >
                Concluir
              </button>
            </div>
          </FluidTopModal>
        </>
      )}
      {/* Fotos & Imagem de Referência Modal */}
      {showRefSettings && (
        <>
          <div className="fixed inset-0 z-[1090] bg-black/55" onClick={() => setShowRefSettings(false)} />
          <FluidTopModal
            syncKey="ref-settings"
            wrapperClassName="fixed inset-0 z-[1100] pointer-events-none flex items-start justify-center pt-16 landscape:items-center landscape:pt-0 p-2"
            className="w-[330px] max-w-[92vw] pixel-floating-panel rounded-lg overflow-hidden select-none shadow-[0_14px_36px_rgba(0,0,0,0.8)]"
          >
              <div className="p-4 flex flex-col gap-3.5">
                <div className="flex items-center justify-between border-b-2 border-[#523722] pb-2.5">
                  <div className="flex items-center gap-2">
                    <PixelImageRefIcon size={18} className="text-[var(--accent-color)]" />
                    <div>
                      <span className="font-pixel text-[10px] uppercase tracking-tight text-[#f6ead3] block">Fotos & Referência</span>
                      <span className="text-[9px] font-bold text-[#9c8262] uppercase">Traçar ou Pixelizar Foto</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowRefSettings(false)}
                    className="p-1.5 bg-[#1b120c] hover:bg-[#5c201b] text-[#d8c29d] hover:text-[#fff6e3] rounded border border-[#523722] transition-all"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Action Buttons: Reference Photo vs Photo Direct to Canvas */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      sound.playClick();
                      fileInputRef.current?.click();
                    }}
                    className="p-2.5 bg-[var(--accent-color)] hover:brightness-110 text-[#fff6e3] rounded-md border-2 border-[#120a06] shadow-[0_2px_0_#090503] active:translate-y-0.5 transition-all flex flex-col items-center justify-center gap-1 text-center"
                  >
                    <Plus size={16} />
                    <span className="text-[9px] font-black uppercase leading-tight">Foto Referência</span>
                    <span className="text-[8px] opacity-85 font-semibold">Para traçar por cima</span>
                  </button>

                  {onImportPhotoToCanvas && (
                    <button
                      onClick={() => {
                        sound.playClick();
                        document.getElementById('photo-to-canvas-input')?.click();
                      }}
                      className="p-2.5 bg-[#2a1c13] hover:bg-[#382519] text-[#f5c258] rounded-md border-2 border-[#8b5a2b] hover:border-[#f0c46c] shadow-[0_2px_0_#090503] active:translate-y-0.5 transition-all flex flex-col items-center justify-center gap-1 text-center"
                    >
                      <PixelImageRefIcon size={16} />
                      <span className="text-[9px] font-black uppercase leading-tight">Foto na Folha</span>
                      <span className="text-[8px] text-[#cbb292] font-semibold">Converte em pixels</span>
                    </button>
                  )}
                </div>

                {referenceImages.length === 0 ? (
                  <div className="p-5 bg-[#140d08] rounded-md border-2 border-dashed border-[#523722] text-center">
                    <p className="text-[11px] font-bold text-[#d8c29d]">Nenhuma foto de referência ativa.</p>
                    <p className="text-[9px] text-[#9c8262] mt-1">
                      Adicione uma foto acima para desenhar por cima com transparência ou converter direto para a folha!
                    </p>
                  </div>
                ) : (
                  <div className="max-h-[44vh] overflow-y-auto pr-1 flex flex-col gap-3 custom-scrollbar">
                    {referenceImages.map((ref, idx) => (
                      <div 
                        key={ref.id} 
                        onClick={() => setReferenceImages(prev => prev.map(r => ({ ...r, selected: r.id === ref.id })))}
                        className={`flex flex-col gap-3 p-3 rounded-md border-2 transition-all cursor-pointer ${ref.selected ? 'bg-[#332318] border-[var(--accent-color)] shadow-[0_2px_0_#090503]' : 'bg-[#1b120c] border-[#523722] hover:border-[#8b5a2b]'}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-14 h-14 rounded overflow-hidden bg-[#140d08] border border-[#523722] shrink-0">
                            <img src={ref.url} alt="Ref" className="w-full h-full object-contain" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-[10px] font-black text-[#f6ead3] uppercase truncate">Foto #{idx + 1}</div>
                            <div className="text-[9px] text-[#cbb292] font-bold">{Math.round(ref.width)}×{Math.round(ref.height)}px</div>
                          </div>
                          <div className="flex items-center gap-1">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setReferenceImages(prev => prev.map(r => r.id === ref.id ? { ...r, visible: !r.visible } : r));
                              }}
                              className={`p-2 rounded border border-[#120a06] transition-all ${ref.visible ? 'text-[#bfe3e3] bg-[#213838]' : 'text-[#9c8262] hover:text-[#fff6e3] bg-[#241811]'}`}
                              title={ref.visible ? 'Ocultar Foto' : 'Mostrar Foto'}
                            >
                              {ref.visible ? <PixelEyeIcon size={14} /> : <PixelEyeOffIcon size={14} />}
                            </button>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setReferenceImages(prev => prev.filter(r => r.id !== ref.id));
                              }}
                              className="p-2 bg-[#241811] text-[#9c8262] hover:text-[#fff6e3] hover:bg-[#5c201b] border border-[#120a06] rounded transition-all"
                              title="Remover Foto"
                            >
                              <PixelTrashIcon size={14} />
                            </button>
                          </div>
                        </div>

                        {ref.selected && (
                          <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="flex flex-col gap-2.5 pt-2.5 border-t border-[#523722]"
                          >
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setReferenceImages(prev => prev.map(r => r.id === ref.id ? { ...r, locked: !r.locked } : r));
                                }}
                                className={`py-1.5 rounded flex items-center justify-center gap-1.5 text-[9px] font-black uppercase transition-all border ${ref.locked ? 'bg-[#452a12] text-[#f5c258] border-[#8b5a2b]' : 'bg-[#241811] text-[#d8c29d] border-[#523722] hover:text-[#fff6e3]'}`}
                              >
                                {ref.locked ? <Lock size={12} /> : <Unlock size={12} />} 
                                {ref.locked ? "Fixada" : "Mover Livre"}
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setReferenceImages(prev => prev.map(r => r.id === ref.id ? { ...r, aboveCanvas: !(r as any).aboveCanvas } : r));
                                }}
                                className={`py-1.5 px-1 rounded flex items-center justify-center gap-1 text-[9px] font-black uppercase transition-all border ${(ref as any).aboveCanvas !== false ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]' : 'bg-[#241811] text-[#d8c29d] border-[#523722] hover:text-[#fff6e3]'}`}
                                title="Coloca a foto por cima ou atrás da folha"
                              >
                                {(ref as any).aboveCanvas !== false ? "Por Cima" : "Atrás da Folha"}
                              </button>
                            </div>
                            <div className="flex gap-1.5">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setReferenceImages(prev => prev.map(r => r.id === ref.id ? { ...r, x: 0, y: 0 } : r));
                                }}
                                className="flex-1 py-1.5 px-2 rounded bg-[#241811] hover:bg-[#38271c] text-[#d8c29d] hover:text-[#fff6e3] text-[9px] font-bold uppercase border border-[#523722]"
                              >
                                Centralizar
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setReferenceImages(prev => prev.map(r => r.id === ref.id ? { ...r, flipX: !r.flipX } : r));
                                }}
                                className="px-2.5 py-1.5 rounded bg-[#241811] hover:bg-[#38271c] text-[#d8c29d] hover:text-[#fff6e3] flex items-center justify-center border border-[#523722]"
                                title="Espelhar Horizontal"
                              >
                                <FlipHorizontal size={12} />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setReferenceImages(prev => prev.map(r => r.id === ref.id ? { ...r, flipY: !r.flipY } : r));
                                }}
                                className="px-2.5 py-1.5 rounded bg-[#241811] hover:bg-[#38271c] text-[#d8c29d] hover:text-[#fff6e3] flex items-center justify-center border border-[#523722]"
                                title="Espelhar Vertical"
                              >
                                <FlipVertical size={12} />
                              </button>
                            </div>

                            {onConvertRefToCanvas && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  sound.playClick();
                                  onConvertRefToCanvas(ref.url);
                                  setShowRefSettings(false);
                                }}
                                className="w-full py-1.5 rounded bg-[#2e2014] hover:bg-[#45301e] text-[#f5c258] border border-[#8b5a2b] text-[9px] font-black uppercase tracking-wider transition-all"
                              >
                                Pintar esta Foto na Camada Atual
                              </button>
                            )}

                            <div className="space-y-1.5">
                              <div className="flex justify-between items-center text-[9px] font-black text-[#cbb292] uppercase tracking-wider">
                                <span>Transparência</span>
                                <span className="text-[#f5c258]">{Math.round(ref.opacity * 100)}%</span>
                              </div>
                              <input 
                                type="range" 
                                min="0.05" max="1" step="0.05"
                                value={ref.opacity} 
                                onChange={(e) => {
                                  e.stopPropagation();
                                  setReferenceImages(prev => prev.map(r => r.id === ref.id ? { ...r, opacity: parseFloat(e.target.value) } : r));
                                }}
                                className="w-full h-1.5 bg-[#140d08] rounded appearance-none cursor-pointer accent-[var(--accent-color)]"
                              />
                            </div>
                          </motion.div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="text-[9px] text-center text-[#9c8262] font-semibold">
                  Arraste a foto na folha para posicionar ou redimensionar
                </div>
              </div>
          </FluidTopModal>
        </>
      )}
      
      {/* Guide Lines Panel */}
      {showGuidePanel && (
        <FluidTopModal
          syncKey="guide-panel"
          wrapperClassName="fixed inset-0 z-[101] pointer-events-none flex items-start justify-center pt-24 landscape:items-center landscape:pt-0 p-2"
          className="pixel-floating-panel rounded-lg p-5 w-[320px] max-w-[92vw] flex flex-col gap-4 text-[var(--text-primary)] shadow-[0_14px_36px_rgba(0,0,0,0.8)]"
        >
            <div className="flex items-center justify-between border-b-2 border-[#523722] pb-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#1b120c] border border-[#523722] rounded text-[#f5c258]">
                  <PixelCompassIcon size={20} />
                </div>
                <div>
                  <h4 className="font-pixel text-sm uppercase leading-none text-[#f6ead3]">Linhas Guia</h4>
                  <span className="text-[9px] text-[#9c8262] font-bold uppercase tracking-wider">Perspectiva & Apoio</span>
                </div>
              </div>
              <button onClick={() => setShowGuidePanel(false)} className="text-[#d8c29d] hover:text-[#fff6e3] p-1.5 bg-[#1b120c] hover:bg-[#38271c] border border-[#523722] rounded transition-all">
                <X size={18} />
              </button>
            </div>

            <div className="flex flex-col gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {/* 3-in-1 Unified Batch Management */}
              <button 
                onClick={() => {
                  if (window.confirm("Deseja limpar TODAS as linhas guia da tela?")) {
                    setGuideLines([]);
                    sound.playClick();
                  }
                }}
                className="flex items-center justify-between p-3 bg-[#1b120c] hover:bg-[#332318] rounded-md border-2 border-[#523722] transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-[#3d2912] border border-[#8b5a2b] rounded text-[#f5c258] transition-transform">
                    <PixelCompassIcon size={16} />
                  </div>
                  <div className="flex flex-col items-start">
                    <span className="text-[10px] font-black uppercase text-[#f6ead3]">Limpar Guias</span>
                    <span className="text-[8px] font-bold text-[#9c8262] uppercase">Remove tudo da tela</span>
                  </div>
                </div>
                <PixelTrashIcon size={14} className="text-[#9c8262] group-hover:text-[#f5b4ad]" />
              </button>

              {/* Opacity Slider - Moved here */}
              <div className="flex flex-col gap-3 p-3.5 bg-[#1b120c] rounded-md border-2 border-[#523722]">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase text-[#d8c29d]">Opacidade Global</span>
                  <span className="text-[10px] font-bold text-[#f5c258]">{Math.round(guideOpacity * 100)}%</span>
                </div>
                <input 
                  type="range" min="0.1" max="1" step="0.05"
                  value={guideOpacity}
                  onChange={(e) => setGuideOpacity(parseFloat(e.target.value))}
                  className="w-full accent-[var(--accent-color)] h-1.5 rounded bg-[#2e1f15]"
                />
              </div>

              {guideGroups.length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="text-[9px] font-black uppercase text-[#9c8262] px-1">Grupos Salvos</span>
                  <div className="flex flex-wrap gap-2">
                    {guideGroups.map(group => (
                      <div key={group.id} className="flex items-center gap-1 bg-[#1b120c] hover:bg-[#332318] rounded border border-[#523722] p-1.5 transition-all">
                        <button 
                          onClick={() => setGuideLines(group.lines)}
                          className="text-[9px] font-bold px-1 text-[#f3e3c6]"
                        >
                          {group.name}
                        </button>
                        <button 
                          onClick={() => setGuideGroups(prev => prev.filter(g => g.id !== group.id))}
                          className="p-1 text-[#9c8262] hover:text-[#f5b4ad]"
                        >
                          <X size={10} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between bg-[#1b120c] p-3 rounded-md border-2 border-[#523722]">
                <span className="text-xs font-bold text-[#f6ead3]">Visibilidade</span>
                <button 
                  onClick={() => setGuideLinesVisible(!guideLinesVisible)}
                  className={`p-2 rounded border border-[#120a06] transition-all ${guideLinesVisible ? 'bg-[var(--accent-color)] text-[#fff6e3]' : 'bg-[#2a1d14] text-[#9c8262]'}`}
                >
                  {guideLinesVisible ? <PixelEyeIcon size={16} /> : <PixelEyeOffIcon size={16} />}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button 
                  onClick={() => setGuideLines(prev => [...prev, { id: Date.now().toString(), type: 'horizontal', position: 50, color: guideColor }])}
                  className="flex flex-col items-center gap-1.5 p-3 bg-[#1b120c] hover:bg-[#332318] rounded-md border-2 border-[#523722] transition-all group"
                >
                  <div className="w-6 h-[2px] bg-[#9c8262] group-hover:bg-[#f5c258]" />
                  <span className="text-[10px] font-bold text-[#f3e3c6]">Hori.</span>
                </button>
                <button 
                  onClick={() => setGuideLines(prev => [...prev, { id: Date.now().toString(), type: 'vertical', position: 50, color: guideColor }])}
                  className="flex flex-col items-center gap-1.5 p-3 bg-[#1b120c] hover:bg-[#332318] rounded-md border-2 border-[#523722] transition-all group"
                >
                  <div className="w-[2px] h-6 bg-[#9c8262] group-hover:bg-[#f5c258]" />
                  <span className="text-[10px] font-bold text-[#f3e3c6]">Vert.</span>
                </button>
                <button 
                  onClick={() => setGuideLines(prev => [...prev, { id: Date.now().toString(), type: 'angle', position: 45, color: guideColor, originX: 50, originY: 50 }])}
                  className="flex flex-col items-center gap-1.5 p-3 bg-[#1b120c] hover:bg-[#332318] rounded-md border-2 border-[#523722] transition-all group"
                >
                  <PixelCompassIcon size={20} className="text-[#9c8262] group-hover:text-[#f5c258]" />
                  <span className="text-[10px] font-bold text-[#f3e3c6]">Ângulo</span>
                </button>
              </div>

              {guideLines.map(guide => (
                <div key={guide.id} className="flex flex-col gap-2 p-3 bg-[#1b120c] rounded-md border-2 border-[#523722]">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase text-[#f5c258]">
                      {guide.type === 'horizontal' ? 'Horizontal' : guide.type === 'vertical' ? 'Vertical' : 'Perspectiva'}
                    </span>
                    <button 
                      onClick={() => setGuideLines(prev => prev.filter(g => g.id !== guide.id))}
                      className="p-1.5 bg-[#361614] hover:bg-[#5c201b] text-[#f5b4ad] rounded border border-[#120a06] transition-all"
                    >
                      <PixelTrashIcon size={12} />
                    </button>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between text-[9px] font-bold text-[#d8c29d] uppercase">
                      <span>{guide.type === 'angle' ? 'Ângulo' : 'Posição'}</span>
                      <span>{guide.position}{guide.type === 'angle' ? '°' : '%'}</span>
                    </div>
                    <input 
                      type="range" min={guide.type === 'angle' ? "0" : "0"} max={guide.type === 'angle' ? "360" : "100"}
                      value={guide.position}
                      onChange={(e) => setGuideLines(prev => prev.map(g => g.id === guide.id ? { ...g, position: parseInt(e.target.value) } : g))}
                      className="w-full accent-[var(--accent-color)] h-1.5 rounded bg-[#2e1f15]"
                    />
                  </div>
                  {guide.type === 'angle' && (
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <span className="text-[9px] font-bold text-[#d8c29d]">ORIGEM X</span>
                        <input 
                          type="range" min="0" max="100" value={guide.originX || 50}
                          onChange={(e) => setGuideLines(prev => prev.map(g => g.id === guide.id ? { ...g, originX: parseInt(e.target.value) } : g))}
                          className="w-full accent-[var(--accent-color)] h-1"
                        />
                      </div>
                      <div className="flex-1">
                        <span className="text-[9px] font-bold text-[#d8c29d]">ORIGEM Y</span>
                        <input 
                          type="range" min="0" max="100" value={guide.originY || 50}
                          onChange={(e) => setGuideLines(prev => prev.map(g => g.id === guide.id ? { ...g, originY: parseInt(e.target.value) } : g))}
                          className="w-full accent-[var(--accent-color)] h-1"
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-3 p-3 bg-[#1b120c] border-2 border-[#523722] rounded-md">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase opacity-60">Cor das Guias</span>
              </div>
              <div className="flex items-center gap-3">
                <input 
                  type="color" value={guideColor} 
                  onChange={(e) => {
                    const newColor = e.target.value;
                    setGuideColor(newColor);
                    setGuideLines(prev => prev.map(g => ({ ...g, color: newColor })));
                  }}
                  className="w-full h-8 bg-transparent border-none rounded cursor-pointer"
                />
              </div>
            </div>
        </FluidTopModal>
      )}
    </>
  );
});
