import { ReactNode, useState } from 'react';
import { getDrawing } from '../lib/catalog';
import { sfx } from '../lib/audio';
import { shareImage } from '../lib/render';
import { ACHIEVEMENTS, levelInfo, resetAll, setName, setSettings, useStore } from '../lib/store';
import { DrawingCard, Icon, IconBtn, Modal } from './ui';

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button role="switch" aria-checked={on} onClick={() => onChange(!on)} className={'w-12 h-7 rounded-full p-0.5 transition ' + (on ? 'bg-accent' : 'bg-panel2 border border-line')}>
      <span className={'block w-6 h-6 rounded-full bg-white shadow transition-transform ' + (on ? 'translate-x-5' : '')} />
    </button>
  );
}
const Row = ({ label, sub, children }: { label: string; sub?: string; children: ReactNode }) => (
  <div className="flex items-center justify-between gap-4 py-3 border-b border-line last:border-0">
    <div><div className="font-medium text-sm">{label}</div>{sub && <div className="text-xs text-mute mt-0.5">{sub}</div>}</div>
    {children}
  </div>
);

export function SettingsModal({ onClose }: { onClose: () => void }) {
  const st = useStore((s) => s.settings);
  return (
    <Modal title="Configurações" onClose={onClose}>
      <Row label="Efeitos sonoros" sub="Sons ao pintar e selecionar cores"><Toggle on={st.sfx} onChange={(v) => { setSettings({ sfx: v }); if (v) setTimeout(() => sfx.select(), 50); }} /></Row>
      <Row label="Volume" sub={Math.round(st.volume * 100) + '%'}>
        <input type="range" min={0} max={1} step={0.05} value={st.volume} onChange={(e) => setSettings({ volume: +e.target.value })} onPointerUp={() => sfx.paint()} className="w-36" />
      </Row>
      <Row label="Vibração" sub="Feedback tátil em celulares"><Toggle on={st.vibrate} onChange={(v) => setSettings({ vibrate: v })} /></Row>
      <Row label="Tema">
        <div className="flex bg-panel2 rounded-xl p-1 gap-1">
          {(['dark', 'light'] as const).map((t) => (
            <button key={t} onClick={() => setSettings({ theme: t })} className={'px-3 h-8 rounded-lg text-sm font-medium flex items-center gap-1.5 ' + (st.theme === t ? 'bg-accent text-accent-ink' : 'text-mute')}>
              <Icon name={t === 'dark' ? 'moon' : 'sun'} size={14} />{t === 'dark' ? 'Escuro' : 'Claro'}
            </button>
          ))}
        </div>
      </Row>
      <Row label="Limite de dicas" sub="Por desenho">
        <select value={st.hintLimit} onChange={(e) => setSettings({ hintLimit: +e.target.value })} className="bg-panel2 border border-line rounded-xl h-9 px-3 text-sm outline-none">
          {[3, 5, 10, 20].map((n) => <option key={n} value={n}>{n} dicas</option>)}
          <option value={0}>Ilimitadas</option>
        </select>
      </Row>
      <div className="mt-4 text-xs text-mute leading-relaxed bg-panel2 rounded-xl p-3">
        <b className="text-ink">Atalhos:</b> roda do mouse = zoom · arraste = mover · duplo clique = aproximar · Espaço + arrastar = mover no modo pincel · ←/→ = trocar cor · Z/Y = desfazer/refazer · H = dica · digite o número para escolher a cor.
      </div>
      <button onClick={() => { if (confirm('Apagar todo o progresso, XP e conquistas? Esta ação não pode ser desfeita.')) { resetAll(); onClose(); } }} className="mt-4 w-full h-11 rounded-xl border border-bad/40 text-bad font-semibold text-sm hover:bg-bad/10">Apagar todos os dados</button>
    </Modal>
  );
}

