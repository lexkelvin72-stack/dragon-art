import React, { useState } from 'react';
import { X, Check, PaintBucket, Eraser, Sparkles } from 'lucide-react';
import { VoxelTextureDef } from './voxelTypes';
import { sound } from '../sound';

interface BlockTexturePainterModalProps {
  isOpen: boolean;
  onClose: () => void;
  palette: string[];
  initialColor: string;
  onSaveTexture: (tex: VoxelTextureDef) => void;
}

const TEX_SIZE = 8;

function makeStamp(kind: 'brick' | 'wood' | 'window' | 'rune'): string[] {
  const arr = new Array(TEX_SIZE * TEX_SIZE).fill('#7c4d2b');
  if (kind === 'brick') {
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const mortar = y === 3 || y === 7 || (y < 3 && (x === 3 || x === 7)) || (y > 3 && y < 7 && (x === 1 || x === 5));
        arr[y * 8 + x] = mortar ? '#cbd5e1' : (x + y) % 2 === 0 ? '#b91c1c' : '#991b1b';
      }
    }
  } else if (kind === 'wood') {
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        arr[y * 8 + x] = y === 0 || y === 4 ? '#59361e' : (x + y) % 3 === 0 ? '#b57b24' : '#8b5a2b';
      }
    }
  } else if (kind === 'window') {
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const frame = x === 0 || x === 7 || y === 0 || y === 7 || x === 3 || y === 3;
        arr[y * 8 + x] = frame ? '#5c3a21' : x < 3 && y < 3 ? '#e0f2fe' : '#38bdf8';
      }
    }
  } else {
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const edge = x === 0 || x === 7 || y === 0 || y === 7;
        const glow = (x >= 2 && x <= 5 && (y === 2 || y === 5)) || (x === 3 && y >= 2 && y <= 5) || (x === 4 && y >= 2 && y <= 5);
        arr[y * 8 + x] = edge ? '#334155' : glow ? '#f5c258' : '#1e293b';
      }
    }
  }
  return arr;
}

export const BlockTexturePainterModal: React.FC<BlockTexturePainterModalProps> = ({
  isOpen,
  onClose,
  palette,
  initialColor,
  onSaveTexture,
}) => {
  const [name, setName] = useState('Textura Personalizada');
  const [brushColor, setBrushColor] = useState(initialColor || '#f5c258');
  const [pixels, setPixels] = useState<string[]>(() => makeStamp('brick'));
  const [painting, setPainting] = useState(false);

  if (!isOpen) return null;

  const paintAt = (idx: number) => {
    setPixels((prev) => {
      if (prev[idx] === brushColor) return prev;
      const next = [...prev];
      next[idx] = brushColor;
      return next;
    });
  };

  const fillAll = () => {
    sound.playClick();
    setPixels(new Array(TEX_SIZE * TEX_SIZE).fill(brushColor));
  };

  return (
    <div
      className="fixed inset-0 z-[2200] bg-black/80 flex items-center justify-center p-3"
      onPointerUp={() => setPainting(false)}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="pixel-floating-panel w-full max-w-md rounded-lg p-4 flex flex-col gap-3 text-[#f6ead3] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b-2 border-[#523722] pb-2">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-[#f5c258]" />
            <span className="font-pixel text-[10px] uppercase text-[#f5c258]">
              Desenhar Textura do Bloco (8×8)
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 bg-[#1b120c] border border-[#523722] rounded text-[#d8c29d]"
          >
            <X size={16} />
          </button>
        </div>

        {/* Name + Presets */}
        <div className="flex flex-wrap items-center gap-1.5">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 min-w-[140px] px-2.5 py-1.5 rounded bg-[#140d08] border border-[#523722] text-xs font-bold text-[#f6ead3] outline-none focus:border-[#f5c258]"
            placeholder="Nome da textura..."
          />
          {[
            { id: 'brick', label: 'Tijolo' },
            { id: 'wood', label: 'Madeira' },
            { id: 'window', label: 'Janela' },
            { id: 'rune', label: 'Runa' },
          ].map((s) => (
            <button
              key={s.id}
              onClick={() => {
                sound.playClick();
                setPixels(makeStamp(s.id as any));
              }}
              className="px-2 py-1.5 rounded bg-[#241811] hover:bg-[#362417] border border-[#523722] text-[9px] font-black uppercase text-[#f5c258]"
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* 8x8 Draw Grid + Preview */}
        <div className="flex items-center justify-center gap-4">
          <div
            onPointerLeave={() => setPainting(false)}
            className="grid grid-cols-8 gap-0.5 p-2 rounded-md bg-[#140d08] border-2 border-[#6e4826] touch-none select-none"
          >
            {pixels.map((hex, i) => (
              <div
                key={i}
                onPointerDown={() => {
                  setPainting(true);
                  paintAt(i);
                }}
                onPointerEnter={() => {
                  if (painting) paintAt(i);
                }}
                style={{ backgroundColor: hex }}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-[2px] border border-black/30 cursor-crosshair"
              />
            ))}
          </div>

          <div className="flex flex-col items-center gap-2">
            <span className="text-[9px] font-black uppercase text-[#9c8262]">Bloco</span>
            <div className="w-16 h-16 grid grid-cols-8 rounded border-2 border-[#f5c258] overflow-hidden shadow-lg">
              {pixels.map((hex, i) => (
                <div key={i} style={{ backgroundColor: hex }} />
              ))}
            </div>
            <button
              onClick={fillAll}
              className="px-2 py-1 rounded bg-[#241811] border border-[#523722] text-[9px] font-black uppercase text-[#d8c29d] flex items-center gap-1"
            >
              <PaintBucket size={11} /> Balde
            </button>
            <button
              onClick={() => setBrushColor('#ffffff')}
              className="px-2 py-1 rounded bg-[#241811] border border-[#523722] text-[9px] font-black uppercase text-[#d8c29d] flex items-center gap-1"
            >
              <Eraser size={11} /> Branco
            </button>
          </div>
        </div>

        {/* Palette */}
        <div className="grid grid-cols-12 gap-1 bg-[#140d08] p-2 rounded border border-[#523722]">
          {palette.slice(0, 36).map((hex) => (
            <button
              key={hex}
              onClick={() => setBrushColor(hex)}
              style={{ backgroundColor: hex }}
              className={`h-5 rounded-sm border ${
                brushColor.toLowerCase() === hex.toLowerCase()
                  ? 'border-white scale-110 ring-1 ring-[#f5c258]'
                  : 'border-black/60'
              }`}
            />
          ))}
        </div>

        <button
          onClick={() => {
            sound.playClick();
            onSaveTexture({
              id: `tex_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
              name: name.trim() || 'Textura Bloco',
              size: TEX_SIZE,
              pixels,
            });
            onClose();
          }}
          className="w-full py-2.5 rounded-md bg-[var(--accent-color)] hover:brightness-110 border-2 border-[#f0c46c] text-[#fff6e3] text-xs font-black uppercase flex items-center justify-center gap-2 shadow-[0_3px_0_#090503]"
        >
          <Check size={16} /> Aplicar Textura nos Blocos
        </button>
      </div>
    </div>
  );
};
