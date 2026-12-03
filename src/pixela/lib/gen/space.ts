import { GenDef, Pix, mix, sh } from '../pix';
import { hole } from './util';

const DK = '#1b1626';

const ringPts = (cx: number, cy: number, rx: number, ry: number, tilt: number, front: boolean) => {
  const pts: [number, number][] = [];
  for (let a = 0; a < Math.PI * 2; a += 0.04) {
    const s = Math.sin(a);
    if ((s > 0) !== front) continue;
    const x = Math.cos(a) * rx, y = s * ry;
    pts.push([cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)]);
  }
  return pts;
};

const planet: GenDef = {
  id: 'planet', title: 'Planeta', cat: 'espaco', space: true, realOk: true,
  rows: [
    ['Saturno Anelado', '#e8c070', '#c8984a', '#f4e0a0', 'ring'],
    ['Júpiter Tempestuoso', '#e0a878', '#a8603a', '', 'gas'],
    ['Terra Azul', '#3a7be0', '#4aae4a', '#ffffff', 'earth'],
    ['Marte Vermelho', '#d8582a', '#a83a1a', '', 'crater'],
    ['Netuno Gelado', '#6ab0f0', '#a8d8ff', '#d8f0ff', 'ring'],
    ['Planeta de Lava', '#3a2a3a', '#ff7a1a', '', 'lava'],
  ],
  draw: ({ g, c, d }) => {
    const [base, band, ex, m] = c;
    const R = m === 'ring' ? 8.8 : 11.5;
    if (m === 'ring') ringPts(16, 16, 15, 4.2, -0.35, false).forEach(([x, y]) => g.rect(x, y, 1.6, 1.6, ex));
    g.ell(16, 16, R, R, base);
    g.over = true;
    if (m === 'ring' || m === 'gas') [[9, 1.6], [12.5, 2.2], [17, 1.4], [20, 2.6]].forEach(([y, h], i) => g.rect(3, y + (m === 'gas' ? 0 : 0.5), 26, h, i % 2 ? sh(band, 1) : band));
    if (m === 'gas') g.ell(21, 19.5, 2.8, 1.8, '#c8452a', false);
    if (m === 'earth') {
      g.ell(11, 12, 4.4, 3.4, band, false); g.ell(21, 18, 4, 5, band, false); g.ell(14, 22, 2.6, 1.8, band, false); g.ell(20, 10, 3.2, 1.4, ex, false); g.ell(10, 24, 3, 1, ex, false);
    }
    if (m === 'crater') { g.ell(12, 12, 3, 2.4, band, false); g.ell(20, 18, 3.4, 2.8, band, false); g.ell(13, 21, 1.8, 1.5, band, false); g.rect(5, 14.6, 22, 1, sh(base, -1)); }
    if (m === 'lava') { g.line(6, 12, 13, 15, band, 1.2); g.line(13, 15, 12, 22, band, 1.2); g.line(13, 15, 22, 13, band, 1.2); g.line(22, 13, 26, 20, band, 1.2); g.ell(20, 22, 2.2, 1.6, band, false); }
    if (m === 'ring' && base === '#6ab0f0') g.ell(12, 11, 2.2, 1.6, ex, false);
    g.over = false;
    if (m === 'ring') ringPts(16, 16, 15, 4.2, -0.35, true).forEach(([x, y]) => g.rect(x, y, 1.6, 1.6, sh(ex, 0)));
    if (m === 'ring' && d >= 1) ringPts(16, 16, 12, 3.2, -0.35, true).forEach(([x, y]) => g.dot(x, y, sh(ex, -1)));
  },
};

const rocket: GenDef = {
  id: 'rocket', title: 'Foguete', cat: 'espaco', space: true,
  rows: [
    ['Foguete Vermelho', '#f4f6ff', '#e8344a'], ['Foguete Azul', '#f4f6ff', '#3a7be0'], ['Foguete Verde', '#e8fff0', '#2ab868'],
    ['Foguete Amarelo', '#fff8e0', '#ffb21a'], ['Foguete Roxo', '#f4eeff', '#8a52d8'], ['Foguete Retrô', '#cfd6e4', '#ff6a3a'],
  ],
  draw: ({ g, c, d }) => {
    const [body, acc] = c;
    g.sym = true;
    g.poly([[10, 18], [2.5, 28], [10.5, 26]], acc); g.poly([[12, 22], [8, 26], [8, 18]], acc, -1);
    g.poly([[14, 26], [18, 26], [16, 31.5]], '#ffd23a');
    g.poly([[10.5, 26], [21.5, 26], [16, 31.5]], '#ff8a2a');
    g.poly([[13, 26], [19, 26], [16, 29.5]], '#ffe27a');
    g.cyl(9.5, 11, 13, 15, body);
    g.poly([[16, 0.5], [9.5, 12], [22.5, 12]], acc);
    g.poly([[16, 0.5], [22.5, 12], [16, 12]], acc, -1);
    g.rect(9.5, 20, 13, 2, acc);
    g.ell(16, 15, 3.6, 3.6, '#4a5a8a'); g.ell(16, 15, 2.6, 2.6, '#7ad8ff', false); g.dot(15, 14, '#fff');
    g.rect(11.5, 25, 9, 1.8, '#6a7080');
    if (d >= 1) { g.dot(11, 17, '#fff'); }
  },
};

