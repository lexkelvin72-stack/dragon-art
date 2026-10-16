import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Merge, ChevronDown, Sun, Moon, X, ZoomIn, Maximize, ZoomOut, Sparkles, Wand2, Zap, Hand, Trash2, Eye, EyeOff, Video, Grid } from 'lucide-react';
import { sound } from '../../sound';
import { useTooltip } from '../../contexts/TooltipContext';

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
  shortcuts,
  currentTool,
  selectTool,
  clearCurrentLayer,
  isTrashLongPress,
  trashLongPressTimer,
  setShowDeletedHistory,
  onToggleTimelapse,
  isRecordingProcess,
  seamlessMode,
  setSeamlessMode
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
        "Simetria (SPL)", 
        "Desenhe simultaneamente em vários lados da tela usando a simetria horizontal, vertical ou diagonal.",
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

  const constraintRef = React.useRef(typeof document !== 'undefined' ? document.body : null);

  return (
    <>
      {/* Draggable Floating Controls HUD */}
      <motion.div 
        drag
        dragMomentum={false}
        dragConstraints={constraintRef}
        dragElastic={0.05}
        initial={{ x: 0, y: 0 }}
        className={`fixed right-2 sm:right-3 top-20 sm:top-24 landscape:top-2.5 landscape:right-32 landscape:bottom-auto landscape:left-auto z-[60] flex flex-col landscape:flex-row items-center gap-1.5 p-1 sm:p-1.5 bg-[#121218]/90 backdrop-blur-2xl rounded-2xl sm:rounded-3xl border border-white/20 shadow-[0_15px_35px_rgba(0,0,0,0.7)] transition-opacity duration-300 ${!uiVisible ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
        style={{ cursor: 'grab' }}
        whileDrag={{ cursor: 'grabbing', scale: 1.05, opacity: 0.9 }}
      >
        {/* Toggle Button (Eye) */}
        <button 
          onClick={() => { sound.playClick(); setIsCollapsed(!isCollapsed); }}
          className="w-9 h-9 sm:w-10 sm:h-10 bg-[#181824]/80 backdrop-blur-md border border-white/15 rounded-xl sm:rounded-2xl flex items-center justify-center text-gray-300 hover:text-white shadow-md hover:scale-105 active:scale-95 transition-all"
          title={isCollapsed ? "Expandir Controles" : "Minimizar Controles"}
        >
          {isCollapsed ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>

        <AnimatePresence>
          {!isCollapsed && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              className="flex flex-col landscape:flex-row items-center gap-1.5"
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
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="absolute right-full mr-2 landscape:right-auto landscape:left-1/2 landscape:-translate-x-1/2 landscape:top-full landscape:mt-2 top-1/2 -translate-y-1/2 z-[100] pointer-events-none"
                    >
                      <div 
                        className="bg-black/95 text-[7px] font-black text-white px-2 py-1 rounded border border-white/20 whitespace-nowrap shadow-xl uppercase tracking-widest"
                        style={{ 
                          fontFamily: "'Press Start 2P', cursive, monospace",
                          textShadow: "0 0 5px var(--accent-color)" 
                        }}
                      >
                        Simetria
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <button
                  onPointerDown={handleSymmetryLongPress}
                  onPointerUp={clearLongPress}
                  onPointerLeave={clearLongPress}
                  onClick={() => { sound.playClick(); setShowSymmetryMenu(!showSymmetryMenu); }}
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl flex flex-col items-center justify-center gap-0.5 shadow-md border transition-all active:scale-95 ${
                    showSymmetryMenu 
                      ? 'bg-[var(--bg-panel)] border-[var(--accent-color)] text-[var(--accent-color)]' 
                      : isSymmetryActive
                        ? 'bg-[var(--accent-color)] border-[var(--accent-color)] text-white shadow-[0_0_15px_var(--accent-color)]'
                        : 'bg-white/5 border-white/10 text-gray-400 hover:text-white hover:bg-white/15'
                  }`}
                  title="Simetria / Espelhamento"
                >
                  <Merge size={16} className={`transform transition-transform duration-500 ${
                    primarySymmetry === 'x' ? 'rotate-90' : 
                    primarySymmetry === 'y' ? 'rotate-0' : 
                    primarySymmetry === 'diag1' ? 'rotate-45' : '-rotate-45'
                  }`} />
                  <span className="text-[6px] font-black uppercase tracking-tighter">SPL</span>
                </button>

                {/* Symmetry Menu Popover */}
                <AnimatePresence>
                  {showSymmetryMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.9 }}
                      className="absolute right-[115%] landscape:right-auto landscape:left-0 landscape:top-[115%] top-0 bg-[#121218]/95 backdrop-blur-2xl border border-white/20 rounded-2xl shadow-2xl p-1.5 flex flex-col landscape:flex-row gap-1 z-[110]"
                      onPointerDown={e => e.stopPropagation()}
                    >
                      {[
                        { id: 'x', label: 'Hor.', active: symmetryX, toggle: () => setSymmetryX(!symmetryX), icon: <Merge size={14} className="rotate-90" /> },
                        { id: 'y', label: 'Ver.', active: symmetryY, toggle: () => setSymmetryY(!symmetryY), icon: <Merge size={14} /> },
                        { id: 'diag1', label: 'D1', active: symmetryDiag1, toggle: () => setSymmetryDiag1(!symmetryDiag1), icon: <Merge size={14} className="rotate-45" /> },
                        { id: 'diag2', label: 'D2', active: symmetryDiag2, toggle: () => setSymmetryDiag2(!symmetryDiag2), icon: <Merge size={14} className="-rotate-45" /> }
                      ].map(opt => (
                        <button
                          key={opt.id}
                          onClick={() => { sound.playClick(); opt.toggle(); setPrimarySymmetry(opt.id as any); }}
                          className={`flex items-center gap-1.5 p-2 rounded-xl text-[9px] font-black uppercase transition-all ${
                            opt.active 
                              ? 'bg-[var(--accent-color)] text-white shadow-md shadow-[var(--accent-color)]/30' 
                              : 'text-white/60 hover:bg-white/10 hover:text-white'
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
                onClick={() => { sound.playClick(); selectTool('hand'); }} 
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl flex items-center justify-center transition-all duration-300 active:scale-95 ${
                  currentTool === 'hand' 
                    ? 'bg-gradient-to-tr from-[var(--accent-color)] to-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.6)] border-2 border-white/40' 
                    : 'bg-[#181824]/80 backdrop-blur-md text-gray-400 hover:text-white border border-white/15 shadow-sm'
                }`}
                title="Mover Tela (Arrastar Canvas)"
              >
                <Hand size={16} />
              </button>

              {/* Zoom Controls */}
              <button 
                onClick={() => { sound.playClick(); handleZoomIn(); }} 
                className="w-9 h-9 sm:w-10 sm:h-10 bg-[#181824]/80 backdrop-blur-md hover:bg-[#222232] text-gray-400 hover:text-white border border-white/15 rounded-xl sm:rounded-2xl flex items-center justify-center transition-all active:scale-95 shadow-sm"
                title="Aproximar Zoom (+)"
              >
                <ZoomIn size={16} />
              </button>

              <button 
                onClick={() => { sound.playClick(); handleResetView(); }} 
                className="w-9 h-9 sm:w-10 sm:h-10 bg-[#181824]/80 backdrop-blur-md hover:bg-[#222232] text-gray-400 hover:text-white border border-white/15 rounded-xl sm:rounded-2xl flex items-center justify-center transition-all active:scale-95 shadow-sm"
                title="Ajustar ao Centro (100%)"
              >
                <Maximize size={16} />
              </button>

              <button 
                onClick={() => { sound.playClick(); handleZoomOut(); }} 
                className="w-9 h-9 sm:w-10 sm:h-10 bg-[#181824]/80 backdrop-blur-md hover:bg-[#222232] text-gray-400 hover:text-white border border-white/15 rounded-xl sm:rounded-2xl flex items-center justify-center transition-all active:scale-95 shadow-sm"
                title="Afastar Zoom (-)"
              >
                <ZoomOut size={16} />
              </button>

              {/* Trash / Clear Layer */}
              <button 
                onClick={() => { 
                  sound.playErase();
                  if (isTrashLongPress.current) { isTrashLongPress.current = false; return; }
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
                onPointerUp={() => { if (trashLongPressTimer.current) { clearTimeout(trashLongPressTimer.current); trashLongPressTimer.current = null; } }} 
                onPointerMove={() => { if (trashLongPressTimer.current) { clearTimeout(trashLongPressTimer.current); trashLongPressTimer.current = null; } }} 
                className="w-9 h-9 sm:w-10 sm:h-10 bg-[#181824]/80 backdrop-blur-md hover:bg-red-500/20 text-red-400 hover:text-red-300 border border-red-500/25 rounded-xl sm:rounded-2xl flex items-center justify-center transition-all active:scale-95 shadow-sm"
                title="Limpar Camada Atual (Segure para Histórico de Lixeira)"
              >
                <Trash2 size={16} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
});
