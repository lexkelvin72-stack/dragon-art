import { GenDef, sh } from '../pix';
import { clearAbove, clearBelow, hole } from './util';

const HT: Record<string, number> = { P: 3.4, C: 1.8, L: 2.2, T: 2, B: 1.6, O: 1.4, F: 3.6, K: 1.4 };

const burger: GenDef = {
  id: 'burger', title: 'Hambúrguer', cat: 'comida', realOk: true,
  rows: [
    ['Cheeseburger', 'PCLT', '#e8a64a'],
    ['Hambúrguer Duplo', 'PCPCL', '#e8a64a'],
    ['Burger Vegetariano', 'KTLO', '#d99a4a'],
    ['Burger com Bacon', 'PBCO', '#e8a64a'],
    ['Mini Burger', 'PC', '#f0b458'],
    ['Frango Crocante', 'FLT', '#e8a64a'],
  ],
  draw: ({ g, c, d }) => {
    const [layers, bun] = c;
    const total = [...layers].reduce((s, k) => s + HT[k], 0);
    const yd = 24 - total;
    g.ell(16, yd + 1, 12.5, 7.5, bun);
    g.over = true;
    [[11, yd - 3], [16, yd - 5], [21, yd - 3], [13.5, yd], [19, yd - 0.5]].slice(0, d >= 1 ? 5 : 3).forEach(([x, y]) => g.dot(x, y, '#fff2c8'));
    g.over = false;
    let y = 24;
    for (const k of layers) {
      const h = HT[k]; y -= h;
      if (k === 'P') { g.ell(16, y + h / 2, 12.6, h / 2 + 0.6, '#6a3a22'); g.rect(8, y + 0.6, 1.2, 1, '#8a5232'); g.rect(18, y + h - 1.2, 1.6, 1, '#4a2614'); }
      if (k === 'F') { g.ell(16, y + h / 2, 12.6, h / 2 + 0.8, '#e0983a'); g.dot(10, y + 1, '#f6c060'); g.dot(20, y + 2, '#b8741c'); }
      if (k === 'C') { g.rect(4, y, 24, h * 0.7, '#ffc92a'); g.poly([[7, y + h * 0.6], [11, y + h * 0.6], [9, y + h + 1.4]], '#ffc92a'); g.poly([[20, y + h * 0.6], [25, y + h * 0.6], [22.5, y + h + 1.2]], '#ffc92a'); }
      if (k === 'L') for (let x = 4; x < 29; x += 3.6) g.ell(x + 1.5, y + h * 0.55, 2.4, h * 0.55, x % 2 ? '#4ab648' : '#6ad05a');
      if (k === 'T') { g.rect(4.5, y, 23, h, '#e0342a'); g.rect(10, y + 0.3, 1.2, 0.8, '#ff7a6a'); }
      if (k === 'B') { g.rect(4, y, 24, h, '#c0462a'); g.rect(8, y, 3, h * 0.6, '#f08a6a'); g.rect(17, y, 3, h * 0.6, '#f08a6a'); }
      if (k === 'O') g.rect(5, y, 22, h, '#f0dcef');
      if (k === 'K') g.rect(5, y, 22, h, '#6ab04a');
    }
    g.ell(16, 26.5, 12.4, 3, sh(bun, -1));
    g.rect(5, 24, 22, 1.2, sh(bun, -2));
  },
};

