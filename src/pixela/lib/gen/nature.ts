import { GenDef, Pix, sh, mix, lum } from '../pix';

const skyBands = (g: Pix, top: string, bot: string, y1 = 32, n = 6) =>
  g.bands(Array.from({ length: n }, (_, i) => mix(top, bot, i / (n - 1))), 0, y1);

const cloud = (g: Pix, x: number, y: number, s: number, c: string) => {
  g.ell(x, y, 6 * s, 3.6 * s, c);
  g.ell(x - 4.5 * s, y + 1.6 * s, 4 * s, 2.8 * s, c);
  g.ell(x + 5 * s, y + 1.4 * s, 4.4 * s, 3 * s, c);
  g.rect(x - 8 * s, y + 2.6 * s, 17 * s, 2 * s, sh(c, -1));
};

const tree: GenDef = {
  id: 'tree', title: 'Árvore', cat: 'natureza', realOk: true,
  rows: [
    ['Carvalho Frondoso', '#3f9e45', '#7a4a2a', 'none'],
    ['Cerejeira em Flor', '#f5a3c0', '#6a4030', '#ffe0ea'],
    ['Árvore de Outono', '#e8851f', '#6a4030', '#c8341c'],
    ['Macieira', '#4aa84a', '#7a4a2a', '#e8242c'],
    ['Árvore de Inverno', '#e4eef8', '#5a4034', 'none'],
    ['Árvore Mágica', '#7a5ad8', '#4a3a6a', '#7af0ff'],
  ],
  draw: ({ g, c, d }) => {
    const [leaf, trunk, acc] = c;
    g.ell(16, 30, 12, 2.2, '#5aa04a', false, -1);
    g.poly([[11, 30], [14, 22], [18, 22], [21, 30]], trunk);
    g.cyl(13.8, 14, 4.4, 14, trunk);
    g.ell(16, 9, 9.5, 7, leaf);
    g.ell(8.5, 14, 6.5, 5.5, leaf, true, -0.0);
    g.ell(23.5, 14, 6.5, 5.5, leaf);
    g.ell(16, 16.5, 9, 5.5, leaf);
    g.ell(12, 6, 3.5, 2.5, sh(leaf, 1), false);
    if (acc !== 'none') {
      const pts = [[10, 8], [20, 6], [24, 13], [7, 15], [15, 13], [19, 18], [12, 18], [26, 17]];
      pts.slice(0, d >= 1 ? 8 : 5).forEach(([x, y]) => g.ell(x, y, 1.5, 1.5, acc, false));
    }
    if (d >= 1) { g.over = true; g.dot(11, 11, sh(leaf, -1)); g.dot(18, 12, sh(leaf, -1)); g.dot(24, 17, sh(leaf, -1)); g.over = false; }
  },
};

const mountains: GenDef = {
  id: 'mountain', title: 'Montanhas', cat: 'natureza', full: true, realOk: true,
  rows: [
    ['Montanhas Verdes', '#4aa8ff', '#cfeeff', '#6a8fb0', '#3f7a4a', '#ffffff', '#2f6a3a', '#ffe14a'],
    ['Picos Nevados', '#6ab0f0', '#e8f6ff', '#9ab4d0', '#6a7f9a', '#ffffff', '#4a7a5a', '#fff3a0'],
    ['Pôr do Sol nos Picos', '#ff7a4a', '#ffd08a', '#a8507a', '#5a3a6a', '#ffd9c0', '#2a2a4a', '#fff0a0'],
    ['Noite Estrelada', '#0a1030', '#2a2a6a', '#2a3a6a', '#1a2250', '#bfd0ff', '#10152e', '#f4f0d0'],
    ['Montanhas Cor-de-Rosa', '#ffa0c8', '#ffe0ee', '#c880b0', '#8a5aa0', '#ffffff', '#5a3a7a', '#fff6b0'],
    ['Cânion Vermelho', '#ffb25a', '#ffe2a8', '#c8683a', '#9a3a24', '#f0a878', '#6a2a1a', '#fff3c0'],
  ],
  draw: ({ g, c, d }) => {
    const [t, b, far, near, snow, ground, sun] = c;
    skyBands(g, t, b, 24);
    if (lum(t) < 0.25) g.scatter(Math.round(g.w * g.w * 0.02), '#ffffff');
    g.ell(24, 8, 3.6, 3.6, sun, false);
    g.poly([[0, 22], [8, 12], [14, 18], [22, 9], [32, 20], [32, 32], [0, 32]], far);
    g.poly([[22, 9], [32, 20], [32, 32], [22, 32]], far, -1);
    g.poly([[22, 9], [19, 12.5], [21, 11.8], [22.5, 13.5], [24, 11.8], [25.6, 13]], snow);
    g.poly([[8, 12], [5.5, 15], [7.5, 14.5], [8.5, 16], [10, 14.5]], snow);
    g.poly([[0, 32], [0, 25], [10, 15], [18, 24], [24, 19], [32, 26], [32, 32]], near);
    g.poly([[10, 15], [18, 24], [18, 32], [10, 32]], near, -1);
    g.poly([[10, 15], [6.6, 19.5], [9, 18.4], [10.5, 20], [12.2, 18.4], [13.4, 19.8]], snow);
    g.poly([[24, 19], [22, 22], [23.5, 21.4], [24.5, 22.6], [26, 21.4]], snow);
    g.rect(0, 28, 32, 4, ground);
    const n = d >= 1 ? [3, 7, 25, 29, 13] : [4, 27];
    n.forEach((x) => { g.poly([[x, 21], [x - 2.2, 29], [x + 2.2, 29]], sh(ground, -1)); g.poly([[x, 21], [x, 29], [x + 2.2, 29]], sh(ground, -2)); });
  },
};

