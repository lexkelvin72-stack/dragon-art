import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, Reorder, useDragControls } from 'motion/react';
import {
  Plus,
  Trash2,
  Film,
  GripVertical,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Copy,
  FastForward,
  Layers,
  Zap,
  Hand,
  Volume2,
  PanelBottom,
  Maximize2,
  Play,
  Pause,
  X,
} from 'lucide-react';
import { sound } from '../../sound';
import { generateId } from '../../utils';
import type { AnimationAudioClip } from '../../types';

interface Frame {
  id?: string;
  layers: any[];
  texts?: any[];
}

interface FramePanelProps {
  frames: Frame[];
  setFrames?: (frames: Frame[]) => void;
  currentFrame: number;
  setCurrentFrame: (idx: number) => void;
  addFrame: () => void;
  deleteFrame: (idx: number) => void;
  reorderFrames: (newFrames: Frame[]) => void;
  width: number;
  height: number;
  fps?: number;
  setFps?: (fps: number) => void;
  onionSkin?: boolean;
  setOnionSkin?: (onion: boolean) => void;
  onionSkinPast?: number;
  setOnionSkinPast?: (val: number) => void;
  onionSkinFuture?: number;
  setOnionSkinFuture?: (val: number) => void;
  deleteAllFrames?: () => void;
  isPlaying?: boolean;
  onTogglePlay?: () => void;
  isPro?: boolean;
  setShowUpgradeModal?: (show: boolean) => void;
  audioClips?: AnimationAudioClip[];
  onOpenAudioFx?: () => void;
  isDocked?: boolean;
  onToggleDock?: () => void;
}