const PP: [number, number][] = [[10, 10.5], [16, 10], [22, 10.5], [13, 16], [19, 16], [16, 22]];
const pizza: GenDef = {
  id: 'pizza', title: 'Pizza', cat: 'comida', realOk: true,
  rows: [
    ['Pizza de Calabresa', 'pep'], ['Pizza de Queijo', 'cheese'], ['Pizza Marguerita', 'marg'],
    ['Pizza de Cogumelos', 'mush'], ['Pizza Havaiana', 'pine'], ['Pizza Suprema', 'mix'],
  ],
  draw: ({ g, c, d }) => {
    const m = c[0];
    g.poly([[4, 6.5], [28, 6.5], [16, 31]], '#d8532a');
    g.poly([[5.6, 8], [26.4, 8], [16, 29.2]], '#ffc94a');
    g.ell(16, 5.8, 13.6, 3.3, '#dd9448');
    g.rect(5, 4.2, 4, 0.9, '#f2b668'); g.rect(17, 4, 5, 0.9, '#f2b668');
    g.over = false;
    PP.forEach(([x, y], i) => {
      const k = m === 'mix' ? ['pep', 'mush', 'pine', 'pep', 'olive', 'mush'][i] : m;
      if (k === 'pep') { g.ell(x, y, 2.4, 2.4, '#c8342a'); g.dot(x - 0.6, y - 0.6, '#e86a5a'); }
      if (k === 'mush') { g.ell(x, y - 0.4, 2.3, 1.7, '#efe2c8'); g.rect(x - 0.8, y, 1.6, 1.7, '#d8c8a8'); }
      if (k === 'pine') { g.rect(x - 1.5, y - 1.5, 3, 3, '#ffe04a'); }
      if (k === 'olive') { g.ell(x, y, 1.6, 1.6, '#2a2a2a', false); }
      if (k === 'marg') { g.ell(x, y, 2.5, 2.5, '#e0342a'); if (i % 2) g.ell(x + 0.5, y + 0.5, 1.4, 1, '#3fae4a', false); else g.ell(x, y, 1.1, 1.1, '#fff4e0', false); }
      if (k === 'cheese') { g.ell(x, y, 1.8, 1.4, '#ffe27a', false); }
    });
    if (m === 'pine') { g.ell(13, 13, 1.2, 1.2, '#f08a8a', false); g.ell(19.5, 19, 1.2, 1.2, '#f08a8a', false); }
    if (d >= 1) { g.dot(14.2, 12.3, '#ffe27a'); g.dot(18.5, 13.5, '#ffe27a'); }
  },
};

const icecream: GenDef = {
  id: 'icecream', title: 'Sorvete', cat: 'comida',
  rows: [
    ['Sorvete de Morango', '#e0a050', '#ff8ab0'],
    ['Sorvete de Chocolate', '#e0a050', '#6a3a22'],
    ['Sorvete Duplo de Baunilha', '#e0a050', '#fff0c0', '#ffd0e0'],
    ['Sorvete de Menta', '#e8b868', '#6ae0b0', '#6a3a22'],
    ['Sorvete Azul e Limão', '#e0a050', '#6a8af0', '#ffe84a'],
    ['Sorvete Tutti-Frutti', '#d89848', '#ff6a8a', '#ffd23a'],
  ],
  draw: ({ g, c, d }) => {
    const [cone, ...sc] = c;
    g.sym = true;
    g.poly([[9.5, 16], [22.5, 16], [16, 31.5]], cone);
    g.over = true;
    for (let k = -2; k <= 3; k++) { g.line(9 + k * 4, 14, 17 + k * 3, 31, sh(cone, -2), 0.7); g.line(23 - k * 4, 14, 15 - k * 3, 31, sh(cone, -2), 0.7); }
    g.over = false;
    const ys = sc.length === 1 ? [13] : [15.5, 9];
    sc.forEach((col, i) => {
      const y = ys[i];
      g.ell(16, y, 9, 6.2, col);
      g.ell(9.5, y + 4.5, 2.6, 2.6, col); g.ell(21.5, y + 4.8, 2.8, 2.8, col);
      if (d >= 1) { g.dot(11, y - 2, sh(col, 2)); g.dot(19, y - 1, sh(col, -2)); }
    });
    const top = ys[ys.length - 1];
    g.ell(16, top - 6, 2.2, 2.2, '#e8242c');
    g.dot(16.2, top - 6.8, '#ff8a8a');
    g.line(16, top - 7.5, 18.5, top - 10, '#6a4a2a', 0.8);
  },
};

