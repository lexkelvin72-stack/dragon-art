import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getAll, getDrawing, DIFF_LABEL } from '../lib/catalog';
import { Engine, Mode } from '../lib/engine';
import { sfx } from '../lib/audio';
import { shareImage } from '../lib/render';
import {
  addHintStat, autoComplete, completeDrawing, getPainted, getState, levelInfo, levelOf, pushToast, resetDrawing, saveProgress, useStore,
} from '../lib/store';
import { Icon, IconBtn, Thumb, DIFF_STYLE } from './ui';

const lumOf = (h: string) => { const n = parseInt(h.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };

export default function Paint({ id, onExit, onOpen, onReload, onGallery }: { key?: string | number; id: string; onExit: () => void; onOpen: (id: string) => void; onReload: () => void; onGallery: () => void }) {
  const d = getDrawing(id)!;
  const total = d.total;
  const settings = useStore((s) => s.settings);
  const prog = useStore((s) => s.progress[id]);
  const keys = useMemo(() => Object.keys(d.palette).map(Number), [d]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const painted = useRef<Uint8Array>(null as unknown as Uint8Array);
  if (!painted.current) painted.current = getPainted(id);
  const remaining = useRef<number[]>([]);
  if (!remaining.current.length) {
    const rem: number[] = [];
    for (const k of keys) rem[k] = 0;
    for (let j = 0; j < d.height; j++) for (let i = 0; i < d.width; i++) { const v = d.grid[j][i]; if (v && !painted.current[j * d.width + i]) rem[v]++; }
    remaining.current = rem;
  }
  const initCount = useMemo(() => painted.current.reduce((a, b) => a + b, 0), []);
  const [count, setCount] = useState(initCount);
  const countRef = useRef(initCount);
  const [sel, setSel] = useState(() => keys.find((k) => remaining.current[k] > 0) ?? keys[0]);
  const selRef = useRef(sel);
  const [hints, setHints] = useState(prog?.hints ?? 0);
  const hintsRef = useRef(hints);
  const undoS = useRef<number[][]>([]);
  const redoS = useRef<number[][]>([]);
  const stroke = useRef<number[]>([]);
  const [, setHist] = useState(0);
  const [mode, setMode] = useState<Mode>('move');
  const [showRef, setShowRef] = useState(false);
  const [menu, setMenu] = useState(false);
  const [win, setWin] = useState<{ xp: number } | null>(null);
  const completedRef = useRef(!!prog?.completedAt);
  const levelRef = useRef(levelOf(getState().xp));
  const done = completedRef.current || count === total;

  selRef.current = sel;

  const finish = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    engine.current?.celebrate();
    sfx.complete();
    const bonus = completeDrawing(id);
    setTimeout(() => setWin({ xp: total + bonus }), 2000);
  }, [id, total]);

  const nextColor = (v: number) => {
    const rem = remaining.current;
    const after = keys.filter((k) => k > v && rem[k] > 0), before = keys.filter((k) => k < v && rem[k] > 0);
    return after[0] ?? before[0];
  };

  const tryPaint = useCallback((idx: number, drag: boolean): 'ok' | 'wrong' | 'skip' => {
    if (completedRef.current || painted.current[idx]) return 'skip';
    const v = d.grid[Math.floor(idx / d.width)][idx % d.width];
    if (v !== selRef.current) { if (!drag) sfx.wrong(); return 'wrong'; }
    painted.current[idx] = 1; stroke.current.push(idx);
    remaining.current[v]--;
    const c = ++countRef.current;
    setCount(c);
    sfx.paint();
    saveProgress(id, painted.current, c, 1, hintsRef.current);
    const lv = levelOf(getState().xp);
    if (lv > levelRef.current) { levelRef.current = lv; pushToast(`Você chegou ao nível ${lv}!`, '⭐'); setTimeout(() => sfx.level(), 150); }
    if (remaining.current[v] === 0) {
      setTimeout(() => sfx.region(), 90);
      const nx = nextColor(v);
      if (nx !== undefined && c < total) setTimeout(() => { if (selRef.current === v) setSel(nx); }, 380);
    }
    if (c === total) finish();
    return 'ok';
  }, [d, id, total, finish]); // eslint-disable-line react-hooks/exhaustive-deps

  const strokeEnd = useCallback(() => {
    if (stroke.current.length) { undoS.current.push(stroke.current); stroke.current = []; redoS.current = []; setHist((h) => h + 1); }
  }, []);

  useEffect(() => {
    const e = new Engine({ canvas: canvasRef.current!, d, painted: painted.current, tryPaint, strokeEnd });
    engine.current = e;
    e.setSelected(selRef.current);
    e.setTheme(getState().settings.theme === 'dark');
    return () => { e.dispose(); engine.current = null; };
  }, [d, tryPaint, strokeEnd]);
  useEffect(() => { engine.current?.setSelected(sel); document.getElementById('sw-' + sel)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }, [sel]);
  useEffect(() => { engine.current?.setTheme(settings.theme === 'dark'); }, [settings.theme]);
  useEffect(() => { engine.current?.setMode(mode); }, [mode]);

  const applyStroke = (s: number[], paint: boolean) => {
    for (const idx of s) {
      const v = d.grid[Math.floor(idx / d.width)][idx % d.width];
      painted.current[idx] = paint ? 1 : 0;
      remaining.current[v] += paint ? -1 : 1;
    }
    countRef.current += paint ? s.length : -s.length;
    setCount(countRef.current);
    saveProgress(id, painted.current, countRef.current, paint ? s.length : -s.length, hintsRef.current);
    engine.current?.request();
  };
  const undo = () => {
    if (completedRef.current) return;
    const s = undoS.current.pop();
    if (!s) return;
    applyStroke(s, false);
    redoS.current.push(s);
    const last = s[s.length - 1];
    setSel(d.grid[Math.floor(last / d.width)][last % d.width]);
    sfx.undo(); setHist((h) => h + 1);
  };
  const redo = () => {
    if (completedRef.current) return;
    const s = redoS.current.pop();
    if (!s) return;
    applyStroke(s, true);
    undoS.current.push(s);
    sfx.paint(); setHist((h) => h + 1);
    if (countRef.current === total) finish();
  };

  const hint = () => {
    if (completedRef.current) return;
    const lim = settings.hintLimit;
    if (lim > 0 && hintsRef.current >= lim) { pushToast('Você não tem mais dicas neste desenho', '💡'); return; }
    let v = selRef.current;
    if (!remaining.current[v]) { v = keys.find((k) => remaining.current[k] > 0)!; setSel(v); }
    const e = engine.current!;
    const cand: number[] = [];
    for (let j = 0; j < d.height; j++) for (let i = 0; i < d.width; i++) if (d.grid[j][i] === v && !painted.current[j * d.width + i]) cand.push(j * d.width + i);
    if (!cand.length) return;
    let best = cand[0], bd = Infinity;
    for (const c of cand) { const [x, y] = e.cellCenter(c); const dd = Math.hypot(x - e.vw / 2, y - e.vh / 2); if (dd < bd) { bd = dd; best = c; } }
    const bi = best % d.width, bj = Math.floor(best / d.width);
    e.showHint(best, cand.filter((c) => Math.abs((c % d.width) - bi) <= 2 && Math.abs(Math.floor(c / d.width) - bj) <= 2));
    e.focusCell(best, Math.max(34, e.s));
    sfx.hint();
    hintsRef.current += 1; setHints(hintsRef.current);
    addHintStat();
    saveProgress(id, painted.current, countRef.current, 0, hintsRef.current);
  };

  const selectColor = (k: number) => { if (k !== selRef.current) { sfx.select(); setSel(k); } };
  const cycle = (dir: number) => {
    const open = keys.filter((k) => remaining.current[k] > 0);
    if (!open.length) return;
    const idx = open.indexOf(selRef.current);
    selectColor(open[(idx + dir + open.length) % open.length] ?? open[0]);
  };

  const undoRef = useRef(undo), redoRef = useRef(redo), hintRef = useRef(hint), cycRef = useRef(cycle), selColRef = useRef(selectColor);
  undoRef.current = undo; redoRef.current = redo; hintRef.current = hint; cycRef.current = cycle; selColRef.current = selectColor;
  useEffect(() => {
    let buf = '', t: number | undefined;
    const kd = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight') cycRef.current(1);
      else if (e.key === 'ArrowLeft') cycRef.current(-1);
      else if ((e.key === 'z' || e.key === 'Z') && (e.ctrlKey || e.metaKey) && e.shiftKey) redoRef.current();
      else if ((e.key === 'z' || e.key === 'Z')) undoRef.current();
      else if (e.key === 'y' || e.key === 'Y') redoRef.current();
      else if (e.key === 'h' || e.key === 'H') hintRef.current();
      else if (e.key === '+' || e.key === '=') engine.current?.zoomBy(1.5);
      else if (e.key === '-') engine.current?.zoomBy(1 / 1.5);
      else if (e.key === '0') { if (!buf) engine.current?.fit(); }
      if (/^[0-9]$/.test(e.key)) {
        buf += e.key; clearTimeout(t);
        const n = +buf;
        if (keys.includes(n) && (n * 10 > Math.max(...keys) || buf.length >= 2)) { selColRef.current(n); buf = ''; }
        else t = window.setTimeout(() => { if (keys.includes(+buf)) selColRef.current(+buf); buf = ''; }, 500);
      }
    };
    window.addEventListener('keydown', kd);
    return () => window.removeEventListener('keydown', kd);
  }, [keys]);

  const p = Math.floor((count / total) * 100);
  const selRem = remaining.current[sel] ?? 0;
  const hintsLeft = settings.hintLimit > 0 ? Math.max(0, settings.hintLimit - hints) : '∞';
  const nextId = useMemo(() => {
    if (!win) return null;
    const st = getState().progress;
    const all = getAll();
    return (all.find((x) => x.category === d.category && x.id !== id && !st[x.id]?.completedAt) ?? all.find((x) => !st[x.id]?.completedAt && x.id !== id))?.id ?? null;
  }, [win, d, id]);
  const lvl = levelInfo(getState().xp);

  return (
    <div className="fixed inset-0 flex flex-col bg-bg select-none">
      <header className="flex items-center gap-2 px-2.5 py-2 bg-panel border-b border-line z-10" style={{ paddingTop: 'max(8px, env(safe-area-inset-top))' }}>
        <IconBtn icon="back" label="Voltar" onClick={() => { strokeEnd(); onExit(); }} />
        <div className="min-w-0 flex-1 px-1">
          <div className="font-bold text-sm sm:text-base truncate leading-tight">{d.name}</div>
          <div className="flex items-center gap-2 text-[11px] text-mute mt-0.5">
            <span className={'px-1.5 rounded font-medium ' + DIFF_STYLE[d.difficulty]}>{DIFF_LABEL[d.difficulty]}</span>
            <span className="tabular-nums">{count}/{total} px</span>
            <span className="font-semibold text-ink tabular-nums">{done ? 100 : p}%</span>
          </div>
        </div>
        <IconBtn icon="eye" label="Ver referência" onClick={() => setShowRef(true)} />
        <div className="relative">
          <IconBtn icon="more" label="Mais" onClick={() => setMenu((m) => !m)} />
          {menu && (
            <>
              <div className="fixed inset-0 z-20" onClick={() => setMenu(false)} />
              <div className="absolute right-0 top-12 z-30 w-60 bg-panel border border-line rounded-2xl shadow-2xl p-1.5 anim-pop text-sm">
                {done && <MenuItem icon="share" text="Compartilhar imagem" onClick={() => { setMenu(false); shareImage(d); }} />}
                <MenuItem icon="restart" text="Reiniciar desenho" onClick={() => { setMenu(false); if (confirm('Reiniciar este desenho do zero?')) { resetDrawing(id); onReload(); } }} />
                {!done && <MenuItem icon="star" text="Marcar como concluído" onClick={() => { setMenu(false); if (confirm('Preencher tudo automaticamente? Não rende XP.')) { autoComplete(id); onReload(); } }} />}
                <MenuItem icon="trophy" text="Minha galeria" onClick={() => { setMenu(false); strokeEnd(); onGallery(); }} />
              </div>
            </>
          )}
        </div>
      </header>
      <div className="h-1 bg-panel2"><div className="h-full bg-accent transition-[width] duration-300" style={{ width: (done ? 100 : p) + '%' }} /></div>

      <div className="relative flex-1 min-h-0">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full touch-none" style={{ cursor: mode === 'paint' ? 'crosshair' : 'grab' }} />
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex flex-col gap-2 bg-panel/85 backdrop-blur border border-line rounded-2xl p-1.5 shadow-lg">
          <IconBtn icon="plus" label="Aproximar" onClick={() => engine.current?.zoomBy(1.6)} />
          <IconBtn icon="minus" label="Afastar" onClick={() => engine.current?.zoomBy(1 / 1.6)} />
          <IconBtn icon="fit" label="Ajustar à tela" onClick={() => engine.current?.fit()} />
        </div>
        {!done && (
          <div className="absolute left-2.5 top-1/2 -translate-y-1/2 flex flex-col gap-2 bg-panel/85 backdrop-blur border border-line rounded-2xl p-1.5 shadow-lg">
            <IconBtn icon="hand" label="Modo mover (toque para pintar)" active={mode === 'move'} onClick={() => setMode('move')} />
            <IconBtn icon="brush" label="Modo pincel (arraste para pintar)" active={mode === 'paint'} onClick={() => setMode('paint')} />
          </div>
        )}
      </div>

      <footer className="bg-panel border-t border-line z-10" style={{ paddingBottom: 'max(8px, env(safe-area-inset-bottom))' }}>
        {done ? (
          <div className="flex items-center justify-center gap-2 p-3 flex-wrap">
            <span className="flex items-center gap-1.5 text-good font-semibold text-sm"><Icon name="check" size={18} /> Desenho concluído</span>
            <button onClick={() => shareImage(d)} className="px-4 h-10 rounded-xl bg-accent text-accent-ink font-semibold text-sm flex items-center gap-2 active:scale-95"><Icon name="share" size={16} /> Compartilhar</button>
            <button onClick={onExit} className="px-4 h-10 rounded-xl bg-panel2 font-semibold text-sm active:scale-95">Biblioteca</button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 px-2.5 pt-2.5">
              <IconBtn icon="undo" label="Desfazer (Z)" onClick={undo} disabled={!undoS.current.length} />
              <IconBtn icon="redo" label="Refazer (Y)" onClick={redo} disabled={!redoS.current.length} />
              <IconBtn icon="bulb" label="Dica (H)" onClick={hint} badge={hintsLeft} />
              <div className="ml-auto text-right leading-tight min-w-0">
                <div className="text-[11px] text-mute">Cor selecionada</div>
                <div className="text-sm font-bold truncate">
                  <span className="inline-block w-3 h-3 rounded-[3px] align-[-1px] mr-1.5 border border-black/20" style={{ background: d.palette[sel] }} />
                  Nº {sel} · <span className="text-accent">faltam {selRem}</span>
                </div>
              </div>
            </div>
            <div className="flex gap-2 overflow-x-auto no-scrollbar px-2.5 py-2.5 snap-x">
              {keys.map((k) => {
                const rem = remaining.current[k];
                const fin = rem === 0;
                const c = d.palette[k];
                const light = lumOf(c) > 0.62;
                return (
                  <button id={'sw-' + k} key={k} onClick={() => selectColor(k)} aria-label={`Cor ${k}`}
                    className={'relative snap-center shrink-0 w-12 h-12 rounded-xl grid place-items-center font-bold text-base transition-all duration-200 border-2 ' + (sel === k ? 'scale-110 border-ink shadow-lg -translate-y-0.5' : 'border-black/15 dark:border-white/10') + (fin ? ' opacity-45' : '')}
                    style={{ background: c, color: light ? '#1a1a24' : '#fff', textShadow: light ? 'none' : '0 1px 2px rgba(0,0,0,.45)' }}>
                    {fin ? <Icon name="check" size={20} /> : k}
                    {!fin && <span className="absolute -bottom-1.5 -right-1.5 min-w-[20px] h-[18px] px-1 rounded-full bg-panel text-ink border border-line text-[10px] font-semibold grid place-items-center tabular-nums">{rem}</span>}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </footer>

      {showRef && (
        <div className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm grid place-items-center p-6 anim-up" onClick={() => setShowRef(false)}>
          <div className="bg-panel rounded-3xl p-4 shadow-2xl max-w-[min(90vw,70vh)] w-full anim-pop" onClick={(e) => e.stopPropagation()}>
            <Thumb d={d} className="w-full h-auto rounded-xl" />
            <div className="flex items-center justify-between mt-3 px-1">
              <div><div className="font-bold">{d.name}</div><div className="text-xs text-mute">{d.colors} cores · {total} pixels</div></div>
              <button onClick={() => setShowRef(false)} className="px-4 h-10 rounded-xl bg-accent text-accent-ink font-semibold text-sm">Voltar a pintar</button>
            </div>
          </div>
        </div>
      )}

      {win && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md grid place-items-center p-4 overflow-y-auto">
          <div className="anim-pop bg-panel border border-line rounded-3xl p-5 shadow-2xl w-full max-w-sm text-center">
            <div className="text-xs font-bold tracking-widest text-accent">OBRA CONCLUÍDA</div>
            <div className="mt-3 rounded-2xl bg-panel2 p-4 anim-shine">
              <Thumb d={d} className="w-full h-auto anim-reveal drop-shadow-xl" />
            </div>
            <h3 className="mt-3 text-xl font-bold">{d.name}</h3>
            <div className="mt-1 text-sm text-mute">{total} pixels · {d.colors} cores · {hints} dicas usadas</div>
            <div className="mt-3 inline-flex items-center gap-2 bg-warn/15 text-warn font-bold rounded-full px-4 py-1.5 text-sm">+{win.xp} XP</div>
            <div className="mt-3 text-xs text-mute flex items-center gap-2 justify-center">
              Nível {lvl.level}
              <div className="h-1.5 w-32 rounded-full bg-panel2 overflow-hidden"><div className="h-full bg-accent" style={{ width: lvl.pct * 100 + '%' }} /></div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button onClick={() => shareImage(d)} className="h-11 rounded-xl bg-accent text-accent-ink font-semibold text-sm flex items-center justify-center gap-2 active:scale-95"><Icon name="share" size={16} /> Compartilhar</button>
              <button onClick={() => { setWin(null); onGallery(); }} className="h-11 rounded-xl bg-panel2 font-semibold text-sm active:scale-95">Galeria</button>
              {nextId && <button onClick={() => onOpen(nextId)} className="h-11 rounded-xl bg-good text-black font-semibold text-sm active:scale-95">Próximo desenho</button>}
              <button onClick={() => setWin(null)} className={'h-11 rounded-xl bg-panel2 font-semibold text-sm active:scale-95 ' + (nextId ? '' : 'col-span-2')}>Ver obra</button>
            </div>
            <button onClick={onExit} className="mt-3 text-xs text-mute underline">Voltar à biblioteca</button>
          </div>
        </div>
      )}
    </div>
  );
}

function MenuItem({ icon, text, onClick }: { icon: string; text: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-panel2 text-left font-medium">
      <Icon name={icon} size={17} className="text-mute" />{text}
    </button>
  );
}
