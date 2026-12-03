import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { sound } from '../../sound';
import { useTooltip } from '../../contexts/TooltipContext';
import { useFluidDrag } from '../../utils/useFluidDrag';
import {
  PixelEyeIcon,
  PixelEyeOffIcon,
  PixelSymmetryIcon,
  PixelHandIcon,
  PixelZoomInIcon,
  PixelMaximizeIcon,
  PixelZoomOutIcon,
  PixelTrashIcon,
} from '../PixelIcons';

interface FloatingControlsProps {
  uiVisible: boolean;
  symmetryX: boolean;
  setSymmetryX: (val: boolean) => void;
  symmetryY: boolean;
  setSymmetryY: (val: boolean) => void;
  symmetryDiag1: boolean;
  setSymmetryDiag1: (val: boolean) => void;
  symmetryDiag2: boolean;
  setSymmetryDiag2: (val: boolean) => void;
  primarySymmetry: 'x' | 'y' | 'diag1' | 'diag2';
  setPrimarySymmetry: (val: 'x' | 'y' | 'diag1' | 'diag2') => void;
  showSymmetryMenu: boolean;
  setShowSymmetryMenu: (val: boolean) => void;
  handleZoomIn: () => void;
  handleZoomOut: () => void;
  handleResetView: () => void;
  shortcuts: Record<string, string>;
  currentTool: string;
  selectTool: (tool: string) => void;
  clearCurrentLayer: () => void;
  isTrashLongPress: React.MutableRefObject<boolean>;
  trashLongPressTimer: React.MutableRefObject<NodeJS.Timeout | null>;
  setShowDeletedHistory: (show: boolean) => void;
  onToggleTimelapse: () => void;
  isRecordingProcess?: boolean;
  seamlessMode?: boolean;
  setSeamlessMode?: (val: boolean | ((prev: boolean) => boolean)) => void;
}