const cupcake: GenDef = {
  id: 'cupcake', title: 'Cupcake', cat: 'comida',
  rows: [
    ['Cupcake de Morango', '#ff8ab0', '#f4e4d0', '#e8242c'],
    ['Cupcake de Chocolate', '#7a4426', '#ff6a8a', '#ffd23a'],
    ['Cupcake de Baunilha', '#fff0c8', '#4ab0f0', '#ff4a6a'],
    ['Cupcake Azul', '#6ab8ff', '#ffffff', '#ffd23a'],
    ['Cupcake de Menta', '#7ae0b8', '#8a5ad8', '#e8242c'],
    ['Cupcake de Limão', '#ffe85a', '#ff8a2a', '#8a5ad8'],
  ],
  draw: ({ g, c, d }) => {
    const [fr, wr, top] = c;
    g.sym = true;
    g.poly([[6.5, 17], [25.5, 17], [22.8, 30.5], [9.2, 30.5]], wr);
    g.over = true;
    for (let x = 9; x < 17; x += 3.2) g.poly([[x, 17], [x + 1.4, 17], [x + 1.1, 30.5], [x - 0.3, 30.5]], sh(wr, -1));
    g.over = false;
    g.ell(16, 16, 11, 3.6, fr);
    g.ell(16, 12.2, 8.4, 3.6, fr, true, 0);
    g.ell(16, 8.4, 5.4, 3.3, fr);
    g.ell(16, 5.4, 2.4, 2.4, fr);
    if (d >= 1) { g.over = true; g.line(9, 15, 12, 17, sh(fr, -1), 0.8); g.line(11, 11.5, 14, 13.2, sh(fr, -1), 0.8); g.over = false; }
    g.ell(16, 3.8, 2, 2, top, false);
    g.sym = false;
    [[8.5, 15.5], [22, 14.5], [13, 10], [19.5, 10.8], [16, 7]].forEach(([x, y], i) => g.dot(x, y, ['#fff', '#ffd23a', '#4ab0f0', '#ff4a6a', '#fff'][i]));
  },
};

const donut: GenDef = {
  id: 'donut', title: 'Rosquinha', cat: 'comida',
  rows: [
    ['Rosquinha Rosa', '#d9944a', '#ff8ab8'], ['Rosquinha de Chocolate', '#d9944a', '#6a3a22'],
    ['Rosquinha de Baunilha', '#d9944a', '#fff0c8'], ['Rosquinha Azul', '#d9944a', '#4ab0f0'],
    ['Rosquinha de Menta', '#d9944a', '#6ae0b8'], ['Rosquinha de Limão', '#d9944a', '#ffe85a'],
  ],
  draw: ({ g, c, d }) => {
    const [dough, ic] = c;
    g.ell(16, 17.5, 14, 12.5, dough);
    g.ell(16, 16, 12, 11, ic);
    for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2 + 0.3; g.ell(16 + Math.cos(a) * 11, 16 + Math.sin(a) * 10, 2.2, 2.2, ic, false, k % 2 ? 0 : 0); }
    g.ell(16, 16, 12, 11, ic);
    g.ell(16, 16, 4, 3.6, dough, true, -1);
    hole(g, 16, 16.3, 3.1, 2.7);
    const sp = ['#ffffff', '#ffd23a', '#4ab0f0', '#ff4a6a', '#7ae05a'];
    const pts: [number, number][] = [[7, 14], [10, 8.5], [15, 6], [21, 7], [25, 12], [24.5, 19], [20, 24], [13, 24], [8, 20], [17, 10], [12, 12], [22, 15.5], [11, 20]];
    pts.slice(0, d >= 1 ? 13 : 8).forEach(([x, y], i) => g.rect(x, y, 1.6, 0.9, sp[i % 5]));
  },
};

