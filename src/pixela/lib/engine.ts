import { Drawing } from './catalog';

export type Mode = 'move' | 'paint';
interface Particle { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; color: string }

const THEMES = {
  dark: { bg: '#0d0f18', paper: '#161927', cell: '#2a2f45', num: '#9aa2c0', hi: '#ffd84a', hiText: '#2a2000' },
  light: { bg: '#e7e9f1', paper: '#ffffff', cell: '#dfe3ee', num: '#7a8199', hi: '#ffd84a', hiText: '#3a2f00' },
};

export interface EngineOpts {
  canvas: HTMLCanvasElement;
  d: Drawing;
  painted: Uint8Array;
  tryPaint: (idx: number, drag: boolean) => 'ok' | 'wrong' | 'skip';
  strokeEnd: () => void;
}

export class Engine {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  d: Drawing;
  W: number; H: number;
  painted: Uint8Array;
  opts: EngineOpts;
  sel = 0;
  th = THEMES.dark;
  mode: Mode = 'move';
  vw = 0; vh = 0; dpr = 1;
  s = 1; st = 1; ax = 0; ay = 0; axT = 0; ayT = 0; wx = 0; wy = 0;
  fitS = 1; userMoved = false;
  anims = new Map<number, number>();
  parts: Particle[] = [];
  wrong: { idx: number; t0: number } | null = null;
  hint: { idx: number; t0: number; region: number[] } | null = null;
  win = 0;
  raf = 0; last = 0; disposed = false;
  pointers = new Map<number, { x: number; y: number; sx: number; sy: number; moved: boolean; button: number }>();
  pinch: { dist: number; mx: number; my: number } | null = null;
  gestured = false; brushing = false; lastBrush = -1; spaceDown = false;
  lastTap = { t: 0, x: 0, y: 0 };
  cleanups: (() => void)[] = [];
  pal: string[] = [];

  constructor(o: EngineOpts) {
    this.opts = o; this.canvas = o.canvas; this.d = o.d; this.painted = o.painted;
    this.W = o.d.width; this.H = o.d.height;
    this.ctx = o.canvas.getContext('2d', { alpha: false })!;
    for (const k of Object.keys(o.d.palette)) this.pal[+k] = o.d.palette[+k];
    this.bind();
    this.resize();
    this.fit(true);
  }

  request() {
    if (this.raf || this.disposed) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame((t) => this.frame(t));
  }
  dispose() { this.disposed = true; cancelAnimationFrame(this.raf); this.cleanups.forEach((f) => f()); }

