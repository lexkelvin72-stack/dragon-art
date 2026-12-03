import { useSyncExternalStore } from 'react';
import { getDrawing } from './catalog';

export interface Progress {
  painted: string; // bits em hex
  count: number;
  hints: number;
  startedAt: number;
  updatedAt: number;
  completedAt?: number;
  auto?: boolean;
}
export interface Settings {
  volume: number;
  sfx: boolean;
  vibrate: boolean;
  theme: 'dark' | 'light';
  hintLimit: number; // 0 = ilimitado
}
export interface State {
  name: string;
  xp: number;
  pixels: number;
  hintsUsed: number;
  streak: number;
  bestStreak: number;
  lastDay: string;
  achievements: Record<string, number>;
  favorites: string[];
  progress: Record<string, Progress>;
  settings: Settings;
}

const KEY = 'pixela.v1';
const defaults = (): State => ({
  name: 'Artista', xp: 0, pixels: 0, hintsUsed: 0, streak: 0, bestStreak: 0, lastDay: '',
  achievements: {}, favorites: [], progress: {},
  settings: { volume: 0.7, sfx: true, vibrate: true, theme: 'dark', hintLimit: 5 },
});

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      const d = defaults();
      return { ...d, ...s, settings: { ...d.settings, ...(s.settings || {}) } };
    }
  } catch { /* ignore */ }
  return defaults();
}

let state: State = load();
const listeners = new Set<() => void>();
let timer: number | undefined;

function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
}
export function flush() { if (timer) { clearTimeout(timer); timer = undefined; } persist(); }
function commit(next: State) {
  state = next;
  listeners.forEach((l) => l());
  if (timer) clearTimeout(timer);
  timer = window.setTimeout(persist, 400);
}
window.addEventListener('beforeunload', flush);
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => sel(state),
  );
}
export const getState = () => state;

// ---------- toasts ----------
export interface Toast { id: number; text: string; icon?: string }
let toasts: Toast[] = [];
const tl = new Set<() => void>();
let tid = 1;
export function pushToast(text: string, icon?: string) {
  const t = { id: tid++, text, icon };
  toasts = [...toasts, t];
  tl.forEach((l) => l());
  setTimeout(() => { toasts = toasts.filter((x) => x.id !== t.id); tl.forEach((l) => l()); }, 3200);
}
export function useToasts() {
  return useSyncExternalStore((l) => { tl.add(l); return () => tl.delete(l); }, () => toasts);
}

// ---------- níveis ----------
export const levelOf = (xp: number) => Math.floor(Math.sqrt(xp / 60)) + 1;
export const levelStart = (l: number) => 60 * (l - 1) * (l - 1);
export function levelInfo(xp: number) {
  const l = levelOf(xp);
  const a = levelStart(l), b = levelStart(l + 1);
  return { level: l, into: xp - a, need: b - a, pct: (xp - a) / (b - a) };
}

// ---------- conquistas ----------
export interface Achievement { id: string; icon: string; name: string; desc: string; test: (s: State) => boolean }
const doneCount = (s: State) => Object.values(s.progress).filter((p) => p.completedAt).length;
export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first', icon: '🎨', name: 'Primeira pincelada', desc: 'Pinte seu primeiro pixel', test: (s) => s.pixels >= 1 },
  { id: 'p100', icon: '🖌️', name: 'Aquecendo', desc: 'Pinte 100 pixels', test: (s) => s.pixels >= 100 },
  { id: 'p1000', icon: '🧩', name: 'Mosaicista', desc: 'Pinte 1.000 pixels', test: (s) => s.pixels >= 1000 },
  { id: 'p10000', icon: '🌈', name: 'Mestre dos pixels', desc: 'Pinte 10.000 pixels', test: (s) => s.pixels >= 10000 },
  { id: 'd1', icon: '🏁', name: 'Obra concluída', desc: 'Complete 1 desenho', test: (s) => doneCount(s) >= 1 },
  { id: 'd5', icon: '🖼️', name: 'Pequena galeria', desc: 'Complete 5 desenhos', test: (s) => doneCount(s) >= 5 },
  { id: 'd15', icon: '🏛️', name: 'Colecionador', desc: 'Complete 15 desenhos', test: (s) => doneCount(s) >= 15 },
  { id: 'd40', icon: '👑', name: 'Curador', desc: 'Complete 40 desenhos', test: (s) => doneCount(s) >= 40 },
  { id: 'hard', icon: '🔥', name: 'Desafio aceito', desc: 'Complete um desenho difícil', test: (s) => Object.entries(s.progress).some(([id, p]) => p.completedAt && !p.auto && getDrawing(id)?.difficulty === 'hard') },
  { id: 's3', icon: '📅', name: 'Hábito', desc: 'Sequência de 3 dias', test: (s) => s.bestStreak >= 3 },
  { id: 's7', icon: '⚡', name: 'Imparável', desc: 'Sequência de 7 dias', test: (s) => s.bestStreak >= 7 },
  { id: 'l5', icon: '⭐', name: 'Nível 5', desc: 'Alcance o nível 5', test: (s) => levelOf(s.xp) >= 5 },
  { id: 'l10', icon: '🌟', name: 'Nível 10', desc: 'Alcance o nível 10', test: (s) => levelOf(s.xp) >= 10 },
  { id: 'fav', icon: '💖', name: 'Apaixonado', desc: 'Favorite 5 desenhos', test: (s) => s.favorites.length >= 5 },
];
function checkAch(s: State): State {
  let ach = s.achievements;
  for (const a of ACHIEVEMENTS) if (!ach[a.id] && a.test(s)) {
    ach = { ...ach, [a.id]: Date.now() };
    pushToast(`Conquista: ${a.name}`, a.icon);
  }
  return ach === s.achievements ? s : { ...s, achievements: ach };
}

