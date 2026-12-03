import React, { useRef, useCallback } from 'react';
import { sound } from '../../sound';
import { useTooltip } from '../../contexts/TooltipContext';

interface ToolButtonProps {
  id: string;
  icon: React.ReactNode;
  active?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  color?: string;
  badge?: string;
  className?: string;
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
  badge,
  className = '',
  onPointerDown,
  onPointerMove,
  onPointerUp,
  label,
  shortcutKey,
  tooltip,
  isBlurred,
  isHovered,
  onMouseEnter,
  onMouseLeave,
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

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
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
    },
    [tooltip, label, show, onPointerDown, clearTimer]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      clearTimer();
      hide();
      if (onPointerUp) onPointerUp(e);
    },
    [clearTimer, hide, onPointerUp]
  );

  const handlePointerLeave = useCallback(
    (e: React.PointerEvent) => {
      clearTimer();
      hide();
      if (onMouseLeave) onMouseLeave();
      if (onPointerUp) onPointerUp(e);
    },
    [clearTimer, hide, onPointerUp, onMouseLeave]
  );

  const btnSize = 'calc(44px * var(--ui-scale))';

  return (
    <div
      data-tool-id={id}
      className="flex items-center justify-center flex-shrink-0 relative transition-transform duration-100 ease-out"
      style={{ width: btnSize, height: btnSize }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <button
        ref={btnRef}
        title={label ? (shortcutKey ? `${label} (${shortcutKey})` : label) : undefined}
        onClick={(e) => {
          sound.playClick();
          if (onClick) onClick(e);
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        onPointerCancel={handlePointerLeave}
        className={`flex items-center justify-center rounded-md transition-all duration-100 ease-out transform relative ${
          active
            ? 'bg-[var(--accent-color)] text-[#fff6e3] border-2 border-[#f0c46c] shadow-[inset_2px_2px_0_rgba(255,235,190,0.35),inset_-2px_-2px_0_rgba(0,0,0,0.45),0_3px_0_#0e0805] -translate-y-0.5 z-20'
            : isHovered
            ? 'bg-[var(--bg-element)] text-[#fff6e3] border-2 border-[#d4a359] shadow-[inset_2px_2px_0_rgba(255,224,178,0.2),inset_-2px_-2px_0_rgba(0,0,0,0.4),0_3px_0_#0e0805] -translate-y-0.5 z-30'
            : isBlurred
            ? 'bg-[var(--bg-surface)] text-[var(--text-muted)] border-2 border-[#120a06] shadow-[inset_0_0_0_1px_var(--border-subtle)] opacity-90 hover:opacity-100'
            : 'bg-[var(--bg-surface)] hover:bg-[var(--bg-element)] text-[var(--text-primary)] hover:text-[#fff6e3] border-2 border-[#120a06] shadow-[inset_0_0_0_1px_var(--border-strong),inset_2px_2px_0_rgba(255,224,178,0.08),0_2px_0_#0e0805] hover:-translate-y-0.5'
        } ${className}`}
        style={{
          width: 'calc(40px * var(--ui-scale))',
          height: 'calc(40px * var(--ui-scale))',
          minWidth: 'calc(40px * var(--ui-scale))',
          minHeight: 'calc(40px * var(--ui-scale))',
        }}
      >
        <div
          style={{
            transform: 'scale(calc(1.0 * var(--ui-scale)))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {icon}
        </div>

        {/* Pixel active bar indicator */}
        {active && (
          <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-4 h-1 bg-[#ffe29a] border border-[#120a06] rounded-none" />
        )}

        {/* Color indicator dot */}
        {color && (
          <div
            className="absolute top-1 right-1 w-2.5 h-2.5 border border-black shadow-sm ring-1 ring-white/70"
            style={{ backgroundColor: color }}
          />
        )}

        {/* Pixel size/value badge */}
        {badge && (
          <span className="absolute -bottom-1 -right-1 bg-[#140d08] text-[#f5d799] border border-[#8b5a2b] px-1 py-[1px] text-[7px] font-pixel leading-none shadow-[0_1px_0_#090503] pointer-events-none rounded-[2px]">
            {badge}
          </span>
        )}

        {/* PC Keyboard shortcut */}
        {shortcutKey && (
          <div className="absolute -top-1 -right-1 bg-[#0b0f17]/90 text-amber-300 text-[7px] font-black px-1 border border-amber-400/40 z-20 shadow-md pointer-events-none uppercase hidden lg:block">
            {shortcutKey}
          </div>
        )}
      </button>
    </div>
  );
});
