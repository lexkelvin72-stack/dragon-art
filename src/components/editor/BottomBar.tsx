import React from 'react';
import { Pencil, Eraser, PaintBucket, Palette, Pipette, Video, Folder, Minus, Square, Circle, Hand, Type, Trash2, Droplet, Wind, Cloud, Sun, Moon, Wand2, Zap, X, Play, Grid, Sparkles, PenTool, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ToolButton } from './ToolButton';
import { sound } from '../../sound';

export const GradientIcon: React.FC<{ className?: string; size?: number }> = ({ className = '', size = 20 }) => (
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

interface BottomBarProps {
  shortcuts: Record<string, string>;
  currentTool: string;
  selectTool: (tool: any) => void;
  activePanel: string | null;
  togglePanel: (panel: string) => void;
  closePanelsExceptFrames: () => void;
  handleToolPointerDown: (tool: any) => void;
  handleToolPointerUp: () => void;
  currentColor: string;
  savedUserColors?: string[];
  currentShape: 'line' | 'rect' | 'circle' | 'rope';
  setCurrentShape?: (shape: 'line' | 'rect' | 'circle' | 'rope') => void;
  selectType: 'rect' | 'magic-wand' | 'lasso';
  setSelectType?: (type: 'rect' | 'magic-wand' | 'lasso') => void;
  clearCurrentLayer: () => void;
  isTrashLongPress: React.MutableRefObject<boolean>;
  trashLongPressTimer: React.MutableRefObject<NodeJS.Timeout | null>;
  setShowDeletedHistory: (show: boolean) => void;
  uiVisible: boolean;
  isToolLongPress: React.MutableRefObject<boolean>;
  uiScale: number;
  brushSize: number;
  setBrushSize: (size: number | ((prev: number) => number)) => void;
  lightingEffect: 'none' | 'lighten' | 'darken';
  selectEffect: (effect: 'none' | 'lighten' | 'darken') => void;
  lightingIntensity: number;
  selectIntensity: (val: number) => void;
  showLightingMenu: boolean;
  setShowLightingMenu: (val: boolean) => void;
  lightingLongPress: React.MutableRefObject<NodeJS.Timeout | null>;
  toggleBatchActions: () => void;
  isRecording: boolean;
  onToggleTimelapse: () => void;
  isPro?: boolean;
  setShowUpgradeModal?: (show: boolean) => void;
  seamlessMode?: boolean;
  setSeamlessMode?: (val: boolean | ((prev: boolean) => boolean)) => void;
  brushOpacity?: number;
  setBrushOpacity?: (opacity: number) => void;
  sizePressureEnabled?: boolean;
  setSizePressureEnabled?: (v: boolean | ((prev: boolean) => boolean)) => void;
  opacityPressureEnabled?: boolean;
  setOpacityPressureEnabled?: (v: boolean | ((prev: boolean) => boolean)) => void;
}

const ChameleonIcon: React.FC<{ currentColor: string; savedColors?: string[] }> = ({ currentColor, savedColors = [] }) => {
  const [cycleIdx, setCycleIdx] = React.useState(0);

  React.useEffect(() => {
    if (savedColors.length === 0) return;
    const interval = setInterval(() => {
      setCycleIdx(prev => (prev + 1) % savedColors.length);
    }, 1500);
    return () => clearInterval(interval);
  }, [savedColors]);

  const secondaryColor = savedColors.length > 0 ? savedColors[cycleIdx % savedColors.length] : currentColor;

  return (
    <div className="relative w-6 h-6 flex items-center justify-center">
      {/* Secondary cycling color swatch in background */}
      <div 
        className="absolute top-0 right-0 w-3.5 h-3.5 rounded-md border border-white/40 shadow-sm transition-colors duration-1000" 
        style={{ backgroundColor: secondaryColor }}
      />
      {/* Primary color swatch in foreground */}
      <div 
        className="absolute bottom-0 left-0 w-3.5 h-3.5 rounded-md border border-white/60 shadow-md transition-colors duration-300" 
        style={{ backgroundColor: currentColor }}
      />
    </div>
  );
};

const ALL_TOOLS_GRID = [
  { id: 'pencil', label: 'Lápis', icon: Pencil, desc: 'Pincel pixel art' },
  { id: 'eraser', label: 'Borracha', icon: Eraser, desc: 'Apagar pixels' },
  { id: 'fill', label: 'Balde', icon: PaintBucket, desc: 'Preenchimento' },
  { id: 'picker', label: 'Conta-gotas', icon: Pipette, desc: 'Capturar cor' },
  { id: 'gradient', label: 'Gradiente', icon: GradientIcon, desc: 'Degradê 360°' },
  { id: 'contour-fill', label: 'Contorno', icon: PenTool, desc: 'Preencher área' },
  { id: 'shape', label: 'Formas', icon: Square, desc: 'Formas geométricas' },
  { id: 'select', label: 'Seleção', icon: Wand2, desc: 'Selecionar trecho' },
  { id: 'text', label: 'Texto', icon: Type, desc: 'Inserir texto' },
  { id: 'blur', label: 'Desfoque', icon: Droplet, desc: 'Suavizar arte' },
  { id: 'airbrush', label: 'Spray', icon: Wind, desc: 'Spray aerógrafo' },
  { id: 'hand', label: 'Mover', icon: Hand, desc: 'Arrastar canvas' },
];

export const BottomBar: React.FC<BottomBarProps> = React.memo(({
  shortcuts,
  currentTool,
  selectTool,
  activePanel,
  togglePanel,
  closePanelsExceptFrames,
  handleToolPointerDown,
  handleToolPointerUp,
  currentColor,
  savedUserColors = [],
  currentShape,
  setCurrentShape,
  selectType,
  setSelectType,
  clearCurrentLayer,
  isTrashLongPress,
  trashLongPressTimer,
  setShowDeletedHistory,
  uiVisible,
  isToolLongPress,
  uiScale,
  brushSize,
  setBrushSize,
  lightingEffect,
  selectEffect,
  lightingIntensity,
  selectIntensity,
  showLightingMenu,
  setShowLightingMenu,
  lightingLongPress,
  toggleBatchActions,
  isRecording,
  onToggleTimelapse,
  isPro = false,
  setShowUpgradeModal,
  seamlessMode,
  setSeamlessMode,
  brushOpacity = 1,
  setBrushOpacity,
  sizePressureEnabled = false,
  setSizePressureEnabled,
  opacityPressureEnabled = false,
  setOpacityPressureEnabled
}) => {
  const [hoveredToolId, setHoveredToolId] = React.useState<string | null>(null);
  const [showToolGridMenu, setShowToolGridMenu] = React.useState(false);
  const [showPencilMenu, setShowPencilMenu] = React.useState(false);
  const [showShapesMenu, setShowShapesMenu] = React.useState(false);
  const [showSelectMenu, setShowSelectMenu] = React.useState(false);
  const [showEffectsGroup, setShowEffectsGroup] = React.useState(false);

  const getToolState = (id: string) => ({
    isHovered: hoveredToolId === id,
    isBlurred: hoveredToolId !== null && hoveredToolId !== id,
    onMouseEnter: () => setHoveredToolId(id),
    onMouseLeave: () => setHoveredToolId(null)
  });

  return (
    <>
      <div className={`bottom-bar fixed bottom-2 left-1/2 -translate-x-1/2 landscape:left-auto landscape:right-2.5 landscape:top-1/2 landscape:-translate-y-1/2 landscape:translate-x-0 landscape:h-auto landscape:max-h-[92vh] landscape:w-auto bg-transparent p-0.5 z-[500] max-w-[96vw] overflow-hidden transition-all duration-300 pointer-events-none ${!uiVisible ? 'opacity-0 pointer-events-none' : ''}`}>
      <div className="flex items-center landscape:grid landscape:grid-cols-2 gap-1 sm:gap-1.5 relative p-1.5 sm:p-2 bg-[#121218]/90 backdrop-blur-2xl rounded-3xl border border-white/15 shadow-[0_15px_35px_rgba(0,0,0,0.6)] max-w-full overflow-x-auto landscape:overflow-x-visible landscape:max-h-[88vh] landscape:overflow-y-auto hide-scrollbar touch-pan-x select-none pointer-events-auto">

        {/* 1. Lápis / Caneta */}
        <ToolButton 
          id="pencil" 
          shortcutKey={shortcuts.pencil}
          icon={<Pencil size={20} />} 
          label="Lápis" 
          tooltip="Desenhe pixel a pixel. Clique novamente para ajustes de tamanho, opacidade e pressão da caneta."
          active={currentTool === 'pencil'} 
          onClick={() => { 
            if (currentTool === 'pencil') {
              sound.playClick();
              setShowPencilMenu(!showPencilMenu);
            } else { 
              selectTool('pencil'); 
              closePanelsExceptFrames();
              setShowPencilMenu(false);
            } 
          }} 
          {...getToolState('pencil')}
        />

        {/* 2. Borracha */}
        <ToolButton 
          id="eraser" 
          shortcutKey={shortcuts.eraser}
          icon={<Eraser size={20} />} 
          label="Borracha" 
          tooltip="Apague pixels da camada atual."
          active={currentTool === 'eraser'} 
          onClick={() => { 
            if (currentTool === 'eraser') togglePanel('pencil'); 
            else { selectTool('eraser'); closePanelsExceptFrames(); } 
          }} 
          {...getToolState('eraser')}
        />

        {/* 3. Balde */}
        <ToolButton 
          id="fill" 
          shortcutKey={shortcuts.fill} 
          icon={<PaintBucket size={20} />} 
          label="Balde" 
          tooltip="Preenche áreas inteiras com a cor."
          active={currentTool === 'fill' || currentTool === 'erase-fill'} 
          onClick={() => { if (currentTool === 'fill' || currentTool === 'erase-fill') togglePanel('fill'); else { selectTool('fill'); closePanelsExceptFrames(); } }} 
          {...getToolState('fill')}
        />

        {/* 4. Conta-gotas / Pipeta */}
        <ToolButton 
          id="pipette" 
          shortcutKey={shortcuts.picker} 
          icon={<Pipette size={20} />} 
          label="Pipeta" 
          tooltip="Capture qualquer cor da arte."
          active={currentTool === 'picker'} 
          onClick={() => { selectTool('picker'); closePanelsExceptFrames(); }} 
          {...getToolState('pipette')}
        />

        {/* 5. Cores */}
        <ToolButton 
          id="colors" 
          icon={<Palette size={22} />} 
          label="Cores" 
          tooltip="Abra a roda de cores e paletas."
          active={activePanel === 'colors'} 
          onClick={() => togglePanel('colors')} 
          color={currentColor} 
          {...getToolState('colors')}
        />

        {/* 6. Cores Salvas */}
        <ToolButton 
          id="saved-colors" 
          icon={<ChameleonIcon currentColor={currentColor} savedColors={savedUserColors} />} 
          label="Salvas" 
          tooltip="Visualize e gerencie suas cores salvas."
          active={activePanel === 'saved-colors'} 
          onClick={() => togglePanel('saved-colors')} 
          {...getToolState('saved-colors')}
        />

        {/* 7. Formas (Linha, Retângulo, Círculo) */}
        <ToolButton 
          id="shape" 
          icon={currentShape === 'line' ? <Minus size={20} className="transform -rotate-45" /> : currentShape === 'circle' ? <Circle size={20} /> : <Square size={20} />} 
          label="Formas" 
          tooltip="Desenhe linhas retas, retângulos ou círculos."
          active={currentTool === 'shape' || showShapesMenu} 
          onClick={() => {
            sound.playClick();
            selectTool('shape');
            setShowShapesMenu(!showShapesMenu);
            setShowSelectMenu(false);
            setShowEffectsGroup(false);
            setShowPencilMenu(false);
          }} 
          {...getToolState('shape')}
        />

        {/* 8. Seleção (Retângulo, Varinha, Laço) */}
        <ToolButton 
          id="select" 
          icon={selectType === 'magic-wand' ? <Wand2 size={20} className="text-amber-400" /> : selectType === 'lasso' ? <Circle size={20} className="border-dashed" /> : <Square size={20} className="border-dashed" />} 
          label="Seleção" 
          tooltip="Selecione partes da arte por retângulo, varinha mágica ou laço."
          active={currentTool === 'select' || showSelectMenu} 
          onClick={() => {
            sound.playClick();
            selectTool('select');
            setShowSelectMenu(!showSelectMenu);
            setShowShapesMenu(false);
            setShowEffectsGroup(false);
            setShowPencilMenu(false);
          }} 
          {...getToolState('select')}
        />

        {/* 9. Texto */}
        <ToolButton 
          id="text" 
          shortcutKey={shortcuts.text} 
          icon={<Type size={20} />} 
          label="Texto" 
          tooltip="Insira textos pixelados na sua arte (escreva direto no canvas sem barra)."
          active={currentTool === 'text'} 
          onClick={() => { 
            if (currentTool === 'text') togglePanel('text'); else { selectTool('text'); closePanelsExceptFrames(); } 
          }} 
          {...getToolState('text')}
        />

        {/* 10. Efeitos & Luz */}
        <ToolButton 
          id="effects-group" 
          icon={lightingEffect === 'lighten' ? <Sun size={20} /> : lightingEffect === 'darken' ? <Moon size={20} /> : <Sparkles size={20} />} 
          label="Efeitos" 
          tooltip="Efeitos especiais (Gradiente, Contorno, Borrão, Mesclar, Spray, Luz/Sombra)."
          active={['blur', 'smudge', 'airbrush', 'gradient', 'contour-fill'].includes(currentTool) || lightingEffect !== 'none' || showEffectsGroup} 
          onClick={() => {
            sound.playClick();
            setShowEffectsGroup(!showEffectsGroup);
            setShowShapesMenu(false);
            setShowSelectMenu(false);
            setShowPencilMenu(false);
          }} 
          {...getToolState('effects-group')}
        />

        {/* 11. Tilemap 3x3 */}
        {setSeamlessMode && (
          <ToolButton 
            id="tilemap" 
            icon={<Grid size={20} />} 
            label="Tilemap" 
            tooltip="Alterne o modo de textura contínua (Tilemap 3x3)."
            active={!!seamlessMode} 
            onClick={() => {
              sound.playClick();
              setSeamlessMode(prev => !prev);
            }} 
          />
        )}

        {/* 12. Câmera / Timelapse */}
        <ToolButton 
          id="timelapse" 
          icon={<Video size={20} />} 
          label={isRecording ? "REC" : "Gravar"}
          tooltip="Grave o timelapse da sua arte (Requer PRO)."
          active={activePanel === 'timelapse'} 
          onClick={() => {
            if (!isPro) {
              if (setShowUpgradeModal) setShowUpgradeModal(true);
              return;
            }
            onToggleTimelapse();
          }} 
          {...getToolState('timelapse')}
        />

        {/* 13. Menu Completo de Ferramentas (Grade Ibis Paint) */}
        <ToolButton 
          id="tool-grid-menu" 
          icon={<Wand2 size={20} className="text-amber-400" />} 
          label="Grade" 
          tooltip="Abra o menu com todas as 12 ferramentas em tela cheia (Estilo Ibis Paint)."
          active={showToolGridMenu} 
          onClick={() => {
            sound.playClick();
            setShowToolGridMenu(true);
          }} 
          {...getToolState('tool-grid-menu')}
        />

      </div>
    </div>

    {/* Popover Direto de Formas Geométricas */}
    <AnimatePresence>
      {showShapesMenu && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="fixed bottom-16 sm:bottom-20 left-1/2 -translate-x-1/2 landscape:bottom-auto landscape:left-auto landscape:right-32 landscape:top-1/2 landscape:-translate-y-1/2 z-[1000] flex flex-col gap-2.5 p-3.5 bg-[#121218]/95 backdrop-blur-2xl rounded-2xl border-2 border-[var(--accent-color)]/50 shadow-[0_20px_50px_rgba(0,0,0,0.85)] w-[270px] max-w-[92vw] text-white select-none"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="text-[11px] font-black uppercase text-[var(--accent-color)] tracking-wider flex items-center gap-1.5">
              <Square size={14} /> Formas Geométricas
            </span>
            <button 
              onClick={() => setShowShapesMenu(false)}
              className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-all flex items-center justify-center text-[10px] font-bold"
            >
              ✕
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 py-1">
            <button
              onClick={() => {
                sound.playClick();
                if (setCurrentShape) setCurrentShape('line');
                selectTool('shape');
                closePanelsExceptFrames();
                setShowShapesMenu(false);
              }}
              className={`flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-xl border text-[10px] font-bold transition-all ${
                currentTool === 'shape' && currentShape === 'line'
                  ? 'bg-[var(--accent-color)] text-white border-white/40 shadow-sm'
                  : 'bg-white/5 hover:bg-white/10 text-white/80 border-white/10'
              }`}
            >
              <Minus size={20} className="transform -rotate-45" />
              <span>Linha</span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                if (setCurrentShape) setCurrentShape('rect');
                selectTool('shape');
                closePanelsExceptFrames();
                setShowShapesMenu(false);
              }}
              className={`flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-xl border text-[10px] font-bold transition-all ${
                currentTool === 'shape' && currentShape === 'rect'
                  ? 'bg-[var(--accent-color)] text-white border-white/40 shadow-sm'
                  : 'bg-white/5 hover:bg-white/10 text-white/80 border-white/10'
              }`}
            >
              <Square size={20} />
              <span>Retângulo</span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                if (setCurrentShape) setCurrentShape('circle');
                selectTool('shape');
                closePanelsExceptFrames();
                setShowShapesMenu(false);
              }}
              className={`flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-xl border text-[10px] font-bold transition-all ${
                currentTool === 'shape' && currentShape === 'circle'
                  ? 'bg-[var(--accent-color)] text-white border-white/40 shadow-sm'
                  : 'bg-white/5 hover:bg-white/10 text-white/80 border-white/10'
              }`}
            >
              <Circle size={20} />
              <span>Círculo</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>

    {/* Popover Direto de Modos de Seleção */}
    <AnimatePresence>
      {showSelectMenu && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="fixed bottom-16 sm:bottom-20 left-1/2 -translate-x-1/2 landscape:bottom-auto landscape:left-auto landscape:right-32 landscape:top-1/2 landscape:-translate-y-1/2 z-[1000] flex flex-col gap-2.5 p-3.5 bg-[#121218]/95 backdrop-blur-2xl rounded-2xl border-2 border-[var(--accent-color)]/50 shadow-[0_20px_50px_rgba(0,0,0,0.85)] w-[270px] max-w-[92vw] text-white select-none"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="text-[11px] font-black uppercase text-[var(--accent-color)] tracking-wider flex items-center gap-1.5">
              <Wand2 size={14} /> Modo de Seleção
            </span>
            <button 
              onClick={() => setShowSelectMenu(false)}
              className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-all flex items-center justify-center text-[10px] font-bold"
            >
              ✕
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 py-1">
            <button
              onClick={() => {
                sound.playClick();
                if (setSelectType) setSelectType('rect');
                selectTool('select');
                closePanelsExceptFrames();
                setShowSelectMenu(false);
              }}
              className={`flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-xl border text-[10px] font-bold transition-all ${
                currentTool === 'select' && selectType === 'rect'
                  ? 'bg-[var(--accent-color)] text-white border-white/40 shadow-sm'
                  : 'bg-white/5 hover:bg-white/10 text-white/80 border-white/10'
              }`}
            >
              <Square size={20} className="border-dashed" />
              <span>Retângulo</span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                if (setSelectType) setSelectType('magic-wand');
                selectTool('select');
                closePanelsExceptFrames();
                setShowSelectMenu(false);
              }}
              className={`flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-xl border text-[10px] font-bold transition-all ${
                currentTool === 'select' && selectType === 'magic-wand'
                  ? 'bg-[var(--accent-color)] text-white border-white/40 shadow-sm'
                  : 'bg-white/5 hover:bg-white/10 text-white/80 border-white/10'
              }`}
            >
              <Wand2 size={20} className="text-amber-400" />
              <span>Varinha</span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                if (setSelectType) setSelectType('lasso');
                selectTool('select');
                closePanelsExceptFrames();
                setShowSelectMenu(false);
              }}
              className={`flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-xl border text-[10px] font-bold transition-all ${
                currentTool === 'select' && selectType === 'lasso'
                  ? 'bg-[var(--accent-color)] text-white border-white/40 shadow-sm'
                  : 'bg-white/5 hover:bg-white/10 text-white/80 border-white/10'
              }`}
            >
              <Circle size={20} className="border-dashed" />
              <span>Laço</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>

    {/* Popover Flutuante de Efeitos & Iluminação */}
    <AnimatePresence>
      {showEffectsGroup && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="fixed bottom-16 sm:bottom-20 left-1/2 -translate-x-1/2 landscape:bottom-auto landscape:left-auto landscape:right-32 landscape:top-1/2 landscape:-translate-y-1/2 z-[1000] flex flex-col gap-2.5 p-3.5 bg-[#121218]/95 backdrop-blur-2xl rounded-2xl border-2 border-[var(--accent-color)]/50 shadow-[0_20px_50px_rgba(0,0,0,0.85)] w-[280px] max-w-[92vw] max-h-[85vh] overflow-y-auto custom-scrollbar text-white select-none"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="text-[11px] font-black uppercase text-[var(--accent-color)] tracking-wider flex items-center gap-1.5">
              <Sparkles size={14} /> Pintura & Efeitos
            </span>
            <button 
              onClick={() => setShowEffectsGroup(false)}
              className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-all flex items-center justify-center text-[10px] font-bold"
            >
              ✕
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5 py-1">
            <button
              onClick={() => { selectTool('gradient'); setShowEffectsGroup(false); closePanelsExceptFrames(); }}
              className={`flex items-center gap-2 p-2 rounded-xl border text-[10px] font-bold transition-all ${
                currentTool === 'gradient' ? 'bg-[var(--accent-color)] text-white border-white/40 shadow-sm' : 'bg-white/5 hover:bg-white/10 text-white/80 border-white/10'
              }`}
            >
              <Sparkles size={16} className="text-amber-400" />
              <span>Gradiente</span>
            </button>
            <button
              onClick={() => { selectTool('contour-fill'); setShowEffectsGroup(false); closePanelsExceptFrames(); }}
              className={`flex items-center gap-2 p-2 rounded-xl border text-[10px] font-bold transition-all ${
                currentTool === 'contour-fill' ? 'bg-[var(--accent-color)] text-white border-white/40 shadow-sm' : 'bg-white/5 hover:bg-white/10 text-white/80 border-white/10'
              }`}
            >
              <PenTool size={16} className="text-cyan-400" />
              <span>Contorno</span>
            </button>
            <button
              onClick={() => { selectTool('blur'); setShowEffectsGroup(false); closePanelsExceptFrames(); }}
              className={`flex items-center gap-2 p-2 rounded-xl border text-[10px] font-bold transition-all ${
                currentTool === 'blur' ? 'bg-[var(--accent-color)] text-white border-white/40 shadow-sm' : 'bg-white/5 hover:bg-white/10 text-white/80 border-white/10'
              }`}
            >
              <Droplet size={16} className="text-blue-400" />
              <span>Borrão</span>
            </button>
            <button
              onClick={() => {
                if (!isPro) {
                  if (setShowUpgradeModal) setShowUpgradeModal(true);
                  return;
                }
                selectTool('smudge'); setShowEffectsGroup(false); closePanelsExceptFrames();
              }}
              className={`flex items-center gap-2 p-2 rounded-xl border text-[10px] font-bold transition-all ${
                currentTool === 'smudge' ? 'bg-[var(--accent-color)] text-white border-white/40 shadow-sm' : 'bg-white/5 hover:bg-white/10 text-white/80 border-white/10'
              }`}
            >
              <Wind size={16} className="text-teal-400" />
              <span>Mesclar</span>
            </button>
            <button
              onClick={() => {
                if (!isPro) {
                  if (setShowUpgradeModal) setShowUpgradeModal(true);
                  return;
                }
                selectTool('airbrush'); setShowEffectsGroup(false); closePanelsExceptFrames();
              }}
              className={`flex items-center gap-2 p-2 rounded-xl border text-[10px] font-bold transition-all ${
                currentTool === 'airbrush' ? 'bg-[var(--accent-color)] text-white border-white/40 shadow-sm' : 'bg-white/5 hover:bg-white/10 text-white/80 border-white/10'
              }`}
            >
              <Cloud size={16} className="text-purple-400" />
              <span>Spray</span>
            </button>
            <button
              onClick={() => {
                sound.playClick();
                if (!isPro) {
                  if (setShowUpgradeModal) setShowUpgradeModal(true);
                  return;
                }
                selectEffect(lightingEffect === 'lighten' ? 'none' : 'lighten'); setShowEffectsGroup(false);
              }}
              className={`flex items-center gap-2 p-2 rounded-xl border text-[10px] font-bold transition-all ${
                lightingEffect === 'lighten' ? 'bg-[var(--accent-color)] text-white border-white/40 shadow-sm' : 'bg-white/5 hover:bg-white/10 text-white/80 border-white/10'
              }`}
            >
              <Sun size={16} className="text-yellow-400" />
              <span>Clarear</span>
            </button>
            <button
              onClick={() => {
                sound.playClick();
                if (!isPro) {
                  if (setShowUpgradeModal) setShowUpgradeModal(true);
                  return;
                }
                selectEffect(lightingEffect === 'darken' ? 'none' : 'darken'); setShowEffectsGroup(false);
              }}
              className={`col-span-2 flex items-center justify-center gap-2 p-2 rounded-xl border text-[10px] font-bold transition-all ${
                lightingEffect === 'darken' ? 'bg-[var(--accent-color)] text-white border-white/40 shadow-sm' : 'bg-white/5 hover:bg-white/10 text-white/80 border-white/10'
              }`}
            >
              <Moon size={16} className="text-indigo-400" />
              <span>Escurecer (Sombra)</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>

    {/* Painel Flutuante Draggable / Livre para Ajustes do Lápis/Caneta (Sem fundo escuro blocking a tela) */}
    <AnimatePresence>
      {showPencilMenu && currentTool === 'pencil' && (
        <motion.div
          drag
          dragMomentum={false}
          dragElastic={0.05}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="fixed bottom-16 sm:bottom-20 left-1/2 -translate-x-1/2 landscape:bottom-auto landscape:top-1/2 landscape:-translate-y-1/2 landscape:left-auto landscape:right-32 z-[1000] flex flex-col gap-3 p-4 bg-[#121218]/95 backdrop-blur-2xl border-2 border-[var(--accent-color)]/70 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.85)] w-[285px] max-w-[90vw] max-h-[85vh] overflow-y-auto custom-scrollbar shrink-0 text-white cursor-grab active:cursor-grabbing select-none"
        >
          {/* Header Draggable with Drag Handle */}
          <div className="flex items-center justify-between border-b border-white/10 pb-2 cursor-grab active:cursor-grabbing">
            <span className="text-[11px] font-black uppercase text-[var(--accent-color)] tracking-wider flex items-center gap-1.5">
              <Pencil size={14} /> Lápis / Caneta
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[8px] font-bold uppercase text-white/30 tracking-widest cursor-grab">⋮⋮ Mover</span>
              <button 
                onClick={() => setShowPencilMenu(false)}
                className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-all flex items-center justify-center text-[10px] font-bold"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Tamanho da Ponta */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-[10px] font-bold">
              <span className="text-white/80">Tamanho:</span>
              <span className="text-[var(--accent-color)] font-mono font-black text-xs bg-[var(--accent-color)]/10 px-1.5 py-0.5 rounded border border-[var(--accent-color)]/30">{brushSize}px</span>
            </div>
            <input 
              type="range" min="1" max="32" step="1"
              value={brushSize}
              onChange={(e) => setBrushSize(parseInt(e.target.value))}
              className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-[var(--accent-color)]"
            />
            <div className="flex items-center gap-1 pt-0.5">
              {[1, 2, 4, 8, 16].map((sz) => (
                <button
                  key={sz}
                  onClick={() => { sound.playClick(); setBrushSize(sz); }}
                  className={`flex-1 py-1 rounded-lg text-[9px] font-black border transition-all ${
                    brushSize === sz 
                      ? 'bg-[var(--accent-color)] text-white border-[var(--accent-color)] shadow-sm' 
                      : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {sz}px
                </button>
              ))}
            </div>
          </div>

          {/* Opacidade */}
          {setBrushOpacity && (
            <div className="space-y-1.5 pt-1.5 border-t border-white/10">
              <div className="flex justify-between items-center text-[10px] font-bold">
                <span className="text-white/80">Opacidade:</span>
                <span className="text-[var(--accent-color)] font-mono font-black text-xs bg-[var(--accent-color)]/10 px-1.5 py-0.5 rounded border border-[var(--accent-color)]/30">{Math.round(brushOpacity * 100)}%</span>
              </div>
              <input 
                type="range" min="0.05" max="1" step="0.05"
                value={brushOpacity}
                onChange={(e) => setBrushOpacity(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-[var(--accent-color)]"
              />
              <div className="flex items-center gap-1 pt-0.5">
                {[0.25, 0.5, 0.75, 1.0].map((op) => (
                  <button
                    key={op}
                    onClick={() => { sound.playClick(); setBrushOpacity(op); }}
                    className={`flex-1 py-1 rounded-lg text-[9px] font-black border transition-all ${
                      Math.abs(brushOpacity - op) < 0.05
                        ? 'bg-[var(--accent-color)] text-white border-[var(--accent-color)] shadow-sm' 
                        : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {Math.round(op * 100)}%
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Pressão de Caneta Stylus */}
          {(setSizePressureEnabled || setOpacityPressureEnabled) && (
            <div className="space-y-1.5 pt-1.5 border-t border-white/10">
              <span className="text-[8px] font-black text-white/40 uppercase tracking-wider block">
                🖊️ Pressão Stylus / Touch
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {setSizePressureEnabled && (
                  <button
                    onClick={() => {
                      sound.playClick();
                      setSizePressureEnabled(prev => !prev);
                    }}
                    className={`py-1.5 px-2 rounded-xl text-[9px] font-black border transition-all flex items-center justify-center gap-1 ${
                      sizePressureEnabled
                        ? 'bg-[var(--accent-color)] text-white border-[var(--accent-color)] shadow-sm'
                        : 'bg-white/5 text-white/50 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <span>Tamanho</span>
                    <span className="text-[7px] font-bold uppercase">({sizePressureEnabled ? 'ON' : 'OFF'})</span>
                  </button>
                )}

                {setOpacityPressureEnabled && (
                  <button
                    onClick={() => {
                      sound.playClick();
                      setOpacityPressureEnabled(prev => !prev);
                    }}
                    className={`py-1.5 px-2 rounded-xl text-[9px] font-black border transition-all flex items-center justify-center gap-1 ${
                      opacityPressureEnabled
                        ? 'bg-[var(--accent-color)] text-white border-[var(--accent-color)] shadow-sm'
                        : 'bg-white/5 text-white/50 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <span>Opacidade</span>
                    <span className="text-[7px] font-bold uppercase">({opacityPressureEnabled ? 'ON' : 'OFF'})</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>

    {/* MENU DE FERRAMENTAS ESTILO IBIS PAINT (POPUP EM GRADE 3x4 100% ORGANIZADO E RESPONSIVO) */}
    <AnimatePresence>
      {showToolGridMenu && (
        <div 
          className="fixed inset-0 z-[999999] flex items-end landscape:items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-md pointer-events-auto select-none"
          onClick={() => setShowToolGridMenu(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 25 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: 25 }}
            className="flex flex-col gap-3.5 p-4 sm:p-5 bg-[#121218] border-2 border-[var(--accent-color)] rounded-3xl shadow-[0_25px_60px_rgba(0,0,0,0.95)] w-[330px] max-w-[95vw] shrink-0 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="text-xs font-black uppercase text-[var(--accent-color)] tracking-wider flex items-center gap-2">
                <Wand2 size={16} /> Ferramentas (Estilo Ibis Paint)
              </span>
              <button 
                onClick={() => setShowToolGridMenu(false)}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-all flex items-center justify-center text-xs font-bold"
              >
                ✕
              </button>
            </div>

            {/* 3x4 Grid de Ferramentas */}
            <div className="grid grid-cols-3 gap-2 py-1 max-h-[60vh] overflow-y-auto custom-scrollbar">
              {ALL_TOOLS_GRID.map((t) => {
                const IconComponent = t.icon;
                const isCurrent = currentTool === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => {
                      sound.playClick();
                      selectTool(t.id);
                      closePanelsExceptFrames();
                      setShowToolGridMenu(false);
                      if (t.id === 'pencil') {
                        setShowPencilMenu(true);
                      }
                    }}
                    className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl border transition-all active:scale-95 cursor-pointer ${
                      isCurrent
                        ? 'bg-[var(--accent-color)] text-white border-white/50 shadow-lg shadow-[var(--accent-color)]/30 font-black scale-105'
                        : 'bg-white/5 hover:bg-white/15 text-white/80 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <IconComponent size={22} className={isCurrent ? 'text-white' : 'text-[var(--accent-color)]'} />
                    <span className="text-[10px] font-bold text-center truncate w-full">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  </>
  );
});
