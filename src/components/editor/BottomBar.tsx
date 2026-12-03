import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ToolButton } from './ToolButton';
import { sound } from '../../sound';
import { useFluidDrag } from '../../utils/useFluidDrag';
import {
  PixelPencilIcon,
  PixelEraserIcon,
  PixelBucketIcon,
  PixelPipetteIcon,
  PixelPaletteIcon,
  PixelShapeIcon,
  PixelSelectIcon,
  PixelTextIcon,
  PixelSparklesIcon,
  PixelGradientIcon,
  PixelContourIcon,
  PixelBlurIcon,
  PixelSmudgeIcon,
  PixelSprayIcon,
  PixelSunIcon,
  PixelMoonIcon,
  PixelTilemapIcon,
  PixelVideoIcon,
  PixelGridMenuIcon,
  PixelHandIcon,
} from '../PixelIcons';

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
  selectMode?: 'replace' | 'add' | 'subtract';
  setSelectMode?: (mode: 'replace' | 'add' | 'subtract') => void;
  selectionTolerance?: number;
  setSelectionTolerance?: (val: number) => void;
  wandContiguous?: boolean;
  setWandContiguous?: (val: boolean) => void;
  hasSelection?: boolean;
  onSelectAll?: () => void;
  onInvertSelection?: () => void;
  onClearSelection?: () => void;
  onDeselect?: () => void;
  onCopySelection?: () => void;
  onCutSelection?: () => void;
  onPasteSelection?: () => void;
  onFlipSelectionH?: () => void;
  onFlipSelectionV?: () => void;
  onRotateSelection?: () => void;
  onFillSelection?: () => void;
  onLiftSelection?: () => void;
}

const ChameleonIcon: React.FC<{ currentColor: string; savedColors?: string[] }> = ({
  currentColor,
  savedColors = [],
}) => {
  const [cycleIdx, setCycleIdx] = React.useState(0);

  React.useEffect(() => {
    if (savedColors.length === 0) return;
    const interval = setInterval(() => {
      setCycleIdx((prev) => (prev + 1) % savedColors.length);
    }, 1500);
    return () => clearInterval(interval);
  }, [savedColors]);

  const secondaryColor =
    savedColors.length > 0 ? savedColors[cycleIdx % savedColors.length] : currentColor;

  return (
    <div className="relative w-5 h-5 flex items-center justify-center pixelated">
      {/* Secondary pixel swatch in background */}
      <div
        className="absolute top-0 right-0 w-3 h-3 border border-black/80 shadow-sm transition-colors duration-500"
        style={{ backgroundColor: secondaryColor }}
      />
      {/* Primary pixel swatch in foreground */}
      <div
        className="absolute bottom-0 left-0 w-3 h-3 border border-white/80 shadow-md transition-colors duration-200"
        style={{ backgroundColor: currentColor }}
      />
    </div>
  );
};

const ALL_TOOLS_GRID: {
  id: string;
  label: string;
  renderIcon: (size: number) => React.ReactNode;
  desc: string;
}[] = [
  { id: 'pencil', label: 'Lápis', renderIcon: (s) => <PixelPencilIcon size={s} />, desc: 'Pincel pixel art' },
  { id: 'eraser', label: 'Borracha', renderIcon: (s) => <PixelEraserIcon size={s} />, desc: 'Apagar pixels' },
  { id: 'fill', label: 'Balde', renderIcon: (s) => <PixelBucketIcon size={s} />, desc: 'Preenchimento' },
  { id: 'picker', label: 'Pipeta', renderIcon: (s) => <PixelPipetteIcon size={s} />, desc: 'Capturar cor' },
  { id: 'gradient', label: 'Gradiente', renderIcon: (s) => <PixelGradientIcon size={s} />, desc: 'Degradê Dither' },
  { id: 'contour-fill', label: 'Contorno', renderIcon: (s) => <PixelContourIcon size={s} />, desc: 'Preencher área' },
  { id: 'shape', label: 'Formas', renderIcon: (s) => <PixelShapeIcon size={s} shapeType="rect" />, desc: 'Formas geométricas' },
  { id: 'select', label: 'Seleção', renderIcon: (s) => <PixelSelectIcon size={s} selectType="rect" />, desc: 'Selecionar trecho' },
  { id: 'text', label: 'Texto', renderIcon: (s) => <PixelTextIcon size={s} />, desc: 'Inserir texto' },
  { id: 'blur', label: 'Desfoque', renderIcon: (s) => <PixelBlurIcon size={s} />, desc: 'Suavizar arte' },
  { id: 'airbrush', label: 'Spray', renderIcon: (s) => <PixelSprayIcon size={s} />, desc: 'Spray aerógrafo' },
  { id: 'hand', label: 'Mover', renderIcon: (s) => <PixelHandIcon size={s} />, desc: 'Arrastar canvas' },
];

