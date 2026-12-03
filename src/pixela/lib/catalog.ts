import { Category, GenDef, Pix, hashStr, lum, mix, mulberry32, reduce, sh, toGrid, hexRgb } from './pix';
import { animals } from './gen/animals';
import { nature } from './gen/nature';
import { food } from './gen/food';
import { chars } from './gen/chars';
import { objects } from './gen/objects';
import { fantasy } from './gen/fantasy';
import { space } from './gen/space';
import { buildings } from './gen/buildings';
import { CINEMATIC_DRAWINGS, type CinematicRaw } from './cinematicData';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Drawing {
  id: string;
  name: string;
  category: Category;
  difficulty: Difficulty;
  width: number;
  height: number;
  palette: Record<number, string>;
  grid: number[][];
  total: number; // pixels a pintar
  colors: number;
  isNew: boolean;
  pop: number;
}

export const CATEGORIES: { id: Category; label: string; icon: string }[] = [
  { id: 'animais', label: 'Animais', icon: '🐱' },
  { id: 'natureza', label: 'Natureza', icon: '🌲' },
  { id: 'comida', label: 'Comida', icon: '🍔' },
  { id: 'personagens', label: 'Personagens', icon: '🤖' },
  { id: 'objetos', label: 'Objetos', icon: '🎮' },
  { id: 'fantasia', label: 'Fantasia', icon: '🐉' },
  { id: 'espaco', label: 'Espaço', icon: '🚀' },
  { id: 'construcoes', label: 'Construções', icon: '🏰' },
  { id: 'realista', label: 'Pixel art realista', icon: '✨' },
];
export const DIFF_LABEL: Record<Difficulty, string> = { easy: 'Fácil', medium: 'Médio', hard: 'Difícil' };

const GENS: GenDef[] = [...animals, ...nature, ...food, ...chars, ...objects, ...fantasy, ...space, ...buildings];
const PATTERN: Difficulty[] = ['easy', 'easy', 'easy', 'medium', 'medium', 'medium', 'hard', 'hard'];
const SIZES: Record<Difficulty, number[]> = { easy: [16, 16, 18, 20], medium: [24, 28, 32], hard: [40, 48] };
const MAXC: Record<string, [number, number]> = { easy: [8, 8], medium: [11, 14], hard: [17, 22], real: [24, 30] };

const LIGHT_BG = [['#d6ecff', '#eef8ff'], ['#ffe6cf', '#ffd0c0'], ['#f3efc8', '#ffe9a0'], ['#e3dcff', '#f6e8ff'], ['#d4f5e4', '#b8e8d0']];
const DARK_BG = [['#1d2147', '#3a3170'], ['#12302c', '#25594b'], ['#2d1b3d', '#5a2f66'], ['#1a2a44', '#2f4f7a']];

interface Spec { gen: GenDef; vi: number; row: string[]; diff: Difficulty; real: boolean; id: string; }

function makeSpecs(): Spec[] {
  const list: { gen: GenDef; vi: number; row: string[] }[] = [];
  const maxRows = Math.max(...GENS.map((g) => g.rows.length));
  for (let vi = 0; vi < maxRows; vi++) for (const gen of GENS) if (gen.rows[vi]) list.push({ gen, vi, row: gen.rows[vi] });
  return list.slice(0, 318).map((s, i) => {
    const diff = PATTERN[i % 8];
    return { ...s, diff, real: diff === 'hard' && !!s.gen.realOk && s.vi % 2 === 1, id: `${s.gen.id}_${String(s.vi + 1).padStart(3, '0')}` };
  });
}

