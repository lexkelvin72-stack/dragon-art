import { memo, useEffect, useRef, ReactNode } from 'react';
import { Drawing, DIFF_LABEL } from '../lib/catalog';
import { drawRef } from '../lib/render';
import { Progress, pct, toggleFav, useToasts, useStore, decode } from '../lib/store';

const P: Record<string, string> = {
  back: 'M15 18l-6-6 6-6',
  undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3',
  redo: 'M15 14l5-5-5-5M20 9H10a6 6 0 000 12h3',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0012 3z',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z',
  plus: 'M12 5v14M5 12h14', minus: 'M5 12h14',
  fit: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  heart: 'M12 21s-8-5.2-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 5.8-8 11-8 11z',
  check: 'M5 12l5 5 9-10',
  search: 'M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3',
  settings: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4',
  sun: 'M12 17a5 5 0 100-10 5 5 0 000 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
  moon: 'M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z',
  trophy: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0V4zM7 6H4v1a3 3 0 003 3M17 6h3v1a3 3 0 01-3 3',
  share: 'M4 12v7a1 1 0 001 1h14a1 1 0 001-1v-7M16 6l-4-4-4 4M12 2v14',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  brush: 'M18 3l3 3-9 9-3-3 9-9zM9 12c-3 0-5 2-5 5 0 2-1 3-2 4 4 1 9 0 9-4',
  hand: 'M8 13V5a1.5 1.5 0 013 0v6M11 11V3.5a1.5 1.5 0 013 0V11M14 11V5a1.5 1.5 0 013 0v8M17 9a1.5 1.5 0 013 0v5c0 4-3 7-7 7h-1c-3 0-4-1-6-4l-2-3a1.5 1.5 0 012-2l2 2',
  close: 'M6 6l12 12M18 6L6 18',
  restart: 'M3 12a9 9 0 109-9 9 9 0 00-7 3.5M3 4v5h5',
  flame: 'M12 22c4 0 7-3 7-7 0-3-2-5-3-7-1 2-2 3-3 3 0-4-1-7-4-9 0 4-4 6-4 12 0 4 3 8 7 8z',
  image: 'M4 5h16v14H4zM8 10a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM20 16l-5-5-8 8',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  next: 'M9 6l6 6-6 6',
};

export function Icon({ name, size = 20, fill = false, className = '' }: { name: string; size?: number; fill?: boolean; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={name === 'more' ? 3.4 : 2} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={P[name]} />
    </svg>
  );
}

const HEART = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
const HC = ['#ff4d6d', '#ff8fa3', '#ffd166', '#06d6a0', '#4cc9f0', '#8b7cff'];
export function Logo({ small = false }: { small?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg width={small ? 24 : 30} height={small ? 22 : 27} viewBox="0 0 7 6" shapeRendering="crispEdges">
        {HEART.flatMap((r, y) => [...r].map((c, x) => (c === 'X' ? <rect key={x + '-' + y} x={x} y={y} width="1.02" height="1.02" fill={HC[(x + y * 2) % HC.length]} /> : null)))}
      </svg>
      <span className="font-pixel text-[13px] sm:text-[15px] tracking-tight">PIXELA</span>
    </div>
  );
}

