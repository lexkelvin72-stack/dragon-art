// Motor de pixel art procedural: primitivas com sombreamento, contorno e quantização.
export type Category =
  | 'animais' | 'natureza' | 'comida' | 'personagens' | 'objetos'
  | 'fantasia' | 'espaco' | 'construcoes' | 'realista';

export interface Ctx {
  g: Pix;
  c: string[]; // cores/parâmetros da variante (sem o nome)
  v: number; // índice da variante
  r: () => number; // rng determinístico
  d: number; // nível de detalhe 0,1,2
  real: boolean;
}
export interface GenDef {
  id: string;
  title: string;
  cat: Category;
  rows: string[][]; // [nome, ...parâmetros]
  draw: (x: Ctx) => void;
  full?: boolean; // cena que preenche tudo
  noOutline?: boolean;
  space?: boolean; // fundo espacial
  realOk?: boolean; // pode virar "pixel art realista"
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function hexRgb(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function rgbHex(r: number, g: number, b: number) {
  return '#' + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}
function rgb2hsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  const l = (mx + mn) / 2;
  let h = 0, s = 0;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return [h, s, l];
}
function hsl2rgb(h: number, s: number, l: number): [number, number, number] {
  h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}
const shCache = new Map<string, string>();
/** Escurece (lvl<0) ou clareia (lvl>0) com deslocamento de matiz (sombras frias, luzes quentes). */
export function sh(hex: string, lvl: number): string {
  if (!lvl) return hex;
  const key = hex + lvl;
  const hit = shCache.get(key);
  if (hit) return hit;
  const [r, g, b] = hexRgb(hex);
  let [h, s, l] = rgb2hsl(r, g, b);
  const a = Math.abs(lvl);
  l = clamp(l + lvl * (lvl < 0 ? 0.085 : 0.075), 0.04, 0.97);
  const target = lvl < 0 ? 245 : 50;
  const diff = ((target - h + 540) % 360) - 180;
  if (s > 0.12) h += diff * 0.025 * a;
  s = clamp(s + (lvl < 0 ? 0.04 : -0.03) * a, 0, 1);
  const out = rgbHex(...hsl2rgb(h, s, l));
  shCache.set(key, out);
  return out;
}
export function mix(a: string, b: string, t: number) {
  const A = hexRgb(a), B = hexRgb(b);
  return rgbHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}
export function lum(hex: string) {
  const [r, g, b] = hexRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}
export function rot(hex: string, deg: number) {
  const [r, g, b] = hexRgb(hex);
  const [h, s, l] = rgb2hsl(r, g, b);
  return rgbHex(...hsl2rgb(h + deg, s, l));
}

export function mulberry32(a: number) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hashStr(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

const L3 = (() => { const v = [-0.5, -0.6, 0.65]; const n = Math.hypot(...v); return v.map((x) => x / n); })();
const LS = (() => { const v = [0, -0.6, 0.8]; const n = Math.hypot(...v); return v.map((x) => x / n); })();

type P = [number, number];

export class Pix {
  w: number; h: number; u: number;
  d: (string | null)[];
  sym = false; // espelha horizontalmente
  over = false; // só pinta sobre pixels existentes
  tones = 3;
  real = false;
  rnd: () => number;
  constructor(w: number, h: number, rnd: () => number = Math.random) {
    this.w = w; this.h = h; this.u = w / 32;
    this.d = new Array(w * h).fill(null);
    this.rnd = rnd;
  }
  inb(x: number, y: number) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  at(x: number, y: number) { return this.inb(x, y) ? this.d[y * this.w + x] : null; }
  put(x: number, y: number, c: string | null) {
    if (this.inb(x, y)) {
      const i = y * this.w + x;
      if (!this.over || this.d[i] !== null) this.d[i] = c;
    }
    if (this.sym) {
      const mx = this.w - 1 - x;
      if (this.inb(mx, y)) {
        const i = y * this.w + mx;
        if (!this.over || this.d[i] !== null) this.d[i] = c;
      }
    }
  }
  fill(c: string) { this.d.fill(c); }
  lvl(dot: number) {
    if (this.tones >= 5) return dot < 0.05 ? -2 : dot < 0.33 ? -1 : dot < 0.74 ? 0 : dot < 0.93 ? 1 : 2;
    return dot < 0.2 ? -1 : dot > 0.9 ? 1 : 0;
  }
  /** pixel único em coordenadas virtuais (grade 32) */
  dot(x: number, y: number, c: string) { this.put(Math.floor(x * this.u), Math.floor(y * this.u), c); }
  rect(x: number, y: number, w: number, h: number, c: string) {
    const u = this.u;
    const x0 = Math.round(x * u), y0 = Math.round(y * u);
    const x1 = Math.max(x0 + 1, Math.round((x + w) * u)), y1 = Math.max(y0 + 1, Math.round((y + h) * u));
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) this.put(i, j, c);
  }
  /** retângulo com luz lateral (cilindro) */
  cyl(x: number, y: number, w: number, h: number, c: string) {
    const u = this.u;
    const x0 = Math.round(x * u), y0 = Math.round(y * u);
    const x1 = Math.max(x0 + 1, Math.round((x + w) * u)), y1 = Math.max(y0 + 1, Math.round((y + h) * u));
    const n = x1 - x0;
    for (let i = x0; i < x1; i++) {
      const f = n > 1 ? (i - x0 + 0.5) / n : 0.5;
      let l = 0;
      if (n >= 3) l = f < 0.25 ? 1 : f > 0.72 ? -1 : 0;
      if (this.tones >= 5 && n >= 5 && f > 0.88) l = -2;
      const col = sh(c, l);
      for (let j = y0; j < y1; j++) this.put(i, j, col);
    }
  }
  /** retângulo com luz superior */
  slab(x: number, y: number, w: number, h: number, c: string) {
    const u = this.u;
    const x0 = Math.round(x * u), y0 = Math.round(y * u);
    const x1 = Math.max(x0 + 1, Math.round((x + w) * u)), y1 = Math.max(y0 + 1, Math.round((y + h) * u));
    const n = y1 - y0;
    for (let j = y0; j < y1; j++) {
      const f = n > 1 ? (j - y0 + 0.5) / n : 0.5;
      let l = 0;
      if (n >= 3) l = f < 0.25 ? 1 : f > 0.75 ? -1 : 0;
      const col = sh(c, l);
      for (let i = x0; i < x1; i++) this.put(i, j, col);
    }
  }
  ell(cx: number, cy: number, rx: number, ry: number, c: string, shade = true, lv = 0) {
    const u = this.u;
    const X = cx * u, Y = cy * u, RX = Math.max(rx * u, 0.6), RY = Math.max(ry * u, 0.6);
    const sd = shade && Math.min(RX, RY) >= 2.2;
    const L = this.sym ? LS : L3;
    let any = false;
    for (let y = Math.floor(Y - RY); y <= Math.ceil(Y + RY); y++) {
      for (let x = Math.floor(X - RX); x <= Math.ceil(X + RX); x++) {
        const dx = (x + 0.5 - X) / RX, dy = (y + 0.5 - Y) / RY;
        const r2 = dx * dx + dy * dy;
        if (r2 > 1) continue;
        any = true;
        let col = c;
        if (sd) {
          const nz = Math.sqrt(1 - r2);
          col = sh(c, this.lvl(dx * L[0] + dy * L[1] + nz * L[2]) + lv);
        } else if (lv) col = sh(c, lv);
        this.put(x, y, col);
      }
    }
    if (!any) this.put(Math.floor(X), Math.floor(Y), c);
  }
  ring(cx: number, cy: number, r: number, t: number, c: string) {
    const u = this.u;
    const X = cx * u, Y = cy * u, R = r * u, T = Math.max(1, t * u);
    for (let y = Math.floor(Y - R) - 1; y <= Math.ceil(Y + R) + 1; y++)
      for (let x = Math.floor(X - R) - 1; x <= Math.ceil(X + R) + 1; x++) {
        const d = Math.hypot(x + 0.5 - X, y + 0.5 - Y);
        if (d <= R && d > R - T) this.put(x, y, c);
      }
  }
  poly(pts: P[], c: string, lv = 0) {
    const u = this.u;
    const q = pts.map(([x, y]) => [x * u, y * u] as P);
    let minx = Infinity, maxx = -Infinity, miny = Infinity, maxy = -Infinity;
    for (const [x, y] of q) { minx = Math.min(minx, x); maxx = Math.max(maxx, x); miny = Math.min(miny, y); maxy = Math.max(maxy, y); }
    let n = 0;
    const col = sh(c, lv);
    for (let y = Math.floor(miny); y <= Math.ceil(maxy); y++)
      for (let x = Math.floor(minx); x <= Math.ceil(maxx); x++) {
        const px = x + 0.5, py = y + 0.5;
        let inside = false;
        for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
          const [xi, yi] = q[i], [xj, yj] = q[j];
          if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) { this.put(x, y, col); n++; }
      }
    if (n < 3) for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; this.line(a[0], a[1], b[0], b[1], col, 0); }
  }
  line(x0: number, y0: number, x1: number, y1: number, c: string, t = 1) {
    const u = this.u;
    const X0 = x0 * u, Y0 = y0 * u, X1 = x1 * u, Y1 = y1 * u;
    const b = Math.max(1, Math.round(t * u));
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    const off = Math.floor((b - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(X0 + ((X1 - X0) * i) / n), y = Math.floor(Y0 + ((Y1 - Y0) * i) / n);
      for (let j = 0; j < b; j++) for (let k = 0; k < b; k++) this.put(x - off + k, y - off + j, c);
    }
  }
  /** faixas horizontais (céu em degraus) */
  bands(stops: string[], y0 = 0, y1 = 32) {
    const u = this.u;
    const a = Math.round(y0 * u), b = Math.round(y1 * u);
    for (let y = a; y < b; y++) {
      const c = stops[Math.min(stops.length - 1, Math.floor(((y - a) / (b - a)) * stops.length))];
      for (let x = 0; x < this.w; x++) this.put(x, y, c);
    }
  }
  scatter(n: number, c: string, avoid = false) {
    for (let i = 0; i < n; i++) {
      const x = Math.floor(this.rnd() * this.w), y = Math.floor(this.rnd() * this.h);
      if (!avoid || this.at(x, y) === null) { const s = this.sym; this.sym = false; this.put(x, y, c); this.sym = s; }
    }
  }
  /** contorno de 1px. flat: cor única; senão sombreado por vizinho */
  outline(color: string | null) {
    const o: (string | null)[] = this.d.slice();
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        if (this.d[y * this.w + x] !== null) continue;
        const nb = [this.at(x - 1, y), this.at(x + 1, y), this.at(x, y - 1), this.at(x, y + 1)].find((v) => v);
        if (nb) o[y * this.w + x] = color ?? sh(nb, -3);
      }
    this.d = o;
  }
  texture(amt: number) {
    for (let i = 0; i < this.d.length; i++) {
      const c = this.d[i];
      if (c && this.rnd() < amt) this.d[i] = sh(c, this.rnd() < 0.5 ? -1 : 1);
    }
  }
}

