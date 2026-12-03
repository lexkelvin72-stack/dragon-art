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
        className={`absolute inset-0 transition-colors duration-300 ${isAmbienteTab ? 'bg-black/45' : 'bg-black/75'}`}
      />

      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 40 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 40 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className={`relative pixel-floating-panel rounded-t-lg sm:rounded-lg w-full sm:max-w-xl flex flex-col overflow-hidden transition-all duration-300 ${
          isAmbienteTab 
            ? 'max-h-[82vh] sm:max-h-[84vh]' 
            : 'max-h-[86vh] sm:max-h-[84vh]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden flex justify-center pt-2 pb-1">
          <div className="w-10 h-1 bg-[#6e4826] rounded-none" />
        </div>

        <div className="px-4 py-3 border-b-2 border-[#523722] flex justify-between items-center bg-[#362417]">
          <h2 className="text-sm font-black text-[#f6ead3] flex items-center gap-2 tracking-wide">
            <Settings size={16} className="text-[#f5c258]" /> CONFIGURAÇÕES DO ESTÚDIO
          </h2>
          <button onClick={() => setActivePanel(null)} className="text-[#d8c29d] hover:text-[#fff6e3] p-1.5 bg-[#241811] hover:bg-[#5c201b] border border-[#523722] rounded transition-all">
            <X size={16} />
          </button>
        </div>

        {/* Abas organizadas sem aperto e sem corte de texto */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 p-2 border-b-2 border-[#523722] bg-[#1b120c]">
          {[
            { id: 'tela', label: 'Canvas', icon: <Layout size={13} /> },
            { id: 'ambiente', label: 'Ambiente', icon: <Paintbrush size={13} /> },
            { id: 'controles', label: 'Toque', icon: <Smartphone size={13} /> },
            { id: 'ia', label: 'IA', icon: <Sparkles size={13} /> },
            { id: 'sistema', label: 'Geral', icon: <Monitor size={13} /> },
            { id: 'atalhos', label: 'Atalhos', icon: <Keyboard size={13} /> }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => { sound.playClick(); setActiveTab(tab.id as any); }}
              className={`py-2 px-2 rounded-md border-2 flex items-center justify-center gap-1.5 text-[11px] font-bold tracking-normal whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]'
                  : 'bg-[#241811] text-[#cbb292] border-[#3d281a] hover:text-[#f6ead3] hover:bg-[#332318]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-8 custom-scrollbar relative">
          <AnimatePresence mode="wait">
            {activeTab === 'tela' && (
              <motion.div key="tela" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-6">
                <button 
                  onClick={() => { sound.playClick(); setShowExportModal(true); setActivePanel(null); }}
                  className="w-full bg-[var(--accent-color)] text-[#fff6e3] font-black py-4 rounded-md border-2 border-[#120a06] shadow-[inset_0_0_0_1px_#f0c46c,0_3px_0_#090503] hover:brightness-110 active:translate-y-0.5 transition-all flex items-center justify-center gap-2 text-sm uppercase tracking-widest"
                >
                  <Download size={18} /> SALVAR / EXPORTAR
                </button>

                <div className="flex flex-col gap-3">
                  <div className="text-[10px] font-black text-[#9c8262] uppercase tracking-[0.2em] flex items-center gap-2">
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
                        className={`py-2.5 rounded-md text-[10px] font-black transition-all border-2 ${resizeInput.w === size && resizeInput.h === size ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]' : 'bg-[#1b120c] text-[#d8c29d] border-[#523722] hover:bg-[#332318] hover:text-[#fff6e3]'}`}
                      >
                        {size}px
                      </button>
                    ))}
                  </div>
                  {/* Custom size - FREE para todos */}
                  <div className="flex gap-4 items-center justify-center bg-[#1b120c] p-4 rounded-md border-2 border-[#523722]">
                    <div className="flex flex-col gap-1.5 w-full">
                      <label className="text-[10px] text-[#cbb292] font-bold uppercase tracking-wider text-center">Largura (px)</label>
                      <input 
                        type="number" 
                        value={resizeInput.w} 
                        onChange={e => setResizeInput({ ...resizeInput, w: Math.min(512, Math.max(1, parseInt(e.target.value) || 1)) })}
                        onKeyDown={e => { if (e.key === 'Enter') applyResize(resizeInput.w, resizeInput.h); }}
                        className="w-full bg-[#140d08] border-2 border-[#523722] text-[#f6ead3] p-2.5 rounded text-center text-sm font-bold focus:outline-none focus:border-[#f0c46c] transition-colors"
                      />
                    </div>
                    <div className="text-[#9c8262] font-bold text-sm mt-5">×</div>
                    <div className="flex flex-col gap-1.5 w-full">
                      <label className="text-[10px] text-[#cbb292] font-bold uppercase tracking-wider text-center">Altura (px)</label>
                      <input 
                        type="number" 
                        value={resizeInput.h} 
                        onChange={e => setResizeInput({ ...resizeInput, h: Math.min(512, Math.max(1, parseInt(e.target.value) || 1)) })}
                        onKeyDown={e => { if (e.key === 'Enter') applyResize(resizeInput.w, resizeInput.h); }}
                        className="w-full bg-[#140d08] border-2 border-[#523722] text-[#f6ead3] p-2.5 rounded text-center text-sm font-bold focus:outline-none focus:border-[#f0c46c] transition-colors"
                      />
                    </div>
                  </div>
                  <button
                    onClick={() => { sound.playClick(); applyResize(resizeInput.w, resizeInput.h); }}
                    className="w-full py-3 bg-[#2e1f15] hover:bg-[#3b281a] text-[#f5c258] rounded-md border-2 border-[#8b5a2b] font-bold text-xs uppercase tracking-wider shadow-[0_3px_0_#090503] active:translate-y-0.5 transition-all"
                  >
                    Aplicar Tamanho Personalizado
                  </button>
                </div>
              </motion.div>
            )}

            {activeTab === 'ambiente' && (
              <motion.div key="ambiente" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-6">
                
                {/* --- CENÁRIOS DE FUNDO --- */}
                <div className="flex flex-col gap-4">
                  <span className="text-[11px] font-bold text-[#cbb292] uppercase tracking-wider flex items-center gap-2">
                    <Paintbrush size={13} className="text-[#f5c258]" /> Cenários & Papel de Parede
                  </span>

                  {/* Botão Rústico de Importar Imagem da Galeria como Fundo */}
                  <div className="flex flex-col gap-2">
                    <input 
                      type="file" 
                      id="bg-file-picker" 
                      className="hidden" 
                      accept="image/*" 
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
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
                      className="w-full p-3 bg-[#2a1c13] hover:bg-[#382519] text-[#f6ead3] rounded-md border-2 border-[#8b5a2b] hover:border-[#f0c46c] shadow-[inset_0_1px_0_rgba(245,215,153,0.2),0_3px_0_#090503] active:translate-y-0.5 transition-all flex items-center gap-3.5 text-left cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded bg-[#1b120c] border-2 border-[#6e4826] flex items-center justify-center shrink-0 text-[#f5c258] overflow-hidden">
                        {appBackground.startsWith('data:') ? (
                          <img src={appBackground} alt="Fundo atual" className="w-full h-full object-cover" />
                        ) : (
                          <ImageIcon size={20} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="block text-xs font-extrabold text-[#f6ead3] tracking-wide">
                          {appBackground.startsWith('data:') ? 'Trocar Foto de Fundo' : 'Importar Foto da Galeria'}
                        </span>
                        <span className="block text-[10px] text-[#cbb292] font-medium mt-0.5">
                          Use qualquer PNG ou JPG do aparelho como papel de parede
                        </span>
                      </div>
                    </button>
                    {appBackground.startsWith('data:') && (
                      <button
                        onClick={() => {
                          sound.playClick();
                          setAppBackground('var(--bg-app)');
                        }}
                        className="w-full py-2 bg-[#361614] hover:bg-[#5c201b] text-[#f5b4ad] rounded-md border border-[#8c3b32] text-[10px] font-black uppercase tracking-wider transition-all"
                      >
                        Remover Foto de Fundo Importada
                      </button>
                    )}
                  </div>

                  {/* Cards com Miniatura Limpa (ZERO letras sobre as imagens) e Título nítido abaixo */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-64 overflow-y-auto pr-1 custom-scrollbar">
                    {[
                      { id: '/bg_pixels/cenario_castelo_fantasia.png', name: 'Castelo Místico' },
                      { id: '/bg_pixels/cenario_neo_city.png', name: 'Neo City Cyber' },
                      { id: '/bg_pixels/cenario_floresta_magica.png', name: 'Floresta Encantada' },
                      { id: '/bg_pixels/cenario_taverna_rpg.png', name: 'Taverna Aconchegante' },
                      { id: '/bg_pixels/cenario_espaco_nebulosa.png', name: 'Nebulosa Cósmica' },
                      { id: '/bg_pixels/cenario_montanha_crepusculo.png', name: 'Picos ao Crepúsculo' },
                      { id: '/bg_pixels/cenario_vila_pixel.png', name: 'Vila Pixel Art' },
                      { id: '/bg_pixels/cenario_templo_antigo.png', name: 'Templo Ancestral' },
                      { id: '/bg_pixels/pixel_flores_campo.jpg', name: 'Campo de Flores' },
                      { id: '/bg_pixels/pixel_bar_piano.jpg', name: 'Bar & Piano Jazz' },
                      { id: '/bg_pixels/pixel_quarto_aconchegante.jpg', name: 'Quarto Aconchegante' },
                      { id: '/bg_pixels/pixel_lago_estrelado.jpg', name: 'Lago Estrelado' },
                      { id: '/bg_pixels/pixel_jardim_japones.jpg', name: 'Jardim Japonês' },
                      { id: '/bg_pixels/pixel_praia_por_do_sol.jpg', name: 'Praia Pôr do Sol' },
                      { id: '/bg_pixels/pixel_floresta_nevoa.jpg', name: 'Floresta Névoa' },
                      { id: '/bg_pixels/pixel_cafe_retro.jpg', name: 'Café Retrô' },
                      { id: '/bg_pixels/pixel_cyberpunk_chuva.jpg', name: 'Chuva Noturna' },
                      { id: '/bg_pixels/pixel_cabana_aconchegante.jpg', name: 'Cabana Madeira' },
                      { id: '/bg_pixels/pixel_parque_outono.jpg', name: 'Parque Outono' },
                      { id: '/bg_pixels/pixel_terraco_por_do_sol.jpg', name: 'Terraço Sol' },
                      { id: '/bg_pixels/pixel_estacao_espacial.jpg', name: 'Estação Espacial' },
                      { id: 'linear-gradient(to bottom, #140e0a, #090604)', name: 'Oficina Escura' },
                      { id: 'linear-gradient(to bottom, #2c1e14, #120b07)', name: 'Madeira Nobre' },
                      { id: 'linear-gradient(to bottom, #16232e, #0a1017)', name: 'Azul Noturno' },
                      { id: 'linear-gradient(to bottom, #4a1c17, #1a0b09)', name: 'Brasa & Couro' },
                      { id: 'linear-gradient(to bottom, #1b2e22, #0b140e)', name: 'Bosque Verde' },
                    ].map((bg) => {
                      const isImage = bg.id.startsWith('/') || bg.id.startsWith('http') || bg.id.startsWith('data:');
                      const isSelected = appBackground === bg.id;
                      
                      return (
                        <button
                          key={bg.id}
                          onClick={() => { 
                            sound.playClick(); 
                            setAppBackground(bg.id);
                          }}
                          className={`flex flex-col rounded-md overflow-hidden border-2 transition-all text-left bg-[#1b120c] ${
                            isSelected
                              ? 'border-[#f0c46c] ring-1 ring-[#f5c258]'
                              : 'border-[#523722] hover:border-[#8b5a2b]'
                          }`}
                        >
                          <div 
                            className="w-full h-16 sm:h-20 bg-cover bg-center" 
                            style={{ backgroundImage: isImage ? `url('${bg.id}')` : bg.id }} 
                          />
                          <div className={`px-2 py-1.5 border-t border-[#3d281a] w-full ${isSelected ? 'bg-[#362417]' : 'bg-[#1b120c]'}`}>
                            <span className={`block text-[10px] font-bold truncate ${isSelected ? 'text-[#f5c258]' : 'text-[#e8d5b7]'}`}>
                              {bg.name}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Blur */}
                  <div className="space-y-2 pt-2 bg-[#1b120c] p-3 rounded-md border-2 border-[#523722]">
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] font-bold text-[#d8c29d]">Desfoque do Fundo</span>
                      <span className="text-[11px] font-bold text-[#f5c258]">{bgBlur}px</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" max="40" step="1"
                      value={bgBlur} 
                      onChange={(e) => setBgBlur(parseInt(e.target.value))}
                      className="w-full h-1.5 bg-[#140d08] rounded appearance-none cursor-pointer accent-[var(--accent-color)]"
                    />
                  </div>

                  {/* Brightness */}
                  <div className="space-y-2 bg-[#1b120c] p-3 rounded-md border-2 border-[#523722]">
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] font-bold text-[#d8c29d]">Brilho do Fundo</span>
                      <span className="text-[11px] font-bold text-[#f5c258]">{Math.round(bgBrightness * 100)}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="0.1" max="2" step="0.05"
                      value={bgBrightness} 
                      onChange={(e) => setBgBrightness(parseFloat(e.target.value))}
                      className="w-full h-1.5 bg-[#140d08] rounded appearance-none cursor-pointer accent-[var(--accent-color)]"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'controles' && (
              <motion.div key="controles" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-6">
                <div className="flex flex-col gap-3">
                  <div className="text-[11px] font-bold text-[#cbb292] uppercase tracking-wider flex items-center gap-2">
                    <Smartphone size={13} className="text-[#f5c258]" /> Ergonomia & Toque Mobile
                  </div>
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between p-4 bg-[#1b120c] rounded-md border-2 border-[#523722]">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-[#f6ead3]">Zona de Alcance dos Polegares</span>
                        <span className="text-[10px] text-[#9c8262] font-medium mt-0.5">Alinha ferramentas ao alcance inferior</span>
                      </div>
                      <div className="px-2.5 py-1 bg-[#163a24] border border-[#2f6f44] text-[#86efac] rounded text-[10px] font-bold">
                        ATIVO
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-[#1b120c] rounded-md border-2 border-[#523722]">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-[#f6ead3]">Prevenção de Toques Acidentais</span>
                        <span className="text-[10px] text-[#9c8262] font-medium mt-0.5">Rejeição de palma e toque na borda</span>
                      </div>
                      <div className="px-2.5 py-1 bg-[#362417] border border-[#8b5a2b] text-[#f5c258] rounded text-[10px] font-bold">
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
                  <div className="text-[11px] font-bold text-[#cbb292] uppercase tracking-wider flex items-center gap-2">
                    <Sparkles size={13} className="text-[#f5c258]" /> Assistente Inteligente de Pixel Art
                  </div>

                  <div className="space-y-3">
                    {/* Auto Shading */}
                    <div className="flex items-center justify-between p-4 bg-[#1b120c] rounded-md border-2 border-[#523722]">
                      <div className="flex flex-col pr-3">
                        <span className="text-xs font-bold text-[#f6ead3] flex items-center gap-1.5">
                          <Wand2 size={14} className="text-[#f5c258]" /> Auto-Shading Inteligente
                        </span>
                        <span className="text-[10px] text-[#9c8262] font-medium mt-0.5">
                          Gera sombras frias e luzes quentes automaticamente
                        </span>
                      </div>
                      {setAutoShadingActive && (
                        <button
                          onClick={() => { sound.playClick(); setAutoShadingActive(!autoShadingActive); }}
                          className={`w-12 h-6 rounded p-1 border border-[#120a06] transition-all shrink-0 ${autoShadingActive ? 'bg-[var(--accent-color)]' : 'bg-[#38271c]'}`}
                        >
                          <div className={`w-4 h-3.5 bg-[#f6ead3] rounded-[2px] border border-[#120a06] transition-transform duration-200 ${autoShadingActive ? 'translate-x-6' : 'translate-x-0'}`} />
                        </button>
                      )}
                    </div>

                    {/* Pixel Cleaner */}
                    <div className="flex flex-col p-4 bg-[#1b120c] rounded-md border-2 border-[#523722] gap-3">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-[#f6ead3]">Limpeza de Jaggies (Anti-Escada)</span>
                        <span className="text-[10px] text-[#9c8262] font-medium mt-0.5">
                          Remove cantos duplicados para deixar os traços perfeitos
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          sound.playClick();
                          if (onCleanJaggies) onCleanJaggies();
                        }}
                        className="w-full py-2.5 bg-[var(--accent-color)] hover:brightness-110 text-[#fff6e3] text-xs font-bold rounded-md border-2 border-[#f0c46c] uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-[0_3px_0_#090503] active:translate-y-0.5"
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
                  <div className="text-[11px] font-bold text-[#cbb292] uppercase tracking-wider flex items-center gap-2">
                    <Monitor size={13} className="text-[#f5c258]" /> Interface do Editor
                  </div>
                  <div className="space-y-3">
                    <div className="flex flex-col p-4 bg-[#1b120c] rounded-md border-2 border-[#523722] gap-3">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-[#f6ead3]">Modelo de Layout</span>
                        <span className="text-[10px] text-[#9c8262] font-medium mt-0.5">Escolha a disposição das barras e botões</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'classic', label: 'Clássico', desc: 'Padrão' },
                          { id: 'modern', label: 'Moderno', desc: 'Equilibrado' },
                          { id: 'minimal', label: 'Minimal', desc: 'Foco na tela' }
                        ].map((m) => (
                          <button
                            key={m.id}
                            onClick={() => { sound.playClick(); setLayoutMode(m.id as any); }}
                            className={`py-2.5 px-1.5 rounded-md text-xs font-bold border-2 transition-all text-center flex flex-col gap-0.5 justify-center ${
                              layoutMode === m.id 
                                ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]' 
                                : 'bg-[#241811] text-[#d8c29d] border-[#523722] hover:bg-[#332318] hover:text-[#fff6e3]'
                            }`}
                          >
                            <span>{m.label}</span>
                            <span className="text-[9px] opacity-75 font-normal">{m.desc}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col p-4 bg-[#1b120c] rounded-md border-2 border-[#523722] gap-3">
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-[#f6ead3]">Tamanho da Interface</span>
                          <span className="text-[10px] text-[#9c8262] font-medium">Escala dos botões ({uiScale.toFixed(1)}x)</span>
                        </div>
                        <ZoomIn size={18} className="text-[#f5c258]" />
                      </div>
                      <input 
                        type="range" 
                        min="0.5" max="3.0" step="0.1" 
                        value={uiScale} 
                        onChange={(e) => setUiScale(parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-[#140d08] rounded appearance-none cursor-pointer accent-[var(--accent-color)]"
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 bg-[#1b120c] rounded-md border-2 border-[#523722]">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-[#f6ead3]">Botão de Ocultar UI</span>
                        <span className="text-[10px] text-[#9c8262] font-medium">Mostrar olhinho para limpar a tela</span>
                      </div>
                      <button
                        onClick={() => { sound.playClick(); setShowUiToggle(!showUiToggle); }}
                        className={`w-12 h-6 rounded p-1 border border-[#120a06] transition-all ${showUiToggle ? 'bg-[var(--accent-color)]' : 'bg-[#38271c]'}`}
                      >
                        <div className={`w-4 h-3.5 bg-[#f6ead3] rounded-[2px] border border-[#120a06] transition-transform duration-200 ${showUiToggle ? 'translate-x-6' : 'translate-x-0'}`} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Desktop Mode Toggle */}
                <div className="flex flex-col gap-3 pt-4 border-t border-[#523722]">
                  <div className="text-[11px] font-bold text-[#cbb292] uppercase tracking-wider flex items-center gap-2">
                    <Laptop size={13} className="text-[#f5c258]" /> Modo Computador
                  </div>
                  <div className="flex flex-col p-4 bg-[#1b120c] rounded-md border-2 border-[#523722] gap-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-[#362417] border border-[#8b5a2b] rounded flex items-center justify-center">
                          <MonitorUp size={20} className="text-[#f5c258]" />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-[#f6ead3]">Modo Desktop</span>
                          <span className="text-[10px] text-[#9c8262] font-medium">Interface completa com painéis fixos</span>
                        </div>
                      </div>
                      {setDesktopMode && (
                        <button
                          onClick={() => { sound.playClick(); setDesktopMode(!desktopMode); setActivePanel(null); }}
                          className={`w-12 h-6 rounded p-1 border border-[#120a06] transition-all ${desktopMode ? 'bg-[var(--accent-color)]' : 'bg-[#38271c]'}`}
                        >
                          <div className={`w-4 h-3.5 bg-[#f6ead3] rounded-[2px] border border-[#120a06] transition-transform duration-200 ${desktopMode ? 'translate-x-6' : 'translate-x-0'}`} />
                        </button>
                      )}
                    </div>
                    <p className="text-[10px] text-[#9c8262] leading-relaxed">
                      Ativa barra de menu, ferramentas verticais fixas e painel lateral de camadas/histórico. Ideal para telas grandes.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-3 pt-4 border-t border-[#523722]">
                  <div className="text-[11px] font-bold text-[#cbb292] uppercase tracking-wider flex items-center gap-2">
                    <Volume2 size={13} className="text-[#f5c258]" /> Áudio
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-4 bg-[#1b120c] rounded-md border-2 border-[#523722]">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-[#f6ead3]">Música de Fundo</span>
                        <span className="text-[10px] text-[#9c8262] font-medium">Trilhas Café Swing completas em sequência</span>
                      </div>
                      <button
                        onClick={() => { sound.playClick(); toggleBgm(); }}
                        className={`w-12 h-6 rounded p-1 border border-[#120a06] transition-all ${bgmEnabled ? 'bg-[#4e9458]' : 'bg-[#38271c]'}`}
                      >
                        <div className={`w-4 h-3.5 bg-[#f6ead3] rounded-[2px] border border-[#120a06] transition-transform duration-300 ${bgmEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#523722]">
                  <button 
                    onClick={() => { sound.playClick(); setShowTutorials(true); setActivePanel(null); }}
                    className="w-full bg-[#1b120c] text-[#d8c29d] hover:text-[#fff6e3] hover:bg-[#332318] font-bold py-4 rounded-md border-2 border-[#523722] transition-all flex items-center justify-center gap-2 text-xs uppercase tracking-widest"
                  >
                    <BookOpen size={18} /> MANUAL DO USUÁRIO
                  </button>
                </div>
              </motion.div>
            )}

            {activeTab === 'atalhos' && (
              <motion.div key="atalhos" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-6">
                <div className="flex items-center justify-between bg-[#1b120c] p-4 rounded-md border-2 border-[#523722]">
                  <div>
                    <h3 className="text-xs font-black uppercase text-[#f6ead3] tracking-wider flex items-center gap-2">
                      <Keyboard size={16} className="text-[#f5c258]" /> Atalhos do Teclado (PC)
                    </h3>
                    <p className="text-[9px] text-[#9c8262] font-bold uppercase mt-0.5">Clique em qualquer atalho para alterar a tecla</p>
                  </div>
                  {setShortcuts && (
                    <button
                      onClick={() => {
                        sound.playClick();
                        setShortcuts(defaultShortcuts);
                        localStorage.removeItem('pixel_shortcuts');
                      }}
                      className="px-3 py-1.5 bg-[#2a1d14] hover:bg-[#38271c] text-[#d8c29d] hover:text-[#fff6e3] text-[10px] font-bold rounded border border-[#523722] transition-all flex items-center gap-1.5"
                      title="Restaurar Atalhos Padrão"
                    >
                      <RotateCcw size={12} /> Resetar
                    </button>
                  )}
                </div>

                <div className="space-y-5">
                  {shortcutCategories.map(cat => (
                    <div key={cat.name} className="space-y-2">
                      <div className="text-[9px] font-black text-[#9c8262] uppercase tracking-[0.2em]">{cat.name}</div>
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
                              className={`p-3 rounded-md border-2 flex items-center justify-between cursor-pointer transition-all ${
                                isConfiguring 
                                  ? 'bg-[#362417] border-[#f0c46c]' 
                                  : 'bg-[#1b120c] hover:bg-[#2a1d14] border-[#523722] hover:border-[#8b5a2b]'
                              }`}
                            >
                              <span className="text-[11px] font-bold text-[#f6ead3]">{shortcutLabels[keyId] || keyId}</span>
                              <span className={`px-2.5 py-1 rounded text-[10px] font-black uppercase tracking-wider border ${
                                isConfiguring
                                  ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c]'
                                  : 'bg-[#2a1d14] text-[#f5c258] border-[#523722]'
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