const flower: GenDef = {
  id: 'flower', title: 'Flor', cat: 'natureza',
  rows: [
    ['Margarida', '#ffffff', '#ffc61a', '8', '#3a9a4a'],
    ['Girassol', '#ffc61a', '#7a4a1a', '12', '#3a9a4a'],
    ['Flor Cosmos', '#f06aa8', '#ffd23a', '6', '#2f8a4a'],
    ['Flor Azul', '#4a90f0', '#fff0a0', '7', '#3a9a4a'],
    ['Flor Roxa', '#9a5ad8', '#ffe08a', '9', '#2f8a4a'],
    ['Flor Vermelha', '#e8344a', '#2a1a1a', '8', '#3a9a4a'],
  ],
  draw: ({ g, c, d }) => {
    const [pet, cen, ns, leaf] = c;
    const n = +ns;
    g.ell(16, 31, 11, 2, '#5aa04a', false);
    g.cyl(15, 17, 2.2, 14, leaf);
    g.ell(9.5, 25, 4.5, 2.2, leaf); g.ell(22.5, 22.5, 4.5, 2.2, leaf);
    const R = n > 9 ? 7.5 : 6.6, pr = n > 9 ? 2.9 : 3.5;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 - Math.PI / 2;
      g.ell(16 + Math.cos(a) * R, 11.5 + Math.sin(a) * R, pr, pr, pet, true, k % 2 ? 0 : 0);
    }
    g.ell(16, 11.5, 4.4, 4.4, cen);
    if (d >= 1) { g.dot(14.5, 10.5, sh(cen, 2)); g.dot(17.5, 12.5, sh(cen, -2)); }
  },
};

const seascape: GenDef = {
  id: 'sea', title: 'Mar', cat: 'natureza', full: true, realOk: true,
  rows: [
    ['Pôr do Sol no Mar', '#ff6a4a', '#ffd28a', '#fff2a0', '#e8906a', '#2a3a7a', 'boat'],
    ['Amanhecer no Barco', '#7ab0ff', '#ffd0c0', '#fff0c0', '#f0a0a0', '#3a6ab0', 'boat'],
    ['Noite de Lua no Mar', '#0a1030', '#2a3a7a', '#f4f0d0', '#2a3a7a', '#0a1030', 'moon'],
    ['Mar Tropical', '#3aa0f0', '#bfe8ff', '#fff6a0', '#6ae0e0', '#1a7ac0', 'island'],
    ['Mar Rosado', '#a05ad0', '#ffa0c0', '#ffe0b0', '#e07aa0', '#5a3a90', 'boat'],
    ['Aurora Polar', '#0a3a4a', '#2ae0a0', '#e8f8ff', '#2a6a8a', '#0a2a4a', 'moon'],
  ],
  draw: ({ g, c, d }) => {
    const [t, b, sun, s1, s2, ex] = c;
    skyBands(g, t, b, 17);
    if (lum(t) < 0.3) g.scatter(Math.round(g.w * g.w * 0.025), '#ffffff', true);
    g.ell(ex === 'moon' ? 22 : 16, ex === 'moon' ? 8 : 16.5, 5.5, ex === 'moon' ? 5.5 : 5.5, sun);
    if (ex === 'moon') g.ell(24, 6.5, 4, 4, mix(t, b, 0.3), false);
    g.bands(Array.from({ length: 5 }, (_, i) => mix(s1, s2, i / 4)), 17, 32);
    const rf = ex === 'moon' ? 22 : 16;
    g.rect(rf - 4, 19, 8, 1, sun); g.rect(rf - 3, 22, 6, 1, sun); g.rect(rf - 2, 25, 4, 1, sun);
    if (d >= 1) { g.rect(3, 21, 4, 0.8, sh(s1, 2)); g.rect(25, 24, 4, 0.8, sh(s1, 2)); g.rect(5, 28, 5, 0.8, sh(s2, 2)); g.rect(21, 29, 5, 0.8, sh(s2, 2)); }
    if (ex === 'boat') {
      g.poly([[5, 18], [13, 18], [11, 21.5], [7, 21.5]], '#3a2430');
      g.rect(8.8, 8.5, 0.9, 10, '#3a2430');
      g.poly([[9.8, 9], [9.8, 17], [14.5, 17]], '#fff4e6');
      g.poly([[8.4, 11], [8.4, 17], [4.5, 17]], '#ffd6c0');
    }
    if (ex === 'island') {
      g.ell(24, 20, 7, 2.6, '#e8d090');
      g.line(24, 19, 25, 11, '#7a4a2a', 1.6);
      [[25, 11, 19, 10], [25, 11, 31, 10], [25, 11, 21, 14], [25, 11, 30, 14], [25, 11, 25, 6]].forEach(([a, b2, x, y]) => g.line(a, b2, x, y, '#2f9a4a', 1.8));
    }
  },
};

