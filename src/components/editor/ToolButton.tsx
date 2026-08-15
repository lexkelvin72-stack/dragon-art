import React, { useRef, useCallback } from 'react';
import { sound } from '../../sound';
import { useTooltip } from '../../contexts/TooltipContext';

interface ToolButtonProps {
  id: string;
  icon: React.ReactNode;
  active?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  color?: string;
  onPointerDown?: (e: React.PointerEvent) => void;
  onPointerMove?: (e: React.PointerEvent) => void;
  onPointerUp?: (e: React.PointerEvent) => void;
  label?: string;
  shortcutKey?: string;
  tooltip?: string;
  isBlurred?: boolean;
  isHovered?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

export const ToolButton: React.FC<ToolButtonProps> = React.memo(({ 
  id, 
  icon, 
  active, 
  onClick, 
  color, 
  onPointerDown, 
  onPointerMove, 
  onPointerUp, 
  label, 
  shortcutKey,
  tooltip,
  isBlurred,
  isHovered,
  onMouseEnter,
  onMouseLeave
}) => {
  const { show, hide } = useTooltip();
  const tooltipTimer = useRef<NodeJS.Timeout | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  const clearTimer = useCallback(() => {
    if (tooltipTimer.current) {
      clearTimeout(tooltipTimer.current);
      tooltipTimer.current = null;
    }
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    clearTimer();
    if (tooltip && label) {
      tooltipTimer.current = setTimeout(() => {
        tooltipTimer.current = null;
        if (btnRef.current) {
          const rect = btnRef.current.getBoundingClientRect();
          show(label, tooltip, rect);
        }
      }, 700);
    }
    if (onPointerDown) onPointerDown(e);
  }, [tooltip, label, show, onPointerDown, clearTimer]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    clearTimer();
    hide(); // Auto-dismiss tooltip when finger lifts
    if (onPointerUp) onPointerUp(e);
  }, [clearTimer, hide, onPointerUp]);

  const handlePointerLeave = useCallback((e: React.PointerEvent) => {
    clearTimer();
    hide();
    if (onMouseLeave) onMouseLeave();
    if (onPointerUp) onPointerUp(e);
  }, [clearTimer, hide, onPointerUp, onMouseLeave]);

  const btnSize = 'calc(44px * var(--ui-scale))';

  return (
    <div 
      className="flex items-center justify-center flex-shrink-0 relative transition-transform duration-300 ease-out" 
      style={{ width: btnSize, height: btnSize }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <button 
        ref={btnRef}
        onClick={(e) => { sound.playClick(); if (onClick) onClick(e); }}
        onPointerDown={handlePointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        onPointerCancel={handlePointerLeave}
        className={`flex items-center justify-center rounded-2xl transition-all duration-300 ease-out transform ${
          active 
            ? 'bg-gradient-to-tr from-[var(--accent-color)] to-[var(--bg-element)] text-white shadow-[0_0_20px_var(--accent-color)] scale-110 -translate-y-1.5 border-2 border-white/50 ring-2 ring-[var(--accent-color)]/60 z-20' 
            : isHovered
              ? 'bg-[#222232] text-white shadow-[0_8px_25px_rgba(0,0,0,0.6)] scale-115 -translate-y-1.5 border border-white/30 z-30'
              : 'bg-[#181824]/80 hover:bg-[#222232] text-white/80 hover:text-white border border-white/15 shadow-[0_4px_16px_rgba(0,0,0,0.4)] backdrop-blur-md hover:scale-110 hover:-translate-y-1'
        } relative`}
        style={{ 
          width: 'calc(42px * var(--ui-scale))', 
          height: 'calc(42px * var(--ui-scale))',
          minWidth: 'calc(42px * var(--ui-scale))',
          minHeight: 'calc(42px * var(--ui-scale))'
        }}
      >
        <div style={{ transform: 'scale(calc(1.05 * var(--ui-scale)))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {icon}
        </div>
        {color && <div className="absolute top-1 right-1 w-3 h-3 rounded-full border border-black/80 shadow-md ring-1 ring-white/50" style={{ backgroundColor: color }} />}
        {shortcutKey && (
          <div className="absolute -top-1 -right-1 bg-black/80 text-amber-300 text-[8px] font-black px-1 rounded border border-amber-400/40 z-20 shadow-md pointer-events-none uppercase hidden lg:block">
            {shortcutKey}
          </div>
        )}
      </button>
    </div>
  );
});