export const FloatingControls: React.FC<FloatingControlsProps> = React.memo(({
  uiVisible,
  symmetryX,
  setSymmetryX,
  symmetryY,
  setSymmetryY,
  symmetryDiag1,
  setSymmetryDiag1,
  symmetryDiag2,
  setSymmetryDiag2,
  primarySymmetry,
  setPrimarySymmetry,
  showSymmetryMenu,
  setShowSymmetryMenu,
  handleZoomIn,
  handleZoomOut,
  handleResetView,
  currentTool,
  selectTool,
  clearCurrentLayer,
  isTrashLongPress,
  trashLongPressTimer,
  setShowDeletedHistory,
}) => {
  const { show: showTooltip, hide: hideTooltip } = useTooltip();
  const isSymmetryActive = symmetryX || symmetryY || symmetryDiag1 || symmetryDiag2;
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleSymmetryLongPress = (e: React.PointerEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    longPressTimer.current = setTimeout(() => {
      showTooltip(
        'Simetria (SPL)',
        'Desenhe simultaneamente em vários lados da tela usando a simetria horizontal, vertical ou diagonal.',
        rect
      );
    }, 500);
  };

  const clearLongPress = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    hideTooltip();
  };

  const { panelRef: hudRef, isDragging: hudDragging, startDrag: startHudDrag } = useFluidDrag({
    threshold: 6,
    keepHeaderVisibleMargin: 36,
  });

  return (
    <>
      {showSymmetryMenu && (
        <div
          className="fixed inset-0 z-[55]"
          onClick={() => setShowSymmetryMenu(false)}
        />
      )}

      {/* Draggable Floating Controls HUD (Zero-Lag GPU Drag) */}
      <div
        ref={hudRef}
        onPointerDown={startHudDrag}
        className={`fixed right-2 sm:right-3 top-20 sm:top-24 landscape:top-2.5 landscape:right-28 landscape:bottom-auto landscape:left-auto z-[60] flex flex-col landscape:flex-row items-center gap-1 p-1 sm:p-1.5 pixel-floating-panel rounded-lg transition-opacity duration-150 ${
          !uiVisible ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
        style={{
          touchAction: 'none',
          cursor: hudDragging ? 'grabbing' : 'grab',
        }}
      >
        {/* Toggle Button (Eye) */}
        <button
          onClick={() => {
            sound.playClick();
            setIsCollapsed(!isCollapsed);
          }}
          className="w-8 h-8 sm:w-9 sm:h-9 bg-[var(--bg-surface)] hover:bg-[var(--bg-element)] border-2 border-[#120a06] shadow-[inset_0_0_0_1px_var(--border-strong),0_2px_0_#090503] rounded-md flex items-center justify-center text-[var(--text-secondary)] hover:text-[#fff6e3] active:translate-y-0.5 transition-all"
          title={isCollapsed ? 'Expandir Controles' : 'Minimizar Controles'}
        >
          {isCollapsed ? <PixelEyeOffIcon size={16} /> : <PixelEyeIcon size={16} />}
        </button>

        <AnimatePresence>
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.12 }}
              className="flex flex-col landscape:flex-row items-center gap-1"
            >
              {/* Symmetry Control (SPL) */}
              <div
                className="relative"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
              >
                <AnimatePresence>
                  {(isHovered || showSymmetryMenu) && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.85 }}
                      className="absolute right-full mr-2 landscape:right-auto landscape:left-1/2 landscape:-translate-x-1/2 landscape:top-full landscape:mt-2 top-1/2 -translate-y-1/2 z-[100] pointer-events-none"
                    >
                      <div className="bg-[var(--bg-app)] text-[8px] font-pixel text-white px-2 py-1 border border-[var(--border-strong)] whitespace-nowrap shadow-xl uppercase">
                        Simetria
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <button
                  onPointerDown={handleSymmetryLongPress}
                  onPointerUp={clearLongPress}
                  onPointerLeave={clearLongPress}
                  onClick={() => {
                    sound.playClick();
                    setShowSymmetryMenu(!showSymmetryMenu);
                  }}
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-md flex flex-col items-center justify-center gap-0.5 border-2 transition-all active:translate-y-0.5 ${
                    showSymmetryMenu
                      ? 'bg-[var(--bg-panel)] border-[#f0c46c] text-[#f5c258] shadow-[0_2px_0_#090503]'
                      : isSymmetryActive
                      ? 'bg-[var(--accent-color)] border-[#f0c46c] text-[#fff6e3] shadow-[inset_2px_2px_0_rgba(255,235,190,0.3),0_2px_0_#090503]'
                      : 'bg-[var(--bg-surface)] border-[#120a06] text-[var(--text-secondary)] hover:text-[#fff6e3] hover:bg-[var(--bg-element)] shadow-[inset_0_0_0_1px_var(--border-strong),0_2px_0_#090503]'
                  }`}
                  title="Simetria / Espelhamento"
                >
                  <PixelSymmetryIcon
                    size={15}
                    className={`transform transition-transform duration-200 ${
                      primarySymmetry === 'x'
                        ? 'rotate-90'
                        : primarySymmetry === 'y'
                        ? 'rotate-0'
                        : primarySymmetry === 'diag1'
                        ? 'rotate-45'
                        : '-rotate-45'
                    }`}
                  />
                  <span className="text-[5px] font-pixel uppercase leading-none">SPL</span>
                </button>

                {/* Symmetry Menu Popover */}
                <AnimatePresence>
                  {showSymmetryMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.92 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.92 }}
                      transition={{ duration: 0.12 }}
                      className="absolute right-[118%] landscape:right-auto landscape:left-0 landscape:top-[118%] top-0 pixel-floating-panel rounded-lg p-1.5 flex flex-col landscape:flex-row gap-1 z-[110]"
                      onPointerDown={(e) => e.stopPropagation()}
                    >
                      {[
                        {
                          id: 'x',
                          label: 'Hor.',
                          active: symmetryX,
                          toggle: () => setSymmetryX(!symmetryX),
                          icon: <PixelSymmetryIcon size={14} className="rotate-90" />,
                        },
                        {
                          id: 'y',
                          label: 'Ver.',
                          active: symmetryY,
                          toggle: () => setSymmetryY(!symmetryY),
                          icon: <PixelSymmetryIcon size={14} />,
                        },
                        {
                          id: 'diag1',
                          label: 'D1',
                          active: symmetryDiag1,
                          toggle: () => setSymmetryDiag1(!symmetryDiag1),
                          icon: <PixelSymmetryIcon size={14} className="rotate-45" />,
                        },
                        {
                          id: 'diag2',
                          label: 'D2',
                          active: symmetryDiag2,
                          toggle: () => setSymmetryDiag2(!symmetryDiag2),
                          icon: <PixelSymmetryIcon size={14} className="-rotate-45" />,
                        },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          onClick={() => {
                            sound.playClick();
                            opt.toggle();
                            setPrimarySymmetry(opt.id as any);
                          }}
                          className={`flex items-center gap-1.5 px-2.5 py-2 rounded text-[9px] font-black uppercase transition-all whitespace-nowrap border ${
                            opt.active
                              ? 'bg-[var(--accent-color)] text-[#fff6e3] shadow-[0_2px_0_#090503] border-[#f0c46c]'
                              : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-element)] hover:text-[#fff6e3]'
                          }`}
                        >
                          {opt.icon} <span className="landscape:hidden">{opt.label}</span>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Hand / Pan Tool */}
              <button
                onClick={() => {
                  sound.playClick();
                  selectTool('hand');
                }}
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-md flex items-center justify-center transition-all duration-100 active:translate-y-0.5 border-2 ${
                  currentTool === 'hand'
                    ? 'bg-[var(--accent-color)] text-[#fff6e3] shadow-[inset_2px_2px_0_rgba(255,235,190,0.3),0_2px_0_#090503] border-[#f0c46c]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[#fff6e3] hover:bg-[var(--bg-element)] border-[#120a06] shadow-[inset_0_0_0_1px_var(--border-strong),0_2px_0_#090503]'
                }`}
                title="Mover Tela (Arrastar Canvas)"
              >
                <PixelHandIcon size={16} />
              </button>

              {/* Zoom Controls */}
              <button
                onClick={() => {
                  sound.playClick();
                  handleZoomIn();
                }}
                className="w-8 h-8 sm:w-9 sm:h-9 bg-[var(--bg-surface)] hover:bg-[var(--bg-element)] text-[var(--text-secondary)] hover:text-[#fff6e3] border-2 border-[#120a06] shadow-[inset_0_0_0_1px_var(--border-strong),0_2px_0_#090503] rounded-md flex items-center justify-center transition-all active:translate-y-0.5"
                title="Aproximar Zoom (+)"
              >
                <PixelZoomInIcon size={16} />
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  handleResetView();
                }}
                className="w-8 h-8 sm:w-9 sm:h-9 bg-[var(--bg-surface)] hover:bg-[var(--bg-element)] text-[var(--text-secondary)] hover:text-[#fff6e3] border-2 border-[#120a06] shadow-[inset_0_0_0_1px_var(--border-strong),0_2px_0_#090503] rounded-md flex items-center justify-center transition-all active:translate-y-0.5"
                title="Ajustar ao Centro (100%)"
              >
                <PixelMaximizeIcon size={16} />
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  handleZoomOut();
                }}
                className="w-8 h-8 sm:w-9 sm:h-9 bg-[var(--bg-surface)] hover:bg-[var(--bg-element)] text-[var(--text-secondary)] hover:text-[#fff6e3] border-2 border-[#120a06] shadow-[inset_0_0_0_1px_var(--border-strong),0_2px_0_#090503] rounded-md flex items-center justify-center transition-all active:translate-y-0.5"
                title="Afastar Zoom (-)"
              >
                <PixelZoomOutIcon size={16} />
              </button>

              {/* Trash / Clear Layer */}
              <button
                onClick={() => {
                  sound.playErase();
                  if (isTrashLongPress.current) {
                    isTrashLongPress.current = false;
                    return;
                  }
                  clearCurrentLayer();
                }}
                onPointerDown={() => {
                  isTrashLongPress.current = false;
                  trashLongPressTimer.current = setTimeout(() => {
                    isTrashLongPress.current = true;
                    setShowDeletedHistory(true);
                    trashLongPressTimer.current = null;
                  }, 500);
                }}
                onPointerUp={() => {
                  if (trashLongPressTimer.current) {
                    clearTimeout(trashLongPressTimer.current);
                    trashLongPressTimer.current = null;
                  }
                }}
                onPointerMove={() => {
                  if (trashLongPressTimer.current) {
                    clearTimeout(trashLongPressTimer.current);
                    trashLongPressTimer.current = null;
                  }
                }}
                className="w-8 h-8 sm:w-9 sm:h-9 bg-[#361614] hover:bg-[#5c201b] text-[#f5b4ad] hover:text-[#fff6e3] border-2 border-[#120a06] shadow-[inset_0_0_0_1px_#8c3b32,0_2px_0_#090503] rounded-md flex items-center justify-center transition-all active:translate-y-0.5"
                title="Limpar Camada Atual (Segure para Histórico de Lixeira)"
              >
                <PixelTrashIcon size={16} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
});