const cactus: GenDef = {
  id: 'cactus', title: 'Cacto', cat: 'natureza',
  rows: [
    ['Cacto Verde', '#4aa84a', '#c8683a', 'none'],
    ['Cacto Florido', '#4aa84a', '#c8683a', '#ff5a8a'],
    ['Cacto Azulado', '#3a9a90', '#e8b84a', '#ffd23a'],
    ['Cacto de Vaso Azul', '#58b848', '#3a7be0', '#ff8a2a'],
    ['Cacto Neon', '#58d68d', '#8a5ad8', '#ff6ac8'],
    ['Cacto Dourado', '#a8b84a', '#8a5a34', '#ffffff'],
  ],
  draw: ({ g, c, d }) => {
    const [body, pot, fl] = c;
    g.sym = true;
    g.cyl(11, 7, 10, 18, body);
    g.ell(16, 7.5, 5, 3.5, body);
    g.rect(4.5, 16, 7, 3.4, body); g.ell(6, 12.5, 1.9, 4, body); g.rect(4.3, 12.5, 3.4, 5, body);
    g.poly([[8.5, 25], [23.5, 25], [22, 31.5], [10, 31.5]], pot);
    g.rect(7.5, 23.5, 17, 2.6, sh(pot, 1));
    if (d >= 1) for (let y = 9; y < 23; y += 3) { g.dot(14, y, sh(body, 2)); g.dot(18, y + 1.2, sh(body, -1)); }
    if (fl !== 'none') { g.ell(16, 5, 2.4, 2, fl, false); g.dot(16, 4.6, '#ffe24a'); }
  },
};

const clearBelow = (g: Pix, y: number) => { for (let j = Math.round(y * g.u); j < g.h; j++) for (let i = 0; i < g.w; i++) g.d[j * g.w + i] = null; };

const mushroom: GenDef = {
  id: 'mushroom', title: 'Cogumelo', cat: 'natureza', realOk: true,
  rows: [
    ['Cogumelo Vermelho', '#e0262c', '#ffffff', '#f6e8d0'],
    ['Cogumelo Azul', '#3a7be0', '#e0f0ff', '#f0ead8'],
    ['Cogumelo Roxo', '#8a52d8', '#ffe0ff', '#f0e0d8'],
    ['Cogumelo Laranja', '#f08a1c', '#fff0c0', '#f6e8d0'],
    ['Cogumelo Rosa', '#f06aa8', '#ffffff', '#f8ecdc'],
    ['Cogumelo Dourado', '#e0a82a', '#fff6c0', '#f0e4c8'],
  ],
  draw: ({ g, c, d }) => {
    const [cap, spot, stem] = c;
    g.ell(16, 30.5, 11, 2, '#4a9a48', false);
    g.cyl(11.5, 19, 9, 11, stem);
    g.ell(16, 30, 4.5, 1.6, stem);
    g.ell(16, 16, 14, 11.5, cap);
    clearBelow(g, 20.5);
    g.rect(3.5, 20.2, 25, 1.8, sh(cap, -2));
    g.over = true;
    g.ell(9.5, 13, 2.6, 2.1, spot, false); g.ell(19, 8.5, 3.2, 2.4, spot, false); g.ell(24.5, 15, 2, 1.7, spot, false);
    if (d >= 1) { g.ell(15, 15.5, 1.7, 1.4, spot, false); g.ell(5.5, 17, 1.5, 1.2, spot, false); }
    g.over = false;
    g.rect(11, 22, 10, 1.2, sh(stem, -1));
  },
};