const fruit: GenDef = {
  id: 'fruit', title: 'Fruta', cat: 'comida', realOk: true,
  rows: [['Morango Suculento', 'straw'], ['Maçã Vermelha', 'apple'], ['Cerejas Gêmeas', 'cherry'], ['Fatia de Melancia', 'melon'], ['Abacaxi Tropical', 'pine'], ['Banana Madura', 'banana']],
  draw: ({ g, c, d }) => {
    const m = c[0];
    if (m === 'straw') {
      g.ell(16, 14, 11.5, 9, '#e8242c'); g.poly([[4.5, 15], [27.5, 15], [16, 30.5]], '#e8242c');
      g.over = true; g.poly([[16, 15], [27.5, 15], [16, 30.5]], '#e8242c', -1); g.over = false;
      [[10, 11], [16, 10], [22, 11], [13, 16], [19, 16], [16, 21], [9, 15], [23, 15]].slice(0, d >= 1 ? 8 : 5).forEach(([x, y]) => g.rect(x, y, 1.2, 1.6, '#ffe27a'));
      g.poly([[16, 7], [8, 5], [11, 8.5], [5.5, 10], [12, 11], [16, 12], [20, 11], [26.5, 10], [21, 8.5], [24, 5]], '#3fae4a');
      g.rect(15, 2.5, 2, 5, '#2f8a3a');
    } else if (m === 'apple') {
      g.ell(16, 18.5, 12, 11.5, '#e0262c');
      g.ell(12.5, 14, 3, 4, '#f2625a', false);
      g.rect(15.2, 3.5, 1.8, 6, '#6a3a1a'); g.ell(21.5, 6.5, 4, 2.2, '#3fae4a');
      hole(g, 16, 7.4, 1.8, 1.2); g.rect(15.2, 3.5, 1.8, 5, '#6a3a1a');
    } else if (m === 'cherry') {
      g.line(10, 21, 17, 5, '#4a8a3a', 1); g.line(22, 20, 17, 5, '#4a8a3a', 1);
      g.ell(21, 6.5, 5, 2.3, '#3fae4a'); g.ell(17, 5, 1.3, 1.3, '#6a4a2a', false);
      g.ell(10, 24, 6, 6, '#d81e2c'); g.ell(22.5, 23, 6, 6, '#e8343c');
    } else if (m === 'melon') {
      g.ell(16, 8, 14.5, 17, '#2e8a38'); g.ell(16, 8, 13.4, 15.8, '#d8f0a0'); g.ell(16, 8, 12, 14.5, '#ff4a5a');
      clearAbove(g, 8);
      g.rect(1.8, 7.3, 28.4, 1.8, '#2e8a38');
      [[10, 14], [16, 17], [22, 14], [13, 21], [19, 21], [16, 12]].forEach(([x, y]) => { g.ell(x, y, 0.9, 1.4, '#1b1626', false); });
    } else if (m === 'pine') {
      g.ell(16, 20, 9, 11, '#f0b82a');
      g.over = true;
      for (let k = -14; k < 20; k += 5) { g.line(k, 8, k + 20, 31, '#c88a1a', 0.7); g.line(k + 20, 8, k, 31, '#c88a1a', 0.7); }
      g.over = false;
      [[16, 10, 16, 0.5], [16, 10, 10, 2], [16, 10, 22, 2], [16, 10, 6, 6], [16, 10, 26, 6]].forEach(([a, b, x, y]) => g.poly([[a - 1.8, b], [x, y], [a + 1.8, b]], '#3fae4a'));
    } else {
      const pts: [number, number][] = [];
      for (let a = 10; a <= 170; a += 6) pts.push([16 + 14.5 * Math.cos((a * Math.PI) / 180), 6 + 14.5 * Math.sin((a * Math.PI) / 180)]);
      for (let i = 1; i < pts.length; i++) g.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], '#ffd93a', 6.5);
      for (let i = 1; i < pts.length - 1; i++) g.line(pts[i - 1][0], pts[i - 1][1] - 1.8, pts[i][0], pts[i][1] - 1.8, '#ffec7a', 1.6);
      g.rect(28.5, 6.5, 2.4, 2.6, '#6a4a2a'); g.rect(1, 6.5, 2.4, 2.4, '#4a3020');
    }
  },
};