export const FramePanel: React.FC<FramePanelProps> = ({
  frames,
  setFrames,
  currentFrame,
  setCurrentFrame,
  addFrame,
  deleteFrame,
  reorderFrames,
  width,
  height,
  fps = 8,
  setFps,
  onionSkin,
  setOnionSkin,
  onionSkinPast = 1,
  setOnionSkinPast,
  onionSkinFuture = 0,
  setOnionSkinFuture,
  deleteAllFrames,
  isPlaying = false,
  onTogglePlay,
  isPro = false,
  setShowUpgradeModal,
  audioClips = [],
  onOpenAudioFx,
  isDocked = false,
  onToggleDock,
}) => {
  // Functions for context menu
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [scrollPercent, setScrollPercent] = useState(0);
  const isPointerSwipingRef = useRef(false);
  const swipeStartXRef = useRef(0);
  const swipeStartScrollLeftRef = useRef(0);
  const didSwipeMoveRef = useRef(false);

  const updateScrollPercent = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) {
      setScrollPercent(frames.length > 1 ? Math.round((currentFrame / (frames.length - 1)) * 100) : 0);
    } else {
      setScrollPercent(Math.min(100, Math.max(0, Math.round((el.scrollLeft / maxScroll) * 100))));
    }
  }, [frames.length, currentFrame]);

  useEffect(() => {
    updateScrollPercent();
  }, [frames.length, currentFrame, updateScrollPercent]);

  const scrollToFrameIndex = useCallback((targetIdx: number, behavior: ScrollBehavior = 'smooth') => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const cardWidth = 144; // 128px card + 16px gap
    const targetLeft = Math.max(0, targetIdx * cardWidth - (el.clientWidth - 128) / 2);
    el.scrollTo({ left: targetLeft, behavior });
  }, []);

  const jumpToFirstFrame = () => {
    sound.playClick();
    setCurrentFrame(0);
    const el = scrollContainerRef.current;
    if (el) el.scrollTo({ left: 0, behavior: 'smooth' });
  };

  const jumpToLastFrame = () => {
    sound.playClick();
    const lastIdx = Math.max(0, frames.length - 1);
    setCurrentFrame(lastIdx);
    const el = scrollContainerRef.current;
    if (el) el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' });
  };

  const stepFrame = (delta: number) => {
    sound.playClick();
    const nextIdx = Math.min(frames.length - 1, Math.max(0, currentFrame + delta));
    setCurrentFrame(nextIdx);
    scrollToFrameIndex(nextIdx);
  };

  const handleScrubBarChange = (percent: number) => {
    setScrollPercent(percent);
    const el = scrollContainerRef.current;
    if (el) {
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll > 0) {
        el.scrollLeft = (percent / 100) * maxScroll;
      }
    }
    if (frames.length > 1) {
      const targetIdx = Math.min(
        frames.length - 1,
        Math.max(0, Math.round((percent / 100) * (frames.length - 1)))
      );
      if (targetIdx !== currentFrame) {
        setCurrentFrame(targetIdx);
      }
    }
  };

  // Finger / mouse drag-to-scroll on the timeline track
  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollContainerRef.current;
    if (!el) return;
    isPointerSwipingRef.current = true;
    didSwipeMoveRef.current = false;
    swipeStartXRef.current = e.clientX;
    swipeStartScrollLeftRef.current = el.scrollLeft;
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPointerSwipingRef.current) return;
    const el = scrollContainerRef.current;
    if (!el) return;
    const dx = e.clientX - swipeStartXRef.current;
    if (Math.abs(dx) > 5) {
      didSwipeMoveRef.current = true;
      el.scrollLeft = swipeStartScrollLeftRef.current - dx;
      updateScrollPercent();
    }
  };

  const handleTrackPointerUp = () => {
    isPointerSwipingRef.current = false;
    setTimeout(() => {
      didSwipeMoveRef.current = false;
    }, 40);
  };

  const moveFrame = (idx: number, direction: 'left' | 'right') => {
    if (!setFrames) return;
    sound.playClick();
    const newFrames = [...frames];
    const targetIdx = direction === 'left' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= newFrames.length) return;
    
    // Swap
    const temp = newFrames[idx];
    newFrames[idx] = newFrames[targetIdx];
    newFrames[targetIdx] = temp;
    setFrames(newFrames);
    if (currentFrame === idx) {
      setCurrentFrame(targetIdx);
      scrollToFrameIndex(targetIdx);
    } else if (currentFrame === targetIdx) {
      setCurrentFrame(idx);
    }
  };

  const moveFrameToEdge = (idx: number, edge: 'start' | 'end') => {
    if (!setFrames || frames.length <= 1) return;
    sound.playClick();
    const targetIdx = edge === 'start' ? 0 : frames.length - 1;
    if (idx === targetIdx) return;
    const newFrames = [...frames];
    const [moved] = newFrames.splice(idx, 1);
    newFrames.splice(targetIdx, 0, moved);
    setFrames(newFrames);
    setCurrentFrame(targetIdx);
    setTimeout(() => {
      if (edge === 'start') {
        scrollContainerRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        scrollContainerRef.current?.scrollTo({
          left: scrollContainerRef.current.scrollWidth,
          behavior: 'smooth',
        });
      }
    }, 30);
  };

  const cloneFrame = (idx: number) => {
    if (!setFrames) return;
    sound.playClick();
    const newFrames = [...frames];
    const frameToClone = frames[idx];
    
    const clonedLayers = frameToClone.layers.map(l => ({ ...l, id: generateId(), data: [...l.data] }));
    const clonedTexts = frameToClone.texts ? frameToClone.texts.map(t => ({ ...t, id: generateId() })) : undefined;
    
    newFrames.splice(idx + 1, 0, {
      id: generateId(),
      layers: clonedLayers,
      texts: clonedTexts,
    });
    setFrames(newFrames);
    setCurrentFrame(idx + 1);
  };

  const insertFrameAt = (idx: number) => {
    if (!setFrames) return;
    sound.playClick();
    const newFrames = [...frames];
    newFrames.splice(idx, 0, {
      id: generateId(),
      layers: [
        {
          id: generateId(),
          name: "Camada 1",
          data: new Array(width * height).fill(""),
          visible: true,
          opacity: 1,
        },
      ],
    });
    setFrames(newFrames);
    setCurrentFrame(idx);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Compact Header Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b-2 border-[#523722]">
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#1b120c] border-2 border-[#120a06] shadow-[inset_0_0_0_1px_#523722,0_2px_0_#090503] rounded">
            <Film size={14} className="text-[var(--accent-color)] shrink-0" />
            <span className="text-[10px] text-[#f3e3c6] font-black uppercase tracking-wider whitespace-nowrap">
              {frames.length} Quadros
            </span>
          </div>
          {onOpenAudioFx && (
            <button
              onClick={() => {
                sound.playClick();
                onOpenAudioFx();
              }}
              className="flex items-center gap-1 px-2.5 py-1 bg-[#2b2016] hover:bg-[#3f2c1c] text-[#f5c258] border-2 border-[#120a06] shadow-[inset_0_0_0_1px_#8b5a2b,0_2px_0_#090503] rounded text-[10px] font-black uppercase tracking-tight transition-all active:translate-y-0.5"
              title="Abrir Estúdio de Efeitos Sonoros (FX) & Música"
            >
              <Volume2 size={13} />
              <span>Áudio FX</span>
              {audioClips.length > 0 && (
                <span className="px-1 rounded bg-[#e09124] text-[#140d08] text-[9px] font-black">
                  {audioClips.length}
                </span>
              )}
            </button>
          )}
          {onToggleDock && (
            <button
              onClick={() => {
                sound.playClick();
                onToggleDock();
              }}
              className="flex items-center gap-1 px-2 py-1 bg-[#1b120c] hover:bg-[#332318] text-[#d8c29d] hover:text-[#fff6e3] border-2 border-[#120a06] shadow-[inset_0_0_0_1px_#523722,0_2px_0_#090503] rounded text-[9px] font-black uppercase tracking-tight transition-all active:translate-y-0.5"
              title={isDocked ? 'Soltar como janela flutuante' : 'Fixar barra de animação na parte de baixo'}
            >
              <PanelBottom size={12} />
              <span className="hidden sm:inline">{isDocked ? 'Flutuante' : 'Fixar Embaixo'}</span>
            </button>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {onTogglePlay && (
            <button
              onClick={() => {
                sound.playClick();
                onTogglePlay();
              }}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md border-2 border-[#120a06] text-[10px] font-black uppercase transition-all active:translate-y-0.5 ${
                isPlaying
                  ? 'bg-[#6b2620] text-[#fff6e3] shadow-[inset_0_0_0_1px_#e07a6f,0_2px_0_#090503]'
                  : 'bg-[#193b27] text-[#d6fae2] shadow-[inset_0_0_0_1px_#4ca66b,0_2px_0_#090503]'
              }`}
            >
              {isPlaying ? <Pause size={12} /> : <Play size={12} />}
              <span>{isPlaying ? 'Pausar' : 'Play'}</span>
            </button>
          )}
          {deleteAllFrames && frames.length > 1 && (
            <button 
              onClick={deleteAllFrames}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#361614] hover:bg-[#5c201b] text-[#f5b4ad] hover:text-[#fff5eb] rounded-md border-2 border-[#120a06] shadow-[inset_0_0_0_1px_#8c3b32,0_2px_0_#090503] transition-all active:translate-y-0.5 group"
              title="Apagar TODOS os frames"
            >
              <Trash2 size={13} />
              <span className="text-[10px] font-black uppercase tracking-tight whitespace-nowrap">Limpar</span>
            </button>
          )}
          <button 
            onClick={() => {
              sound.playClick();
              addFrame();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[#fff6e3] rounded-md border-2 border-[#120a06] shadow-[inset_1px_1px_0_rgba(255,235,190,0.3),0_2px_0_#090503] transition-all active:translate-y-0.5 bg-[var(--accent-color)] hover:brightness-110"
          >
            <Plus size={13} strokeWidth={3} />
            <span className="text-[10px] font-black uppercase tracking-tight whitespace-nowrap">
              Novo
            </span>
          </button>
        </div>
      </div>

      {/* Animation Controls Grid */}
      <div className="grid grid-cols-1 gap-2">
        {/* Row 1: FPS and Onion Toggle */}
        <div className="grid grid-cols-2 gap-2">
          {setFps && (
            <div className="flex flex-col gap-1 bg-[#1b120c] p-2 rounded-md border-2 border-[#120a06] shadow-[inset_0_0_0_1px_#523722]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <FastForward size={12} className="text-[#e0a243]" />
                  <span className="text-[9px] font-black uppercase text-[#d8c29d]">FPS</span>
                </div>
                <span className="text-[10px] font-black text-[#f5c258]">{fps}</span>
              </div>
              <input 
                type="range" 
                min="1" 
                max="24" 
                value={fps} 
                onChange={(e) => setFps(parseInt(e.target.value))}
                className="w-full h-1.5 bg-[#2e1f15] rounded appearance-none cursor-pointer accent-[#c9721c]"
              />
            </div>
          )}

          {setOnionSkin && onionSkin !== undefined && (
            <button
              onClick={() => { sound.playClick(); setOnionSkin(!onionSkin); }}
              className={`flex items-center justify-between p-2 rounded-md border-2 transition-all ${
                onionSkin && isPlaying
                  ? 'bg-[#213838] border-[#120a06] shadow-[inset_0_0_0_1px_#4d8888] text-[#bfe3e3]'
                  : onionSkin 
                    ? 'bg-[#1f3321] border-[#120a06] shadow-[inset_0_0_0_1px_#528a58] text-[#bfe8c3]' 
                    : 'bg-[#1b120c] border-[#120a06] shadow-[inset_0_0_0_1px_#523722] text-[#9c8262] hover:text-[#f3e3c6]'
              }`}
            >
              <div className="flex items-center gap-1.5">
                {onionSkin && isPlaying ? <Zap size={12} /> : <Layers size={12} />}
                <span className="text-[9px] font-black uppercase">
                  {onionSkin && isPlaying ? 'Motion Trail' : 'Onion Skin'}
                </span>
              </div>
              <div className={`w-2.5 h-2.5 rounded-sm border border-[#120a06] transition-all ${
                onionSkin && isPlaying 
                  ? 'bg-[#7dc2c2]' 
                  : onionSkin 
                    ? 'bg-[#6eb875]' 
                    : 'bg-[#3d2a1d]'
              }`} />
            </button>
          )}
        </div>

        {/* Row 2: Granular Onion Skin Controls (Visible only if onionSkin is active) */}
        {onionSkin && setOnionSkinPast && setOnionSkinFuture && (
          <motion.div 
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-2 gap-2 bg-[#1b120c] p-2 rounded-md border-2 border-[#120a06] shadow-[inset_0_0_0_1px_#523722]"
          >
            <div className="flex flex-col gap-1">
              <div className="flex justify-between items-center text-[8px] font-black uppercase tracking-tighter text-[#d8c29d]">
                <span>Passado</span>
                <span className="text-[#f5c258]">{onionSkinPast}</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="10" 
                value={onionSkinPast} 
                onChange={(e) => setOnionSkinPast(parseInt(e.target.value))}
                className="w-full h-1.5 bg-[#2e1f15] rounded appearance-none cursor-pointer accent-[#c9721c]"
              />
            </div>
            <div className="flex flex-col gap-1 border-l border-[#523722] pl-2">
              <div className="flex justify-between items-center text-[8px] font-black uppercase tracking-tighter text-[#d8c29d]">
                <span>Futuro</span>
                <span className="text-[#c59fe0]">{onionSkinFuture}</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="10" 
                value={onionSkinFuture} 
                onChange={(e) => setOnionSkinFuture(parseInt(e.target.value))}
                className="w-full h-1.5 bg-[#2e1f15] rounded appearance-none cursor-pointer accent-[#8d66b3]"
              />
            </div>
          </motion.div>
        )}
      </div>

      {/* Quick Jump & Scrubber Bar (Ir Rápido para Início / Fim + Barrinha Deslizante) */}
      <div className="flex flex-col gap-1.5 bg-[#1b120c] p-2 rounded-md border-2 border-[#120a06] shadow-[inset_0_0_0_1px_#523722]">
        <div className="flex items-center justify-between gap-1.5">
          <button
            onClick={jumpToFirstFrame}
            disabled={currentFrame === 0 && scrollPercent === 0}
            className="flex items-center gap-1 px-2 py-1 rounded bg-[#2a1d14] hover:bg-[var(--accent-color)] disabled:opacity-40 text-[#f3e3c6] border border-[#120a06] shadow-[inset_0_0_0_1px_#6e4826,0_2px_0_#090503] text-[9px] font-black uppercase transition-all active:translate-y-0.5 shrink-0"
            title="Ir rápido para o 1º Quadro (Começo)"
          >
            <ChevronsLeft size={13} strokeWidth={3} />
            <span>Início</span>
          </button>

          <button
            onClick={() => stepFrame(-1)}
            disabled={currentFrame <= 0}
            className="p-1 rounded bg-[#241811] hover:bg-[#38271c] disabled:opacity-35 text-[#d8c29d] border border-[#523722] transition-all shrink-0"
            title="Quadro Anterior"
          >
            <ChevronLeft size={13} strokeWidth={3} />
          </button>

          <div className="flex-1 flex flex-col items-center px-1 min-w-0">
            <span className="text-[9px] font-black uppercase text-[#f5c258] tracking-wider truncate">
              Quadro #{currentFrame + 1} de {frames.length}
            </span>
          </div>

          <button
            onClick={() => stepFrame(1)}
            disabled={currentFrame >= frames.length - 1}
            className="p-1 rounded bg-[#241811] hover:bg-[#38271c] disabled:opacity-35 text-[#d8c29d] border border-[#523722] transition-all shrink-0"
            title="Próximo Quadro"
          >
            <ChevronRight size={13} strokeWidth={3} />
          </button>

          <button
            onClick={jumpToLastFrame}
            disabled={currentFrame === frames.length - 1 && scrollPercent >= 98}
            className="flex items-center gap-1 px-2 py-1 rounded bg-[#2a1d14] hover:bg-[var(--accent-color)] disabled:opacity-40 text-[#f3e3c6] border border-[#120a06] shadow-[inset_0_0_0_1px_#6e4826,0_2px_0_#090503] text-[9px] font-black uppercase transition-all active:translate-y-0.5 shrink-0"
            title="Ir rápido para o Último Quadro (Fim)"
          >
            <span>Fim</span>
            <ChevronsRight size={13} strokeWidth={3} />
          </button>
        </div>

        {/* Horizontal Drag Scrubber Bar */}
        <div className="flex items-center gap-2 pt-0.5">
          <span className="text-[8px] font-black text-[#9c8262] uppercase shrink-0">#1</span>
          <input
            type="range"
            min={0}
            max={100}
            value={scrollPercent}
            onChange={(e) => handleScrubBarChange(parseInt(e.target.value))}
            className="w-full h-2.5 bg-[#120a06] rounded-md appearance-none cursor-pointer accent-[#e09124] border border-[#523722]"
            style={{ touchAction: 'pan-x' }}
            title="Arraste a barrinha para percorrer todos os quadros"
          />
          <span className="text-[8px] font-black text-[#9c8262] uppercase shrink-0">#{frames.length}</span>
        </div>
      </div>

      {/* Timeline Track + Side Scrollbar ("Barrinha ao lado") */}
      <div className="relative flex items-stretch gap-2 bg-[#140d08] border-2 border-[#120a06] shadow-[inset_0_0_0_1px_#523722,inset_0_3px_0_rgba(0,0,0,0.45)] rounded-md p-2.5">
        {/* Scrollable Frames Area (Touch Finger Drag & Mouse Swipe Enabled) */}
        <div
          ref={scrollContainerRef}
          onScroll={updateScrollPercent}
          onPointerDown={handleTrackPointerDown}
          onPointerMove={handleTrackPointerMove}
          onPointerUp={handleTrackPointerUp}
          onPointerCancel={handleTrackPointerUp}
          style={{ touchAction: 'pan-x', WebkitOverflowScrolling: 'touch' }}
          className="flex-1 overflow-x-auto overflow-y-hidden pb-2 pt-1 custom-scrollbar select-none cursor-grab active:cursor-grabbing"
        >
          <Reorder.Group
            axis="x"
            values={frames}
            onReorder={reorderFrames}
            className="flex gap-3.5 items-start min-w-max px-1"
          >
            {frames.map((frame, idx) => (
              <FrameItem
                key={frame.id || idx}
                frame={frame}
                idx={idx}
                currentFrame={currentFrame}
                setCurrentFrame={(targetIdx) => {
                  if (!didSwipeMoveRef.current) {
                    setCurrentFrame(targetIdx);
                  }
                }}
                width={width}
                height={height}
                deleteFrame={deleteFrame}
                framesLength={frames.length}
                moveFrame={moveFrame}
                moveFrameToEdge={moveFrameToEdge}
                cloneFrame={cloneFrame}
                insertFrameAt={insertFrameAt}
                hasSetFrames={!!setFrames}
                frameAudioCount={audioClips.filter((c) => c.frameIndex === idx).length}
                onOpenAudioFx={onOpenAudioFx}
              />
            ))}
          </Reorder.Group>
        </div>

        {/* Side Vertical Scrubber Bar ("Barrinha ao Lado" para arrastar rápido com o polegar) */}
        {frames.length > 1 && (
          <div
            className="flex flex-col items-center justify-between bg-[#1b120c] border-2 border-[#120a06] shadow-[inset_0_0_0_1px_#523722] rounded px-1.5 py-1.5 shrink-0 w-8 select-none"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <button
              onClick={jumpToFirstFrame}
              className="w-5 h-5 rounded bg-[#2a1d14] hover:bg-[var(--accent-color)] text-[#f5c258] hover:text-[#fff6e3] border border-[#523722] flex items-center justify-center text-[8px] font-black"
              title="Início (#1)"
            >
              1º
            </button>

            <div className="relative flex-1 w-full flex items-center justify-center my-1.5 min-h-[96px]">
              <input
                type="range"
                min={0}
                max={100}
                value={scrollPercent}
                onChange={(e) => handleScrubBarChange(parseInt(e.target.value))}
                className="w-24 h-2.5 bg-[#120a06] rounded appearance-none cursor-pointer accent-[#e09124] border border-[#523722] -rotate-90 origin-center"
                style={{ touchAction: 'none' }}
                title="Barrinha lateral: arraste para ir do início ao fim dos quadros"
              />
            </div>

            <button
              onClick={jumpToLastFrame}
              className="w-5 h-5 rounded bg-[#2a1d14] hover:bg-[var(--accent-color)] text-[#f5c258] hover:text-[#fff6e3] border border-[#523722] flex items-center justify-center text-[8px] font-black"
              title={`Fim (#${frames.length})`}
            >
              Fim
            </button>
          </div>
        )}
      </div>

      {/* Active Frame Quick Actions Bar (Sempre visível e nunca cortada) */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 bg-[#1b120c] px-2.5 py-2 rounded-md border-2 border-[#120a06] shadow-[inset_0_0_0_1px_#523722]">
        <div className="flex items-center gap-1">
          <button
            onClick={() => insertFrameAt(currentFrame)}
            className="px-2 py-1 bg-[#2a1d14] hover:bg-[#3d2b1e] text-[#f3e3c6] rounded border border-[#523722] text-[8px] font-black uppercase flex items-center gap-1 transition-all active:translate-y-0.5"
            title="Inserir novo quadro antes do atual"
          >
            <Plus size={10} strokeWidth={3} /> Antes
          </button>
          <button
            onClick={() => insertFrameAt(currentFrame + 1)}
            className="px-2 py-1 bg-[#2a1d14] hover:bg-[#3d2b1e] text-[#f3e3c6] rounded border border-[#523722] text-[8px] font-black uppercase flex items-center gap-1 transition-all active:translate-y-0.5"
            title="Inserir novo quadro depois do atual"
          >
            <Plus size={10} strokeWidth={3} /> Depois
          </button>
          <button
            onClick={() => cloneFrame(currentFrame)}
            className="px-2 py-1 bg-[#2a1d14] hover:bg-[#b57b24] text-[#f5c258] hover:text-[#fff6e3] rounded border border-[#523722] text-[8px] font-black uppercase flex items-center gap-1 transition-all active:translate-y-0.5"
            title="Duplicar quadro atual"
          >
            <Copy size={10} strokeWidth={3} /> Clonar
          </button>
        </div>

        <div className="flex items-center gap-1">
          {setFrames && frames.length > 1 && (
            <>
              <button
                onClick={() => moveFrameToEdge(currentFrame, 'start')}
                disabled={currentFrame === 0}
                className="px-2 py-1 bg-[#241811] hover:bg-[var(--accent-color)] disabled:opacity-35 text-[#d8c29d] hover:text-[#fff6e3] rounded border border-[#523722] text-[8px] font-black uppercase flex items-center gap-0.5 transition-all"
                title="Mover este quadro para o Começo (#1)"
              >
                <ChevronsLeft size={11} /> Mover 1º
              </button>
              <button
                onClick={() => moveFrameToEdge(currentFrame, 'end')}
                disabled={currentFrame === frames.length - 1}
                className="px-2 py-1 bg-[#241811] hover:bg-[var(--accent-color)] disabled:opacity-35 text-[#d8c29d] hover:text-[#fff6e3] rounded border border-[#523722] text-[8px] font-black uppercase flex items-center gap-0.5 transition-all"
                title={`Mover este quadro para o Fim (#${frames.length})`}
              >
                Mover Fim <ChevronsRight size={11} />
              </button>
            </>
          )}
          <button
            onClick={() => deleteFrame(currentFrame)}
            disabled={frames.length <= 1}
            className="px-2 py-1 bg-[#361614] hover:bg-[#5c201b] disabled:opacity-35 text-[#f5b4ad] rounded border border-[#8c3b32] text-[8px] font-black uppercase flex items-center gap-1 transition-all"
            title="Excluir quadro atual"
          >
            <Trash2 size={10} /> Excluir
          </button>
        </div>
      </div>

      {/* Footer Info */}
      <div className="text-[8px] font-bold text-[#9c8262] uppercase tracking-widest flex items-center justify-center gap-4">
        <span className="flex items-center gap-1"><Hand size={10} /> Arraste c/ Dedo p/ Lado</span>
        <span className="flex items-center gap-1"><GripVertical size={10} /> Use ⋮⋮ no Topo p/ Reordenar</span>
      </div>
    </div>
  );
};

function FrameItem({ 
  frame, idx, currentFrame, setCurrentFrame, width, height, deleteFrame, framesLength,
  moveFrame, moveFrameToEdge, cloneFrame, insertFrameAt, hasSetFrames, frameAudioCount = 0, onOpenAudioFx
}: { 
  key?: number | string, frame: any, idx: number, currentFrame: number, setCurrentFrame: (idx: number) => void, 
  width: number, height: number, deleteFrame: (idx: number) => void, framesLength: number,
  moveFrame: (idx: number, dir: 'left' | 'right') => void,
  moveFrameToEdge: (idx: number, edge: 'start' | 'end') => void,
  cloneFrame: (idx: number) => void, insertFrameAt: (idx: number) => void, hasSetFrames: boolean,
  frameAudioCount?: number, onOpenAudioFx?: () => void
}) {
  const [isDragging, setIsDragging] = useState(false);
  const dragControls = useDragControls();
  
  const isActive = currentFrame === idx;

  const handleSelectFrame = () => {
    sound.playClick();
    setCurrentFrame(idx);
  };

  return (
    <Reorder.Item 
      value={frame}
      dragListener={false}
      dragControls={dragControls}
      onDragStart={() => { setIsDragging(true); }}
      onDragEnd={() => { setIsDragging(false); }}
      className="relative shrink-0 cursor-pointer select-none"
      style={{ touchAction: 'pan-x' }}
      onClick={handleSelectFrame}
    >
      <motion.div 
        animate={{ 
          scale: isDragging ? 1.05 : 1, 
          y: isDragging ? -4 : 0 
        }}
        className={`w-32 flex flex-col items-center gap-1 transition-all relative ${isDragging ? 'z-50' : 'z-10'}`}
      >
        {/* Frame Number Header Badge + Dedicated Drag Handle */}
        <div className={`w-full flex justify-between items-center px-1.5 py-1 rounded-t border-2 border-b-0 border-[#120a06] transition-colors ${isActive ? 'bg-[var(--accent-color)] text-[#fff6e3]' : 'bg-[#2a1d14] text-[#c4ad8d]'}`}>
          <div
            onPointerDown={(e) => {
              e.stopPropagation();
              dragControls.start(e);
            }}
            className="p-0.5 rounded hover:bg-black/20 cursor-grab active:cursor-grabbing flex items-center"
            style={{ touchAction: 'none' }}
            title="Segure e arraste aqui para reordenar o quadro"
          >
            <GripVertical size={11} />
          </div>
          <span className="text-[9px] font-black uppercase tracking-wider">QUADRO #{idx + 1}</span>
          {isActive ? (
            <div className="w-2 h-2 rounded-[2px] bg-[#ffe29a] border border-[#120a06]" />
          ) : (
            <div className="w-2 h-2" />
          )}
        </div>

        {/* Thumbnail Box */}
        <div className={`relative w-full aspect-square rounded-b border-2 transition-all overflow-hidden ${
          isDragging 
            ? 'bg-[#2e1f15] border-[#f0c46c] shadow-[0_4px_0_#090503] scale-105' 
            : isActive 
              ? 'bg-white border-[var(--accent-color)] shadow-[0_3px_0_#090503]' 
              : 'bg-[#1f150f] border-[#523722] hover:border-[#8b5a2b]'
        }`}>
          <div className="absolute inset-0 rounded-none overflow-hidden">
            <MiniCanvas frame={frame} width={width} height={height} isActive={isActive} />
          </div>

          {/* Movement Arrow Buttons inside the Card Thumbnail (Always Visible for Active Frame) */}
          {isActive && hasSetFrames && (
            <>
              <button 
                onPointerDown={(e) => e.stopPropagation()} 
                onClick={(e) => { e.stopPropagation(); moveFrame(idx, 'left'); }}
                disabled={idx === 0}
                className="absolute left-1 top-1/2 -translate-y-1/2 z-40 w-7 h-9 bg-[#241811] hover:bg-[var(--accent-color)] disabled:opacity-30 text-[#f3e3c6] rounded border-2 border-[#120a06] shadow-[inset_0_0_0_1px_#6e4826,0_2px_0_#090503] flex items-center justify-center transition-all active:scale-95"
                title="Mover Quadro para Esquerda"
              >
                <ChevronLeft size={14} strokeWidth={3} />
              </button>
              <button 
                onPointerDown={(e) => e.stopPropagation()} 
                onClick={(e) => { e.stopPropagation(); moveFrame(idx, 'right'); }}
                disabled={idx === framesLength - 1}
                className="absolute right-1 top-1/2 -translate-y-1/2 z-40 w-7 h-9 bg-[#241811] hover:bg-[var(--accent-color)] disabled:opacity-30 text-[#f3e3c6] rounded border-2 border-[#120a06] shadow-[inset_0_0_0_1px_#6e4826,0_2px_0_#090503] flex items-center justify-center transition-all active:scale-95"
                title="Mover Quadro para Direita"
              >
                <ChevronRight size={14} strokeWidth={3} />
              </button>
            </>
          )}

          {frameAudioCount > 0 && (
            <button
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                sound.playClick();
                setCurrentFrame(idx);
                onOpenAudioFx?.();
              }}
              className="absolute bottom-1 left-1 z-40 px-1.5 py-0.5 rounded bg-[#140d08]/90 border border-[#f5c258] text-[#f5c258] text-[8px] font-black flex items-center gap-0.5 shadow"
              title={`${frameAudioCount} áudio(s) neste quadro`}
            >
              <Volume2 size={9} /> {frameAudioCount}
            </button>
          )}
        </div>
      </motion.div>
    </Reorder.Item>
  );
}

export function MiniCanvas({ frame, width, height, isActive }: { frame: any, width: number, height: number, isActive?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    let animationFrameId: number;

    // Real-time rendering for active frame
    if (isActive) {
      const mainCanvas = document.getElementById("main-drawing-canvas") as HTMLCanvasElement | null;
      
      const renderRealTime = () => {
        if (mainCanvas) {
          // Preenche a folha inteira de papel com BRANCO SÓLIDO (#FFFFFF) (Folha 100% Quadrada Branca)
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(mainCanvas, 0, 0, width, height);
        }
        animationFrameId = requestAnimationFrame(renderRealTime);
      };
      
      renderRealTime();
      
      return () => {
        cancelAnimationFrame(animationFrameId);
      };
    }

    // Static rendering for inactive frames
    const imgData = ctx.createImageData(width, height);
    const data = imgData.data;

    // Fill paper sheet with solid WHITE background (Folha de papel 100% quadrada)
    for (let i = 0; i < width * height * 4; i += 4) {
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
      data[i + 3] = 255;
    }

    frame.layers.forEach((layer: any) => {
      if (!layer.visible) return;
      const layerOpacity = layer.opacity ?? 1;
      
      for (let i = 0; i < layer.data.length; i++) {
        const color = layer.data[i];
        if (color && color !== 'transparent') {
          const r = parseInt(color.slice(1, 3), 16);
          const g = parseInt(color.slice(3, 5), 16);
          const b = parseInt(color.slice(5, 7), 16);
          const a = color.length === 9 ? parseInt(color.slice(7, 9), 16) / 255 : 1;
          const finalAlpha = a * layerOpacity;
          
          if (finalAlpha === 1) {
            data[i * 4] = r;
            data[i * 4 + 1] = g;
            data[i * 4 + 2] = b;
            data[i * 4 + 3] = 255;
          } else if (finalAlpha > 0) {
            // Alpha blending formula over current white pixel
            const outA = finalAlpha + (data[i * 4 + 3]/255) * (1 - finalAlpha);
            if (outA > 0) {
              data[i * 4] = Math.round((r * finalAlpha + data[i * 4] * (data[i * 4 + 3]/255) * (1 - finalAlpha)) / outA);
              data[i * 4 + 1] = Math.round((g * finalAlpha + data[i * 4 + 1] * (data[i * 4 + 3]/255) * (1 - finalAlpha)) / outA);
              data[i * 4 + 2] = Math.round((b * finalAlpha + data[i * 4 + 2] * (data[i * 4 + 3]/255) * (1 - finalAlpha)) / outA);
              data[i * 4 + 3] = Math.round(outA * 255);
            }
          }
        }
      }
    });
    
    ctx.putImageData(imgData, 0, 0);

    if (frame.texts) {
      frame.texts.forEach((t: any) => {
        const fontStyle = `${t.italic ? 'italic ' : ''}${t.bold ? 'bold ' : ''}${t.size}px ${t.font}`;
        ctx.font = fontStyle;
        ctx.fillStyle = t.color;
        ctx.textBaseline = 'top';
        ctx.fillText(t.text, t.x, t.y);
      });
    }
  }, [frame, width, height, isActive]);

  return (
    <canvas ref={canvasRef} width={width} height={height} className="w-full h-full object-cover rounded-none bg-white pixelated" />
  );
}


interface DockedTimelineStripProps {
  frames: Frame[];
  setFrames?: (frames: Frame[]) => void;
  currentFrame: number;
  setCurrentFrame: (idx: number) => void;
  addFrame: () => void;
  deleteFrame: (idx: number) => void;
  width: number;
  height: number;
  fps: number;
  setFps: (fps: number) => void;
  onionSkin: boolean;
  setOnionSkin: (onion: boolean) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  audioClips: AnimationAudioClip[];
  onOpenAudioFx: () => void;
  onUndock: () => void;
  onClose: () => void;
}

export const DockedTimelineStrip: React.FC<DockedTimelineStripProps> = ({
  frames,
  setFrames,
  currentFrame,
  setCurrentFrame,
  addFrame,
  deleteFrame,
  width,
  height,
  fps,
  setFps,
  onionSkin,
  setOnionSkin,
  isPlaying,
  onTogglePlay,
  audioClips,
  onOpenAudioFx,
  onUndock,
  onClose,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const swipeActiveRef = useRef(false);
  const swipeMovedRef = useRef(false);
  const swipeStartXRef = useRef(0);
  const swipeStartLeftRef = useRef(0);

  const cloneCurrent = () => {
    if (!setFrames) {
      addFrame();
      return;
    }
    sound.playClick();
    const copy = [...frames];
    const curr = frames[currentFrame];
    copy.splice(currentFrame + 1, 0, {
      id: generateId(),
      layers: curr.layers.map((l: any) => ({ ...l, id: generateId(), data: [...l.data] })),
      texts: curr.texts ? curr.texts.map((t: any) => ({ ...t, id: generateId() })) : undefined,
    });
    setFrames(copy);
    setCurrentFrame(currentFrame + 1);
  };

  const scrollToIdx = (idx: number) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ left: Math.max(0, idx * 58 - el.clientWidth / 2 + 26), behavior: 'smooth' });
  };

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed bottom-[64px] sm:bottom-[74px] landscape:bottom-2 left-1.5 right-1.5 sm:left-4 sm:right-4 landscape:left-16 landscape:right-[138px] z-[48] pixel-floating-panel rounded-lg flex flex-col overflow-hidden pointer-events-auto shadow-[0_10px_30px_rgba(0,0,0,0.8)]"
    >
      {/* Slim Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-1 px-2 py-1 bg-[#362417] border-b border-[#6e4826]">
        <div className="flex items-center gap-1">
          <button
            onClick={() => {
              sound.playClick();
              onTogglePlay();
            }}
            className={`px-2 py-1 rounded border text-[9px] font-black uppercase flex items-center gap-1 transition-all active:scale-95 ${
              isPlaying
                ? 'bg-[#6b2620] border-[#e07a6f] text-[#fff6e3]'
                : 'bg-[#193b27] border-[#4ca66b] text-[#d6fae2]'
            }`}
            title={isPlaying ? 'Pausar animação' : 'Reproduzir animação'}
          >
            {isPlaying ? <Pause size={11} /> : <Play size={11} />}
            <span className="hidden xs:inline">{isPlaying ? 'Pausar' : 'Play'}</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              setCurrentFrame(0);
              scrollRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
            }}
            disabled={currentFrame === 0}
            className="p-1 rounded bg-[#1b120c] border border-[#523722] text-[#f5c258] disabled:opacity-35"
            title="Ir para Início (#1)"
          >
            <ChevronsLeft size={12} />
          </button>

          <span className="px-1.5 py-0.5 rounded bg-[#140d08] border border-[#523722] text-[9px] font-black text-[#f6ead3] whitespace-nowrap">
            Q{currentFrame + 1}/{frames.length}
          </span>

          <button
            onClick={() => {
              sound.playClick();
              const last = Math.max(0, frames.length - 1);
              setCurrentFrame(last);
              scrollRef.current?.scrollTo({ left: scrollRef.current.scrollWidth, behavior: 'smooth' });
            }}
            disabled={currentFrame === frames.length - 1}
            className="p-1 rounded bg-[#1b120c] border border-[#523722] text-[#f5c258] disabled:opacity-35"
            title={`Ir para Fim (#${frames.length})`}
          >
            <ChevronsRight size={12} />
          </button>

          <div className="hidden sm:flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#1b120c] border border-[#523722] text-[9px] font-black text-[#e0a243]">
            <button onClick={() => setFps(Math.max(1, fps - 1))} className="px-1 text-[#d8c29d] hover:text-white">-</button>
            <span>{fps}fps</span>
            <button onClick={() => setFps(Math.min(30, fps + 1))} className="px-1 text-[#d8c29d] hover:text-white">+</button>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => {
              sound.playClick();
              addFrame();
            }}
            className="px-2 py-1 rounded bg-[var(--accent-color)] hover:brightness-110 border border-[#f0c46c] text-[#fff6e3] text-[9px] font-black uppercase flex items-center gap-0.5"
            title="Novo Quadro"
          >
            <Plus size={11} strokeWidth={3} /> Novo
          </button>
          <button
            onClick={cloneCurrent}
            className="p-1 rounded bg-[#2a1d14] hover:bg-[#3d2b1e] border border-[#523722] text-[#f5c258]"
            title="Duplicar quadro atual"
          >
            <Copy size={12} />
          </button>
          {frames.length > 1 && (
            <button
              onClick={() => deleteFrame(currentFrame)}
              className="p-1 rounded bg-[#361614] hover:bg-[#5c201b] border border-[#8c3b32] text-[#f5b4ad]"
              title="Excluir quadro atual"
            >
              <Trash2 size={12} />
            </button>
          )}
          <button
            onClick={() => {
              sound.playClick();
              setOnionSkin(!onionSkin);
            }}
            className={`p-1 rounded border ${
              onionSkin
                ? 'bg-[#193b27] border-[#4ca66b] text-[#d6fae2]'
                : 'bg-[#1b120c] border-[#523722] text-[#9c8262]'
            }`}
            title="Onion Skin (transparência de quadros)"
          >
            <Layers size={12} />
          </button>
          <button
            onClick={() => {
              sound.playClick();
              onOpenAudioFx();
            }}
            className="px-2 py-1 rounded bg-[#2b2016] hover:bg-[#3f2c1c] border border-[#8b5a2b] text-[#f5c258] text-[9px] font-black uppercase flex items-center gap-1"
            title="Abrir Estúdio Áudio FX & Música"
          >
            <Volume2 size={12} />
            <span>FX</span>
            {audioClips.length > 0 && (
              <span className="px-1 rounded bg-[#e09124] text-[#140d08] text-[8px]">
                {audioClips.length}
              </span>
            )}
          </button>
          <button
            onClick={() => {
              sound.playClick();
              onUndock();
            }}
            className="p-1 rounded bg-[#1b120c] hover:bg-[#332318] border border-[#523722] text-[#d8c29d] hover:text-[#fff6e3]"
            title="Soltar como painel flutuante"
          >
            <Maximize2 size={12} />
          </button>
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-1 rounded bg-[#361614] hover:bg-[#5c201b] border border-[#8c3b32] text-[#f5b4ad]"
            title="Fechar Linha do Tempo"
          >
            <X size={12} />
          </button>
        </div>
      </div>

      {/* Swipeable Mini Frames Strip */}
      <div
        ref={scrollRef}
        onPointerDown={(e) => {
          const el = scrollRef.current;
          if (!el) return;
          swipeActiveRef.current = true;
          swipeMovedRef.current = false;
          swipeStartXRef.current = e.clientX;
          swipeStartLeftRef.current = el.scrollLeft;
        }}
        onPointerMove={(e) => {
          if (!swipeActiveRef.current || !scrollRef.current) return;
          const dx = e.clientX - swipeStartXRef.current;
          if (Math.abs(dx) > 5) {
            swipeMovedRef.current = true;
            scrollRef.current.scrollLeft = swipeStartLeftRef.current - dx;
          }
        }}
        onPointerUp={() => {
          swipeActiveRef.current = false;
          setTimeout(() => { swipeMovedRef.current = false; }, 40);
        }}
        onPointerCancel={() => { swipeActiveRef.current = false; }}
        style={{ touchAction: 'pan-x', WebkitOverflowScrolling: 'touch' }}
        className="flex items-center gap-1.5 px-2 py-1.5 overflow-x-auto bg-[#140d08] custom-scrollbar select-none"
      >
        {frames.map((frame, idx) => {
          const isActive = idx === currentFrame;
          const sfxCount = audioClips.filter((c) => c.frameIndex === idx).length;
          return (
            <button
              key={frame.id || idx}
              onClick={() => {
                if (swipeMovedRef.current) return;
                sound.playClick();
                setCurrentFrame(idx);
                scrollToIdx(idx);
              }}
              className={`relative shrink-0 w-12 h-12 rounded border-2 overflow-hidden transition-transform ${
                isActive
                  ? 'border-[var(--accent-color)] ring-1 ring-[#f5c258] scale-105'
                  : 'border-[#523722] opacity-85 hover:opacity-100'
              }`}
              title={`Quadro #${idx + 1}${sfxCount > 0 ? ` (${sfxCount} áudio)` : ''}`}
            >
              <MiniCanvas frame={frame} width={width} height={height} isActive={isActive} />
              <span
                className={`absolute top-0 left-0 px-1 text-[8px] font-black rounded-br ${
                  isActive ? 'bg-[var(--accent-color)] text-[#fff6e3]' : 'bg-[#140d08]/85 text-[#d8c29d]'
                }`}
              >
                {idx + 1}
              </span>
              {sfxCount > 0 && (
                <span className="absolute bottom-0 right-0 px-1 py-0.2 bg-[#140d08]/90 text-[#f5c258] text-[7px] font-black rounded-tl flex items-center gap-0.5">
                  <Volume2 size={8} />
                  {sfxCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Slim Horizontal Frame Scrubber when > 2 frames */}
      {frames.length > 2 && (
        <div className="px-2.5 py-1 bg-[#1b120c] border-t border-[#523722] flex items-center gap-2">
          <span className="text-[8px] font-black text-[#9c8262] uppercase">#1</span>
          <input
            type="range"
            min={0}
            max={frames.length - 1}
            value={currentFrame}
            onChange={(e) => {
              const target = parseInt(e.target.value);
              setCurrentFrame(target);
              scrollToIdx(target);
            }}
            style={{ touchAction: 'none' }}
            className="flex-1 h-1.5 accent-[#e09124] cursor-pointer"
          />
          <span className="text-[8px] font-black text-[#9c8262] uppercase">#{frames.length}</span>
        </div>
      )}
    </div>
  );
};
