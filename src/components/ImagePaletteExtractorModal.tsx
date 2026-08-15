import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Image as ImageIcon, X, Palette, Check, Upload } from 'lucide-react';
import { sound } from '../sound';

interface ImagePaletteExtractorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSavePalette: (paletteName: string, colors: string[]) => void;
  onSelectColor: (color: string) => void;
}

export const ImagePaletteExtractorModal: React.FC<ImagePaletteExtractorModalProps> = ({
  isOpen,
  onClose,
  onSavePalette,
  onSelectColor,
}) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [extractedColors, setExtractedColors] = useState<string[]>([]);
  const [colorCount, setColorCount] = useState<number>(16);
  const [paletteName, setPaletteName] = useState<string>('Minha Paleta Extraída');
  const [copiedColor, setCopiedColor] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    sound.playClick();
    const reader = new FileReader();
    reader.onload = (event) => {
      const src = event.target?.result as string;
      setImagePreview(src);
      extractColorsFromImage(src, colorCount);
    };
    reader.readAsDataURL(file);
  };

  const extractColorsFromImage = (imgSrc: string, count: number) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Downscale to 100x100 for fast sampling
      canvas.width = 100;
      canvas.height = 100;
      ctx.drawImage(img, 0, 0, 100, 100);

      const imageData = ctx.getImageData(0, 0, 100, 100).data;
      const colorCounts: Record<string, number> = {};

      for (let i = 0; i < imageData.length; i += 4) {
        const r = imageData[i];
        const g = imageData[i + 1];
        const b = imageData[i + 2];
        const a = imageData[i + 3];

        // Skip transparent pixels
        if (a < 128) continue;

        // Quantize RGB to 32-step buckets to group similar shades
        const qr = Math.round(r / 24) * 24;
        const qg = Math.round(g / 24) * 24;
        const qb = Math.round(b / 24) * 24;

        const hex = '#' + [qr, qg, qb].map(x => {
          const clamped = Math.max(0, Math.min(255, x));
          const h = clamped.toString(16);
          return h.length === 1 ? '0' + h : h;
        }).join('');

        colorCounts[hex] = (colorCounts[hex] || 0) + 1;
      }

      // Sort colors by frequency and slice to target count
      const sortedColors = Object.entries(colorCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, count)
        .map(([hex]) => hex);

      setExtractedColors(sortedColors);
    };
    img.src = imgSrc;
  };

  const handleColorCountChange = (count: number) => {
    setColorCount(count);
    sound.playClick();
    if (imagePreview) {
      extractColorsFromImage(imagePreview, count);
    }
  };

  const handleSave = () => {
    if (extractedColors.length === 0) return;
    sound.playClick();
    onSavePalette(paletteName || 'Paleta Extraída', extractedColors);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 800);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[7000] flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="w-full max-w-xl bg-[#14141e] rounded-[32px] border border-white/15 shadow-[0_0_60px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="p-5 border-b border-white/10 flex items-center justify-between bg-black/40">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-white/10 text-white rounded-2xl font-black border border-white/15 shadow-md">
                <Palette size={20} />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase text-white/50 tracking-widest block">
                  FERRAMENTA AVANÇADA
                </span>
                <h3 className="text-lg font-black text-white uppercase tracking-tight">
                  Extrator de Paleta por Foto
                </h3>
              </div>
            </div>
            <button
              onClick={() => { sound.playClick(); onClose(); }}
              className="p-2.5 bg-white/5 hover:bg-red-500/20 hover:text-red-400 text-white/70 rounded-2xl border border-white/10 transition-all active:scale-95"
            >
              <X size={18} />
            </button>
          </div>

          {/* Body */}
          <div className="p-5 overflow-y-auto space-y-5 custom-scrollbar flex-1">
            {/* Upload Area */}
            {!imagePreview ? (
              <label className="border-2 border-dashed border-white/20 hover:border-white/40 bg-white/5 hover:bg-white/10 rounded-3xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all group">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <div className="p-4 bg-white/10 text-white rounded-2xl border border-white/20 shadow-xl group-hover:scale-110 transition-transform mb-3">
                  <Upload size={28} />
                </div>
                <span className="text-sm font-black text-white uppercase tracking-wider block">
                  Selecione ou Arraste uma Foto
                </span>
                <span className="text-xs text-white/50 font-bold mt-1">
                  PNG, JPG ou WEBP de qualquer dimensão
                </span>
              </label>
            ) : (
              <div className="space-y-4">
                {/* Image Preview & Change Button */}
                <div className="relative rounded-2xl overflow-hidden border border-white/10 max-h-48 bg-black/60 flex items-center justify-center">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="max-h-48 object-contain"
                  />
                  <label className="absolute bottom-2 right-2 px-3 py-1.5 bg-black/80 hover:bg-white/20 text-white text-xs font-bold rounded-xl border border-white/20 cursor-pointer transition-all">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    Trocar Foto
                  </label>
                </div>

                {/* Color Count Selector */}
                <div className="flex items-center justify-between bg-black/30 p-3 rounded-2xl border border-white/5">
                  <span className="text-xs font-bold text-white/70 uppercase">
                    Quantidade de Cores:
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[8, 16, 24, 32].map((num) => (
                      <button
                        key={num}
                        onClick={() => handleColorCountChange(num)}
                        className={`px-3 py-1 rounded-xl text-xs font-black transition-all border ${
                          colorCount === num
                            ? 'bg-white/20 text-white border-white/40 shadow-md'
                            : 'bg-white/5 text-white/60 border-white/5 hover:bg-white/10'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Extracted Swatches */}
                <div>
                  <span className="text-[10px] font-black uppercase text-white/50 tracking-widest block mb-2">
                    CORES EXTRAÍDAS DA FOTO ({extractedColors.length})
                  </span>
                  <div className="grid grid-cols-8 sm:grid-cols-8 gap-2 p-3 bg-black/40 rounded-2xl border border-white/10">
                    {extractedColors.map((hex, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          onSelectColor(hex);
                          setCopiedColor(hex);
                          sound.playColorSound();
                          setTimeout(() => setCopiedColor(null), 1200);
                        }}
                        className="group relative aspect-square rounded-xl border border-black/40 shadow-lg hover:scale-110 transition-transform cursor-pointer"
                        style={{ backgroundColor: hex }}
                        title={`Selecionar ${hex.toUpperCase()}`}
                      >
                        {copiedColor === hex && (
                          <div className="absolute inset-0 bg-black/60 rounded-xl flex items-center justify-center text-white">
                            <Check size={12} strokeWidth={3} />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Palette Name Input */}
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-white/50 tracking-wider block">
                    Nome da Paleta
                  </label>
                  <input
                    type="text"
                    value={paletteName}
                    onChange={(e) => setPaletteName(e.target.value)}
                    placeholder="Ex: Minha Paleta do Pôr do Sol"
                    className="w-full px-4 py-2.5 bg-black/50 border border-white/10 rounded-2xl text-white text-xs font-bold focus:border-white/30 focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          {imagePreview && (
            <div className="p-4 border-t border-white/10 bg-black/50 flex items-center justify-between gap-3">
              <span className="text-xs text-white/50 font-medium">
                Clique nas cores para pintar imediatamente
              </span>
              <button
                onClick={handleSave}
                disabled={extractedColors.length === 0}
                className="px-5 py-3 bg-white/10 hover:bg-white/20 active:scale-95 text-white border border-white/20 font-black text-xs uppercase tracking-wider rounded-2xl shadow-xl transition-all flex items-center gap-2 cursor-pointer"
              >
                {savedSuccess ? (
                  <>
                    <Check size={16} />
                    <span>Salva!</span>
                  </>
                ) : (
                  <>
                    <Palette size={16} />
                    <span>Salvar Paleta no App</span>
                  </>
                )}
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