export const BottomBar: React.FC<BottomBarProps> = React.memo(({
  shortcuts,
  currentTool,
  selectTool,
  activePanel,
  togglePanel,
  closePanelsExceptFrames,
  currentColor,
  savedUserColors = [],
  currentShape,
  setCurrentShape,
  selectType,
  setSelectType,
  uiVisible,
  brushSize,
  setBrushSize,
  lightingEffect,
  selectEffect,
  isRecording,
  onToggleTimelapse,
  isPro = true,
  setShowUpgradeModal,
  seamlessMode,
  setSeamlessMode,
  brushOpacity = 1,
  setBrushOpacity,
  sizePressureEnabled = false,
  setSizePressureEnabled,
  opacityPressureEnabled = false,
  setOpacityPressureEnabled,
  selectMode = 'replace',
  setSelectMode,
  selectionTolerance = 30,
  setSelectionTolerance,
  wandContiguous = true,
  setWandContiguous,
  hasSelection = false,
  onSelectAll,
  onInvertSelection,
  onClearSelection,
  onDeselect,
  onCopySelection,
  onCutSelection,
  onPasteSelection,
  onFlipSelectionH,
  onFlipSelectionV,
  onRotateSelection,
  onFillSelection,
  onLiftSelection,
}) => {
  const [hoveredToolId, setHoveredToolId] = React.useState<string | null>(null);
  const [showToolGridMenu, setShowToolGridMenu] = React.useState(false);
  const [showPencilMenu, setShowPencilMenu] = React.useState(false);
  const [showShapesMenu, setShowShapesMenu] = React.useState(false);
  const [showSelectMenu, setShowSelectMenu] = React.useState(false);
  const [showEffectsGroup, setShowEffectsGroup] = React.useState(false);

  const {
    panelRef: pencilPanelRef,
    isDragging: isPencilDragging,
    startDrag: startPencilDrag,
  } = useFluidDrag({
    syncKey: showPencilMenu ? 'pencil-open' : 'pencil-closed',
    threshold: 0,
  });

  const hasPopoverOpen = showShapesMenu || showSelectMenu || showEffectsGroup;

  const closeAllPopovers = () => {
    setShowShapesMenu(false);
    setShowSelectMenu(false);
    setShowEffectsGroup(false);
    setShowPencilMenu(false);
  };

  const getToolState = (id: string) => ({
    isHovered: hoveredToolId === id,
    isBlurred: hoveredToolId !== null && hoveredToolId !== id,
    onMouseEnter: () => setHoveredToolId(id),
    onMouseLeave: () => setHoveredToolId(null),
  });

  const showSizeQuickBar =
    uiVisible &&
    !hasPopoverOpen &&
    !showPencilMenu &&
    !showToolGridMenu &&
    (!activePanel || activePanel === 'frames') &&
    ['pencil', 'eraser', 'blur', 'smudge', 'airbrush'].includes(currentTool);

  const showShapeQuickBar =
    uiVisible &&
    !hasPopoverOpen &&
    !showPencilMenu &&
    !showToolGridMenu &&
    (!activePanel || activePanel === 'frames') &&
    currentTool === 'shape';

  const showSelectQuickBar =
    uiVisible &&
    !hasPopoverOpen &&
    !showPencilMenu &&
    !showToolGridMenu &&
    (!activePanel || activePanel === 'frames') &&
    currentTool === 'select';

  return (
    <>
      {/* Backdrop for non-draggable popovers */}
      {hasPopoverOpen && (
        <div
          className="fixed inset-0 z-[990]"
          onClick={() => {
            setShowShapesMenu(false);
            setShowSelectMenu(false);
            setShowEffectsGroup(false);
          }}
        />
      )}

      {/* Contextual Quick-Bar (1-tap controls above BottomBar without blocking canvas) */}
      <AnimatePresence>
        {(showSizeQuickBar || showShapeQuickBar || showSelectQuickBar) && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.12 }}
            className="fixed bottom-[64px] sm:bottom-[68px] left-1/2 -translate-x-1/2 landscape:hidden z-[490] pointer-events-auto"
          >
            <div className="flex items-center gap-1 px-2 py-1 pixel-floating-panel rounded-md">
              {showSizeQuickBar && (
                <>
                  <span className="text-[7px] font-pixel text-[var(--text-muted)] px-1 uppercase">
                    PX
                  </span>
                  {[1, 2, 4, 8, 16].map((sz) => (
                    <button
                      key={sz}
                      onClick={() => {
                        sound.playClick();
                        setBrushSize(sz);
                      }}
                      className={`px-2 py-0.5 rounded text-[9px] font-pixel transition-all border ${
                        brushSize === sz
                          ? 'bg-[var(--accent-color)] text-[#fff6e3] shadow-[0_2px_0_#090503] border-[#f0c46c]'
                          : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[#fff6e3] border-[#523722]'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </>
              )}

              {showShapeQuickBar && (
                <>
                  {[
                    { id: 'line', label: 'Linha' },
                    { id: 'rect', label: 'Ret.' },
                    { id: 'circle', label: 'Círc.' },
                    { id: 'rope', label: 'Corda' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      onClick={() => {
                        sound.playClick();
                        setCurrentShape?.(s.id as any);
                      }}
                      className={`flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-bold transition-all border ${
                        currentShape === s.id
                          ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]'
                          : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[#fff6e3] border-[#523722]'
                      }`}
                    >
                      <PixelShapeIcon size={12} shapeType={s.id} />
                      <span>{s.label}</span>
                    </button>
                  ))}
                </>
              )}

              {showSelectQuickBar && (
                <>
                  {[
                    { id: 'rect', label: 'Ret.' },
                    { id: 'magic-wand', label: 'Varinha' },
                    { id: 'lasso', label: 'Laço' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      onClick={() => {
                        sound.playClick();
                        setSelectType?.(m.id as any);
                      }}
                      className={`flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-bold transition-all border ${
                        selectType === m.id
                          ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]'
                          : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[#fff6e3] border-[#523722]'
                      }`}
                    >
                      <PixelSelectIcon size={12} selectType={m.id} />
                      <span>{m.label}</span>
                    </button>
                  ))}
                  {setSelectMode && (
                    <>
                      <div className="w-0.5 h-3.5 bg-[#523722] mx-0.5" />
                      {[
                        { id: 'replace', label: 'Novo' },
                        { id: 'add', label: '+ Somar' },
                        { id: 'subtract', label: '- Sub.' },
                      ].map((mode) => (
                        <button
                          key={mode.id}
                          onClick={() => {
                            sound.playClick();
                            setSelectMode(mode.id as any);
                          }}
                          className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase transition-all border ${
                            selectMode === mode.id
                              ? 'bg-[#8b5a2b] text-[#fff6e3] border-[#f5c258]'
                              : 'bg-[#1b120c] text-[#9c8262] hover:text-[#fff6e3] border-[#523722]'
                          }`}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </>
                  )}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Bottom Tool Bar */}
      <div
        className={`bottom-bar fixed bottom-2 left-1/2 -translate-x-1/2 landscape:left-auto landscape:right-2.5 landscape:top-1/2 landscape:-translate-y-1/2 landscape:translate-x-0 landscape:h-auto landscape:max-h-[92vh] landscape:w-auto bg-transparent p-0.5 z-[500] max-w-[96vw] transition-all duration-150 pointer-events-none ${
          !uiVisible ? 'opacity-0 pointer-events-none' : ''
        }`}
      >
        <div className="flex items-center landscape:grid landscape:grid-cols-2 gap-1 sm:gap-1.5 relative p-1.5 sm:p-2 pixel-floating-panel rounded-lg max-w-full overflow-x-auto landscape:overflow-x-visible landscape:max-h-[88vh] landscape:overflow-y-auto hide-scrollbar touch-pan-x select-none pointer-events-auto">
          {/* 1. Lápis / Caneta */}
          <ToolButton
            id="pencil"
            shortcutKey={shortcuts.pencil}
            icon={<PixelPencilIcon size={19} />}
            badge={currentTool === 'pencil' ? `${brushSize}px` : undefined}
            label="Lápis"
            tooltip="Desenhe pixel a pixel. Clique novamente para ajustes de tamanho, opacidade e pressão da caneta."
            active={currentTool === 'pencil'}
            onClick={() => {
              if (currentTool === 'pencil') {
                sound.playClick();
                setShowPencilMenu(!showPencilMenu);
                setShowShapesMenu(false);
                setShowSelectMenu(false);
                setShowEffectsGroup(false);
              } else {
                selectTool('pencil');
                closePanelsExceptFrames();
                closeAllPopovers();
              }
            }}
            {...getToolState('pencil')}
          />

          {/* 2. Borracha */}
          <ToolButton
            id="eraser"
            shortcutKey={shortcuts.eraser}
            icon={<PixelEraserIcon size={19} />}
            badge={currentTool === 'eraser' ? `${brushSize}px` : undefined}
            label="Borracha"
            tooltip="Apague pixels da camada atual."
            active={currentTool === 'eraser'}
            onClick={() => {
              if (currentTool === 'eraser') togglePanel('pencil');
              else {
                selectTool('eraser');
                closePanelsExceptFrames();
                closeAllPopovers();
              }
            }}
            {...getToolState('eraser')}
          />

          {/* 3. Balde */}
          <ToolButton
            id="fill"
            shortcutKey={shortcuts.fill}
            icon={<PixelBucketIcon size={19} />}
            label="Balde"
            tooltip="Preenche áreas inteiras com a cor."
            active={currentTool === 'fill' || currentTool === 'erase-fill'}
            onClick={() => {
              if (currentTool === 'fill' || currentTool === 'erase-fill') togglePanel('fill');
              else {
                selectTool('fill');
                closePanelsExceptFrames();
                closeAllPopovers();
              }
            }}
            {...getToolState('fill')}
          />

          {/* 4. Conta-gotas / Pipeta */}
          <ToolButton
            id="pipette"
            shortcutKey={shortcuts.picker}
            icon={<PixelPipetteIcon size={19} />}
            label="Pipeta"
            tooltip="Capture qualquer cor da arte."
            active={currentTool === 'picker'}
            onClick={() => {
              selectTool('picker');
              closePanelsExceptFrames();
              closeAllPopovers();
            }}
            {...getToolState('pipette')}
          />

          {/* 5. Cores */}
          <ToolButton
            id="colors"
            icon={<PixelPaletteIcon size={19} />}
            label="Cores"
            tooltip="Abra a roda de cores e paletas."
            active={activePanel === 'colors'}
            onClick={() => {
              togglePanel('colors');
              closeAllPopovers();
            }}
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
            onClick={() => {
              togglePanel('saved-colors');
              closeAllPopovers();
            }}
            {...getToolState('saved-colors')}
          />

          {/* 7. Formas (Linha, Retângulo, Círculo, Corda) */}
          <ToolButton
            id="shape"
            shortcutKey={shortcuts.shape}
            icon={<PixelShapeIcon size={19} shapeType={currentShape} />}
            label="Formas"
            tooltip="Desenhe linhas retas, retângulos, círculos ou cordas."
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
            shortcutKey={shortcuts.select}
            icon={<PixelSelectIcon size={19} selectType={selectType} />}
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
            icon={<PixelTextIcon size={19} />}
            label="Texto"
            tooltip="Insira textos pixelados na sua arte."
            active={currentTool === 'text'}
            onClick={() => {
              if (currentTool === 'text') togglePanel('text');
              else {
                selectTool('text');
                closePanelsExceptFrames();
                closeAllPopovers();
              }
            }}
            {...getToolState('text')}
          />

          {/* 10. Efeitos & Luz */}
          <ToolButton
            id="effects-group"
            icon={
              lightingEffect === 'lighten' ? (
                <PixelSunIcon size={19} />
              ) : lightingEffect === 'darken' ? (
                <PixelMoonIcon size={19} />
              ) : currentTool === 'gradient' ? (
                <PixelGradientIcon size={19} />
              ) : currentTool === 'contour-fill' ? (
                <PixelContourIcon size={19} />
              ) : currentTool === 'blur' ? (
                <PixelBlurIcon size={19} />
              ) : currentTool === 'smudge' ? (
                <PixelSmudgeIcon size={19} />
              ) : currentTool === 'airbrush' ? (
                <PixelSprayIcon size={19} />
              ) : (
                <PixelSparklesIcon size={19} />
              )
            }
            label="Efeitos"
            tooltip="Efeitos especiais (Gradiente, Contorno, Borrão, Mesclar, Spray, Luz/Sombra)."
            active={
              ['blur', 'smudge', 'airbrush', 'gradient', 'contour-fill'].includes(currentTool) ||
              lightingEffect !== 'none' ||
              showEffectsGroup
            }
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
              icon={<PixelTilemapIcon size={19} />}
              label="Tilemap"
              tooltip="Alterne o modo de textura contínua (Tilemap 3x3)."
              active={!!seamlessMode}
              onClick={() => {
                sound.playClick();
                setSeamlessMode((prev) => !prev);
              }}
              {...getToolState('tilemap')}
            />
          )}

          {/* 12. Câmera / Timelapse */}
          <ToolButton
            id="timelapse"
            icon={<PixelVideoIcon size={19} />}
            label={isRecording ? 'REC' : 'Gravar'}
            tooltip="Grave o timelapse completo da sua arte gratuitamente."
            active={activePanel === 'timelapse' || isRecording}
            onClick={() => {
              onToggleTimelapse();
            }}
            {...getToolState('timelapse')}
          />

          {/* 13. Menu Completo de Ferramentas */}
          <ToolButton
            id="tool-grid-menu"
            icon={<PixelGridMenuIcon size={19} />}
            label="Mais"
            tooltip="Abra o painel rápido com todas as ferramentas em grade."
            active={showToolGridMenu}
            onClick={() => {
              sound.playClick();
              closeAllPopovers();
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
            initial={{ opacity: 0, scale: 0.92, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 8 }}
            transition={{ duration: 0.12 }}
            className="fixed bottom-[72px] sm:bottom-24 left-1/2 -translate-x-1/2 landscape:bottom-auto landscape:left-auto landscape:right-[138px] landscape:top-1/2 landscape:-translate-y-1/2 z-[1000] flex flex-col gap-2.5 p-3.5 pixel-floating-panel rounded-lg w-[285px] max-w-[92vw] text-[#f6ead3] select-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b-2 border-[#523722] pb-2">
              <span className="text-[10px] font-pixel uppercase text-[#f5c258] flex items-center gap-2">
                <PixelShapeIcon size={14} shapeType="rect" /> Formas
              </span>
              <button
                onClick={() => setShowShapesMenu(false)}
                className="w-6 h-6 rounded bg-[#1b120c] hover:bg-[#38271c] border border-[#523722] text-[#d8c29d] hover:text-[#fff6e3] transition-all flex items-center justify-center text-[10px] font-bold"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-4 gap-1.5 py-0.5">
              {[
                { id: 'line', label: 'Linha' },
                { id: 'rect', label: 'Ret.' },
                { id: 'circle', label: 'Círc.' },
                { id: 'rope', label: 'Corda' },
              ].map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    sound.playClick();
                    if (setCurrentShape) setCurrentShape(s.id as any);
                    selectTool('shape');
                    closePanelsExceptFrames();
                    setShowShapesMenu(false);
                  }}
                  className={`flex flex-col items-center justify-center gap-1.5 p-2 rounded-md border-2 text-[9px] font-bold transition-all ${
                    currentTool === 'shape' && currentShape === s.id
                      ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]'
                      : 'bg-[#1b120c] hover:bg-[#332318] text-[#d8c29d] border-[#523722]'
                  }`}
                >
                  <PixelShapeIcon size={18} shapeType={s.id} />
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Popover Direto de Modos de Seleção */}
      <AnimatePresence>
        {showSelectMenu && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 8 }}
            transition={{ duration: 0.12 }}
            className="fixed bottom-[72px] sm:bottom-24 left-1/2 -translate-x-1/2 landscape:bottom-auto landscape:left-auto landscape:right-[138px] landscape:top-1/2 landscape:-translate-y-1/2 z-[1000] flex flex-col gap-3 p-3.5 pixel-floating-panel rounded-lg w-[310px] max-w-[92vw] max-h-[82vh] overflow-y-auto custom-scrollbar text-[#f6ead3] select-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b-2 border-[#523722] pb-2">
              <span className="text-[10px] font-pixel uppercase text-[#f5c258] flex items-center gap-2">
                <PixelSelectIcon size={14} selectType={selectType} /> Sistema de Seleção
              </span>
              <button
                onClick={() => setShowSelectMenu(false)}
                className="w-6 h-6 rounded bg-[#1b120c] hover:bg-[#38271c] border border-[#523722] text-[#d8c29d] hover:text-[#fff6e3] transition-all flex items-center justify-center text-[10px] font-bold"
              >
                ✕
              </button>
            </div>

            {/* 1. Ferramenta de Seleção */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'rect', label: 'Retângulo', desc: 'Caixa retangular' },
                { id: 'magic-wand', label: 'Varinha', desc: 'Por cor similar' },
                { id: 'lasso', label: 'Laço Livre', desc: 'Desenhe o contorno' },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    sound.playClick();
                    if (setSelectType) setSelectType(m.id as any);
                    selectTool('select');
                    closePanelsExceptFrames();
                  }}
                  className={`flex flex-col items-center justify-center gap-1 p-2.5 rounded-md border-2 text-[9px] font-bold transition-all ${
                    currentTool === 'select' && selectType === m.id
                      ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]'
                      : 'bg-[#1b120c] hover:bg-[#332318] text-[#d8c29d] border-[#523722]'
                  }`}
                >
                  <PixelSelectIcon size={18} selectType={m.id} />
                  <span>{m.label}</span>
                  <span className="text-[7px] opacity-75 font-normal">{m.desc}</span>
                </button>
              ))}
            </div>

            {/* 2. Modo de Operação (Novo / Somar / Subtrair) */}
            {setSelectMode && (
              <div className="flex flex-col gap-1.5 bg-[#1b120c] p-2.5 rounded-md border-2 border-[#120a06] shadow-[inset_0_0_0_1px_#523722]">
                <span className="text-[8px] font-pixel uppercase text-[#d8c29d] tracking-wider">
                  Modo de Combinação
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'replace', label: 'Novo', hint: 'Substitui' },
                    { id: 'add', label: '+ Somar', hint: 'Adiciona' },
                    { id: 'subtract', label: '- Subtrair', hint: 'Remove' },
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      onClick={() => {
                        sound.playClick();
                        setSelectMode(mode.id as any);
                      }}
                      className={`flex flex-col items-center py-1.5 px-2 rounded border-2 text-[9px] font-black uppercase transition-all ${
                        selectMode === mode.id
                          ? 'bg-[#8b5a2b] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]'
                          : 'bg-[#241811] text-[#9c8262] hover:text-[#f6ead3] border-[#523722]'
                      }`}
                    >
                      <span>{mode.label}</span>
                      <span className="text-[7px] font-normal opacity-80">{mode.hint}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 3. Opções da Varinha Mágica */}
            {selectType === 'magic-wand' && setSelectionTolerance && (
              <div className="flex flex-col gap-2 bg-[#1b120c] p-2.5 rounded-md border-2 border-[#120a06] shadow-[inset_0_0_0_1px_#523722]">
                <div className="flex items-center justify-between">
                  <span className="text-[8px] font-pixel uppercase text-[#d8c29d]">
                    Tolerância de Cor
                  </span>
                  <span className="text-[10px] font-black text-[#f5c258] bg-[#241811] px-2 py-0.5 rounded border border-[#523722]">
                    {selectionTolerance}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={255}
                  value={selectionTolerance}
                  onChange={(e) => setSelectionTolerance(parseInt(e.target.value))}
                  className="w-full accent-[#d48b28] cursor-pointer"
                />
                {setWandContiguous && (
                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    <button
                      onClick={() => {
                        sound.playClick();
                        setWandContiguous(true);
                      }}
                      className={`py-1.5 px-2 rounded border text-[9px] font-black uppercase transition-all ${
                        wandContiguous
                          ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c]'
                          : 'bg-[#241811] text-[#9c8262] border-[#523722]'
                      }`}
                    >
                      Área Contígua
                    </button>
                    <button
                      onClick={() => {
                        sound.playClick();
                        setWandContiguous(false);
                      }}
                      className={`py-1.5 px-2 rounded border text-[9px] font-black uppercase transition-all ${
                        !wandContiguous
                          ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c]'
                          : 'bg-[#241811] text-[#9c8262] border-[#523722]'
                      }`}
                    >
                      Cor Global
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* 4. Ações Rápidas da Seleção */}
            <div className="flex flex-col gap-1.5 bg-[#1b120c] p-2.5 rounded-md border-2 border-[#120a06] shadow-[inset_0_0_0_1px_#523722]">
              <div className="flex items-center justify-between">
                <span className="text-[8px] font-pixel uppercase text-[#d8c29d]">
                  Comandos da Seleção
                </span>
                <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded ${hasSelection ? 'bg-[#1e3a20] text-[#9be89f] border border-[#3e7a42]' : 'bg-[#241811] text-[#9c8262]'}`}>
                  {hasSelection ? 'Ativa' : 'Livre'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  onClick={() => {
                    sound.playClick();
                    onSelectAll?.();
                    setShowSelectMenu(false);
                  }}
                  className="py-1.5 px-2 rounded bg-[#241811] hover:bg-[#332318] border border-[#523722] text-[#f6ead3] text-[9px] font-bold transition-all"
                >
                  Tudo
                </button>
                <button
                  onClick={() => {
                    sound.playClick();
                    onInvertSelection?.();
                  }}
                  disabled={!hasSelection}
                  className="py-1.5 px-2 rounded bg-[#241811] hover:bg-[#332318] disabled:opacity-40 border border-[#523722] text-[#f6ead3] text-[9px] font-bold transition-all"
                >
                  Inverter
                </button>
                <button
                  onClick={() => {
                    sound.playClick();
                    onLiftSelection?.();
                    setShowSelectMenu(false);
                  }}
                  disabled={!hasSelection}
                  className="py-1.5 px-2 rounded bg-[#2e2014] hover:bg-[#45301e] disabled:opacity-40 border border-[#8b5a2b] text-[#f5c258] text-[9px] font-bold transition-all"
                >
                  Mover
                </button>
                <button
                  onClick={() => {
                    sound.playClick();
                    onFillSelection?.();
                  }}
                  disabled={!hasSelection}
                  className="py-1.5 px-2 rounded bg-[#241811] hover:bg-[#332318] disabled:opacity-40 border border-[#523722] text-[#f6ead3] text-[9px] font-bold transition-all"
                >
                  Pintar
                </button>
                <button
                  onClick={() => {
                    sound.playClick();
                    onCopySelection?.();
                  }}
                  disabled={!hasSelection}
                  className="py-1.5 px-2 rounded bg-[#241811] hover:bg-[#332318] disabled:opacity-40 border border-[#523722] text-[#f6ead3] text-[9px] font-bold transition-all"
                >
                  Copiar
                </button>
                <button
                  onClick={() => {
                    sound.playClick();
                    onPasteSelection?.();
                    setShowSelectMenu(false);
                  }}
                  className="py-1.5 px-2 rounded bg-[#241811] hover:bg-[#332318] border border-[#523722] text-[#f6ead3] text-[9px] font-bold transition-all"
                >
                  Colar
                </button>
                <button
                  onClick={() => {
                    sound.playClick();
                    onCutSelection?.();
                  }}
                  disabled={!hasSelection}
                  className="py-1.5 px-2 rounded bg-[#241811] hover:bg-[#332318] disabled:opacity-40 border border-[#523722] text-[#f6ead3] text-[9px] font-bold transition-all"
                >
                  Recortar
                </button>
                <button
                  onClick={() => {
                    sound.playClick();
                    onRotateSelection?.();
                  }}
                  disabled={!hasSelection}
                  className="py-1.5 px-2 rounded bg-[#241811] hover:bg-[#332318] disabled:opacity-40 border border-[#523722] text-[#f6ead3] text-[9px] font-bold transition-all"
                >
                  Girar 90°
                </button>
                <button
                  onClick={() => {
                    sound.playClick();
                    onFlipSelectionH?.();
                  }}
                  disabled={!hasSelection}
                  className="py-1.5 px-2 rounded bg-[#241811] hover:bg-[#332318] disabled:opacity-40 border border-[#523722] text-[#f6ead3] text-[9px] font-bold transition-all"
                >
                  Espelhar H
                </button>
                <button
                  onClick={() => {
                    sound.playClick();
                    onFlipSelectionV?.();
                  }}
                  disabled={!hasSelection}
                  className="py-1.5 px-2 rounded bg-[#241811] hover:bg-[#332318] disabled:opacity-40 border border-[#523722] text-[#f6ead3] text-[9px] font-bold transition-all"
                >
                  Espelhar V
                </button>
                <button
                  onClick={() => {
                    sound.playClick();
                    onClearSelection?.();
                  }}
                  disabled={!hasSelection}
                  className="py-1.5 px-2 rounded bg-[#361614] hover:bg-[#5c201b] disabled:opacity-40 border border-[#8c3b32] text-[#f5b4ad] text-[9px] font-bold transition-all"
                >
                  Apagar
                </button>
                <button
                  onClick={() => {
                    sound.playClick();
                    onDeselect?.();
                  }}
                  disabled={!hasSelection}
                  className="py-1.5 px-2 rounded bg-[#241811] hover:bg-[#332318] disabled:opacity-40 border border-[#523722] text-[#d8c29d] text-[9px] font-bold transition-all"
                >
                  Limpar Sel.
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Popover Flutuante de Efeitos & Iluminação */}
      <AnimatePresence>
        {showEffectsGroup && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 8 }}
            transition={{ duration: 0.12 }}
            className="fixed bottom-[72px] sm:bottom-24 left-1/2 -translate-x-1/2 landscape:bottom-auto landscape:left-auto landscape:right-[138px] landscape:top-1/2 landscape:-translate-y-1/2 z-[1000] flex flex-col gap-2.5 p-3.5 pixel-floating-panel rounded-lg w-[285px] max-w-[92vw] max-h-[75vh] overflow-y-auto custom-scrollbar text-[#f6ead3] select-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b-2 border-[#523722] pb-2">
              <span className="text-[10px] font-pixel uppercase text-[#f5c258] flex items-center gap-2">
                <PixelSparklesIcon size={14} /> Efeitos & FX
              </span>
              <button
                onClick={() => setShowEffectsGroup(false)}
                className="w-6 h-6 rounded bg-[#1b120c] hover:bg-[#38271c] border border-[#523722] text-[#d8c29d] hover:text-[#fff6e3] transition-all flex items-center justify-center text-[10px] font-bold"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5 py-0.5">
              <button
                onClick={() => {
                  selectTool('gradient');
                  setShowEffectsGroup(false);
                  closePanelsExceptFrames();
                }}
                className={`flex items-center gap-2 p-2.5 rounded-md border-2 text-[10px] font-bold transition-all ${
                  currentTool === 'gradient'
                    ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]'
                    : 'bg-[#1b120c] hover:bg-[#332318] text-[#d8c29d] border-[#523722]'
                }`}
              >
                <PixelGradientIcon size={16} />
                <span>Gradiente</span>
              </button>
              <button
                onClick={() => {
                  selectTool('contour-fill');
                  setShowEffectsGroup(false);
                  closePanelsExceptFrames();
                }}
                className={`flex items-center gap-2 p-2.5 rounded-md border-2 text-[10px] font-bold transition-all ${
                  currentTool === 'contour-fill'
                    ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]'
                    : 'bg-[#1b120c] hover:bg-[#332318] text-[#d8c29d] border-[#523722]'
                }`}
              >
                <PixelContourIcon size={16} />
                <span>Contorno</span>
              </button>
              <button
                onClick={() => {
                  selectTool('blur');
                  setShowEffectsGroup(false);
                  closePanelsExceptFrames();
                }}
                className={`flex items-center gap-2 p-2.5 rounded-md border-2 text-[10px] font-bold transition-all ${
                  currentTool === 'blur'
                    ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]'
                    : 'bg-[#1b120c] hover:bg-[#332318] text-[#d8c29d] border-[#523722]'
                }`}
              >
                <PixelBlurIcon size={16} />
                <span>Borrão</span>
              </button>
              <button
                onClick={() => {
                  selectTool('smudge');
                  setShowEffectsGroup(false);
                  closePanelsExceptFrames();
                }}
                className={`flex items-center gap-2 p-2.5 rounded-md border-2 text-[10px] font-bold transition-all ${
                  currentTool === 'smudge'
                    ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]'
                    : 'bg-[#1b120c] hover:bg-[#332318] text-[#d8c29d] border-[#523722]'
                }`}
              >
                <PixelSmudgeIcon size={16} />
                <span>Mesclar</span>
              </button>
              <button
                onClick={() => {
                  selectTool('airbrush');
                  setShowEffectsGroup(false);
                  closePanelsExceptFrames();
                }}
                className={`flex items-center gap-2 p-2.5 rounded-md border-2 text-[10px] font-bold transition-all ${
                  currentTool === 'airbrush'
                    ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]'
                    : 'bg-[#1b120c] hover:bg-[#332318] text-[#d8c29d] border-[#523722]'
                }`}
              >
                <PixelSprayIcon size={16} />
                <span>Spray</span>
              </button>
              <button
                onClick={() => {
                  sound.playClick();
                  selectEffect(lightingEffect === 'lighten' ? 'none' : 'lighten');
                  setShowEffectsGroup(false);
                }}
                className={`flex items-center gap-2 p-2.5 rounded-md border-2 text-[10px] font-bold transition-all ${
                  lightingEffect === 'lighten'
                    ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]'
                    : 'bg-[#1b120c] hover:bg-[#332318] text-[#d8c29d] border-[#523722]'
                }`}
              >
                <PixelSunIcon size={16} />
                <span>Clarear</span>
              </button>
              <button
                onClick={() => {
                  sound.playClick();
                  selectEffect(lightingEffect === 'darken' ? 'none' : 'darken');
                  setShowEffectsGroup(false);
                }}
                className={`col-span-2 flex items-center justify-center gap-2 p-2.5 rounded-md border-2 text-[10px] font-bold transition-all ${
                  lightingEffect === 'darken'
                    ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]'
                    : 'bg-[#1b120c] hover:bg-[#332318] text-[#d8c29d] border-[#523722]'
                }`}
              >
                <PixelMoonIcon size={16} />
                <span>Escurecer (Sombra)</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Painel Flutuante Draggable para Ajustes do Lápis (Zero-Lag GPU Drag) */}
      {showPencilMenu && currentTool === 'pencil' && (
        <div className="fixed inset-0 z-[1000] pointer-events-none flex items-end justify-center pb-[72px] sm:pb-24 landscape:items-center landscape:justify-end landscape:pr-[138px] landscape:pb-0">
          <div
            ref={pencilPanelRef}
            onPointerDown={(e) => e.stopPropagation()}
            style={{
              touchAction: 'manipulation',
              cursor: isPencilDragging ? 'grabbing' : 'default',
            }}
            className="pointer-events-auto flex flex-col gap-3 p-4 pixel-floating-panel rounded-lg w-[285px] max-w-[90vw] max-h-[76vh] overflow-y-auto custom-scrollbar shrink-0 text-[#f6ead3] select-none shadow-[0_14px_36px_rgba(0,0,0,0.8)]"
          >
            <div
              onPointerDown={startPencilDrag}
              style={{ touchAction: 'none' }}
              className="flex items-center justify-between border-b-2 border-[#523722] pb-2 cursor-grab active:cursor-grabbing"
            >
              <span className="text-[10px] font-pixel uppercase text-[#f5c258] flex items-center gap-2">
                <PixelPencilIcon size={14} /> Lápis
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[8px] font-bold uppercase text-[#9c8262] tracking-widest cursor-grab">
                  ⋮⋮ Mover
                </span>
                <button
                  onClick={() => setShowPencilMenu(false)}
                  className="w-6 h-6 rounded bg-[#1b120c] hover:bg-[#38271c] border border-[#523722] text-[#d8c29d] hover:text-[#fff6e3] transition-all flex items-center justify-center text-[10px] font-bold"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Tamanho da Ponta */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-[10px] font-bold">
                <span className="text-[#d8c29d]">Tamanho:</span>
                <span className="text-[#f5c258] font-pixel text-[10px] bg-[#1b120c] px-1.5 py-0.5 border border-[#523722]">
                  {brushSize}px
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="32"
                step="1"
                value={brushSize}
                onChange={(e) => setBrushSize(parseInt(e.target.value))}
                className="w-full h-1.5 bg-[#1b120c] rounded appearance-none cursor-pointer accent-[var(--accent-color)]"
              />
              <div className="flex items-center gap-1 pt-0.5">
                {[1, 2, 4, 8, 16].map((sz) => (
                  <button
                    key={sz}
                    onClick={() => {
                      sound.playClick();
                      setBrushSize(sz);
                    }}
                    className={`flex-1 py-1 rounded text-[9px] font-bold border transition-all ${
                      brushSize === sz
                        ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]'
                        : 'bg-[#1b120c] text-[#d8c29d] border-[#523722] hover:bg-[#332318] hover:text-[#fff6e3]'
                    }`}
                  >
                    {sz}px
                  </button>
                ))}
              </div>
            </div>

            {/* Opacidade */}
            {setBrushOpacity && (
              <div className="space-y-1.5 pt-1.5 border-t border-[#523722]">
                <div className="flex justify-between items-center text-[10px] font-bold">
                  <span className="text-[#d8c29d]">Opacidade:</span>
                  <span className="text-[#f5c258] font-pixel text-[10px] bg-[#1b120c] px-1.5 py-0.5 border border-[#523722]">
                    {Math.round(brushOpacity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="1"
                  step="0.05"
                  value={brushOpacity}
                  onChange={(e) => setBrushOpacity(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-[#1b120c] rounded appearance-none cursor-pointer accent-[var(--accent-color)]"
                />
                <div className="flex items-center gap-1 pt-0.5">
                  {[0.25, 0.5, 0.75, 1.0].map((op) => (
                    <button
                      key={op}
                      onClick={() => {
                        sound.playClick();
                        setBrushOpacity(op);
                      }}
                      className={`flex-1 py-1 rounded text-[9px] font-bold border transition-all ${
                        Math.abs(brushOpacity - op) < 0.05
                          ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]'
                          : 'bg-[#1b120c] text-[#d8c29d] border-[#523722] hover:bg-[#332318] hover:text-[#fff6e3]'
                      }`}
                    >
                      {Math.round(op * 100)}%
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Botão para abrir biblioteca completa de pincéis */}
            <button
              onClick={() => {
                sound.playClick();
                setShowPencilMenu(false);
                togglePanel('pencil');
              }}
              className="w-full py-2 rounded-md bg-[#332318] hover:bg-[var(--accent-color)] border-2 border-[#120a06] shadow-[inset_0_0_0_1px_#8b5a2b,0_2px_0_#090503] text-[10px] font-pixel uppercase text-[#f6ead3] transition-all"
            >
              Mais Pincéis & Texturas
            </button>

            {/* Pressão de Caneta Stylus */}
            {(setSizePressureEnabled || setOpacityPressureEnabled) && (
              <div className="space-y-1.5 pt-1.5 border-t border-[#523722]">
                <span className="text-[8px] font-black text-[#9c8262] uppercase tracking-wider block">
                  Pressão Stylus / Touch
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {setSizePressureEnabled && (
                    <button
                      onClick={() => {
                        sound.playClick();
                        setSizePressureEnabled((prev) => !prev);
                      }}
                      className={`py-1.5 px-2 rounded text-[9px] font-black border transition-all flex items-center justify-center gap-1 ${
                        sizePressureEnabled
                          ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]'
                          : 'bg-[#1b120c] text-[#9c8262] border-[#523722] hover:bg-[#332318] hover:text-[#f6ead3]'
                      }`}
                    >
                      <span>Tamanho</span>
                      <span className="text-[7px] font-bold uppercase">
                        ({sizePressureEnabled ? 'ON' : 'OFF'})
                      </span>
                    </button>
                  )}

                  {setOpacityPressureEnabled && (
                    <button
                      onClick={() => {
                        sound.playClick();
                        setOpacityPressureEnabled((prev) => !prev);
                      }}
                      className={`py-1.5 px-2 rounded text-[9px] font-black border transition-all flex items-center justify-center gap-1 ${
                        opacityPressureEnabled
                          ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]'
                          : 'bg-[#1b120c] text-[#9c8262] border-[#523722] hover:bg-[#332318] hover:text-[#f6ead3]'
                      }`}
                    >
                      <span>Opacidade</span>
                      <span className="text-[7px] font-bold uppercase">
                        ({opacityPressureEnabled ? 'ON' : 'OFF'})
                      </span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Menu Completo de Ferramentas em Grade 3x4 */}
      <AnimatePresence>
        {showToolGridMenu && (
          <div
            className="fixed inset-0 z-[999999] flex items-end sm:items-center justify-center p-3 sm:p-6 bg-black/75 pointer-events-auto select-none"
            onClick={() => setShowToolGridMenu(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 18 }}
              transition={{ duration: 0.14 }}
              className="flex flex-col gap-3.5 p-4 sm:p-5 pixel-floating-panel rounded-lg w-[340px] max-w-[95vw] shrink-0 text-[#f6ead3]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b-2 border-[#523722] pb-2.5">
                <span className="text-[11px] font-pixel uppercase text-[#f5c258] flex items-center gap-2">
                  <PixelGridMenuIcon size={16} /> Ferramentas
                </span>
                <button
                  onClick={() => setShowToolGridMenu(false)}
                  className="w-7 h-7 rounded bg-[#1b120c] hover:bg-[#38271c] border border-[#523722] text-[#d8c29d] hover:text-[#fff6e3] transition-all flex items-center justify-center text-xs font-bold"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 py-1 max-h-[60vh] overflow-y-auto custom-scrollbar">
                {ALL_TOOLS_GRID.map((t) => {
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
                      className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-md border-2 transition-all active:translate-y-0.5 cursor-pointer ${
                        isCurrent
                          ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503] font-black'
                          : 'bg-[#1b120c] hover:bg-[#332318] text-[#d8c29d] hover:text-[#fff6e3] border-[#120a06] shadow-[inset_0_0_0_1px_#523722]'
                      }`}
                    >
                      <span className={isCurrent ? 'text-[#fff6e3]' : 'text-[var(--accent-color)]'}>
                        {t.renderIcon(22)}
                      </span>
                      <span className="text-[10px] font-bold text-center truncate w-full">
                        {t.label}
                      </span>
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