const weather: GenDef = {
  id: 'weather', title: 'Clima', cat: 'natureza', full: true,
  rows: [
    ['Arco-Íris', 'rainbow'], ['Dia de Chuva', 'rain'], ['Tempestade', 'storm'],
    ['Nevasca', 'snow'], ['Dia de Sol', 'sun'], ['Noite de Lua', 'night'],
  ],
  draw: ({ g, c, d }) => {
    const m = c[0];
    const grass = () => { g.rect(0, 27, 32, 5, '#4aae4a'); g.rect(0, 27, 32, 1.4, '#6ad05a'); g.rect(0, 30, 32, 2, '#3a9a3a'); };
    if (m === 'rainbow') {
      skyBands(g, '#6ab8ff', '#d8f0ff', 28, 5);
      ['#e8344a', '#ff8a2a', '#ffd23a', '#4acb5a', '#3a9af0', '#8a5ad8'].forEach((col, i) => g.ring(16, 30, 14 - i * 1.9, 2, col));
      grass(); cloud(g, 5, 25, 0.8, '#ffffff'); cloud(g, 27, 25, 0.8, '#ffffff');
      if (d >= 1) cloud(g, 24, 6, 0.7, '#ffffff');
    } else if (m === 'rain' || m === 'storm') {
      const st = m === 'storm';
      skyBands(g, st ? '#1a1a30' : '#5a6a80', st ? '#3a3a58' : '#8a9ab0', 32, 5);
      cloud(g, 16, 9, 1.5, st ? '#4a4a68' : '#c8d2e0');
      cloud(g, 8, 12, 0.9, st ? '#3a3a58' : '#aab6c8');
      for (let y = 17; y < 31; y += 4) for (let x = (y % 8 ? 3 : 1); x < 31; x += 5) g.line(x, y, x - 1.5, y + 2.6, '#8ac8ff', 0.9);
      if (st) g.poly([[17, 14], [12, 22], [15.5, 22], [13, 30], [21, 19], [17, 19], [20, 14]], '#ffe24a');
    } else if (m === 'snow') {
      skyBands(g, '#8aa4c8', '#dce8f4', 32, 5);
      cloud(g, 16, 7, 1.4, '#f4f8fc');
      g.rect(0, 26, 32, 6, '#f4f8fc'); g.rect(0, 29, 32, 3, '#d8e4f0');
      for (let i = 0; i < 26; i++) g.dot((i * 7.3) % 31, 12 + ((i * 5.7) % 15), '#ffffff');
      g.ell(16, 25, 4.5, 4, '#ffffff'); g.ell(16, 19, 3.2, 3, '#ffffff'); g.dot(15, 18.5, '#222'); g.dot(17, 18.5, '#222'); g.rect(15.6, 19.8, 1.2, 1, '#ff8a2a');
    } else if (m === 'sun') {
      skyBands(g, '#3aa8f8', '#bfe8ff', 28, 5);
      for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; g.line(16 + Math.cos(a) * 8, 12 + Math.sin(a) * 8, 16 + Math.cos(a) * 11.5, 12 + Math.sin(a) * 11.5, '#ffd23a', 1.4); }
      g.ell(16, 12, 6.5, 6.5, '#ffd23a'); grass(); cloud(g, 6, 26, 0.7, '#ffffff'); cloud(g, 26, 5, 0.6, '#ffffff');
    } else {
      skyBands(g, '#0a1030', '#2a2a6a', 28, 5);
      g.scatter(Math.round(g.w * g.w * 0.03), '#ffffff', true);
      g.ell(19, 11, 7, 7, '#f4f0d0'); g.ell(22, 9, 6, 6, '#14184a', false);
      cloud(g, 8, 24, 1, '#3a3a78'); cloud(g, 25, 27, 0.8, '#2a2a68');
    }
  },
};

const pine = (g: Pix, cx: number, top: number, w: number, h: number, col: string, snow: boolean) => {
  g.rect(cx - 0.7, top + h * 0.82, 1.4, h * 0.18, '#5a3a24');
  for (let i = 0; i < 3; i++) {
    const ty = top + i * h * 0.27, bw = (w * (0.55 + 0.22 * i)) / 2;
    g.poly([[cx, ty], [cx - bw, ty + h * 0.42], [cx + bw, ty + h * 0.42]], col);
    g.poly([[cx, ty], [cx + bw, ty + h * 0.42], [cx, ty + h * 0.42]], col, -1);
    if (snow) g.poly([[cx, ty], [cx - bw * 0.5, ty + h * 0.2], [cx + bw * 0.5, ty + h * 0.2]], '#ffffff');
  }
};

