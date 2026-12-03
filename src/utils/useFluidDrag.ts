import { useCallback, useEffect, useRef, useState } from 'react';
import type React from 'react';

export interface FluidDragPosition {
  x: number;
  y: number;
}

interface UseFluidDragOptions {
  initialPos?: FluidDragPosition;
  /** Sync external position changes (e.g., switching panel tabs or resetting) */
  syncKey?: string | number;
  /** Minimum pixels of movement before starting drag (0 for dedicated header handles, 4 for button HUDs) */
  threshold?: number;
  /** Safe margin from screen edges so the panel never goes off-screen (default keeps handle visible) */
  keepHeaderVisibleMargin?: number;
  /** Callback when drag ends */
  onDragEnd?: (pos: FluidDragPosition) => void;
}

/**
 * Zero-lag direct-DOM GPU pointer drag hook (`translate3d`).
 * Bypasses React re-renders and CSS transitions during movement for instant 60/120fps feel on mobile & desktop.
 */
export function useFluidDrag<T extends HTMLElement = HTMLDivElement>(
  options: UseFluidDragOptions = {}
) {
  const {
    initialPos = { x: 0, y: 0 },
    syncKey,
    threshold = 0,
    keepHeaderVisibleMargin = 44,
    onDragEnd,
  } = options;

  const panelRef = useRef<T | null>(null);
  const posRef = useRef<FluidDragPosition>({ ...initialPos });
  const dragStateRef = useRef<{
    active: boolean;
    started: boolean;
    pointerId: number;
    startClientX: number;
    startClientY: number;
    originX: number;
    originY: number;
    baseRect: DOMRect | null;
    handleEl: HTMLElement | null;
  } | null>(null);

  const [isDragging, setIsDragging] = useState(false);

  const applyTransform = useCallback((x: number, y: number) => {
    const el = panelRef.current;
    if (!el) return;
    el.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
  }, []);

  // Re-sync when panel/tab or initialPos changes (unless actively dragging)
  useEffect(() => {
    if (dragStateRef.current?.active) return;
    posRef.current = { x: initialPos.x || 0, y: initialPos.y || 0 };
    applyTransform(posRef.current.x, posRef.current.y);
  }, [syncKey, initialPos.x, initialPos.y, applyTransform]);

  const clampDelta = useCallback(
    (nx: number, ny: number, baseRect: DOMRect | null, originX: number, originY: number) => {
      if (!baseRect || typeof window === 'undefined') return { x: nx, y: ny };
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      // Unshifted natural viewport rect (before originX/originY)
      const natLeft = baseRect.left - originX;
      const natRight = baseRect.right - originX;
      const natTop = baseRect.top - originY;
      const natBottom = baseRect.bottom - originY;

      const minX = keepHeaderVisibleMargin - natRight;
      const maxX = vw - keepHeaderVisibleMargin - natLeft;
      const minY = 6 - natTop;
      const maxY = vh - keepHeaderVisibleMargin - natTop;

      return {
        x: Math.max(minX, Math.min(maxX, nx)),
        y: Math.max(minY, Math.min(maxY, ny)),
      };
    },
    [keepHeaderVisibleMargin]
  );

  const startDrag = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      // Ignore secondary mouse buttons
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      // Never hijack form controls (sliders, inputs, selects) even with threshold > 0
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, select, textarea, option, [data-no-drag="true"]')) {
        return;
      }
      if (threshold === 0 && target?.closest('button, a')) {
        return;
      }

      const el = panelRef.current;
      if (!el) return;

      const handleEl = e.currentTarget as HTMLElement;
      dragStateRef.current = {
        active: true,
        started: threshold === 0,
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        originX: posRef.current.x,
        originY: posRef.current.y,
        baseRect: el.getBoundingClientRect(),
        handleEl,
      };

      if (threshold === 0) {
        e.preventDefault();
        try {
          handleEl.setPointerCapture(e.pointerId);
        } catch {}
        el.style.willChange = 'transform';
        setIsDragging(true);
      }

      const handleMove = (ev: PointerEvent) => {
        const st = dragStateRef.current;
        if (!st || !st.active || ev.pointerId !== st.pointerId) return;

        const dx = ev.clientX - st.startClientX;
        const dy = ev.clientY - st.startClientY;

        if (!st.started) {
          if (Math.hypot(dx, dy) < threshold) return;
          st.started = true;
          try {
            st.handleEl?.setPointerCapture(ev.pointerId);
          } catch {}
          if (panelRef.current) panelRef.current.style.willChange = 'transform';
          setIsDragging(true);
        }

        if (ev.cancelable) ev.preventDefault();
        const clamped = clampDelta(
          st.originX + dx,
          st.originY + dy,
          st.baseRect,
          st.originX,
          st.originY
        );
        posRef.current = clamped;
        applyTransform(clamped.x, clamped.y);
      };

      const handleUp = (ev: PointerEvent) => {
        const st = dragStateRef.current;
        if (!st || ev.pointerId !== st.pointerId) return;
        const wasStarted = st.started;
        try {
          if (st.handleEl?.hasPointerCapture(ev.pointerId)) {
            st.handleEl.releasePointerCapture(ev.pointerId);
          }
        } catch {}
        dragStateRef.current = null;
        window.removeEventListener('pointermove', handleMove);
        window.removeEventListener('pointerup', handleUp);
        window.removeEventListener('pointercancel', handleUp);

        if (panelRef.current) {
          panelRef.current.style.willChange = 'auto';
        }
        if (wasStarted) {
          setIsDragging(false);
          onDragEnd?.({ ...posRef.current });
          // Eat the trailing click on threshold > 0 drags so releasing after moving doesn't trigger a button
          if (threshold > 0) {
            const suppressClick = (ce: MouseEvent) => {
              ce.stopPropagation();
              ce.preventDefault();
            };
            window.addEventListener('click', suppressClick, { capture: true, once: true });
            setTimeout(() => window.removeEventListener('click', suppressClick, true), 80);
          }
        }
      };

      window.addEventListener('pointermove', handleMove, { passive: false });
      window.addEventListener('pointerup', handleUp);
      window.addEventListener('pointercancel', handleUp);
    },
    [threshold, clampDelta, applyTransform, onDragEnd]
  );

  const resetPosition = useCallback(() => {
    posRef.current = { x: 0, y: 0 };
    applyTransform(0, 0);
    onDragEnd?.({ x: 0, y: 0 });
  }, [applyTransform, onDragEnd]);

  return {
    panelRef,
    isDragging,
    startDrag,
    resetPosition,
    posRef,
  };
}