const star: GenDef = {
  id: 'star', title: 'Estrela', cat: 'espaco', space: true,
  rows: [
    ['Estrela Dourada', '#ffd23a', 'none'], ['Estrela Feliz', '#ffc61a', 'face'], ['Estrela Azul', '#4ab0f0', 'face'],
    ['Estrela Rosa', '#ff7ac0', 'face'], ['Estrela Cadente', '#ffe27a', 'tail'], ['Estrela Esmeralda', '#3ad08a', 'none'],
  ],
  draw: ({ g, c, d }) => {
    const [col, ex] = c;
    const cx = ex === 'tail' ? 19 : 16, cy = ex === 'tail' ? 14 : 17, R = ex === 'tail' ? 11 : 14.5, r = R * 0.42;
    if (ex === 'tail') { g.poly([[11, 18], [0.5, 30], [14, 25]], sh(col, 1)); g.poly([[8, 12], [0.5, 17], [12, 17]], sh(col, 2)); }
    const pts: [number, number][] = [];
    for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, rr = i % 2 ? r : R; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    g.poly(pts, col);
    g.poly([pts[0], pts[1], pts[2], pts[3], [cx, cy + 1], pts[9], pts[8], pts[7], pts[6]].slice(0, 0) as any, col);
    g.poly([[cx, cy], pts[0], pts[1]], col, 1); g.poly([[cx, cy], pts[0], pts[9]], col, 1);
    g.poly([[cx, cy], pts[4], pts[5]], col, -1); g.poly([[cx, cy], pts[5], pts[6]], col, -1); g.poly([[cx, cy], pts[3], pts[4]], col, -1);
    if (ex === 'face') {
      g.ell(cx - 3.2, cy + 0.5, 1.2, 1.5, DK, false); g.ell(cx + 3.2, cy + 0.5, 1.2, 1.5, DK, false);
      g.dot(cx - 3.6, cy - 0.3, '#fff'); g.dot(cx + 2.8, cy - 0.3, '#fff');
      g.ell(cx - 5, cy + 3, 1.6, 1, '#ff8aa0', false); g.ell(cx + 5, cy + 3, 1.6, 1, '#ff8aa0', false);
      g.line(cx - 1.4, cy + 3.2, cx, cy + 4.2, DK, 0.8); g.line(cx, cy + 4.2, cx + 1.4, cy + 3.2, DK, 0.8);
    }
    if (d >= 1 && ex !== 'face') g.dot(cx - 3, cy - 4, '#ffffff');
  },
};

const galaxy: GenDef = {
  id: 'galaxy', title: 'Galáxia', cat: 'espaco', full: true,
  rows: [
    ['Galáxia Espiral', '#fff4d0', '#8a7af0', '#f06aa8'], ['Galáxia Esmeralda', '#f0fff0', '#2ad0a0', '#4ab0f0'],
    ['Galáxia Dourada', '#ffffff', '#ffb21a', '#f06a3a'], ['Nebulosa Rosa', '#fff0f8', '#ff6ac8', '#8a52d8'],
    ['Galáxia Gelada', '#ffffff', '#4ad0ff', '#6a7af0'], ['Galáxia Escarlate', '#fff4e0', '#e8344a', '#ffb21a'],
  ],
  draw: ({ g, c, d }) => {
    const [core, a1, a2] = c;
    g.bands(['#05071a', '#080a24', '#0b0d2e', '#080a24', '#05071a'], 0, 32);
    g.scatter(Math.round(g.w * g.w * 0.03), '#ffffff'); g.scatter(Math.round(g.w * g.w * 0.01), '#ffe79a');
    const N = d >= 2 ? 90 : 55;
    for (let arm = 0; arm < 2; arm++) {
      const col = arm ? a2 : a1;
      for (let i = 0; i < N; i++) {
        const t = i / N, r = 2.5 + t * 13.5, ang = t * 4.4 + arm * Math.PI;
        const x = 16 + Math.cos(ang) * r, y = 16 + Math.sin(ang) * r * 0.62;
        const rot = -0.5;
        const px = 16 + (x - 16) * Math.cos(rot) - (y - 16) * Math.sin(rot), py = 16 + (x - 16) * Math.sin(rot) + (y - 16) * Math.cos(rot);
        g.ell(px, py, 0.9 + (1 - t) * 1.6, 0.9 + (1 - t) * 1.6, mix(sh(col, 1), '#0b0d2e', t * 0.75), false);
      }
    }
    g.ell(16, 16, 4.4, 3.2, mix(core, a1, 0.5), false);
    g.ell(16, 16, 2.6, 2, core, false);
  },
};