const drink: GenDef = {
  id: 'drink', title: 'Bebida', cat: 'comida',
  rows: [
    ['Refrigerante Gelado', '#6a2a1a', '#e8344a', 'ice'],
    ['Suco de Laranja', '#ffa31a', '#4aaa4a', 'ice'],
    ['Milkshake de Morango', '#ff9ac0', '#ffffff', 'cream'],
    ['Chá de Bolhas', '#d8a878', '#8a5ad8', 'boba'],
    ['Limonada Refrescante', '#f6e84a', '#ffffff', 'ice'],
    ['Smoothie Verde', '#7ad04a', '#ff8a2a', 'none'],
  ],
  draw: ({ g, c, d }) => {
    const [liq, label, ex] = c;
    g.line(18, 1.5, 20, 11, '#e8344a', 1.8);
    g.line(18.8, 4, 19.3, 6, '#ffffff', 1.8);
    g.poly([[8, 10], [24, 10], [22, 30.5], [10, 30.5]], liq);
    g.poly([[8, 10], [24, 10], [23.7, 12.5], [8.3, 12.5]], sh(liq, 2));
    g.over = true;
    g.poly([[8.9, 18], [23.1, 18], [22.6, 24], [9.4, 24]], label);
    g.poly([[10, 11], [12, 11], [12.6, 29], [11.2, 29]], sh(liq, 1));
    g.over = false;
    g.ell(16, 9, 9.5, 2.2, ex === 'cream' ? '#fff' : '#f0f0f8');
    if (ex === 'cream') { g.ell(16, 6.5, 6, 3, '#ffffff'); g.ell(16, 4, 3, 2.4, '#ffffff'); g.ell(16, 2.5, 1.6, 1.4, '#e8242c', false); }
    if (ex === 'ice') { g.rect(10.5, 13.5, 3.4, 3.4, sh(liq, 3)); g.rect(17, 14.5, 3.4, 3.4, sh(liq, 3)); }
    if (ex === 'boba') for (let i = 0; i < 6; i++) g.ell(11 + (i % 3) * 4.4, 27 - Math.floor(i / 3) * 3.2, 1.5, 1.5, '#2a1a14', false);
    if (d >= 1 && ex !== 'boba') g.dot(15, 26, sh(liq, -2));
  },
};

const cake: GenDef = {
  id: 'cake', title: 'Bolo', cat: 'comida',
  rows: [
    ['Bolo de Aniversário', '#f0c080', '#ff8ab8', '#e8344a', '#4ab0f0'],
    ['Bolo de Chocolate', '#6a3a22', '#4a2616', '#ffd23a', '#ff4a6a'],
    ['Bolo de Baunilha', '#fff0c8', '#ffffff', '#e8242c', '#8a5ad8'],
    ['Bolo Azul', '#bfe0ff', '#6ab0f0', '#ffd23a', '#e8344a'],
    ['Bolo de Limão', '#fff08a', '#ffffff', '#6ad05a', '#ff8a2a'],
    ['Bolo Vermelho', '#e8344a', '#ffffff', '#e8242c', '#ffd23a'],
  ],
  draw: ({ g, c, d }) => {
    const [ck, fr, top, cd] = c;
    g.sym = true;
    g.cyl(3, 19, 26, 11, ck);
    g.cyl(8, 11, 16, 8.5, ck);
    g.rect(3, 22.2, 26, 1, sh(ck, 2)); 
    g.ell(16, 19.2, 13, 2.6, fr);
    for (let x = 4; x < 16; x += 4.2) g.ell(x, 20.5, 1.7, 2.4, fr);
    g.ell(16, 11.2, 8.6, 2.2, fr);
    for (let x = 9; x < 16; x += 3.4) g.ell(x, 12.2, 1.4, 1.9, fr);
    g.ell(16, 30, 13, 1.4, '#f4f4f8', false);
    g.sym = false;
    g.rect(15, 3.5, 2, 7, cd); g.rect(15, 5, 2, 1, '#ffffff');
    g.ell(16, 2, 1.4, 2, '#ffcc2a', false);
    g.ell(8, 18.4, 1.7, 1.7, top, false); g.ell(24, 18.4, 1.7, 1.7, top, false); g.ell(12, 10.2, 1.4, 1.4, top, false); g.ell(20, 10.2, 1.4, 1.4, top, false);
    if (d >= 1) [[6, 26], [12, 27], [19, 25.5], [25, 27]].forEach(([x, y]) => g.dot(x, y, sh(fr, 0)));
  },
};

