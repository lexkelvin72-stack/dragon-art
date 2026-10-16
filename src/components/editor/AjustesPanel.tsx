import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Settings, X, Download, BookOpen, Maximize, Image as ImageIcon, 
  Volume2, Monitor, Layout, Paintbrush, ChevronLeft, ChevronRight, 
  Eye, EyeOff, Trash2, MousePointer2, Grid3X3, Circle, Square, 
  Lock, Unlock, FlipHorizontal, FlipVertical, ZoomIn, Keyboard, RotateCcw,
  MonitorUp, Laptop, Sparkles, Sliders, Smartphone, Wand2
} from 'lucide-react';

interface AjustesPanelProps {
  setActivePanel: (p: string | null) => void;
  setShowExportModal: (v: boolean) => void;
  setShowTutorials: (v: boolean) => void;
  resizeInput: { w: number, h: number };
  setResizeInput: (v: { w: number, h: number }) => void;
  applyResize: (w: number, h: number) => void;
  appBackground: string;
  setAppBackground: (v: string) => void;
  bgBlur: number;
  setBgBlur: (v: number) => void;
  bgBrightness: number;
  setBgBrightness: (v: number) => void;
  bgmEnabled: boolean;
  toggleBgm: () => void;
  sfxEnabled: boolean;
  toggleSfx: () => void;
  sound: {
    playClick: () => void;
  };
  uiScale: number;
  setUiScale: (v: number) => void;
  showUiToggle: boolean;
  setShowUiToggle: (v: boolean) => void;
  showCanvasBorder: boolean;
  setShowCanvasBorder: (v: boolean) => void;
  gridMode: 'lines' | 'dots' | 'checkerboard';
  setGridMode: (v: 'lines' | 'dots' | 'checkerboard') => void;
  gridOnlyOnZoom: boolean;
  setGridOnlyOnZoom: (v: boolean) => void;
  gridSize: number;
  setGridSize: (v: number) => void;
  isPro?: boolean;
  setShowUpgradeModal?: (v: boolean) => void;
  setIsPreviewMode: (val: boolean) => void;
  setPreviousAppBackground: (val: string) => void;
  layoutMode: 'classic' | 'modern' | 'minimal';
  setLayoutMode: (v: 'classic' | 'modern' | 'minimal') => void;
  shortcuts?: Record<string, string>;
  setShortcuts?: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  shortcutConfigMode?: string | null;
  setShortcutConfigMode?: (key: string | null) => void;
  desktopMode?: boolean;
  setDesktopMode?: (v: boolean) => void;
  initialTab?: 'tela' | 'ambiente' | 'sistema' | 'atalhos' | 'controles' | 'ia';
  onCleanJaggies?: () => void;
  autoShadingActive?: boolean;
  setAutoShadingActive?: (v: boolean) => void;
}