// ---------- progresso ----------
export function encode(p: Uint8Array): string {
  let out = '';
  for (let i = 0; i < p.length; i += 4) out += ((p[i] ? 8 : 0) | (p[i + 1] ? 4 : 0) | (p[i + 2] ? 2 : 0) | (p[i + 3] ? 1 : 0)).toString(16);
  return out;
}
export function decode(h: string, n: number): Uint8Array {
  const p = new Uint8Array(n);
  for (let i = 0; i < h.length; i++) {
    const v = parseInt(h[i], 16);
    for (let k = 0; k < 4; k++) if (i * 4 + k < n && v & (8 >> k)) p[i * 4 + k] = 1;
  }
  return p;
}
export function getPainted(id: string): Uint8Array {
  const d = getDrawing(id)!;
  const pr = state.progress[id];
  return pr ? decode(pr.painted, d.width * d.height) : new Uint8Array(d.width * d.height);
}
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const yesterday = () => { const d = new Date(Date.now() - 864e5); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

/** Salva o estado atual da pintura e acumula XP (delta pode ser negativo no desfazer). */
export function saveProgress(id: string, painted: Uint8Array, count: number, delta: number, hints: number) {
  const s = state;
  const old = s.progress[id];
  const now = Date.now();
  let { streak, bestStreak, lastDay } = s;
  if (delta > 0 && lastDay !== today()) {
    streak = lastDay === yesterday() ? streak + 1 : 1;
    bestStreak = Math.max(bestStreak, streak);
    lastDay = today();
  }
  const next: State = {
    ...s, streak, bestStreak, lastDay,
    xp: Math.max(0, s.xp + delta), pixels: Math.max(0, s.pixels + delta),
    progress: { ...s.progress, [id]: { ...(old || { startedAt: now }), painted: encode(painted), count, hints, updatedAt: now, completedAt: old?.completedAt } as Progress },
  };
  commit(checkAch(next));
}
export function completeDrawing(id: string, auto = false): number {
  const d = getDrawing(id)!;
  const bonus = auto ? 0 : { easy: 50, medium: 120, hard: 250 }[d.difficulty];
  const s = state;
  const p = s.progress[id];
  if (!p || p.completedAt) return 0;
  const next: State = { ...s, xp: s.xp + bonus, progress: { ...s.progress, [id]: { ...p, completedAt: Date.now(), auto } } };
  commit(checkAch(next));
  return bonus;
}
export function autoComplete(id: string) {
  const d = getDrawing(id)!;
  const painted = new Uint8Array(d.width * d.height).fill(1);
  const s = state;
  const old = s.progress[id];
  const now = Date.now();
  commit({ ...s, progress: { ...s.progress, [id]: { ...(old || { startedAt: now, hints: 0 }), painted: encode(painted), count: d.total, updatedAt: now, completedAt: now, auto: true } as Progress } });
}
export function resetDrawing(id: string) {
  const { [id]: _drop, ...rest } = state.progress;
  void _drop;
  commit({ ...state, progress: rest });
}
export function toggleFav(id: string) {
  const f = state.favorites.includes(id) ? state.favorites.filter((x) => x !== id) : [...state.favorites, id];
  commit(checkAch({ ...state, favorites: f }));
}
export function setSettings(p: Partial<Settings>) { commit({ ...state, settings: { ...state.settings, ...p } }); }
export function setName(name: string) { commit({ ...state, name: name.trim().slice(0, 18) || 'Artista' }); }
export function addHintStat() { commit({ ...state, hintsUsed: state.hintsUsed + 1 }); }
export function resetAll() { commit({ ...defaults(), settings: state.settings }); }
export const pct = (p?: Progress, total?: number) => (p && total ? Math.min(100, Math.floor((p.count / total) * 100)) : 0);