export const Thumb = memo(function Thumb({ d, painted, className = '' }: { d: Drawing; painted?: Uint8Array | null; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const dark = useStore((s) => s.settings.theme === 'dark');
  useEffect(() => { if (ref.current) drawRef(ref.current, d, painted, dark); }, [d, painted, dark]);
  return <canvas ref={ref} className={'pix ' + className} style={{ aspectRatio: `${d.width}/${d.height}` }} />;
});

export const DIFF_STYLE: Record<string, string> = {
  easy: 'bg-good/15 text-good', medium: 'bg-warn/15 text-warn', hard: 'bg-bad/15 text-bad',
};

export const DrawingCard = memo(function DrawingCard({ d, pr, fav, onOpen, wide = false, showRef = false }: { d: Drawing; pr?: Progress; fav: boolean; onOpen: (id: string) => void; wide?: boolean; showRef?: boolean }) {
  const done = !!pr?.completedAt;
  const started = !!pr && pr.count > 0 && !done;
  const painted = started && !showRef ? decode(pr!.painted, d.width * d.height) : null;
  const p = done ? 100 : pct(pr, d.total);
  return (
    <div className={'relative shrink-0 ' + (wide ? 'w-44 sm:w-52' : 'w-full')}>
      <button onClick={() => onOpen(d.id)} className="card-lift block w-full text-left rounded-2xl bg-panel border border-line p-2.5 group">
        <div className="rounded-xl bg-panel2 aspect-square flex items-center justify-center overflow-hidden p-2">
          <Thumb d={d} painted={painted} className="max-w-full max-h-full w-full h-auto object-contain drop-shadow-md group-hover:scale-105 transition-transform duration-300" />
        </div>
        <div className="mt-2.5 px-0.5">
          <div className="font-semibold text-[13px] sm:text-sm truncate">{d.name}</div>
          <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-mute">
            <span className={'px-1.5 py-0.5 rounded-md font-medium ' + DIFF_STYLE[d.difficulty]}>{DIFF_LABEL[d.difficulty]}</span>
            <span>{d.colors} cores</span>
            <span className="ml-auto">{d.width}×{d.height}</span>
          </div>
          {(started || done) && (
            <div className="mt-2 flex items-center gap-2">
              <div className="h-1.5 flex-1 rounded-full bg-panel2 overflow-hidden"><div className={'h-full rounded-full ' + (done ? 'bg-good' : 'bg-accent')} style={{ width: p + '%' }} /></div>
              <span className="text-[11px] font-medium tabular-nums">{p}%</span>
            </div>
          )}
        </div>
      </button>
      <button aria-label="Favoritar" onClick={() => toggleFav(d.id)} className={'absolute top-4 right-4 w-8 h-8 rounded-full grid place-items-center backdrop-blur bg-black/25 transition active:scale-90 ' + (fav ? 'text-[#ff4d6d]' : 'text-white/80 hover:text-white')}>
        <Icon name="heart" size={16} fill={fav} />
      </button>
      {done && <div className="absolute top-4 left-4 w-7 h-7 rounded-full bg-good text-black grid place-items-center shadow"><Icon name="check" size={15} /></div>}
    </div>
  );
});

export function Toasts() {
  const t = useToasts();
  return (
    <div className="fixed top-3 left-0 right-0 z-[100] flex flex-col items-center gap-2 pointer-events-none px-3">
      {t.map((x) => (
        <div key={x.id} className="anim-toast flex items-center gap-2.5 bg-panel border border-line shadow-xl rounded-2xl px-4 py-2.5 text-sm font-medium">
          {x.icon && <span className="text-lg">{x.icon}</span>}{x.text}
        </div>
      ))}
    </div>
  );
}

export function Modal({ title, onClose, children, wide = false }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className={'anim-pop w-full bg-panel border border-line shadow-2xl rounded-t-3xl sm:rounded-3xl max-h-[92dvh] flex flex-col ' + (wide ? 'sm:max-w-2xl' : 'sm:max-w-md')}>
        <div className="flex items-center justify-between px-5 pt-4 pb-3">
          <h2 className="font-bold text-lg">{title}</h2>
          <button onClick={onClose} className="w-9 h-9 rounded-full grid place-items-center hover:bg-panel2 text-mute"><Icon name="close" size={18} /></button>
        </div>
        <div className="px-5 pb-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function IconBtn({ icon, onClick, label, active = false, disabled = false, badge, size = 20, className = '' }: { icon: string; onClick?: () => void; label: string; active?: boolean; disabled?: boolean; badge?: string | number; size?: number; className?: string }) {
  return (
    <button aria-label={label} title={label} disabled={disabled} onClick={onClick}
      className={'relative w-10 h-10 shrink-0 rounded-xl grid place-items-center transition active:scale-90 disabled:opacity-35 ' + (active ? 'bg-accent text-accent-ink' : 'bg-panel2 text-ink hover:brightness-110') + ' ' + className}>
      <Icon name={icon} size={size} />
      {badge !== undefined && <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-warn text-black text-[10px] font-bold grid place-items-center">{badge}</span>}
    </button>
  );
}
