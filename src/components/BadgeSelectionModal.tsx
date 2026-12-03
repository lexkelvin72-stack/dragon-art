import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, Crown } from 'lucide-react';
import { BADGES } from '../data/badges';

interface BadgeSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (badgeId: string) => void;
  currentBadge?: string;
  isPro?: boolean;
}

export default function BadgeSelectionModal({ isOpen, onClose, onSelect, currentBadge }: BadgeSelectionModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[6500] flex items-center justify-center p-4 bg-black/85">
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 16 }}
            className="pixel-floating-panel rounded-lg max-w-2xl w-full relative overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b-2 border-[#523722] flex items-center justify-between bg-[#362417]">
              <div>
                <h2 className="font-pixel text-base text-[#f6ead3] uppercase tracking-wider flex items-center gap-2.5">
                  Seus Selos <Crown className="text-[#f5c258]" size={20} />
                </h2>
                <p className="text-[#cbb292] text-xs font-medium mt-0.5">Todos os selos estão liberados gratuitamente para seu perfil</p>
              </div>
              <button 
                onClick={onClose}
                className="p-2 bg-[#1b120c] hover:bg-[#5c201b] text-[#d8c29d] hover:text-[#fff6e3] rounded-md transition-all border border-[#523722]"
              >
                <X size={18} />
              </button>
            </div>

            {/* Grid */}
            <div className="p-6 max-h-[60vh] overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                {BADGES.map((badge) => {
                  const isSelected = currentBadge === badge.id;

                  return (
                    <motion.button
                      key={badge.id}
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => onSelect(badge.id)}
                      className={`relative p-4 rounded-md border-2 transition-all text-left flex flex-col items-center gap-2.5 ${
                        isSelected 
                          ? 'border-[#f0c46c] bg-[#3b2819]' 
                          : 'border-[#523722] bg-[#1b120c] hover:border-[#8b5a2b]'
                      }`}
                    >
                      <div className="relative w-14 h-14 flex items-center justify-center">
                        <img 
                          src={badge.image} 
                          alt={badge.label} 
                          className="w-12 h-12 object-contain relative z-10 image-pixelated"
                        />
                      </div>

                      <div className="text-center">
                        <span className={`text-xs font-black uppercase tracking-wider ${isSelected ? 'text-[#f5c258]' : 'text-[#e8d5b7]'}`}>
                          {badge.label}
                        </span>
                      </div>

                      {isSelected && (
                        <div className="absolute top-2 right-2 bg-[#c9721c] border border-[#f0c46c] p-1 rounded">
                          <Check size={12} className="text-[#140d08]" strokeWidth={3} />
                        </div>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-[#140d08] border-t-2 border-[#523722] flex justify-center">
              <button 
                onClick={onClose}
                className="px-10 py-3 bg-[var(--accent-color)] border-2 border-[#f0c46c] text-[#fff6e3] font-black uppercase text-xs tracking-widest rounded-md hover:brightness-110 transition-all active:scale-95 shadow-[0_3px_0_#090503]"
              >
                Confirmar Selo
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