const ufo: GenDef = {
  id: 'ufo', title: 'Disco Voador', cat: 'espaco', space: true,
  rows: [
    ['Disco Prateado', '#aab4c8', '#9ae8ff', '#7ad05a'], ['Disco Verde', '#4ab86a', '#cfffe0', '#ff8ac8'], ['Disco Roxo', '#8a52d8', '#d8c0ff', '#ffe84a'],
    ['Disco Dourado', '#e0b030', '#ffffc8', '#4ab0f0'], ['Disco Rosa', '#f06aa8', '#ffe0f0', '#7ad05a'], ['Disco Azul', '#3a7be0', '#bfe8ff', '#ff9a4a'],
  ],
  draw: ({ g, c, d }) => {
    const [metal, dome, al] = c;
    g.sym = true;
    g.poly([[12, 20], [20, 20], [27, 31.5], [5, 31.5]], '#fff6a0', 0);
    g.poly([[14, 20], [18, 20], [21, 31.5], [11, 31.5]], '#ffffd0', 0);
    g.ell(16, 11, 7, 7, dome);
    g.ell(16, 12.5, 3.2, 3.4, al); g.dot(15, 12, DK); g.dot(17.4, 12, DK);
    g.ell(16, 17.5, 14, 4.8, metal);
    g.ell(16, 19.3, 10, 2.2, sh(metal, -1), false);
    g.dot(6, 17.5, '#ff5a5a'); g.dot(11, 19.5, '#ffd23a'); g.dot(16, 20, '#5aff8a');
    g.dot(11, 12, '#ffffff');
    if (d >= 1) { g.dot(9, 17.5, '#ffd23a'); g.dot(13.5, 19.8, '#ff5a5a'); }
  },
};

const astronaut: GenDef = {
  id: 'astro', title: 'Astronauta', cat: 'espaco', space: true,
  rows: [
    ['Astronauta Clássico', '#f4f6ff', '#2a3a8a', '#e8344a'], ['Astronauta Laranja', '#ff8a2a', '#2a2a5a', '#ffffff'], ['Astronauta Azul', '#6a8ad0', '#14284a', '#ffd23a'],
    ['Astronauta Rosa', '#ff9ac8', '#4a2a6a', '#ffffff'], ['Astronauta Dourado', '#e0b030', '#2a2a40', '#e8344a'], ['Astronauta Verde', '#5ad08a', '#14403a', '#ffffff'],
  ],
  draw: ({ g, c, d }) => {
    const [suit, visor, acc] = c;
    g.sym = true;
    g.slab(3.5, 19, 5, 9, sh(suit, -1));
    g.ell(16, 10.5, 10, 9.5, suit);
    g.cyl(8.5, 18.5, 15, 10.5, suit);
    g.ell(6.2, 23.5, 3, 5, suit); g.ell(5.8, 28, 2.4, 2.4, acc, false);
    g.rect(10.5, 28, 5, 3.6, suit); g.rect(10.2, 30, 5.4, 1.8, acc);
    g.ell(16, 11, 7.4, 6.4, visor);
    g.ell(13.5, 9, 2.2, 1.6, mix(visor, '#ffffff', 0.55), false);
    g.rect(11.5, 21, 9, 4.6, sh(suit, -1)); g.dot(13.5, 22.8, acc); g.dot(16, 22.8, '#4ae08a'); g.dot(18.4, 22.8, '#ffd23a');
    g.rect(8.5, 19, 15, 1.2, acc);
    if (d >= 1) g.dot(8.5, 7, '#ffffff');
  },
};

const moon: GenDef = {
  id: 'moon', title: 'Lua', cat: 'espaco', space: true, realOk: true,
  rows: [
    ['Lua Crescente', '#f4f0d0', '21', '11', '11'],
    ['Lua Cheia', '#e8e4d0', '0', '0', '0'],
    ['Quarto Minguante', '#f4f0d0', '31', '16', '14.5'],
    ['Lua Azul', '#a8d0ff', '0', '0', '0'],
    ['Lua de Sangue', '#d8583a', '0', '0', '0'],
    ['Lua Dourada', '#ffd978', '22', '10', '10.5'],
  ],
  draw: ({ g, c, d }) => {
    const [col, hx, hy, hr] = c;
    g.ell(16, 16, 13.5, 13.5, col);
    if (+hr === 0) {
      g.over = true;
      [[11, 11, 3, 2.6], [21, 14, 2.4, 2], [14, 21, 3.4, 2.8], [23, 22, 1.8, 1.5], [9, 18, 1.4, 1.2]].slice(0, d >= 1 ? 5 : 3).forEach(([x, y, rx, ry]) => g.ell(x, y, rx, ry, sh(col, -1), false));
      g.over = false;
    } else {
      hole(g, +hx, +hy, +hr, +hr * 1.05);
      if (+hx > 28) { g.over = true; g.ell(10, 12, 2.4, 2, sh(col, -1), false); g.ell(12, 22, 2.8, 2.3, sh(col, -1), false); g.over = false; }
    }
  },
};

export const space: GenDef[] = [planet, rocket, star, galaxy, ufo, astronaut, moon];
void ({} as Pix);
