import React, { useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Search,
  Play,
  Square,
  Plus,
  Trash2,
  Music,
  Sparkles,
  Upload,
  X,
  GripVertical,
  Repeat,
} from 'lucide-react';
import { SFX_CATALOG, SFX_CATEGORIES, type SfxPreset } from '../../data/sfxCatalog';
import type { AnimationAudioClip } from '../../types';
import { animationAudio, saveCustomAudioFile } from '../../services/animationAudio';
import { sound } from '../../sound';
import { useFluidDrag } from '../../utils/useFluidDrag';

interface AudioFxPanelProps {
  isOpen: boolean;
  onClose: () => void;
  framesCount: number;
  currentFrame: number;
  setCurrentFrame: (idx: number) => void;
  audioClips: AnimationAudioClip[];
  setAudioClips: React.Dispatch<React.SetStateAction<AnimationAudioClip[]>>;
  isPlaying: boolean;
  onTogglePlay: () => void;
}

export const AudioFxPanel: React.FC<AudioFxPanelProps> = ({
  isOpen,
  onClose,
  framesCount,
  currentFrame,
  setCurrentFrame,
  audioClips,
  setAudioClips,
  isPlaying,
  onTogglePlay,
}) => {
  const [tab, setTab] = useState<'library' | 'tracks'>('library');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [masterMuted, setMasterMuted] = useState(() => animationAudio.isMasterMuted());
  const [uploading, setUploading] = useState(false);
  const [uploadMode, setUploadMode] = useState<'sfx' | 'music'>('music');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { panelRef, isDragging, startDrag } = useFluidDrag({
    syncKey: isOpen ? 'audio-open' : 'audio-closed',
    threshold: 0,
  });

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SFX_CATALOG.filter((item) => {
      if (selectedCategory !== 'Todos' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.tags.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      );
    });
  }, [search, selectedCategory]);

  if (!isOpen) return null;

  const handlePreview = (id: string, url: string, volume = 0.85) => {
    animationAudio.unlock();
    if (previewId === id) {
      animationAudio.stopPreview();
      setPreviewId(null);
      return;
    }
    setPreviewId(id);
    animationAudio.playPreview(url, volume);
    setTimeout(() => {
      setPreviewId((curr) => (curr === id ? null : curr));
    }, 2500);
  };

  const handleAddPresetToFrame = (preset: SfxPreset) => {
    sound.playClick();
    animationAudio.unlock();
    const newClip: AnimationAudioClip = {
      id: `clip_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: preset.title,
      url: preset.url,
      kind: 'sfx',
      frameIndex: currentFrame,
      volume: 0.9,
      category: preset.category,
      duration: preset.duration,
      sourceName: preset.source,
    };
    setAudioClips((prev) => [...prev, newClip]);
    animationAudio.triggerSfx(preset.url, 0.75);
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      animationAudio.unlock();
      const { idbUrl, duration } = await saveCustomAudioFile(file);
      const cleanName = file.name.replace(/\.[^/.]+$/, '').slice(0, 42);
      const isLongTrack = uploadMode === 'music' || duration > 5;
      const newClip: AnimationAudioClip = {
        id: `clip_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: cleanName || 'Áudio Importado',
        url: idbUrl,
        kind: isLongTrack ? 'music' : 'sfx',
        frameIndex: isLongTrack ? 0 : currentFrame,
        volume: isLongTrack ? 0.65 : 0.9,
        duration,
        loop: isLongTrack,
        category: isLongTrack ? 'Música / Trilha' : 'Áudio Próprio',
        sourceName: 'Arquivo Próprio',
      };
      setAudioClips((prev) => [...prev, newClip]);
      setTab('tracks');
      sound.playAction();
    } catch (err) {
      console.error('Erro ao importar áudio:', err);
    } finally {
      setUploading(false);
    }
  };

  const toggleMuteMaster = () => {
    const next = !masterMuted;
    setMasterMuted(next);
    animationAudio.setMasterMuted(next);
  };

  const updateClip = (id: string, patch: Partial<AnimationAudioClip>) => {
    setAudioClips((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const removeClip = (id: string) => {
    sound.playClick();
    setAudioClips((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <div className="fixed inset-0 z-[140] pointer-events-none flex items-center justify-center p-2 sm:p-4">
      <div
        ref={panelRef}
        onPointerDown={(e) => e.stopPropagation()}
        style={{
          touchAction: 'manipulation',
          cursor: isDragging ? 'grabbing' : 'default',
        }}
        className="pointer-events-auto w-[440px] max-w-[96vw] h-[540px] max-h-[84vh] pixel-floating-panel rounded-lg flex flex-col overflow-hidden text-[#f6ead3] shadow-[0_18px_48px_rgba(0,0,0,0.85)]"
      >
        {/* Header Drag Handle */}
        <div
          onPointerDown={startDrag}
          style={{ touchAction: 'none' }}
          className="flex items-center justify-between px-3 py-2.5 bg-[#362417] border-b-2 border-[#6e4826] cursor-grab active:cursor-grabbing shrink-0 select-none"
        >
          <div className="flex items-center gap-2 min-w-0">
            <GripVertical size={15} className="text-[#c4ad8d] shrink-0" />
            <div className="p-1.5 bg-[#1b120c] border border-[#523722] rounded text-[#f5c258] shrink-0">
              <Volume2 size={14} />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-pixel text-[9px] sm:text-[10px] text-[#f6ead3] uppercase truncate">
                Estúdio Áudio FX & Música
              </span>
              <span className="text-[9px] font-bold text-[#e0a243] uppercase tracking-wider">
                {SFX_CATALOG.length} Efeitos Reais • Quadro #{currentFrame + 1}/{framesCount}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0" data-no-drag="true">
            <button
              onClick={toggleMuteMaster}
              title={masterMuted ? 'Ativar Som da Animação' : 'Silenciar Som da Animação'}
              className={`p-1.5 rounded border text-xs transition-colors ${
                masterMuted
                  ? 'bg-[#5c201b] border-[#a84439] text-[#f5b4ad]'
                  : 'bg-[#1b120c] border-[#523722] text-[#d8c29d] hover:text-[#fff6e3]'
              }`}
            >
              {masterMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
            <button
              onClick={() => {
                animationAudio.stopPreview();
                onClose();
              }}
              title="Fechar Áudio FX"
              className="p-1.5 bg-[#361614] hover:bg-[#5c201b] text-[#f5b4ad] hover:text-[#fff6e3] rounded border border-[#8c3b32] transition-colors"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Navigation Tabs + Quick Upload Bar */}
        <div className="flex items-center gap-1.5 p-2 bg-[#1b120c] border-b-2 border-[#523722] shrink-0">
          <button
            onClick={() => {
              sound.playClick();
              setTab('library');
            }}
            className={`flex-1 py-1.5 px-2 rounded border-2 text-[9px] font-pixel uppercase flex items-center justify-center gap-1.5 transition-all ${
              tab === 'library'
                ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]'
                : 'bg-[#2a1d14] text-[#d8c29d] border-[#523722] hover:text-[#fff6e3]'
            }`}
          >
            <Sparkles size={12} /> Biblioteca ({SFX_CATALOG.length})
          </button>
          <button
            onClick={() => {
              sound.playClick();
              setTab('tracks');
            }}
            className={`flex-1 py-1.5 px-2 rounded border-2 text-[9px] font-pixel uppercase flex items-center justify-center gap-1.5 transition-all ${
              tab === 'tracks'
                ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]'
                : 'bg-[#2a1d14] text-[#d8c29d] border-[#523722] hover:text-[#fff6e3]'
            }`}
          >
            <Music size={12} /> Na Cena ({audioClips.length})
          </button>
          <button
            onClick={() => {
              sound.playClick();
              onTogglePlay();
            }}
            title={isPlaying ? 'Pausar Animação' : 'Testar Animação com Áudio'}
            className={`px-2.5 py-1.5 rounded border-2 text-[9px] font-black uppercase flex items-center gap-1 transition-all ${
              isPlaying
                ? 'bg-[#6b2620] border-[#e07a6f] text-[#fff6e3]'
                : 'bg-[#193b27] border-[#4ca66b] text-[#d6fae2] hover:brightness-110'
            }`}
          >
            {isPlaying ? <Square size={11} /> : <Play size={11} />}
            <span className="hidden sm:inline">{isPlaying ? 'Parar' : 'Play'}</span>
          </button>
        </div>

        {/* TAB 1: Built-in 132 CC0 SFX Library */}
        {tab === 'library' && (
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            {/* Search + Category Filter */}
            <div className="p-2.5 bg-[#140d08] border-b border-[#523722] flex flex-col gap-2 shrink-0">
              <div className="relative flex items-center">
                <Search size={14} className="absolute left-2.5 text-[#9c8262]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar: soco, explosão, espada, laser, pulo..."
                  className="w-full bg-[#1b120c] border-2 border-[#523722] focus:border-[#f0c46c] rounded-md pl-8 pr-8 py-1.5 text-[11px] text-[#f6ead3] placeholder-[#82684b] outline-none"
                />
                {search && (
                  <button
                    onClick={() => setSearch('')}
                    className="absolute right-2 text-[#9c8262] hover:text-[#fff6e3]"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              {/* Category Chips */}
              <div
                style={{ touchAction: 'pan-x', WebkitOverflowScrolling: 'touch' }}
                className="flex items-center gap-1.5 overflow-x-auto pb-1 hide-scrollbar"
              >
                {SFX_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      sound.playClick();
                      setSelectedCategory(cat);
                    }}
                    className={`px-2.5 py-1 rounded text-[9px] font-black uppercase whitespace-nowrap border transition-all shrink-0 ${
                      selectedCategory === cat
                        ? 'bg-[#e09124] text-[#140d08] border-[#f5c258]'
                        : 'bg-[#1b120c] text-[#d8c29d] border-[#523722] hover:border-[#8b5a2b]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Sound Cards List */}
            <div
              style={{ touchAction: 'pan-y', WebkitOverflowScrolling: 'touch' }}
              className="flex-1 overflow-y-auto p-2.5 space-y-1.5 custom-scrollbar bg-[#140d08]"
            >
              {filteredCatalog.length === 0 ? (
                <div className="py-10 text-center text-[11px] text-[#9c8262]">
                  Nenhum efeito encontrado para "{search}".
                </div>
              ) : (
                filteredCatalog.map((preset) => {
                  const isPrev = previewId === preset.id;
                  const countInFrame = audioClips.filter(
                    (c) => c.url === preset.url && c.frameIndex === currentFrame
                  ).length;

                  return (
                    <div
                      key={preset.id}
                      className="flex items-center justify-between gap-2 p-2 rounded-md bg-[#1b120c] hover:bg-[#241811] border border-[#523722] transition-colors"
                    >
                      <button
                        onClick={() => handlePreview(preset.id, preset.url)}
                        title="Ouvir prévia"
                        className={`w-8 h-8 rounded flex items-center justify-center shrink-0 border transition-all active:scale-95 ${
                          isPrev
                            ? 'bg-[#e09124] text-[#140d08] border-[#f5c258]'
                            : 'bg-[#2a1d14] text-[#f5c258] border-[#523722] hover:border-[#f0c46c]'
                        }`}
                      >
                        {isPrev ? <Square size={12} /> : <Play size={13} />}
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="text-[11px] font-black text-[#f6ead3] truncate">
                          {preset.title}
                        </div>
                        <div className="flex items-center gap-1.5 text-[9px] text-[#9c8262] font-bold">
                          <span className="text-[#e0a243]">{preset.category}</span>
                          <span>•</span>
                          <span>{preset.duration.toFixed(2)}s</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleAddPresetToFrame(preset)}
                        className="px-2.5 py-1.5 rounded bg-[#2d573b] hover:bg-[#386e4a] border border-[#549e6b] text-[#fff6e3] text-[9px] font-black uppercase flex items-center gap-1 shrink-0 active:translate-y-0.5 transition-all"
                        title={`Adicionar ao Quadro #${currentFrame + 1}`}
                      >
                        <Plus size={12} />
                        <span>Q{currentFrame + 1}</span>
                        {countInFrame > 0 && (
                          <span className="ml-0.5 px-1 rounded bg-[#140d08]/70 text-[#f5c258]">
                            {countInFrame}
                          </span>
                        )}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Active Audio / Music Tracks + Custom Upload */}
        {tab === 'tracks' && (
          <div
            style={{ touchAction: 'pan-y', WebkitOverflowScrolling: 'touch' }}
            className="flex-1 min-h-0 overflow-y-auto p-3 space-y-3 custom-scrollbar bg-[#140d08]"
          >
            {/* Upload Section */}
            <div className="p-3 rounded-md bg-[#1b120c] border-2 border-[#523722] flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase text-[#f5c258]">
                  Importar MP3 / WAV / Áudio Próprio
                </span>
                <div className="flex items-center gap-1 bg-[#140d08] p-0.5 rounded border border-[#523722]">
                  <button
                    onClick={() => setUploadMode('music')}
                    className={`px-2 py-0.5 rounded text-[8px] font-black uppercase transition-colors ${
                      uploadMode === 'music' ? 'bg-[var(--accent-color)] text-[#fff6e3]' : 'text-[#9c8262]'
                    }`}
                  >
                    Música Fundo
                  </button>
                  <button
                    onClick={() => setUploadMode('sfx')}
                    className={`px-2 py-0.5 rounded text-[8px] font-black uppercase transition-colors ${
                      uploadMode === 'sfx' ? 'bg-[var(--accent-color)] text-[#fff6e3]' : 'text-[#9c8262]'
                    }`}
                  >
                    FX no Q{currentFrame + 1}
                  </button>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac"
                onChange={handleUploadFile}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="w-full py-2.5 px-3 rounded-md bg-[#2a1d14] hover:bg-[#3a281c] border-2 border-dashed border-[#8b5a2b] text-[#f6ead3] flex items-center justify-center gap-2 text-[10px] font-black uppercase transition-all active:scale-[0.99]"
              >
                <Upload size={14} className="text-[#f5c258]" />
                {uploading ? 'Processando Áudio...' : 'Escolher Música ou Efeito do Dispositivo'}
              </button>
            </div>

            {/* Tracks List */}
            {audioClips.length === 0 ? (
              <div className="py-8 px-4 text-center rounded-md border border-dashed border-[#523722] bg-[#1b120c]/50">
                <Music size={24} className="mx-auto mb-2 text-[#8b5a2b]" />
                <p className="text-[11px] font-bold text-[#d8c29d]">
                  Nenhum áudio adicionado na animação ainda.
                </p>
                <p className="text-[10px] text-[#9c8262] mt-1">
                  Escolha um dos {SFX_CATALOG.length} efeitos da aba Biblioteca ou importe sua música acima!
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {audioClips.map((clip) => (
                  <div
                    key={clip.id}
                    className="p-2.5 rounded-md bg-[#1b120c] border-2 border-[#523722] flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <button
                          onClick={() => handlePreview(clip.id, clip.url, clip.volume)}
                          className="w-7 h-7 rounded bg-[#2a1d14] hover:bg-[#e09124] hover:text-[#140d08] text-[#f5c258] border border-[#523722] flex items-center justify-center shrink-0"
                          title="Ouvir"
                        >
                          {previewId === clip.id ? <Square size={11} /> : <Play size={12} />}
                        </button>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[7px] font-black uppercase ${
                                clip.kind === 'music'
                                  ? 'bg-[#2a3b5c] text-[#a7c7ff]'
                                  : 'bg-[#4d2f18] text-[#f5c258]'
                              }`}
                            >
                              {clip.kind === 'music' ? 'MÚSICA' : 'FX'}
                            </span>
                            <span className="text-[11px] font-black text-[#f6ead3] truncate">
                              {clip.name}
                            </span>
                          </div>
                          <div className="text-[9px] text-[#9c8262] font-bold">
                            {clip.kind === 'music'
                              ? `Inicia no Quadro #${clip.frameIndex + 1}`
                              : `Dispara no Quadro #${clip.frameIndex + 1}`}
                            {clip.duration ? ` • ${clip.duration.toFixed(1)}s` : ''}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => updateClip(clip.id, { muted: !clip.muted })}
                          title={clip.muted ? 'Ativar' : 'Mutar'}
                          className={`p-1.5 rounded border text-[10px] ${
                            clip.muted
                              ? 'bg-[#5c201b] border-[#a84439] text-[#f5b4ad]'
                              : 'bg-[#2a1d14] border-[#523722] text-[#d8c29d]'
                          }`}
                        >
                          {clip.muted ? <VolumeX size={12} /> : <Volume2 size={12} />}
                        </button>
                        {clip.kind === 'music' && (
                          <button
                            onClick={() => updateClip(clip.id, { loop: clip.loop === false })}
                            title="Repetir em loop"
                            className={`p-1.5 rounded border ${
                              clip.loop !== false
                                ? 'bg-[#193b27] border-[#4ca66b] text-[#d6fae2]'
                                : 'bg-[#2a1d14] border-[#523722] text-[#9c8262]'
                            }`}
                          >
                            <Repeat size={12} />
                          </button>
                        )}
                        <button
                          onClick={() => removeClip(clip.id)}
                          title="Remover áudio"
                          className="p-1.5 rounded bg-[#361614] hover:bg-[#5c201b] border border-[#8c3b32] text-[#f5b4ad]"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>

                    {/* Frame Placement & Volume Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[#523722]/60">
                      <div className="flex items-center gap-1">
                        <span className="text-[9px] font-bold text-[#9c8262] uppercase mr-1">Quadro:</span>
                        <button
                          onClick={() =>
                            updateClip(clip.id, { frameIndex: Math.max(0, clip.frameIndex - 1) })
                          }
                          className="w-5 h-5 rounded bg-[#2a1d14] border border-[#523722] text-[#f6ead3] text-[10px] font-black"
                        >
                          -
                        </button>
                        <button
                          onClick={() => setCurrentFrame(Math.min(framesCount - 1, clip.frameIndex))}
                          className="px-2 py-0.5 rounded bg-[#140d08] border border-[#523722] text-[#f5c258] text-[9px] font-black"
                          title="Ir para este quadro"
                        >
                          #{clip.frameIndex + 1}
                        </button>
                        <button
                          onClick={() =>
                            updateClip(clip.id, {
                              frameIndex: Math.min(Math.max(0, framesCount - 1), clip.frameIndex + 1),
                            })
                          }
                          className="w-5 h-5 rounded bg-[#2a1d14] border border-[#523722] text-[#f6ead3] text-[10px] font-black"
                        >
                          +
                        </button>
                        <button
                          onClick={() => updateClip(clip.id, { frameIndex: currentFrame })}
                          className="ml-1 px-1.5 py-0.5 rounded bg-[#2a1d14] hover:bg-[#3a281c] border border-[#523722] text-[8px] font-black text-[#d8c29d] uppercase"
                          title="Mover para o quadro atual"
                        >
                          Atual
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Volume2 size={11} className="text-[#9c8262]" />
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={clip.volume}
                          onChange={(e) => updateClip(clip.id, { volume: parseFloat(e.target.value) })}
                          className="w-20 h-1.5 accent-[#e09124] cursor-pointer"
                        />
                        <span className="text-[9px] font-bold text-[#f5c258] w-7 text-right">
                          {Math.round(clip.volume * 100)}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
