import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Search, Sparkles, Compass, Layers, Palette, PenTool, Keyboard, CheckCircle2, XCircle, ChevronRight } from 'lucide-react';
import {
  PixelPencilIcon,
  PixelEraserIcon,
  PixelBucketIcon,
  PixelPipetteIcon,
  PixelShapeIcon,
  PixelSelectIcon,
  PixelLayersIcon,
  PixelFramesIcon,
  PixelBookTipsIcon,
} from './PixelIcons';

export interface DrawingTipsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTool?: string;
  onStartInteractiveTour?: () => void;
}

type TipCategory = 'all' | 'tools' | 'lineart' | 'color' | 'animation' | 'shortcuts';

interface TipItem {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<TipCategory, 'all'>;
  toolMatch?: string[];
  level: 'Iniciante' | 'Intermediário' | 'Avançado';
  bullets: string[];
  proTip: string;
  diagramType: 'jaggies' | 'dithering' | 'hueshift' | 'onionskin' | 'tools' | 'layers' | 'shortcuts';
}

const TIPS_DATA: TipItem[] = [
  {
    id: 'clean-lines-jaggies',
    title: 'Curvas Limpas & Eliminação de "Jaggies"',
    subtitle: 'Como evitar degraus quebrados no contorno pixelado',
    category: 'lineart',
    toolMatch: ['pencil', 'eraser', 'line', 'curve'],
    level: 'Iniciante',
    bullets: [
      'Evite sequências irregulares de pixels (ex: 3 pixels -> 1 pixel -> 3 pixels) em curvas.',
      'Mantenha uma progressão suave e decrescente (ex: 3 -> 2 -> 1 -> 1 -> 2 -> 3).',
      'Ative o "Pixel Perfect" nas opções do Lápis para remover cantos duplos automaticamente enquanto desenha.',
    ],
    proTip: 'Use a Borracha de 1px para esculpir cantos extras depois de traçar o esboço rápido.',
    diagramType: 'jaggies',
  },
  {
    id: 'hue-shifting',
    title: 'Hue Shifting (Deslocamento de Matiz)',
    subtitle: 'Sombras vivas sem deixar o desenho acinzentado ou sujo',
    category: 'color',
    toolMatch: ['palette', 'eyedropper', 'bucket'],
    level: 'Intermediário',
    bullets: [
      'Nunca escureça uma cor apenas puxando para o preto puro.',
      'Para SOMBRAS: mova o seletor de cor em direção ao Azul, Roxo ou Violeta enquanto reduz o brilho.',
      'Para LUZES: mova o seletor em direção ao Amarelo ou Ciano enquanto aumenta o brilho.',
    ],
    proTip: 'Com apenas 4 tons bem escolhidos com Hue Shifting, seu sprite ganha profundidade profissional.',
    diagramType: 'hueshift',
  },
  {
    id: 'dithering-texture',
    title: 'Dithering & Texturas em Baixa Resolução',
    subtitle: 'Mistura óptica de cores usando padrões de xadrez',
    category: 'color',
    toolMatch: ['dithering', 'pencil', 'bucket', 'gradient'],
    level: 'Intermediário',
    bullets: [
      'O Dithering cria a ilusão de uma terceira cor intermediária alternando pixels em padrão xadrez.',
      'Use a ferramenta Sombreamento (Dithering) ou o Pincel Xadrez para transições suaves em céus, armaduras e sombras amplas.',
      'Em sprites muito pequenos (16×16 ou 32×32), use dithering com moderação para não gerar ruído visual.',
    ],
    proTip: 'Experimente variar a densidade (50% xadrez, 25% espaçado) para criar degradês retrô autênticos.',
    diagramType: 'dithering',
  },
  {
    id: 'tool-mastery',
    title: 'Domínio Rápido das Ferramentas de Criação',
    subtitle: 'Fluxo ágil entre Lápis, Balde, Formas e Seleção',
    category: 'tools',
    toolMatch: ['pencil', 'eraser', 'bucket', 'eyedropper', 'line', 'rectangle', 'circle', 'select', 'magic-wand', 'move', 'lasso'],
    level: 'Iniciante',
    bullets: [
      'Lápis & Simetria: Ative o Espelhamento Horizontal/Vertical na barra superior para desenhar rostos, escudos e personagens na metade do tempo.',
      'Balde Inteligente: Ajuste a Tolerância na barra rápida para preencher áreas com variações leves de cor ou desative "Contíguo" para trocar uma cor no quadro inteiro.',
      'Seleção & Laço: Segure Shift ou use os modos de Seleção para mover, espelhar, rotacionar ou copiar partes do sprite sem redesenhar.',
    ],
    proTip: 'Use a barra rápida acima das ferramentas para trocar tamanho (1px a 32px) com um único toque, sem abrir janelas.',
    diagramType: 'tools',
  },
  {
    id: 'layers-workflow',
    title: 'Organização Profissional em Camadas',
    subtitle: 'Separe esboço, lineart, cores base e iluminação',
    category: 'animation',
    toolMatch: ['layers'],
    level: 'Iniciante',
    bullets: [
      'Camada 1 (Fundo): Rascunho livre com opacidade reduzida em 30%.',
      'Camada 2 (Meio): Cores chapadas (silhouette) para testar leitura da forma.',
      'Camada 3 (Topo): Contorno limpo (Lineart) e brilhos finais com modos de mesclagem (Multiply / Add).',
    ],
    proTip: 'Bloqueie os pixels transparentes (Alpha Lock) ao sombrear para nunca pintar fora da silhueta!',
    diagramType: 'layers',
  },
  {
    id: 'onion-skin-animation',
    title: 'Animação Fluida com Papel Cebola (Onion Skin)',
    subtitle: 'Dê vida aos seus sprites quadro a quadro',
    category: 'animation',
    toolMatch: ['frames'],
    level: 'Avançado',
    bullets: [
      'Ative o Onion Skin no painel de Quadros para visualizar o quadro anterior em transparência sob o desenho atual.',
      'Para ciclos de caminhada ou ataque, duplique o quadro base e mova apenas os membros necessários usando a Seleção.',
      'Deslocar 1 único pixel no peito e na cabeça já cria uma animação de respiração (Idle) convincente.',
    ],
    proTip: 'Exporte em GIF Animado ou Spritesheet PNG na seção de Exportação para usar direto na sua engine de jogos.',
    diagramType: 'onionskin',
  },
  {
    id: 'shortcuts-gestures',
    title: 'Atalhos de Teclado & Gestos de Toque',
    subtitle: 'Velocidade máxima no Computador e no Celular',
    category: 'shortcuts',
    toolMatch: ['pan'],
    level: 'Iniciante',
    bullets: [
      'No Celular: Use 2 dedos em pinça para dar Zoom e arrastar a tela sem riscar o desenho.',
      'No Computador: Roda do mouse aplica Zoom; botão do meio ou Espaço + Arrastar move a tela; B (Lápis), E (Borracha), G (Balde), I (Conta-gotas), Ctrl+Z (Desfazer).',
      'Alternância PC/Mobile: Use o botão de modo Desktop na barra superior para fixar painéis laterais em telas maiores.',
    ],
    proTip: 'Pressione a tecla "?" ou clique no ícone de livro na barra superior a qualquer momento para ver a dica da ferramenta ativa.',
    diagramType: 'shortcuts',
  },
];