const candy: GenDef = {
  id: 'candy', title: 'Doce', cat: 'comida',
  rows: [
    ['Pirulito Espiral', 'lolli', '#ff5a8a', '#ffffff'], ['Biscoito com Gotas', 'cookie', '#d9a050', '#5a3018'],
    ['Barra de Chocolate', 'choco', '#6a3a22', '#ffc83a'], ['Bala Embrulhada', 'wrap', '#4ab0f0', '#ffffff'],
    ['Picolé de Frutas', 'pop', '#ff6a3a', '#ffd23a'], ['Biscoito de Gengibre', 'ginger', '#c07a3a', '#ffffff'],
  ],
  draw: ({ g, c, d }) => {
    const [m, c1, c2] = c;
    if (m === 'lolli') {
      g.rect(15, 18, 2, 13, '#f4ecdc');
      g.ell(16, 11, 10.5, 10.5, c1); g.ring(16, 11, 7.2, 1.8, c2); g.ring(16, 11, 3.6, 1.6, c2); g.dot(16, 11, c2);
      g.ell(12.5, 6.5, 2, 1.4, '#ffffff', false);
    } else if (m === 'cookie') {
      g.ell(16, 16, 13.5, 13.5, c1);
      [[10, 10], [20, 9], [14, 17], [23, 17], [9, 21], [17, 24], [24, 23], [16, 12]].slice(0, d >= 1 ? 8 : 5).forEach(([x, y]) => g.ell(x, y, 1.9, 1.7, c2, false));
      g.over = true; g.line(6, 20, 8, 25, sh(c1, -1), 1); g.over = false;
    } else if (m === 'choco') {
      g.slab(7, 3, 18, 26, c1);
      g.over = true;
      for (let x = 11.5; x < 25; x += 4.5) g.rect(x, 3, 0.9, 26, sh(c1, -2));
      for (let y = 8; y < 29; y += 5) g.rect(7, y, 18, 0.9, sh(c1, -2));
      g.over = false;
      g.slab(6, 21, 20, 9.5, c2);
      g.rect(10, 24, 12, 3, sh(c2, 1)); g.dot(13, 25, '#ffffff');
    } else if (m === 'wrap') {
      g.poly([[8, 16], [1.5, 8.5], [1.5, 23.5]], c2); g.poly([[24, 16], [30.5, 8.5], [30.5, 23.5]], c2);
      g.ell(16, 16, 9.5, 7.5, c1);
      g.over = true; g.rect(12, 8, 2.4, 16, c2); g.rect(18, 8, 2.4, 16, c2); g.over = false;
    } else if (m === 'pop') {
      g.rect(14.5, 22, 3, 9, '#e8c890');
      g.cyl(8, 7, 16, 16, c1); g.ell(16, 7.5, 8, 5.5, c1);
      g.over = true; g.rect(8, 6, 16, 6, c2); g.over = false;
      hole(g, 25, 4, 3, 3);
      g.ell(12, 14, 1.4, 3.2, sh(c1, 2), false);
    } else {
      g.ell(16, 7, 5.5, 5.2, c1); g.rect(11, 11, 10, 11, c1); g.rect(3, 11.5, 26, 4.2, c1); g.rect(10.5, 20, 4.4, 10, c1); g.rect(17.2, 20, 4.4, 10, c1);
      g.ell(3.8, 13.6, 2, 2.2, c1); g.ell(28.2, 13.6, 2, 2.2, c1);
      g.dot(13.5, 6, '#2a1a10'); g.dot(18, 6, '#2a1a10');
      g.line(13.6, 9, 18.2, 9, c2, 0.8);
      g.dot(15.5, 14.5, '#e8344a'); g.dot(15.5, 18, '#e8344a');
      g.line(3, 16.5, 8, 16.5, c2, 0.8); g.line(24, 16.5, 29, 16.5, c2, 0.8);
      g.line(11, 29.5, 15, 29.5, c2, 0.8); g.line(17.5, 29.5, 21.5, 29.5, c2, 0.8);
    }
  },
};

