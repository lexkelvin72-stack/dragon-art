import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Sparkles, Trash2, Plus, GripHorizontal } from 'lucide-react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  settled: boolean;
}

interface SandColorCanvasProps {
  currentColor: string;
  savedColors: string[];
  onSaveColor: (color: string) => void;
  onSelectColor: (color: string) => void;
  onClearColors: () => void;
}

export const SandColorCanvas: React.FC<SandColorCanvasProps> = ({
  currentColor,
  savedColors,
  onSaveColor,
  onSelectColor,
  onClearColors
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animIdRef = useRef<number>(0);
  const [isDraggingOrb, setIsDraggingOrb] = useState(false);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const isMouseDown = useRef(false);
  const [, forceUpdate] = useState(0);

  const spawnSandParticles = useCallback((color: string, dropX?: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = canvas.width;
    const spawnX = dropX !== undefined ? dropX : Math.random() * (width - 40) + 20;

    for (let i = 0; i < 40; i++) {
      particlesRef.current.push({
        x: spawnX + (Math.random() - 0.5) * 30,
        y: 5 + Math.random() * 10,
        vx: (Math.random() - 0.5) * 3,
        vy: 1 + Math.random() * 4,
        size: 2.5 + Math.random() * 2.5,
        color,
        settled: false,
      });
    }
    // Keep max 400 particles
    if (particlesRef.current.length > 400) {
      particlesRef.current = particlesRef.current.slice(-400);
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      const ps = particlesRef.current;
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];

        if (!p.settled) {
          p.vy += 0.22;
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.98;

          // Bounce off walls
          if (p.x < p.size) { p.x = p.size; p.vx *= -0.4; }
          if (p.x > W - p.size) { p.x = W - p.size; p.vx *= -0.4; }

          const floorY = H - p.size - 2;

          // Check collision with other settled particles
          let settledOnParticle = false;
          for (let j = 0; j < ps.length; j++) {
            if (i === j || !ps[j].settled) continue;
            const dx = p.x - ps[j].x;
            const dy = p.y - ps[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const minDist = p.size + ps[j].size;
            if (dist < minDist && p.vy > 0 && p.y < ps[j].y) {
              p.y = ps[j].y - minDist * 0.7;
              p.settled = true;
              p.vx = 0;
              p.vy = 0;
              settledOnParticle = true;
              break;
            }
          }

          if (!settledOnParticle && p.y >= floorY) {
            p.y = floorY;
            p.settled = true;
            p.vx = 0;
            p.vy = 0;
          }
        }

        // Draw
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = p.settled ? 2 : 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      animIdRef.current = requestAnimationFrame(render);
    };

    animIdRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animIdRef.current);
  }, []);

  const handlePointerDownOrb = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    isMouseDown.current = true;
    setIsDraggingOrb(true);
    setDragPos({ x: e.clientX, y: e.clientY });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (isMouseDown.current) {
      setDragPos({ x: e.clientX, y: e.clientY });
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (isMouseDown.current) {
      isMouseDown.current = false;
      setIsDraggingOrb(false);

      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        const dropX = ((e.clientX - rect.left) / rect.width) * canvas.width;
        onSaveColor(currentColor);
        spawnSandParticles(currentColor, Math.max(10, Math.min(canvas.width - 10, dropX)));
      } else {
        onSaveColor(currentColor);
        spawnSandParticles(currentColor);
      }
      setDragPos(null);
      forceUpdate(n => n + 1);
    }
  };

  return (
    <div
      className="flex flex-col gap-3 relative overflow-visible select-none"
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-black text-white/50 uppercase tracking-widest">Cores Salvas</span>
        </div>
        {savedColors.length > 0 && (
          <button
            onClick={onClearColors}
            className="text-[9px] font-bold text-gray-500 hover:text-red-400 uppercase tracking-widest transition-colors flex items-center gap-1"
          >
            <Trash2 size={10} /> Limpar
          </button>
        )}
      </div>

      {/* Drag Orb + Save Button */}
      <div className="flex items-center gap-2.5 bg-white/5 p-2 rounded-xl border border-white/5">
        <div
          className="relative w-8 h-8 rounded-lg border-2 border-white/30 shadow-lg cursor-grab active:cursor-grabbing hover:scale-110 transition-transform flex items-center justify-center shrink-0"
          style={{ backgroundColor: currentColor }}
          onPointerDown={handlePointerDownOrb}
          title="Segure e arraste até o pote de areia"
        >
          <GripHorizontal size={12} className="text-white drop-shadow-md opacity-70" />
        </div>

        <div className="flex flex-col flex-1 min-w-0">
          <span className="text-[9px] font-bold text-gray-400 truncate">Arraste ou clique salvar</span>
          <span className="text-[8px] text-gray-600 font-mono font-bold uppercase">{currentColor}</span>
        </div>

        <button
          onClick={() => {
            onSaveColor(currentColor);
            spawnSandParticles(currentColor);
            forceUpdate(n => n + 1);
          }}
          className="px-2.5 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-lg text-[9px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-md shadow-blue-600/30 transition-all active:scale-95 shrink-0"
        >
          <Plus size={12} /> Salvar
        </button>
      </div>

      {/* Sand Physics Canvas */}
      <div className="relative w-full h-28 bg-[#0c0c14] rounded-xl border border-white/10 overflow-hidden shadow-inner">
        <canvas
          ref={canvasRef}
          width={300}
          height={112}
          className="absolute inset-0 w-full h-full pointer-events-none z-10"
        />

        {savedColors.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center z-0">
            <span className="text-[9px] text-gray-600 font-bold uppercase tracking-widest text-center px-4">
              Arraste a cor aqui ↑<br/>As cores caem como areia!
            </span>
          </div>
        )}
      </div>

      {/* Grid of Saved Colors (clickable) */}
      {savedColors.length > 0 && (
        <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto hide-scrollbar">
          {savedColors.map((col, idx) => (
            <button
              key={`saved-${idx}-${col}`}
              onClick={() => onSelectColor(col)}
              className={`w-7 h-7 rounded-lg border-2 transition-all hover:scale-110 active:scale-90 shadow-sm ${
                currentColor.toLowerCase() === col.toLowerCase()
                  ? 'border-white scale-105 shadow-white/20'
                  : 'border-white/15 hover:border-white/40'
              }`}
              style={{ backgroundColor: col }}
              title={col.toUpperCase()}
            />
          ))}
        </div>
      )}

      {/* Floating Drag Orb */}
      {isDraggingOrb && dragPos && (
        <div
          className="fixed z-[9999] pointer-events-none"
          style={{
            left: dragPos.x,
            top: dragPos.y,
            transform: 'translate(-50%, -50%)',
          }}
        >
          <div
            className="w-9 h-9 rounded-full border-2 border-white/60 shadow-2xl animate-pulse"
            style={{
              backgroundColor: currentColor,
              boxShadow: `0 0 20px ${currentColor}80, 0 8px 30px rgba(0,0,0,0.6)`,
            }}
          />
        </div>
      )}
    </div>
  );
};