const pines: GenDef = {
  id: 'pines', title: 'Floresta', cat: 'natureza', full: true, realOk: true,
  rows: [
    ['Floresta Verde', '#6ab0f0', '#d6f0ff', '#3a7a5a', '#1f5a3a', 'no', '#2f6a3a'],
    ['Floresta Nevada', '#9ab4d8', '#e8f0f8', '#6a8aa0', '#2f5a6a', 'snow', '#e8f0f8'],
    ['Floresta de Outono', '#ffb070', '#ffe8b0', '#a86a3a', '#7a3a1a', 'no', '#5a3a1a'],
    ['Floresta Noturna', '#0a1030', '#2a2a6a', '#1a2a5a', '#0f1a3a', 'no', '#0a1226'],
    ['Floresta Rosa', '#ffa0c8', '#ffe6f0', '#a85a8a', '#6a2a6a', 'no', '#4a1a4a'],
    ['Floresta de Neblina', '#b0c0c8', '#e8eef0', '#7a9a9a', '#3a5a5a', 'no', '#2a4a4a'],
  ],
  draw: ({ g, c, d }) => {
    const [t, b, far, near, sn, ground] = c;
    skyBands(g, t, b, 26);
    if (lum(t) < 0.25) { g.scatter(Math.round(g.w * g.w * 0.025), '#ffffff'); g.ell(25, 6, 3, 3, '#f4f0d0', false); }
    else g.ell(25, 7, 3.4, 3.4, '#fff3b0', false);
    const s = sn === 'snow';
    [2, 8, 14, 20, 26, 31].forEach((x, i) => pine(g, x, 11 + (i % 2) * 2, 7, 13, far, s));
    g.rect(0, 25, 32, 7, ground);
    [4, 12, 21, 29].forEach((x, i) => pine(g, x, 10 + (i % 2) * 4, 10, 20, near, s));
    if (d >= 1) { g.rect(0, 30, 32, 2, sh(ground, -1)); }
  },
};

const island: GenDef = {
  id: 'island', title: 'Ilha', cat: 'natureza', full: true, realOk: true,
  rows: [
    ['Ilha Tropical', '#3aa0f0', '#bfe8ff', '#6ae0e0', '#1a7ac0', '#fff6a0'],
    ['Ilha ao Entardecer', '#ff7a4a', '#ffd08a', '#e8906a', '#4a3a8a', '#fff0a0'],
    ['Ilha Misteriosa', '#2a1a5a', '#8a5aa0', '#5a4a9a', '#1a1a4a', '#f4f0d0'],
    ['Ilha Rosa', '#ffa0c8', '#ffe6f0', '#ff9ac0', '#8a5ad0', '#ffffff'],
    ['Ilha Esmeralda', '#5ad0b0', '#d8fff0', '#3acaa0', '#0a7a8a', '#fff6a0'],
    ['Ilha Dourada', '#ffc24a', '#fff0b0', '#f0c070', '#c8683a', '#ffffff'],
  ],
  draw: ({ g, c, d }) => {
    const [t, b, s1, s2, sun] = c;
    skyBands(g, t, b, 22);
    if (lum(t) < 0.3) g.scatter(Math.round(g.w * g.w * 0.02), '#ffffff', true);
    g.ell(6, 7, 3.2, 3.2, sun, false);
    g.bands(Array.from({ length: 4 }, (_, i) => mix(s1, s2, i / 3)), 22, 32);
    if (d >= 1) { g.rect(3, 25, 5, 0.8, sh(s1, 2)); g.rect(24, 28, 5, 0.8, sh(s1, 2)); }
    g.ell(16, 25, 11, 4, '#ebd694');
    g.ell(16, 24, 8, 2.4, '#f6e6a8', false);
    g.line(15, 24, 16.5, 15, '#8a5a2a', 2);
    g.line(16.5, 15, 19.5, 9.5, '#8a5a2a', 1.8);
    [[11, 8], [28, 9], [14, 14], [26, 15], [19, 3.5]].forEach(([x, y]) => g.line(19.5, 9.5, x, y, '#2f9a4a', 2));
    g.ell(18.5, 10.5, 1.2, 1.2, '#6a3a1a', false); g.ell(21, 10.8, 1.2, 1.2, '#6a3a1a', false);
  },
};

export const nature: GenDef[] = [tree, mountains, flower, seascape, cactus, mushroom, weather, pines, island];