/** Reduz o número de cores unindo as menos usadas às mais próximas. */
export function reduce(p: Pix, max: number) {
  const norm = (c: string) => c.toUpperCase();
  for (let i = 0; i < p.d.length; i++) if (p.d[i]) p.d[i] = norm(p.d[i]!);
  const counts = new Map<string, number>();
  for (const c of p.d) if (c) counts.set(c, (counts.get(c) || 0) + 1);
  while (counts.size > max) {
    let minC = '', minN = Infinity;
    for (const [c, n] of counts) if (n < minN) { minN = n; minC = c; }
    const A = hexRgb(minC);
    let best = '', bd = Infinity;
    for (const c of counts.keys()) {
      if (c === minC) continue;
      const B = hexRgb(c);
      const d = (A[0] - B[0]) ** 2 * 0.3 + (A[1] - B[1]) ** 2 * 0.59 + (A[2] - B[2]) ** 2 * 0.11;
      if (d < bd) { bd = d; best = c; }
    }
    for (let i = 0; i < p.d.length; i++) if (p.d[i] === minC) p.d[i] = best;
    counts.set(best, counts.get(best)! + minN);
    counts.delete(minC);
  }
}

export function toGrid(p: Pix): { palette: Record<number, string>; grid: number[][] } {
  const counts = new Map<string, number>();
  for (const c of p.d) if (c) counts.set(c, (counts.get(c) || 0) + 1);
  const order = [...counts.entries()].sort((a, b) => b[1] - a[1]).map((e) => e[0]);
  const idx = new Map(order.map((c, i) => [c, i + 1]));
  const palette: Record<number, string> = {};
  order.forEach((c, i) => (palette[i + 1] = c));
  const grid: number[][] = [];
  for (let y = 0; y < p.h; y++) {
    const row: number[] = [];
    for (let x = 0; x < p.w; x++) { const c = p.d[y * p.w + x]; row.push(c ? idx.get(c)! : 0); }
    grid.push(row);
  }
  return { palette, grid };
}