  setSelected(v: number) { this.sel = v; this.request(); }
  setTheme(dark: boolean) { this.th = dark ? THEMES.dark : THEMES.light; this.request(); }
  setMode(m: Mode) { this.mode = m; }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    this.vw = r.width; this.vh = r.height;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.canvas.width = Math.round(this.vw * this.dpr);
    this.canvas.height = Math.round(this.vh * this.dpr);
    this.fitS = Math.min((this.vw - 24) / this.W, (this.vh - 24) / this.H);
    if (!this.userMoved) this.fit(true);
    else this.request();
  }
  private get minS() { return this.fitS * 0.7; }
  private maxS = 110;

  fit(imm = false) {
    this.wx = this.W / 2; this.wy = this.H / 2;
    this.axT = this.vw / 2; this.ayT = this.vh / 2;
    this.st = this.fitS;
    this.userMoved = false;
    if (imm) { this.s = this.st; this.ax = this.axT; this.ay = this.ayT; }
    this.request();
  }
  private anchor(wx: number, wy: number) {
    const tx = this.ax - this.wx * this.s, ty = this.ay - this.wy * this.s;
    this.wx = wx; this.wy = wy;
    this.ax = tx + wx * this.s; this.ay = ty + wy * this.s;
  }
  zoomAt(px: number, py: number, target: number, imm = false) {
    const tx = this.ax - this.wx * this.s, ty = this.ay - this.wy * this.s;
    this.wx = (px - tx) / this.s; this.wy = (py - ty) / this.s;
    this.ax = this.axT = px; this.ay = this.ayT = py;
    this.st = Math.min(this.maxS, Math.max(this.minS, target));
    if (imm) this.s = this.st;
    this.userMoved = true;
    this.request();
  }
  zoomBy(f: number) { this.zoomAt(this.vw / 2, this.vh / 2, this.st * f); }
  zoomTo(wx: number, wy: number, scale: number) {
    this.anchor(wx, wy);
    this.axT = this.vw / 2; this.ayT = this.vh * 0.45;
    this.st = Math.min(this.maxS, Math.max(this.minS, scale));
    this.userMoved = true;
    this.request();
  }
  focusCell(idx: number, scale: number) {
    this.zoomTo((idx % this.W) + 0.5, Math.floor(idx / this.W) + 0.5, Math.max(scale, this.s));
  }
  pan(dx: number, dy: number) {
    this.ax += dx; this.axT += dx; this.ay += dy; this.ayT += dy;
    this.userMoved = true;
    this.request();
  }
  cellAt(px: number, py: number) {
    const tx = this.ax - this.wx * this.s, ty = this.ay - this.wy * this.s;
    const i = Math.floor((px - tx) / this.s), j = Math.floor((py - ty) / this.s);
    if (i < 0 || j < 0 || i >= this.W || j >= this.H) return -1;
    const idx = j * this.W + i;
    return this.d.grid[j][i] ? idx : -1;
  }
  cellCenter(idx: number) {
    const tx = this.ax - this.wx * this.s, ty = this.ay - this.wy * this.s;
    return [tx + ((idx % this.W) + 0.5) * this.s, ty + (Math.floor(idx / this.W) + 0.5) * this.s];
  }
  burst(idx: number, n = 7) {
    const [cx, cy] = this.cellCenter(idx);
    const color = this.pal[this.d.grid[Math.floor(idx / this.W)][idx % this.W]];
    const size = Math.min(7, Math.max(2.5, this.s * 0.16));
    for (let k = 0; k < n; k++) {
      const a = Math.random() * Math.PI * 2, sp = 50 + Math.random() * 150;
      this.parts.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, life: 0, max: 0.45 + Math.random() * 0.4, size: size * (0.7 + Math.random() * 0.8), color });
    }
  }
  pop(idx: number) {
    this.anims.set(idx, performance.now());
    this.burst(idx);
    this.request();
  }
  showHint(idx: number, region: number[]) { this.hint = { idx, t0: performance.now(), region }; this.request(); }
  celebrate() {
    this.win = performance.now();
    this.fit();
    for (let k = 0; k < 60; k++) {
      const a = Math.random() * Math.PI * 2, sp = 100 + Math.random() * 320;
      const cols = Object.values(this.d.palette);
      this.parts.push({ x: this.vw / 2, y: this.vh / 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120, life: 0, max: 0.9 + Math.random() * 0.9, size: 4 + Math.random() * 6, color: cols[(Math.random() * cols.length) | 0] });
    }
    this.request();
  }

  // ---------- entrada ----------
  private paintAt(x: number, y: number, drag: boolean) {
    const idx = this.cellAt(x, y);
    if (idx < 0) return;
    if (drag && idx === this.lastBrush) return;
    this.lastBrush = idx;
    const r = this.opts.tryPaint(idx, drag);
    if (r === 'ok') this.pop(idx);
    else if (r === 'wrong' && !drag) { this.wrong = { idx, t0: performance.now() }; this.request(); }
  }
  private bind() {
    const c = this.canvas;
    const pos = (e: PointerEvent | WheelEvent | MouseEvent) => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const down = (e: PointerEvent) => {
      c.setPointerCapture(e.pointerId);
      const p = pos(e);
      this.pointers.set(e.pointerId, { x: p.x, y: p.y, sx: p.x, sy: p.y, moved: false, button: e.button });
      if (this.pointers.size === 2) {
        this.gestured = true;
        if (this.brushing) { this.brushing = false; this.opts.strokeEnd(); }
        const [a, b] = [...this.pointers.values()];
        this.pinch = { dist: Math.hypot(a.x - b.x, a.y - b.y) || 1, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
      } else if (this.pointers.size === 1) {
        this.gestured = false;
        this.brushing = this.mode === 'paint' && e.button === 0 && !this.spaceDown;
        this.lastBrush = -1;
        if (this.brushing) this.paintAt(p.x, p.y, false);
      }
    };
    const move = (e: PointerEvent) => {
      const pt = this.pointers.get(e.pointerId);
      if (!pt) return;
      const p = pos(e);
      const dx = p.x - pt.x, dy = p.y - pt.y;
      pt.x = p.x; pt.y = p.y;
      if (Math.hypot(p.x - pt.sx, p.y - pt.sy) > 5) pt.moved = true;
      if (this.pointers.size >= 2) {
        const [a, b] = [...this.pointers.values()];
        const dist = Math.hypot(a.x - b.x, a.y - b.y) || 1, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        if (this.pinch) {
          this.pan(mx - this.pinch.mx, my - this.pinch.my);
          this.zoomAt(mx, my, this.s * (dist / this.pinch.dist), true);
        }
        this.pinch = { dist, mx, my };
      } else if (this.brushing) this.paintAt(p.x, p.y, true);
      else if (pt.moved) this.pan(dx, dy);
    };
    const up = (e: PointerEvent) => {
      const pt = this.pointers.get(e.pointerId);
      this.pointers.delete(e.pointerId);
      if (!pt) return;
      if (this.pointers.size === 0) {
        this.pinch = null;
        if (this.brushing) { this.brushing = false; this.opts.strokeEnd(); }
        else if (!this.gestured && !pt.moved && e.type === 'pointerup' && pt.button === 0) {
          const now = performance.now();
          const dbl = now - this.lastTap.t < 320 && Math.hypot(pt.x - this.lastTap.x, pt.y - this.lastTap.y) < 24;
          this.lastTap = { t: dbl ? 0 : now, x: pt.x, y: pt.y };
          if (dbl) {
            if (this.st < 24) {
              const tx = this.ax - this.wx * this.s, ty = this.ay - this.wy * this.s;
              this.zoomTo((pt.x - tx) / this.s, (pt.y - ty) / this.s, 44);
            } else this.fit();
          } else { this.paintAt(pt.x, pt.y, false); this.opts.strokeEnd(); }
        }
        this.gestured = false;
      } else { this.pinch = null; for (const q of this.pointers.values()) q.moved = true; }
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const p = pos(e);
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      this.zoomAt(p.x, p.y, this.st * Math.exp(-dy * (e.ctrlKey ? 0.012 : 0.002)));
    };
    const ctx = (e: Event) => e.preventDefault();
    const kd = (e: KeyboardEvent) => { if (e.code === 'Space' && (e.target as HTMLElement)?.tagName !== 'INPUT') { this.spaceDown = true; e.preventDefault(); } };
    const ku = (e: KeyboardEvent) => { if (e.code === 'Space') this.spaceDown = false; };
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move);
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', wheel, { passive: false }); c.addEventListener('contextmenu', ctx);
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    const ro = new ResizeObserver(() => this.resize());
    ro.observe(c);
    this.cleanups.push(() => {
      c.removeEventListener('pointerdown', down); c.removeEventListener('pointermove', move);
      c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up);
      c.removeEventListener('wheel', wheel); c.removeEventListener('contextmenu', ctx);
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); ro.disconnect();
    });
  }

  // ---------- renderização ----------
  private frame(now: number) {
    this.raf = 0;
    if (this.disposed) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - this.last) / 1000));
    this.last = now;
    const k = 1 - Math.exp(-dt * 15);
    this.s += (this.st - this.s) * k;
    if (Math.abs(this.st - this.s) < this.st * 0.002) this.s = this.st;
    this.ax += (this.axT - this.ax) * k; this.ay += (this.ayT - this.ay) * k;
    if (Math.abs(this.axT - this.ax) < 0.3) this.ax = this.axT;
    if (Math.abs(this.ayT - this.ay) < 0.3) this.ay = this.ayT;
    // limites de navegação
    const m = Math.min(this.vw, this.vh) * 0.2;
    const tx = this.ax - this.wx * this.s, ty = this.ay - this.wy * this.s;
    const cx = Math.min(this.vw - m, Math.max(m - this.W * this.s, tx));
    const cy = Math.min(this.vh - m, Math.max(m - this.H * this.s, ty));
    if (cx !== tx) { this.ax += cx - tx; this.axT += cx - tx; }
    if (cy !== ty) { this.ay += cy - ty; this.ayT += cy - ty; }
    this.draw(now, dt);
    const winActive = this.win && now - this.win < 2800;
    if (!winActive) this.win = 0;
    if (this.s !== this.st || this.ax !== this.axT || this.ay !== this.ayT || this.anims.size || this.parts.length || this.wrong || this.hint || winActive) this.request();
  }

  private draw(now: number, dt: number) {
    const { ctx, W, H, s, th, d } = this;
    const tx = this.ax - this.wx * s, ty = this.ay - this.wy * s;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.fillStyle = th.bg; ctx.fillRect(0, 0, this.vw, this.vh);
    const bx = Math.round(tx), by = Math.round(ty), bw = Math.round(tx + W * s) - bx, bh = Math.round(ty + H * s) - by;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 8;
    ctx.fillStyle = th.paper; ctx.fillRect(bx, by, bw, bh);
    ctx.restore();
    const i0 = Math.max(0, Math.floor(-tx / s)), i1 = Math.min(W, Math.ceil((this.vw - tx) / s));
    const j0 = Math.max(0, Math.floor(-ty / s)), j1 = Math.min(H, Math.ceil((this.vh - ty) / s));
    const showNum = s >= 11, gap = s >= 9 ? 1 : 0;
    const fs1 = Math.min(s * 0.56, 64), fs2 = Math.min(s * 0.44, 50);
    let curDigits = 0;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const winT = this.win ? (now - this.win) / 1800 : -1;
    const maxD = Math.hypot(W / 2, H / 2);
    const popped: number[] = [];
    let last = '';
    for (let j = j0; j < j1; j++) {
      const y0 = Math.round(ty + j * s), y1 = Math.round(ty + (j + 1) * s), h = y1 - y0;
      const row = d.grid[j];
      for (let i = i0; i < i1; i++) {
        const v = row[i];
        if (!v) continue;
        const idx = j * W + i;
        const x0 = Math.round(tx + i * s), x1 = Math.round(tx + (i + 1) * s), w = x1 - x0;
        if (this.painted[idx]) {
          if (this.anims.size && this.anims.has(idx)) {
            popped.push(idx);
            if (last !== th.cell) { ctx.fillStyle = th.cell; last = th.cell; }
            ctx.fillRect(x0 + gap, y0 + gap, w - 2 * gap, h - 2 * gap);
            continue;
          }
          const col = this.pal[v];
          if (last !== col) { ctx.fillStyle = col; last = col; }
          ctx.fillRect(x0, y0, w, h);
          if (winT >= 0) {
            const f = 1 - Math.abs(winT * 1.3 - Math.hypot(i - W / 2, j - H / 2) / maxD) * 5;
            if (f > 0) { ctx.fillStyle = `rgba(255,255,255,${(f * 0.8).toFixed(2)})`; ctx.fillRect(x0, y0, w, h); last = ''; }
          }
        } else {
          const sel = v === this.sel;
          const col = sel ? th.hi : th.cell;
          if (last !== col) { ctx.fillStyle = col; last = col; }
          ctx.fillRect(x0 + gap, y0 + gap, w - 2 * gap, h - 2 * gap);
          if (showNum) {
            const dg = v > 9 ? 2 : 1;
            if (dg !== curDigits) { ctx.font = `700 ${(dg === 1 ? fs1 : fs2).toFixed(1)}px "Space Grotesk", system-ui, sans-serif`; curDigits = dg; }
            ctx.fillStyle = sel ? th.hiText : th.num; last = '';
            ctx.fillText(String(v), x0 + w / 2, y0 + h / 2 + 1);
          }
        }
      }
    }
    // animação de preenchimento
    for (const idx of popped) {
      const t0 = this.anims.get(idx)!;
      const p = (now - t0) / 320;
      if (p >= 1) { this.anims.delete(idx); continue; }
      const e = p < 0.45 ? 0.2 + (p / 0.45) * 1.05 : 1.25 - ((p - 0.45) / 0.55) * 0.25;
      const cxp = tx + ((idx % W) + 0.5) * s, cyp = ty + (Math.floor(idx / W) + 0.5) * s;
      const sz = Math.max(1, s * e);
      ctx.fillStyle = this.pal[d.grid[Math.floor(idx / W)][idx % W]];
      ctx.fillRect(cxp - sz / 2, cyp - sz / 2, sz, sz);
      ctx.fillStyle = `rgba(255,255,255,${((1 - p) * 0.7).toFixed(2)})`;
      ctx.fillRect(cxp - sz / 2, cyp - sz / 2, sz, sz);
    }
    // erro
    if (this.wrong) {
      const p = (now - this.wrong.t0) / 450;
      if (p >= 1) this.wrong = null;
      else {
        const idx = this.wrong.idx;
        const sh = Math.sin(p * 30) * (1 - p) * s * 0.08;
        const x0 = tx + (idx % W) * s + sh, y0 = ty + Math.floor(idx / W) * s;
        ctx.strokeStyle = `rgba(255,70,90,${(1 - p).toFixed(2)})`; ctx.lineWidth = Math.max(2, s * 0.08);
        ctx.strokeRect(x0 + 1, y0 + 1, s - 2, s - 2);
        ctx.fillStyle = `rgba(255,70,90,${((1 - p) * 0.25).toFixed(2)})`; ctx.fillRect(x0, y0, s, s);
      }
    }
    // dica
    if (this.hint) {
      const hh = this.hint;
      if (now - hh.t0 > 9000 || this.painted[hh.idx]) this.hint = null;
      else {
        ctx.fillStyle = 'rgba(56,189,248,0.3)';
        for (const r of hh.region) if (!this.painted[r]) ctx.fillRect(tx + (r % W) * s, ty + Math.floor(r / W) * s, s, s);
        const pulse = Math.sin((now - hh.t0) / 170) * 0.5 + 0.5;
        const [cx, cy] = this.cellCenter(hh.idx);
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
        const ex = pulse * s * 0.15;
        ctx.strokeRect(cx - s / 2 - ex, cy - s / 2 - ex, s + ex * 2, s + ex * 2);
        ctx.beginPath(); ctx.arc(cx, cy, Math.max(s * 1.6, 16) + pulse * 6, 0, Math.PI * 2);
        ctx.globalAlpha = 0.7; ctx.stroke(); ctx.globalAlpha = 1;
      }
    }
    // partículas quadradas
    if (this.parts.length) {
      const keep: Particle[] = [];
      for (const q of this.parts) {
        q.life += dt;
        if (q.life >= q.max) continue;
        q.vy += 380 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
        ctx.globalAlpha = 1 - q.life / q.max;
        ctx.fillStyle = q.color;
        ctx.fillRect(q.x - q.size / 2, q.y - q.size / 2, q.size, q.size);
        keep.push(q);
      }
      ctx.globalAlpha = 1;
      this.parts = keep;
    }
  }
}
