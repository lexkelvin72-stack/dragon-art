import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check } from 'lucide-react';
import { AVATARS } from '../data/avatars';

interface AvatarSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (avatarUrl: string) => void;
  currentAvatar?: string;
}

export default function AvatarSelectionModal({ isOpen, onClose, onSelect, currentAvatar }: AvatarSelectionModalProps) {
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
                <h2 className="font-pixel text-base text-[#f6ead3] uppercase tracking-wider">Escolha seu Avatar</h2>
                <p className="text-[#cbb292] text-xs font-medium mt-0.5">Selecione uma identidade visual para sua conta</p>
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
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-3.5">
                {AVATARS.map((avatar, index) => {
                  const isSelected = currentAvatar === avatar;
                  return (
                    <motion.button
                      key={index}
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => onSelect(avatar)}
                      className={`relative aspect-square rounded-md overflow-hidden border-2 transition-all group ${
                        isSelected 
                          ? 'border-[#f0c46c] ring-2 ring-[#f5c258]' 
                          : 'border-[#523722] hover:border-[#8b5a2b]'
                      }`}
                    >
                      <img 
                        src={avatar} 
                        alt={`Avatar ${index + 1}`} 
                        className="w-full h-full object-cover"
                      />
                      <div className={`absolute inset-0 bg-[#140d08]/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center ${isSelected ? 'opacity-100' : ''}`}>
                        {isSelected && (
                          <div className="bg-[#c9721c] border border-[#f0c46c] p-1.5 rounded shadow-md">
                            <Check size={16} className="text-[#140d08]" strokeWidth={3} />
                          </div>
                        )}
                      </div>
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
                Confirmar Seleção
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