const snack: GenDef = {
  id: 'snack', title: 'Lanche', cat: 'comida',
  rows: [['Batata Frita', 'fries'], ['Taco Mexicano', 'taco'], ['Cachorro-Quente', 'hotdog'], ['Sushi Nigiri', 'sushi'], ['Ovo Frito', 'egg'], ['Sanduíche Natural', 'sand']],
  draw: ({ g, c, d }) => {
    const m = c[0];
    if (m === 'fries') {
      for (let i = 0; i < 8; i++) g.rect(7.5 + i * 2.3, 5 + ((i * 5) % 4) * 1.8, 2.1, 15, i % 2 ? '#ffd23a' : '#f2bd22');
      g.poly([[6.5, 17.5], [25.5, 17.5], [23, 30.5], [9, 30.5]], '#e8344a');
      g.ell(16, 24, 4.4, 4.4, '#fff4d8'); g.ell(16, 24, 2.2, 2.2, '#e8344a', false);
    } else if (m === 'taco') {
      g.ell(16, 16, 14.5, 14.5, '#f0b84a');
      g.over = true; g.ell(16, 16, 12, 12, '#f8cc6a', false, 0); g.over = false;
      clearAbove(g, 16);
      g.rect(2.2, 15, 27.6, 1.2, '#d89a30');
      g.ell(16, 13, 11, 2.6, '#7a3a1a');
      for (let x = 4.5; x < 28; x += 3.4) g.ell(x, 12.2, 2.1, 2, x % 2 ? '#4ab648' : '#6ad05a');
      [[8, 10.5], [14, 11], [20, 10.5], [25, 11]].forEach(([x, y], i) => g.rect(x, y, 2, 1.6, i % 2 ? '#e0342a' : '#ffc92a'));
    } else if (m === 'hotdog') {
      g.ell(16, 17.5, 14.5, 7, '#e8a64a');
      g.ell(16, 15, 15, 3.4, '#c04a2a');
      for (let x = 3; x < 29; x += 2.6) g.dot(x, 14 + ((x / 2.6) % 2) * 2, '#ffd23a');
      g.ell(16, 20.5, 14, 5, '#f4b85c');
      g.rect(5, 22.5, 22, 1, '#d9944a');
    } else if (m === 'sushi') {
      g.ell(16, 22, 12.5, 6, '#ffffff'); g.ell(16, 17.5, 13, 6, '#ff7a5a');
      g.over = true; for (let x = 7; x < 26; x += 5) g.rect(x, 12, 1.2, 11, '#ffd0c0'); g.over = false;
      g.rect(14.2, 11, 3.6, 18, '#1a3a2a');
      g.ell(16, 29, 12, 1.6, '#e8d8b8', false);
    } else if (m === 'egg') {
      g.ell(16, 17, 13.5, 11, '#ffffff'); g.ell(8.5, 20.5, 6, 7, '#ffffff'); g.ell(24, 11.5, 6.5, 5.5, '#ffffff');
      g.ell(15.5, 16.5, 6, 6, '#ffc61a'); g.ell(13.5, 14, 1.8, 1.6, '#fff0a0', false);
    } else {
      g.ell(16, 8.5, 12.5, 5.2, '#e8c070'); g.rect(4, 8.5, 24, 2.4, '#e8c070');
      g.rect(3.5, 11, 25, 2, '#4ab648'); for (let x = 4; x < 28; x += 3) g.ell(x + 1.5, 12.8, 2.1, 1.3, '#6ad05a');
      g.rect(4, 14, 24, 2.4, '#e0342a'); g.rect(4.5, 16.4, 23, 2.2, '#ffc92a'); g.rect(4, 18.6, 24, 2.6, '#f2a0a0');
      g.rect(4, 21.2, 24, 2.4, '#e8c070'); g.ell(16, 25, 12.5, 3.4, '#d9a850'); g.rect(4, 22, 24, 2.4, '#e8c070');
      if (d >= 1) { g.dot(9, 7, '#fff3c8'); g.dot(15, 6, '#fff3c8'); g.dot(21, 7.5, '#fff3c8'); }
    }
  },
};

export const food: GenDef[] = [burger, pizza, icecream, cupcake, donut, fruit, drink, cake, candy, snack];
void clearBelow;