export const AjustesPanel: React.FC<AjustesPanelProps> = ({
  setActivePanel,
  setIsPreviewMode,
  setPreviousAppBackground,
  setShowExportModal,
  setShowTutorials,
  resizeInput,
  setResizeInput,
  applyResize,
  appBackground,
  setAppBackground,
  bgBlur,
  setBgBlur,
  bgBrightness,
  setBgBrightness,
  bgmEnabled,
  toggleBgm,
  sfxEnabled,
  toggleSfx,
  sound,
  uiScale,
  setUiScale,
  showUiToggle,
  setShowUiToggle,
  showCanvasBorder,
  setShowCanvasBorder,
  gridMode,
  setGridMode,
  gridOnlyOnZoom,
  setGridOnlyOnZoom,
  gridSize,
  setGridSize,
  isPro = false,
  setShowUpgradeModal,
  layoutMode,
  setLayoutMode,
  shortcuts = {},
  setShortcuts,
  shortcutConfigMode,
  setShortcutConfigMode,
  desktopMode = false,
  setDesktopMode,
  initialTab = 'tela',
  onCleanJaggies,
  autoShadingActive = false,
  setAutoShadingActive
}) => {
  const [activeTab, setActiveTab] = useState<'tela' | 'ambiente' | 'controles' | 'ia' | 'sistema' | 'atalhos'>(initialTab);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isAmbienteTab = activeTab === 'ambiente';

  const defaultShortcuts: Record<string, string> = {
    pencil: 'b', eraser: 'e', fill: 'g', picker: 'i',
    shape: 'u', select: 'm', hand: 'h', text: 't',
    undo: 'ctrl+z', redo: 'ctrl+y', grid: 'k', play: ' ',
    clear: 'delete', sound: 's',
    zoomIn: '=', zoomOut: '-', resetView: '0',
    save: 'ctrl+s', newFrame: 'n',
  };

  const shortcutLabels: Record<string, string> = {
    pencil: 'Lápis (B)', eraser: 'Borracha (E)', fill: 'Balde de Tinta (G)', picker: 'Conta-gotas (I)',
    shape: 'Formas (U)', select: 'Seleção (M)', hand: 'Mover Folha (H)', text: 'Texto (T)',
    undo: 'Desfazer (Ctrl+Z)', redo: 'Refazer (Ctrl+Y)', grid: 'Alternar Grade (K)', play: 'Play Animação (Espaço)',
    clear: 'Limpar Camada (Delete)', sound: 'Som (S)',
    zoomIn: 'Zoom + (=)', zoomOut: 'Zoom - (-)', resetView: 'Resetar Zoom (0)',
    save: 'Salvar Projeto (Ctrl+S)', newFrame: 'Novo Quadro (N)',
  };

  const shortcutCategories = [
    { name: 'Ferramentas', keys: ['pencil', 'eraser', 'fill', 'picker', 'shape', 'select', 'hand', 'text'] },
    { name: 'Edição', keys: ['undo', 'redo', 'clear', 'newFrame'] },
    { name: 'Visualização', keys: ['grid', 'play', 'zoomIn', 'zoomOut', 'resetView'] },
    { name: 'Sistema', keys: ['save', 'sound'] },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center pointer-events-auto" onClick={() => setActivePanel(null)}>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className={`absolute inset-0 transition-colors duration-300 ${isAmbienteTab ? 'bg-black/40' : 'bg-black/75 backdrop-blur-md'}`}
      />

      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 40 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 40 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className={`relative border border-white/10 rounded-t-3xl sm:rounded-2xl w-full sm:max-w-md shadow-2xl flex flex-col overflow-hidden transition-all duration-300 ${
          isAmbienteTab 
            ? 'bg-[#1a1a1a]/95 backdrop-blur-2xl max-h-[75vh] sm:max-h-[80vh]' 
            : 'bg-[#121212] max-h-[85vh] sm:max-h-[80vh]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden flex justify-center pt-2 pb-1">
          <div className="w-10 h-1 bg-white/20 rounded-full" />
        </div>

        <div className="px-4 py-3 border-b border-white/5 flex justify-between items-center bg-black/20">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Settings size={16} className="text-[var(--accent-color)]" /> CONFIGURAÇÕES
          </h2>
          <button onClick={() => setActivePanel(null)} className="text-gray-400 hover:text-white p-1.5 bg-white/5 hover:bg-red-500/20 hover:text-red-500 rounded-full transition-all">
            <X size={16} />
          </button>
        </div>

        <div className="flex border-b border-white/5 bg-white/5 overflow-x-auto hide-scrollbar">
          {[
            { id: 'tela', label: 'Canvas', icon: <Layout size={12} /> },
            { id: 'ambiente', label: 'Ambiente', icon: <Paintbrush size={12} /> },
            { id: 'controles', label: 'Controles', icon: <Smartphone size={12} /> },
            { id: 'ia', label: 'Assistente IA', icon: <Sparkles size={12} /> },
            { id: 'sistema', label: 'Geral', icon: <Monitor size={12} /> },
            { id: 'atalhos', label: 'Atalhos', icon: <Keyboard size={12} /> }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => { sound.playClick(); setActiveTab(tab.id as any); }}
              className={`flex-1 min-w-[70px] py-3 flex items-center justify-center gap-1 text-[10px] font-bold uppercase transition-all ${activeTab === tab.id ? 'text-[var(--accent-color)] border-b-2 border-[var(--accent-color)] bg-[var(--accent-color)]/5' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-8 custom-scrollbar relative">
          <AnimatePresence mode="wait">
            {activeTab === 'tela' && (
              <motion.div key="tela" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-6">
                <button 
                  onClick={() => { sound.playClick(); setShowExportModal(true); setActivePanel(null); }}
                  className="w-full bg-[var(--accent-color)] text-white font-black py-4 rounded-2xl shadow-xl shadow-[var(--accent-color)]/30 hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 text-sm uppercase tracking-widest"
                >
                  <Download size={18} /> SALVAR / EXPORTAR
                </button>

                <div className="flex flex-col gap-3">
                  <div className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] flex items-center gap-2">
                    <Maximize size={12} /> DIMENSÕES DA FOLHA
                  </div>
                  {/* Standard quick sizes - FREE */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {[16, 32, 64, 128].map(size => (
                      <button
                        key={size}
                        onClick={() => {
                          sound.playClick();
                          setResizeInput({ w: size, h: size });
                          applyResize(size, size);
                        }}
                        className={`py-2.5 rounded-xl text-[10px] font-black transition-all border ${resizeInput.w === size && resizeInput.h === size ? 'bg-[var(--accent-color)] text-white border-[var(--accent-color)] shadow-lg shadow-[var(--accent-color)]/20' : 'bg-white/5 text-gray-400 border-white/5 hover:bg-white/10 hover:text-white'}`}
                      >
                        {size}px
                      </button>
                    ))}
                  </div>
                  {/* Custom size - PRO ONLY */}
                  {isPro ? (
                    <>
                      <div className="flex gap-4 items-center justify-center bg-black/30 p-4 rounded-2xl border border-white/5">
                        <div className="flex flex-col gap-1.5 w-full">
                          <label className="text-[9px] text-gray-500 font-black uppercase tracking-widest text-center">Larg.</label>
                          <input 
                            type="number" 
                            value={resizeInput.w} 
                            onChange={e => setResizeInput({ ...resizeInput, w: Math.min(512, Math.max(1, parseInt(e.target.value) || 1)) })}
                            onKeyDown={e => { if (e.key === 'Enter') applyResize(resizeInput.w, resizeInput.h); }}
                            className="w-full bg-black/40 border border-white/10 text-white p-2.5 rounded-xl text-center text-sm font-bold focus:outline-none focus:border-[var(--accent-color)] transition-colors"
                          />
                        </div>
                        <div className="text-gray-600 font-bold text-sm mt-5">×</div>
                        <div className="flex flex-col gap-1.5 w-full">
                          <label className="text-[9px] text-gray-500 font-black uppercase tracking-widest text-center">Alt.</label>
                          <input 
                            type="number" 
                            value={resizeInput.h} 
                            onChange={e => setResizeInput({ ...resizeInput, h: Math.min(512, Math.max(1, parseInt(e.target.value) || 1)) })}
                            onKeyDown={e => { if (e.key === 'Enter') applyResize(resizeInput.w, resizeInput.h); }}
                            className="w-full bg-black/40 border border-white/10 text-white p-2.5 rounded-xl text-center text-sm font-bold focus:outline-none focus:border-[var(--accent-color)] transition-colors"
                          />
                        </div>
                      </div>
                      <button
                        onClick={() => { sound.playClick(); applyResize(resizeInput.w, resizeInput.h); }}
                        className="w-full py-3 bg-[var(--accent-color)] text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-[var(--accent-color)]/20 hover:brightness-110 active:scale-95 transition-all"
                      >
                        Aplicar Tamanho
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setShowUpgradeModal?.(true)}
                      className="w-full py-3 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 bg-white/5 text-yellow-400/70 hover:bg-yellow-400/10 border border-yellow-400/20 transition-all"
                    >
                      <Lock size={14} /> Tamanho Personalizado <span className="text-[9px] font-black bg-yellow-400/20 px-2 py-0.5 rounded-full">PRO</span>
                    </button>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'ambiente' && (
              <motion.div key="ambiente" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-8">
                
                {/* --- CENÁRIOS DE FUNDO --- */}
                <div className="flex flex-col gap-4">
                  <span className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] flex items-center gap-2">
                    <Paintbrush size={12} className="text-purple-500" /> AMBIENTE E ILUMINAÇÃO
                  </span>

                  {/* Botão de Importar Imagem da Galeria como Fundo */}
                  <div className="flex flex-col gap-2">
                    <input 
                      type="file" 
                      id="bg-file-picker" 
                      className="hidden" 
                      accept="image/*" 
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            if (event.target?.result) {
                              sound.playClick();
                              setAppBackground(event.target.result as string);
                              setBgBlur(0);
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }} 
                    />
                    <button
                      onClick={() => {
                        sound.playClick();
                        document.getElementById('bg-file-picker')?.click();
                      }}
                      className="w-full py-3 px-4 bg-gradient-to-r from-[var(--accent-color)] to-indigo-600 hover:brightness-110 text-white font-black text-xs uppercase tracking-wider rounded-2xl border border-white/20 transition-all flex items-center justify-center gap-2 active:scale-95 shadow-xl cursor-pointer"
                    >
                      <ImageIcon size={16} />
                      <span>🖼️ Importar Imagem da Galeria como Fundo</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-64 overflow-y-auto pr-1 custom-scrollbar">
                    {[
                      { id: '/bg_pixels/cenario_castelo_fantasia.png', name: '🏰 Castelo Místico' },
                      { id: '/bg_pixels/cenario_neo_city.png', name: '🌆 Neo City Cyber' },
                      { id: '/bg_pixels/cenario_floresta_magica.png', name: '🌲 Floresta Encantada' },
                      { id: '/bg_pixels/cenario_taverna_rpg.png', name: '🍺 Taverna Aconchegante' },
                      { id: '/bg_pixels/cenario_espaco_nebulosa.png', name: '🌌 Nebulosa Cósmica' },
                      { id: '/bg_pixels/cenario_montanha_crepusculo.png', name: '⛰️ Picos ao Crepúsculo' },
                      { id: '/bg_pixels/cenario_vila_pixel.png', name: '🏡 Vila Pixel Art' },
                      { id: '/bg_pixels/cenario_templo_antigo.png', name: '⛩️ Templo Ancestral' },
                      { id: '/bg_pixels/pixel_flores_campo.jpg', name: 'Campo de Flores 8-Bit' },
                      { id: '/bg_pixels/pixel_bar_piano.jpg', name: 'Bar & Piano Jazz 8-Bit' },
                      { id: '/bg_pixels/pixel_quarto_aconchegante.jpg', name: 'Quarto Aconchegante' },
                      { id: '/bg_pixels/pixel_lago_estrelado.jpg', name: 'Lago Estrelado 8-Bit' },
                      { id: '/bg_pixels/pixel_jardim_japones.jpg', name: 'Jardim Japonês 8-Bit' },
                      { id: '/bg_pixels/pixel_praia_por_do_sol.jpg', name: 'Praia ao Pôr do Sol' },
                      { id: '/bg_pixels/pixel_floresta_nevoa.jpg', name: 'Floresta com Névoa' },
                      { id: '/bg_pixels/pixel_cafe_retro.jpg', name: 'Café Retrô 8-Bit' },
                      { id: '/bg_pixels/pixel_cyberpunk_chuva.jpg', name: 'Cyberpunk na Chuva' },
                      { id: '/bg_pixels/pixel_cabana_aconchegante.jpg', name: 'Cabana de Madeira' },
                      { id: '/bg_pixels/pixel_parque_outono.jpg', name: 'Parque no Outono' },
                      { id: '/bg_pixels/pixel_terraco_por_do_sol.jpg', name: 'Terraço ao Pôr do Sol' },
                      { id: '/bg_pixels/pixel_estacao_espacial.jpg', name: 'Estação Espacial' },
                      { id: 'linear-gradient(to bottom, #0d0d15, #050508)', name: 'Escuro Estúdio' },
                      { id: 'linear-gradient(to bottom, #4a148c, #000000)', name: 'Degradê Roxo' },
                      { id: 'linear-gradient(to bottom, #0d1b2a, #000000)', name: 'Azul Escuro' },
                      { id: 'linear-gradient(to bottom, #ff5e62, #ff9966)', name: 'Pôr do Sol' },
                      { id: 'linear-gradient(to bottom, #2c3e50, #000000)', name: 'Noite Estelar' },
                      { id: 'linear-gradient(to bottom, #8e44ad, #3498db)', name: 'Aurora Boreal' },
                    ].map((bg, idx) => {
                      const isBgPro = false;
                      const isLocked = false;
                      const isImage = bg.id.startsWith('/') || bg.id.startsWith('http') || bg.id.startsWith('data:');
                      
                      return (
                        <button
                          key={bg.id}
                          onClick={() => { 
                            sound.playClick(); 
                            if (isLocked) {
                              setPreviousAppBackground(appBackground);
                              setAppBackground(bg.id);
                              setActivePanel(null);
                              setIsPreviewMode(true);
                            } else {
                              setAppBackground(bg.id);
                            }
                          }}
                          className={`relative h-16 rounded-2xl overflow-hidden border-2 transition-all ${appBackground === bg.id ? 'border-[var(--accent-color)] shadow-xl shadow-[var(--accent-color)]/30 scale-[1.05]' : 'border-transparent hover:border-white/20'}`}
                        >
                          <div 
                            className="absolute inset-0 bg-cover bg-center" 
                            style={{ backgroundImage: isImage ? `url('${bg.id}')` : bg.id }} 
                          />
                          <div className="absolute inset-0 bg-black/40" />
                          <div className="absolute inset-0 flex items-center justify-center text-[9px] font-black text-white uppercase drop-shadow-md px-1 text-center">{bg.name}</div>
                          {isLocked && (
                            <div className="absolute top-1 right-1 bg-black/60 p-1 rounded-full">
                              <Lock size={10} className="text-yellow-400" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Blur */}
                  <div className="space-y-3 pt-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Desfoque</span>
                      <span className="text-[10px] font-black text-[var(--accent-color)]">{bgBlur}px</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" max="40" step="1"
                      value={bgBlur} 
                      onChange={(e) => setBgBlur(parseInt(e.target.value))}
                      className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-[var(--accent-color)]"
                    />
                  </div>

                  {/* Brightness */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Brilho</span>
                      <span className="text-[10px] font-black text-[var(--accent-color)]">{Math.round(bgBrightness * 100)}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="0.1" max="2" step="0.05"
                      value={bgBrightness} 
                      onChange={(e) => setBgBrightness(parseFloat(e.target.value))}
                      className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-[var(--accent-color)]"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'controles' && (
              <motion.div key="controles" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-6">
                <div className="flex flex-col gap-3">
                  <div className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] flex items-center gap-2">
                    <Smartphone size={12} /> ERGONOMIA & TOQUE MOBILE
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-4 bg-black/30 rounded-2xl border border-white/5">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-white uppercase">Zona de Alcance dos Polegares</span>
                        <span className="text-[9px] text-gray-500 font-bold uppercase tracking-widest">Alinha ferramentas ao alcance inferior</span>
                      </div>
                      <div className="px-2.5 py-1 bg-green-500/20 text-green-400 rounded-lg text-[10px] font-black">
                        ATIVO
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-black/30 rounded-2xl border border-white/5">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-white uppercase">Prevenção de Toques Acidentais</span>
                        <span className="text-[9px] text-gray-500 font-bold uppercase tracking-widest">Rejeição de palma e toque na borda</span>
                      </div>
                      <div className="px-2.5 py-1 bg-blue-500/20 text-blue-400 rounded-lg text-[10px] font-black">
                        OTIMIZADO
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'ia' && (
              <motion.div key="ia" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-6">
                <div className="flex flex-col gap-3">
                  <div className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] flex items-center gap-2">
                    <Sparkles size={12} className="text-amber-400" /> HABILIDADES & SKILLS DE IA
                  </div>

                  <div className="space-y-3">
                    {/* Auto Shading */}
                    <div className="flex items-center justify-between p-4 bg-gradient-to-r from-amber-500/10 to-orange-500/5 rounded-2xl border border-amber-500/20">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-white uppercase flex items-center gap-1.5">
                          <Wand2 size={13} className="text-amber-400" /> Auto-Shading Inteligente (Hue Shift)
                        </span>
                        <span className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">
                          Gera sombras frias e luzes quentes automáticas
                        </span>
                      </div>
                      {setAutoShadingActive && (
                        <button
                          onClick={() => { sound.playClick(); setAutoShadingActive(!autoShadingActive); }}
                          className={`w-12 h-6 rounded-full p-1 transition-all ${autoShadingActive ? 'bg-amber-500' : 'bg-gray-700'}`}
                        >
                          <div className={`w-4 h-4 bg-white rounded-full transition-transform duration-300 ${autoShadingActive ? 'translate-x-6' : 'translate-x-0'}`} />
                        </button>
                      )}
                    </div>

                    {/* Pixel Cleaner */}
                    <div className="flex flex-col p-4 bg-gradient-to-r from-indigo-500/10 to-blue-500/5 rounded-2xl border border-indigo-500/20 gap-3">
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-white uppercase">Limpeza de Jaggies (Anti-Escada)</span>
                          <span className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">
                            Remove cantos duplicados para uma pixel art polida
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          sound.playClick();
                          if (onCleanJaggies) onCleanJaggies();
                        }}
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black rounded-xl uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 active:scale-95"
                      >
                        <Sparkles size={14} /> Executar Limpeza Inteligente
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'sistema' && (
              <motion.div key="sistema" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-6">
                <div className="flex flex-col gap-3">
                  <div className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] flex items-center gap-2">
                    <Monitor size={12} /> INTERFACE
                  </div>
                  <div className="space-y-2">
                    <div className="flex flex-col p-4 bg-black/30 rounded-2xl border border-white/5 gap-3">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-white uppercase">Modelo de Layout da Área de Desenho</span>
                        <span className="text-[9px] text-gray-500 font-bold uppercase tracking-widest mb-2">Mude a disposição e organização dos botões</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'classic', label: 'Clássico', desc: 'Layout padrão' },
                          { id: 'modern', label: 'Moderno', desc: 'Cantos curvos' },
                          { id: 'minimal', label: 'Minimalista', desc: 'Foco na tela' }
                        ].map((m) => (
                          <button
                            key={m.id}
                            onClick={() => { sound.playClick(); setLayoutMode(m.id as any); }}
                            className={`py-3 px-1 rounded-xl text-[10px] font-black border transition-all text-center flex flex-col gap-0.5 justify-center ${
                              layoutMode === m.id 
                                ? 'bg-[var(--accent-color)] text-white border-[var(--accent-color)] shadow-lg shadow-[var(--accent-color)]/20 scale-105' 
                                : 'bg-white/5 text-gray-400 border-white/5 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            <span>{m.label}</span>
                            <span className="text-[7px] opacity-60 font-bold uppercase tracking-tight">{m.desc}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col p-4 bg-black/30 rounded-2xl border border-white/5 gap-3">
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-white uppercase">Tamanho da Interface</span>
                          <span className="text-[9px] text-gray-500 font-bold uppercase tracking-widest">Aumentar ícones ({uiScale.toFixed(1)}x)</span>
                        </div>
                        <ZoomIn size={18} className="text-gray-400" />
                      </div>
                      <input 
                        type="range" 
                        min="0.5" max="3.0" step="0.1" 
                        value={uiScale} 
                        onChange={(e) => setUiScale(parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-[var(--accent-color)]"
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 bg-black/30 rounded-2xl border border-white/5">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-white uppercase">Menu de Ocultar UI</span>
                        <span className="text-[9px] text-gray-500 font-bold uppercase tracking-widest">Mostrar botão de visibilidade</span>
                      </div>
                      <button
                        onClick={() => { sound.playClick(); setShowUiToggle(!showUiToggle); }}
                        className={`w-12 h-6 rounded-full p-1 transition-all ${showUiToggle ? 'bg-[var(--accent-color)]' : 'bg-gray-700'}`}
                      >
                        <div className={`w-4 h-4 bg-white rounded-full transition-transform duration-300 ${showUiToggle ? 'translate-x-6' : 'translate-x-0'}`} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Desktop Mode Toggle */}
                <div className="flex flex-col gap-3 pt-4 border-t border-white/5">
                  <div className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] flex items-center gap-2">
                    <Laptop size={12} /> MODO PROFISSIONAL
                  </div>
                  <div className="flex flex-col p-4 bg-gradient-to-br from-blue-500/10 to-indigo-500/5 rounded-2xl border border-blue-500/20 gap-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
                          <MonitorUp size={20} className="text-blue-400" />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-white uppercase">Modo Desktop</span>
                          <span className="text-[9px] text-blue-300/70 font-bold uppercase tracking-widest">Interface profissional estilo Photoshop</span>
                        </div>
                      </div>
                      {setDesktopMode && (
                        <button
                          onClick={() => { sound.playClick(); setDesktopMode(!desktopMode); setActivePanel(null); }}
                          className={`w-12 h-6 rounded-full p-1 transition-all ${desktopMode ? 'bg-blue-500 shadow-lg shadow-blue-500/30' : 'bg-gray-700'}`}
                        >
                          <div className={`w-4 h-4 bg-white rounded-full transition-transform duration-300 ${desktopMode ? 'translate-x-6' : 'translate-x-0'}`} />
                        </button>
                      )}
                    </div>
                    <p className="text-[9px] text-gray-400 leading-relaxed">
                      Ativa barras de menu, painel de ferramentas vertical, propriedades rápidas e painéis laterais organizados em abas. Ideal para telas grandes.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-3 pt-4 border-t border-white/5">
                  <div className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] flex items-center gap-2">
                    <Volume2 size={12} /> ÁUDIO
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-4 bg-black/30 rounded-2xl border border-white/5">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-white uppercase">Música Ambiente</span>
                        <span className="text-[9px] text-gray-500 font-bold uppercase tracking-widest">Lo-Fi Relaxante</span>
                      </div>
                      <button
                        onClick={() => { sound.playClick(); toggleBgm(); }}
                        className={`w-12 h-6 rounded-full p-1 transition-all ${bgmEnabled ? 'bg-green-500' : 'bg-gray-700'}`}
                      >
                        <div className={`w-4 h-4 bg-white rounded-full transition-transform duration-300 ${bgmEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5">
                  <button 
                    onClick={() => { sound.playClick(); setShowTutorials(true); setActivePanel(null); }}
                    className="w-full bg-white/5 text-gray-400 hover:text-white font-bold py-4 rounded-2xl border border-white/5 transition-all flex items-center justify-center gap-2 text-xs uppercase tracking-widest"
                  >
                    <BookOpen size={18} /> MANUAL DO USUÁRIO
                  </button>
                </div>
              </motion.div>
            )}

            {activeTab === 'atalhos' && (
              <motion.div key="atalhos" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-6">
                <div className="flex items-center justify-between bg-black/30 p-4 rounded-2xl border border-white/5">
                  <div>
                    <h3 className="text-xs font-black uppercase text-white tracking-wider flex items-center gap-2">
                      <Keyboard size={16} className="text-[var(--accent-color)]" /> Atalhos do Teclado (PC)
                    </h3>
                    <p className="text-[9px] text-gray-400 font-bold uppercase mt-0.5">Clique em qualquer atalho para alterar a tecla</p>
                  </div>
                  {setShortcuts && (
                    <button
                      onClick={() => {
                        sound.playClick();
                        setShortcuts(defaultShortcuts);
                        localStorage.removeItem('pixel_shortcuts');
                      }}
                      className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white text-[10px] font-bold rounded-xl transition-all border border-white/5 flex items-center gap-1.5"
                      title="Restaurar Atalhos Padrão"
                    >
                      <RotateCcw size={12} /> Resetar
                    </button>
                  )}
                </div>

                <div className="space-y-5">
                  {shortcutCategories.map(cat => (
                    <div key={cat.name} className="space-y-2">
                      <div className="text-[9px] font-black text-gray-500 uppercase tracking-[0.2em]">{cat.name}</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {cat.keys.map(keyId => {
                          const isConfiguring = shortcutConfigMode === keyId;
                          const currentKey = shortcuts[keyId] || defaultShortcuts[keyId] || '';
                          return (
                            <div 
                              key={keyId}
                              onClick={() => {
                                sound.playClick();
                                if (setShortcutConfigMode) {
                                  setShortcutConfigMode(isConfiguring ? null : keyId);
                                }
                              }}
                              className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                                isConfiguring 
                                  ? 'bg-[var(--accent-color)]/20 border-[var(--accent-color)] animate-pulse' 
                                  : 'bg-black/20 hover:bg-white/5 border-white/5 hover:border-white/10'
                              }`}
                            >
                              <span className="text-[11px] font-bold text-white/90">{shortcutLabels[keyId] || keyId}</span>
                              <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                                isConfiguring
                                  ? 'bg-[var(--accent-color)] text-white'
                                  : 'bg-white/10 text-amber-300 border border-white/10'
                              }`}>
                                {isConfiguring ? 'Pressione Tecla...' : currentKey.toUpperCase()}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};
