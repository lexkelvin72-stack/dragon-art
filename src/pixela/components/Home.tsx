import { ReactNode, useMemo, useState } from 'react';
import { CATEGORIES, DIFF_LABEL, Difficulty, Drawing, getAll, getDrawing } from '../lib/catalog';
import { Category } from '../lib/pix';
import { levelInfo, setSettings, useStore } from '../lib/store';
import { sfx } from '../lib/audio';
import { DrawingCard, Icon, IconBtn, Logo, Thumb } from './ui';

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function Row({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) {
  return (
    <section className="mt-8 anim-up">
      <div className="flex items-baseline gap-3 px-4 sm:px-6">
        <h2 className="text-lg sm:text-xl font-bold">{title}</h2>
        {sub && <span className="text-xs text-mute">{sub}</span>}
      </div>
      <div className="mt-3 flex gap-3 overflow-x-auto no-scrollbar px-4 sm:px-6 pb-3 snap-x">{children}</div>
    </section>
  );
}

export default function Home({ onOpen, onGallery, onProfile, onSettings, onClose }: { onOpen: (id: string) => void; onGallery: () => void; onProfile: () => void; onSettings: () => void; onClose?: () => void }) {
  const all = getAll();
  const s = useStore((x) => x);
  const [q, setQ] = useState('');
  const [diff, setDiff] = useState<Difficulty | ''>('');
  const [cat, setCat] = useState<Category | ''>('');
  const [favOnly, setFavOnly] = useState(false);
  const [shown, setShown] = useState(48);
  const [sort, setSort] = useState<'pop' | 'az' | 'size'>('pop');

  const done = Object.values(s.progress).filter((p) => p.completedAt).length;
  const lvl = levelInfo(s.xp);
  const dark = s.settings.theme === 'dark';

  const continueList = useMemo(
    () => Object.entries(s.progress).filter(([, p]) => p.count > 0 && !p.completedAt).sort((a, b) => b[1].updatedAt - a[1].updatedAt).map(([id]) => getDrawing(id)!).filter(Boolean),
    [s.progress],
  );
  const featured = useMemo(() => all.filter((d) => d.difficulty !== 'easy' && d.colors >= 11).sort((a, b) => ((b.pop * 7) % 1000) - ((a.pop * 7) % 1000)).slice(0, 14), [all]);
  const fresh = useMemo(() => all.filter((d) => d.isNew).slice(0, 16), [all]);
  const popular = useMemo(() => [...all].sort((a, b) => b.pop - a.pop).slice(0, 16), [all]);
  const catInfo = useMemo(() => CATEGORIES.map((c) => {
    const items = all.filter((d) => d.category === c.id);
    return { ...c, n: items.length, done: items.filter((d) => s.progress[d.id]?.completedAt).length, sample: items[3] ?? items[0] };
  }), [all, s.progress]);

  const filtering = !!(q || diff || cat || favOnly);
  const results = useMemo(() => {
    if (!filtering) return all;
    const nq = norm(q.trim());
    const r = all.filter((d) =>
      (!diff || d.difficulty === diff) && (!cat || d.category === cat) && (!favOnly || s.favorites.includes(d.id)) &&
      (!nq || norm(d.name).includes(nq) || norm(CATEGORIES.find((c) => c.id === d.category)!.label).includes(nq)));
    return sort === 'az' ? [...r].sort((a, b) => a.name.localeCompare(b.name)) : sort === 'size' ? [...r].sort((a, b) => a.total - b.total) : r;
  }, [all, filtering, q, diff, cat, favOnly, s.favorites, sort]);

  const card = (d: Drawing, wide = true, ref = false) => <DrawingCard key={d.id} d={d} pr={s.progress[d.id]} fav={s.favorites.includes(d.id)} onOpen={onOpen} wide={wide} showRef={ref} />;
  const hero = featured[0];

  return (
    <div className="min-h-full pb-16">
      <header className="sticky top-0 z-30 bg-bg/85 backdrop-blur-xl border-b border-line" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className="max-w-6xl mx-auto flex items-center gap-2 sm:gap-3 px-3 sm:px-6 h-16">
          {onClose && (
            <button
              onClick={() => { sfx.click(); onClose(); }}
              title="Voltar ao DragonArt"
              className="flex items-center gap-1.5 px-2.5 h-10 rounded-xl bg-panel border border-line hover:border-accent transition active:scale-95 text-xs font-bold shrink-0"
            >
              <Icon name="back" size={16} />
              <span className="hidden sm:inline">Voltar</span>
            </button>
          )}
          <Logo />
          <div className="hidden md:flex relative flex-1 max-w-sm ml-4">
            <Icon name="search" size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-mute" />
            <input value={q} onChange={(e) => { setQ(e.target.value); setShown(48); }} placeholder={`Buscar entre ${all.length} desenhos…`} className="w-full h-10 pl-9 pr-3 rounded-xl bg-panel border border-line text-sm outline-none focus:border-accent" />
          </div>
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <button onClick={onProfile} className="flex items-center gap-2.5 pl-1.5 pr-3 h-10 rounded-xl bg-panel border border-line hover:border-accent transition active:scale-95">
              <span className="w-7 h-7 rounded-lg bg-accent text-accent-ink grid place-items-center font-pixel text-[10px]">{lvl.level}</span>
              <span className="text-left leading-tight hidden sm:block">
                <span className="block text-xs font-semibold max-w-[90px] truncate">{s.name}</span>
                <span className="block h-1 w-16 rounded-full bg-panel2 mt-1 overflow-hidden"><span className="block h-full bg-accent" style={{ width: lvl.pct * 100 + '%' }} /></span>
              </span>
            </button>
            <button onClick={onGallery} title="Galeria" className="flex items-center gap-1.5 px-3 h-10 rounded-xl bg-panel border border-line hover:border-accent transition active:scale-95 text-sm font-semibold">
              <Icon name="trophy" size={17} className="text-warn" /><span className="tabular-nums">{done}</span>
            </button>
            <IconBtn icon={dark ? 'sun' : 'moon'} label="Alternar tema" onClick={() => setSettings({ theme: dark ? 'light' : 'dark' })} className="!bg-panel border border-line" />
            <IconBtn icon="settings" label="Configurações" onClick={onSettings} className="!bg-panel border border-line" />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto">
        {/* busca e filtros */}
        <div className="px-4 sm:px-6 pt-5 space-y-3">
          <div className="md:hidden relative">
            <Icon name="search" size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-mute" />
            <input value={q} onChange={(e) => { setQ(e.target.value); setShown(48); }} placeholder="Buscar desenhos…" className="w-full h-11 pl-9 pr-3 rounded-xl bg-panel border border-line text-sm outline-none focus:border-accent" />
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
            <Chip on={!diff} onClick={() => setDiff('')}>Todos</Chip>
            {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => <Chip key={d} on={diff === d} onClick={() => { setDiff(diff === d ? '' : d); setShown(48); }}>{DIFF_LABEL[d]}</Chip>)}
            <span className="w-px bg-line mx-1 shrink-0" />
            <Chip on={favOnly} onClick={() => { setFavOnly(!favOnly); setShown(48); }}><Icon name="heart" size={13} fill={favOnly} className="inline mr-1 -mt-0.5" />Favoritos</Chip>
            {CATEGORIES.map((c) => <Chip key={c.id} on={cat === c.id} onClick={() => { setCat(cat === c.id ? '' : c.id); setShown(48); }}>{c.icon} {c.label}</Chip>)}
          </div>
        </div>

        {filtering ? (
          <section className="px-4 sm:px-6 mt-6 anim-up">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-lg">{results.length} {results.length === 1 ? 'desenho' : 'desenhos'}</h2>
              <div className="flex items-center gap-2 text-xs">
                <select value={sort} onChange={(e) => setSort(e.target.value as any)} className="bg-panel border border-line rounded-lg h-8 px-2 outline-none">
                  <option value="pop">Populares</option><option value="az">A–Z</option><option value="size">Menor primeiro</option>
                </select>
                <button onClick={() => { setQ(''); setDiff(''); setCat(''); setFavOnly(false); }} className="text-accent font-semibold">Limpar</button>
              </div>
            </div>
            {results.length === 0 ? (
              <div className="text-center text-mute py-20"><div className="text-4xl mb-2">🔍</div>Nenhum desenho encontrado.</div>
            ) : (
              <Grid>{results.slice(0, shown).map((d) => card(d, false))}</Grid>
            )}
            {results.length > shown && <More onClick={() => setShown(shown + 48)} />}
          </section>
        ) : (
          <>
            {continueList.length > 0 ? (
              <Row title="Continuar pintando" sub={`${continueList.length} em andamento`}>{continueList.map((d) => card(d))}</Row>
            ) : (
              hero && (
                <section className="px-4 sm:px-6 mt-6 anim-up">
                  <button onClick={() => onOpen(hero.id)} className="w-full text-left rounded-3xl p-5 sm:p-7 bg-gradient-to-br from-accent/25 via-panel to-panel border border-line flex items-center gap-5 card-lift">
                    <div className="flex-1">
                      <div className="text-[11px] font-bold tracking-widest text-accent">COMECE POR AQUI</div>
                      <div className="text-2xl sm:text-3xl font-bold mt-1.5">Pinte por números, pixel a pixel.</div>
                      <p className="text-mute text-sm mt-2 max-w-md">Escolha uma cor, encontre os quadrados com o mesmo número e veja a ilustração surgir. Experimente “{hero.name}”.</p>
                      <span className="inline-flex items-center gap-2 mt-4 h-10 px-5 rounded-xl bg-accent text-accent-ink font-semibold text-sm">Pintar agora <Icon name="next" size={16} /></span>
                    </div>
                    <div className="w-28 sm:w-44 shrink-0 anim-float"><Thumb d={hero} className="w-full h-auto drop-shadow-2xl" /></div>
                  </button>
                </section>
              )
            )}
            {s.streak > 0 && (
              <div className="px-4 sm:px-6 mt-5"><div className="inline-flex items-center gap-2 rounded-full bg-warn/15 text-warn px-3.5 py-1.5 text-sm font-semibold"><Icon name="flame" size={15} /> {s.streak} {s.streak === 1 ? 'dia' : 'dias'} seguidos pintando</div></div>
            )}
            <Row title="Em destaque" sub="Obras detalhadas">{featured.slice(continueList.length ? 0 : 1).map((d) => card(d))}</Row>
            <section className="mt-8 px-4 sm:px-6 anim-up">
              <h2 className="text-lg sm:text-xl font-bold mb-3">Categorias</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {catInfo.map((c) => (
                  <button key={c.id} onClick={() => { sfx.click(); setCat(c.id); setShown(48); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="card-lift text-left rounded-2xl bg-panel border border-line p-3 flex items-center gap-3">
                    <div className="w-14 h-14 shrink-0 rounded-xl bg-panel2 grid place-items-center p-1.5"><Thumb d={c.sample} className="w-full h-full object-contain" /></div>
                    <div className="min-w-0">
                      <div className="font-semibold text-sm truncate">{c.icon} {c.label}</div>
                      <div className="text-[11px] text-mute mt-0.5">{c.done}/{c.n} concluídos</div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
            <Row title="Novos desenhos">{fresh.map((d) => card(d))}</Row>
            <Row title="Populares" sub="Os mais pintados">{popular.map((d) => card(d))}</Row>
            <section className="px-4 sm:px-6 mt-8">
              <h2 className="text-lg sm:text-xl font-bold mb-3">Todos os desenhos <span className="text-mute text-sm font-medium">{all.length}</span></h2>
              <Grid>{all.slice(0, shown).map((d) => card(d, false))}</Grid>
              {all.length > shown && <More onClick={() => setShown(shown + 60)} />}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

const Grid = ({ children }: { children: ReactNode }) => <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">{children}</div>;
const More = ({ onClick }: { onClick: () => void }) => (
  <div className="text-center mt-6"><button onClick={onClick} className="h-11 px-6 rounded-xl bg-panel border border-line font-semibold text-sm hover:border-accent active:scale-95">Mostrar mais</button></div>
);
function Chip({ on, onClick, children }: { key?: string | number; on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} className={'shrink-0 h-9 px-3.5 rounded-full text-sm font-medium border transition active:scale-95 ' + (on ? 'bg-accent text-accent-ink border-accent' : 'bg-panel border-line text-ink hover:border-accent')}>{children}</button>
  );
}