export function ProfileModal({ onClose }: { onClose: () => void }) {
  const s = useStore((x) => x);
  const [name, setN] = useState(s.name);
  const lvl = levelInfo(s.xp);
  const done = Object.values(s.progress).filter((p) => p.completedAt).length;
  const stats: [string, string | number][] = [
    ['Desenhos concluídos', done], ['Pixels pintados', s.pixels.toLocaleString('pt-BR')], ['Sequência atual', s.streak + ' d'],
    ['Melhor sequência', s.bestStreak + ' d'], ['Dicas usadas', s.hintsUsed], ['Favoritos', s.favorites.length],
  ];
  const got = ACHIEVEMENTS.filter((a) => s.achievements[a.id]).length;
  return (
    <Modal title="Perfil" onClose={onClose} wide>
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-accent text-accent-ink grid place-items-center font-pixel text-xl">{lvl.level}</div>
        <div className="flex-1 min-w-0">
          <input value={name} maxLength={18} onChange={(e) => setN(e.target.value)} onBlur={() => setName(name)} className="w-full bg-transparent font-bold text-xl outline-none border-b border-transparent focus:border-accent" />
          <div className="text-xs text-mute mt-1 tabular-nums">Nível {lvl.level} · {lvl.into}/{lvl.need} XP · {s.xp.toLocaleString('pt-BR')} XP total</div>
          <div className="h-2 rounded-full bg-panel2 mt-2 overflow-hidden"><div className="h-full bg-accent transition-all" style={{ width: lvl.pct * 100 + '%' }} /></div>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-5">
        {stats.map(([k, v]) => (
          <div key={k} className="bg-panel2 rounded-2xl p-3"><div className="text-lg font-bold tabular-nums">{v}</div><div className="text-[11px] text-mute">{k}</div></div>
        ))}
      </div>
      <h3 className="font-bold mt-6 mb-2">Conquistas <span className="text-mute text-sm font-medium">{got}/{ACHIEVEMENTS.length}</span></h3>
      <div className="grid sm:grid-cols-2 gap-2">
        {ACHIEVEMENTS.map((a) => {
          const on = !!s.achievements[a.id];
          return (
            <div key={a.id} className={'flex items-center gap-3 rounded-2xl p-3 border ' + (on ? 'bg-accent/10 border-accent/40' : 'bg-panel2 border-transparent opacity-55')}>
              <span className={'text-2xl ' + (on ? '' : 'grayscale')}>{a.icon}</span>
              <div className="min-w-0"><div className="font-semibold text-sm">{a.name}</div><div className="text-[11px] text-mute">{a.desc}</div></div>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}

export function Gallery({ onBack, onOpen }: { onBack: () => void; onOpen: (id: string) => void }) {
  const s = useStore((x) => x);
  const items = Object.entries(s.progress).filter(([, p]) => p.completedAt).sort((a, b) => b[1].completedAt! - a[1].completedAt!).map(([id, p]) => ({ d: getDrawing(id)!, p })).filter((x) => x.d);
  return (
    <div className="min-h-full pb-12">
      <header className="sticky top-0 z-30 bg-bg/85 backdrop-blur-xl border-b border-line flex items-center gap-3 px-3 sm:px-6 h-16" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <IconBtn icon="back" label="Voltar" onClick={onBack} className="!bg-panel border border-line" />
        <div><h1 className="font-bold text-lg leading-tight">Minha galeria</h1><div className="text-xs text-mute">{items.length} obras concluídas</div></div>
      </header>
      <main className="max-w-6xl mx-auto px-4 sm:px-6 mt-6">
        {items.length === 0 ? (
          <div className="text-center py-24 text-mute"><div className="text-5xl mb-3">🖼️</div><div className="font-semibold text-ink">Sua galeria está vazia</div><p className="text-sm mt-1">Complete um desenho para exibi-lo aqui.</p><button onClick={onBack} className="mt-5 h-11 px-6 rounded-xl bg-accent text-accent-ink font-semibold text-sm">Escolher um desenho</button></div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {items.map(({ d, p }) => (
              <div key={d.id} className="relative anim-up">
                <DrawingCard d={d} pr={p} fav={s.favorites.includes(d.id)} onOpen={onOpen} showRef />
                <button onClick={() => shareImage(d)} className="absolute bottom-[58px] right-4 w-8 h-8 rounded-full bg-accent text-accent-ink grid place-items-center shadow active:scale-90" aria-label="Compartilhar"><Icon name="share" size={14} /></button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