function buildOne(s: Spec): Drawing {
  const { gen, row, vi, diff, real, id } = s;
  const h = hashStr(id);
  const rnd = mulberry32(h);
  const sizes = SIZES[diff];
  const size = real ? 48 : sizes[h % sizes.length];
  const detail = size <= 20 ? 0 : size <= 32 ? 1 : 2;
  const [subMax, fullMax] = MAXC[real ? 'real' : diff];
  const sub = new Pix(size, size, rnd);
  sub.real = real;
  sub.tones = real ? 5 : 3;
  gen.draw({ g: sub, c: row.slice(1), v: vi, r: rnd, d: detail, real });
  sub.sym = false; sub.over = false;
  if (!gen.noOutline && !gen.full && !real) sub.outline(diff === 'easy' ? '#2A2140' : null);
  if (real) sub.texture(0.1);
  reduce(sub, subMax);
  let out = sub;
  const wantBg = !gen.full && (diff === 'hard' || (diff === 'medium' && h % 10 < 6));
  if (wantBg) {
    let sum = 0, n = 0;
    for (const c of sub.d) if (c) { sum += lum(c); n++; }
    const avg = n ? sum / n : 0.5;
    let top: string, bot: string;
    if (gen.space) { top = '#070A22'; bot = '#1B1650'; }
    else {
      const cands = [...LIGHT_BG, ...DARK_BG].sort((a, b) => Math.abs(lum(mix(b[0], b[1], 0.5)) - avg) - Math.abs(lum(mix(a[0], a[1], 0.5)) - avg));
      [top, bot] = cands[(h >>> 3) % 3];
    }
    const bg = new Pix(size, size, rnd);
    if (diff === 'hard') {
      const bands = 5;
      bg.bands(Array.from({ length: bands }, (_, i) => mix(top, bot, i / (bands - 1))));
    } else bg.fill(top);
    const dark = lum(top) < 0.4;
    if (gen.space) { bg.scatter(Math.round(size * size * 0.025), '#FFFFFF'); bg.scatter(Math.round(size * size * 0.012), '#FFE79A'); }
    else if (diff === 'hard') bg.scatter(Math.round(size * size * 0.015), dark ? sh(bot, 3) : sh(top, -1));
    for (let i = 0; i < sub.d.length; i++) if (sub.d[i]) bg.d[i] = sub.d[i];
    out = bg;
  }
  reduce(out, fullMax);
  const { palette, grid } = toGrid(out);
  let total = 0;
  for (const r of grid) for (const v of r) if (v) total++;
  return {
    id, name: row[0], category: real ? 'realista' : gen.cat, difficulty: diff,
    width: size, height: size, palette, grid, total,
    colors: Object.keys(palette).length, isNew: h % 100 < 9, pop: (h >>> 8) % 1000,
  };
}

/** Garante coerência matemática entre grade e paleta. */
export function validate(d: Drawing): string | null {
  if (d.grid.length !== d.height) return 'altura';
  const used = new Set<number>();
  let tot = 0;
  for (const r of d.grid) {
    if (r.length !== d.width) return 'largura';
    for (const v of r) {
      if (v !== 0 && !(v in d.palette)) return 'número sem cor: ' + v;
      if (v) { used.add(v); tot++; }
    }
  }
  for (const k of Object.keys(d.palette)) if (!used.has(+k)) return 'cor sem pixels: ' + k;
  if (tot !== d.total || tot === 0) return 'total';
  return null;
}

function decodeCinematic(raw: CinematicRaw, idx: number): Drawing {
  const { size } = raw;
  const palette: Record<number, string> = {};
  raw.palette.forEach((hex, i) => {
    palette[i + 1] = hex;
  });
  const flat = new Uint16Array(size * size);
  let ptr = 0;
  for (let i = 0; i < raw.rle.length; i += 2) {
    const val = raw.rle[i];
    const len = raw.rle[i + 1];
    for (let c = 0; c < len && ptr < flat.length; c++) flat[ptr++] = val;
  }
  const grid: number[][] = [];
  let total = 0;
  for (let y = 0; y < size; y++) {
    const row: number[] = [];
    for (let x = 0; x < size; x++) {
      const v = flat[y * size + x];
      row.push(v);
      if (v) total++;
    }
    grid.push(row);
  }
  return {
    id: raw.id,
    name: raw.name,
    category: raw.category,
    difficulty: 'hard',
    width: size,
    height: size,
    palette,
    grid,
    total,
    colors: raw.palette.length,
    isNew: true,
    pop: 999 - idx,
  };
}

let cache: Drawing[] | null = null;
export function getAll(): Drawing[] {
  if (cache) return cache;
  const out: Drawing[] = [];
  CINEMATIC_DRAWINGS.forEach((raw, idx) => {
    try {
      const d = decodeCinematic(raw, idx);
      const err = validate(d);
      if (err) console.warn('Desenho cinematográfico inválido', d.id, err);
      else out.push(d);
    } catch (e) {
      console.warn('Falha ao decodificar', raw.id, e);
    }
  });
  for (const s of makeSpecs()) {
    try {
      const d = buildOne(s);
      const err = validate(d);
      if (err) console.warn('Desenho inválido', d.id, err);
      else out.push(d);
    } catch (e) {
      console.warn('Falha ao gerar', s.id, e);
    }
  }
  cache = out;
  return out;
}
const byId = new Map<string, Drawing>();
export function getDrawing(id: string): Drawing | undefined {
  if (!byId.size) for (const d of getAll()) byId.set(d.id, d);
  return byId.get(id);
}
export { hexRgb };