const PixelDiagram: React.FC<{ type: TipItem['diagramType'] }> = ({ type }) => {
  switch (type) {
    case 'jaggies':
      return (
        <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-[#0b0e17] border border-white/10">
          <div className="flex flex-col items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1">
              <XCircle className="w-3 h-3" /> Jaggies (Quebrado)
            </span>
            <svg viewBox="0 0 12 8" className="w-24 h-16 bg-[#131824] rounded border border-rose-500/20" shapeRendering="crispEdges">
              <rect x="1" y="6" width="3" height="1" fill="#f43f5e" />
              <rect x="4" y="5" width="1" height="1" fill="#fbbf24" />
              <rect x="5" y="4" width="3" height="1" fill="#f43f5e" />
              <rect x="8" y="2" width="1" height="2" fill="#fbbf24" />
              <rect x="9" y="1" width="2" height="1" fill="#f43f5e" />
            </svg>
            <span className="text-[10px] text-slate-400 font-mono">Ritmo: 3 - 1 - 3 - 2</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Curva Limpa
            </span>
            <svg viewBox="0 0 12 8" className="w-24 h-16 bg-[#131824] rounded border border-emerald-500/20" shapeRendering="crispEdges">
              <rect x="1" y="6" width="3" height="1" fill="#10b981" />
              <rect x="4" y="5" width="2" height="1" fill="#10b981" />
              <rect x="6" y="4" width="2" height="1" fill="#34d399" />
              <rect x="8" y="3" width="1" height="1" fill="#34d399" />
              <rect x="9" y="1" width="1" height="2" fill="#6ee7b7" />
            </svg>
            <span className="text-[10px] text-slate-400 font-mono">Ritmo: 3 - 2 - 2 - 1</span>
          </div>
        </div>
      );
    case 'hueshift':
      return (
        <div className="p-3 rounded-xl bg-[#0b0e17] border border-white/10 flex flex-col gap-2">
          <div className="flex items-center justify-between text-[10px] text-slate-400">
            <span>Rampa Monocromática (Sem vida)</span>
            <span className="text-rose-400 font-semibold">Evite</span>
          </div>
          <div className="grid grid-cols-5 h-5 rounded overflow-hidden border border-white/10">
            <div style={{ background: '#1f2937' }} />
            <div style={{ background: '#374151' }} />
            <div style={{ background: '#22c55e' }} />
            <div style={{ background: '#86efac' }} />
            <div style={{ background: '#dcfce7' }} />
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
            <span>Hue Shifting (Sombra Fria → Luz Quente)</span>
            <span className="text-emerald-400 font-semibold">Ideal</span>
          </div>
          <div className="grid grid-cols-5 h-6 rounded overflow-hidden border border-emerald-500/30 shadow-inner">
            <div style={{ background: '#1e1b4b' }} title="Sombra Profunda (Índigo)" />
            <div style={{ background: '#0f766e' }} title="Sombra Média (Teal)" />
            <div style={{ background: '#10b981' }} title="Cor Base (Esmeralda)" />
            <div style={{ background: '#84cc16' }} title="Luz (Lima)" />
            <div style={{ background: '#fef08a' }} title="Brilho Máximo (Amarelo)" />
          </div>
        </div>
      );
    case 'dithering':
      return (
        <div className="p-3 rounded-xl bg-[#0b0e17] border border-white/10 flex items-center justify-around">
          <svg viewBox="0 0 16 6" className="w-48 h-16 rounded border border-white/10" shapeRendering="crispEdges">
            <rect x="0" y="0" width="16" height="6" fill="#312e81" />
            {/* 25% */}
            <rect x="3" y="1" width="1" height="1" fill="#38bdf8" />
            <rect x="3" y="3" width="1" height="1" fill="#38bdf8" />
            <rect x="4" y="2" width="1" height="1" fill="#38bdf8" />
            <rect x="4" y="4" width="1" height="1" fill="#38bdf8" />
            {/* 50% checkerboard */}
            {[5, 6, 7, 8, 9].map((col) =>
              [0, 1, 2, 3, 4, 5].map((row) =>
                (col + row) % 2 === 0 ? (
                  <rect key={`${col}-${row}`} x={col} y={row} width="1" height="1" fill="#38bdf8" />
                ) : null
              )
            )}
            {/* 75% + Solid */}
            <rect x="10" y="0" width="6" height="6" fill="#38bdf8" />
            <rect x="10" y="1" width="1" height="1" fill="#312e81" />
            <rect x="10" y="3" width="1" height="1" fill="#312e81" />
            <rect x="11" y="2" width="1" height="1" fill="#312e81" />
            <rect x="11" y="4" width="1" height="1" fill="#312e81" />
          </svg>
          <div className="text-[11px] text-slate-300 space-y-1">
            <div className="font-bold text-sky-400">2 Cores = 4 Tons</div>
            <p className="text-[10px] text-slate-400 leading-tight max-w-[140px]">
              O padrão xadrez cria degradês retrô perfeitos sem adicionar novas cores à paleta.
            </p>
          </div>
        </div>
      );
    case 'onionskin':
      return (
        <div className="p-3 rounded-xl bg-[#0b0e17] border border-white/10 flex items-center justify-around">
          <svg viewBox="0 0 16 10" className="w-36 h-20 bg-[#131824] rounded border border-white/10" shapeRendering="crispEdges">
            {/* Ghost previous frame */}
            <g opacity="0.3">
              <rect x="3" y="4" width="3" height="3" fill="#f43f5e" />
              <rect x="4" y="7" width="1" height="2" fill="#f43f5e" />
            </g>
            {/* Current active frame */}
            <g>
              <rect x="7" y="2" width="3" height="3" fill="#38bdf8" />
              <rect x="8" y="5" width="1" height="2" fill="#38bdf8" />
            </g>
            {/* Next ghost */}
            <g opacity="0.25">
              <rect x="11" y="4" width="3" height="3" fill="#10b981" />
              <rect x="12" y="7" width="1" height="2" fill="#10b981" />
            </g>
          </svg>
          <div className="text-[10px] text-slate-300 space-y-1 max-w-[155px]">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-rose-500/40 inline-block" /> Quadro Anterior (Fantasma)
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-sky-400 inline-block" /> Quadro Atual (100%)
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400/40 inline-block" /> Próximo Arco
            </div>
          </div>
        </div>
      );
    default:
      return (
        <div className="grid grid-cols-4 gap-2 p-2.5 rounded-xl bg-[#0b0e17] border border-white/10">
          <div className="flex flex-col items-center gap-1 p-2 rounded-lg bg-white/[0.03]">
            <PixelPencilIcon size={20} className="text-sky-400" />
            <span className="text-[10px] font-bold text-slate-300">Lápis (B)</span>
          </div>
          <div className="flex flex-col items-center gap-1 p-2 rounded-lg bg-white/[0.03]">
            <PixelEraserIcon size={20} className="text-rose-400" />
            <span className="text-[10px] font-bold text-slate-300">Borracha (E)</span>
          </div>
          <div className="flex flex-col items-center gap-1 p-2 rounded-lg bg-white/[0.03]">
            <PixelBucketIcon size={20} className="text-amber-400" />
            <span className="text-[10px] font-bold text-slate-300">Balde (G)</span>
          </div>
          <div className="flex flex-col items-center gap-1 p-2 rounded-lg bg-white/[0.03]">
            <PixelSelectIcon size={20} className="text-emerald-400" />
            <span className="text-[10px] font-bold text-slate-300">Seleção (M)</span>
          </div>
        </div>
      );
  }
};

export const DrawingTipsModal: React.FC<DrawingTipsModalProps> = ({
  isOpen,
  onClose,
  currentTool,
  onStartInteractiveTour,
}) => {
  const [category, setCategory] = useState<TipCategory>('all');
  const [search, setSearch] = useState('');

  const categories: { id: TipCategory; label: string; icon: React.ReactNode }[] = [
    { id: 'all', label: 'Todas', icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'lineart', label: 'Traço & Formas', icon: <PenTool className="w-3.5 h-3.5" /> },
    { id: 'color', label: 'Cores & Luz', icon: <Palette className="w-3.5 h-3.5" /> },
    { id: 'tools', label: 'Ferramentas', icon: <Compass className="w-3.5 h-3.5" /> },
    { id: 'animation', label: 'Camadas & Animação', icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'shortcuts', label: 'Atalhos', icon: <Keyboard className="w-3.5 h-3.5" /> },
  ];

  const filteredTips = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = TIPS_DATA.filter((tip) => {
      if (category !== 'all' && tip.category !== category) return false;
      if (!q) return true;
      return (
        tip.title.toLowerCase().includes(q) ||
        tip.subtitle.toLowerCase().includes(q) ||
        tip.bullets.some((b) => b.toLowerCase().includes(q)) ||
        tip.proTip.toLowerCase().includes(q)
      );
    });

    if (currentTool) {
      return [...list].sort((a, b) => {
        const aMatch = a.toolMatch?.includes(currentTool) ? 1 : 0;
        const bMatch = b.toolMatch?.includes(currentTool) ? 1 : 0;
        return bMatch - aMatch;
      });
    }
    return list;
  }, [category, search, currentTool]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[150] flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: 10 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl bg-[#111622] border border-white/15 shadow-2xl overflow-hidden text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-4 bg-[#161c2c] border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400 shadow-inner">
                  <PixelBookTipsIcon size={22} />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-white flex items-center gap-2">
                    Guia Prático de Pixel Art
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/25">
                      Estúdio
                    </span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    Técnicas visuais diretas, atalhos e domínio das ferramentas sem sair do fluxo
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
                title="Fechar (Esc)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search & Category Filter Bar */}
            <div className="px-4 sm:px-6 py-3 bg-[#131826] border-b border-white/10 space-y-2.5">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar técnica, ferramenta, dithering, curvas, atalhos..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0b0e17] border border-white/10 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400/60"
                  />
                </div>
                {onStartInteractiveTour && (
                  <button
                    onClick={() => {
                      onClose();
                      onStartInteractiveTour();
                    }}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-sky-500/20 transition-all shrink-0"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Tour Guiado na Tela
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {categories.map((cat) => {
                  const active = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setCategory(cat.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all ${
                        active
                          ? 'bg-sky-500 text-white shadow-sm shadow-sky-500/30'
                          : 'bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-slate-200 border border-white/5'
                      }`}
                    >
                      {cat.icon}
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Content Cards */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 custom-scrollbar">
              {filteredTips.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-sm">
                  Nenhuma dica encontrada para &ldquo;{search}&rdquo;.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredTips.map((tip) => {
                    const isMatchedTool = currentTool && tip.toolMatch?.includes(currentTool);
                    return (
                      <div
                        key={tip.id}
                        className={`rounded-xl p-4 flex flex-col justify-between gap-3 border transition-colors ${
                          isMatchedTool
                            ? 'bg-[#172036] border-sky-400/40 shadow-lg shadow-sky-500/5'
                            : 'bg-[#151b2b] border-white/10 hover:border-white/20'
                        }`}
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="text-sm font-extrabold text-white">{tip.title}</h3>
                                {isMatchedTool && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-sky-500/20 text-sky-300 border border-sky-400/30">
                                    Ferramenta Atual
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-400 mt-0.5">{tip.subtitle}</p>
                            </div>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded border shrink-0 ${
                                tip.level === 'Iniciante'
                                  ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25'
                                  : tip.level === 'Intermediário'
                                  ? 'bg-amber-500/10 text-amber-300 border-amber-500/25'
                                  : 'bg-purple-500/10 text-purple-300 border-purple-500/25'
                              }`}
                            >
                              {tip.level}
                            </span>
                          </div>

                          <PixelDiagram type={tip.diagramType} />

                          <ul className="space-y-1.5 pt-1">
                            {tip.bullets.map((b, i) => (
                              <li key={i} className="text-xs text-slate-300 flex items-start gap-2 leading-relaxed">
                                <span className="w-1.5 h-1.5 rounded-xs bg-sky-400 mt-1.5 shrink-0" />
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="mt-1 pt-2.5 border-t border-white/10 flex items-start gap-2 text-[11px] text-amber-300/90">
                          <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                          <span>
                            <strong className="font-bold text-amber-300">Dica Pro:</strong> {tip.proTip}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-4 sm:px-6 py-3 bg-[#161c2c] border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
              <span>Pressione <kbd className="px-1.5 py-0.5 rounded bg-black/40 border border-white/10 text-slate-300 font-mono text-[10px]">ESC</kbd> ou clique fora para voltar ao canvas</span>
              <button
                onClick={onClose}
                className="px-4 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold transition-colors"
              >
                Entendi
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
