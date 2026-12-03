import { GenDef, sh } from '../pix';
import { clearBelow } from './util';

const DK = '#1b1626';

const dragon: GenDef = {
  id: 'dragon', title: 'Dragão', cat: 'fantasia', realOk: true,
  rows: [
    ['Dragão Esmeralda', '#3fae4a', '#e8e08a', '#f4ecd8', '#ffd23a'],
    ['Dragão Carmesim', '#d8342a', '#ffd08a', '#f4ecd8', '#ffe84a'],
    ['Dragão Azul', '#3a7be0', '#bfe0ff', '#f4ecd8', '#ff5a5a'],
    ['Dragão Dourado', '#e0a82a', '#fff0b0', '#8a4a1a', '#e8344a'],
    ['Dragão Sombrio', '#4a3a6a', '#8a6ab0', '#c8c0e0', '#ff4aff'],
    ['Dragão de Gelo', '#8ad0f0', '#f0faff', '#ffffff', '#4a6af0'],
  ],
  draw: ({ g, c, d }) => {
    const [sc, bl, horn, eye] = c;
    g.sym = true;
    g.poly([[8, 19], [0.5, 6], [6.5, 10], [6, 2.5], [11.5, 11]], sh(sc, -1));
    g.poly([[10, 10], [6.5, 0.5], [14, 7]], horn);
    g.ell(16, 14, 10, 9.3, sc);
    g.ell(16, 23, 6.8, 6.5, sh(sc, 1));
    g.ell(16, 26, 4.6, 3.6, bl);
    g.poly([[16, 3], [14.5, 8], [17.5, 8]], sh(sc, -2));
    g.poly([[8.4, 12.5], [14, 14], [13, 17], [9, 15.5]], '#ffffff');
    g.ell(11.2, 14.7, 1.4, 1.5, eye, false); g.dot(11.6, 14.5, DK);
    g.line(7.5, 11, 14, 13.4, sh(sc, -3), 1.2);
    g.ell(13.4, 22, 0.9, 1.1, DK, false);
    g.poly([[11.5, 28.5], [12.7, 28.5], [12.1, 30.5]], '#ffffff');
    g.poly([[14.6, 29], [15.8, 29], [15.2, 31]], '#ffffff');
    if (d >= 1) { g.dot(7, 17, sh(sc, 2)); g.dot(9, 19, sh(sc, 2)); g.dot(11, 10, sh(sc, 2)); }
  },
};

const crenel = (g: any, x: number, y: number, w: number, col: string) => {
  const n = Math.max(2, Math.round(w / 3.2));
  const cw = w / (n * 2 - 1);
  for (let i = 0; i < n; i++) g.rect(x + i * 2 * cw, y - 2.4, cw, 2.6, col);
};

const castle: GenDef = {
  id: 'castle', title: 'Castelo', cat: 'fantasia', realOk: true,
  rows: [
    ['Castelo de Pedra', '#9aa0b0', '#c0392b', '#e8344a'],
    ['Castelo de Gelo', '#cfe8ff', '#4a7ad0', '#ffffff'],
    ['Castelo Rosa', '#ffc0d8', '#8a52d8', '#ffd23a'],
    ['Castelo Sombrio', '#4a4a5e', '#2a2a3a', '#8a52d8'],
    ['Castelo Dourado', '#e8c070', '#8a3a1a', '#e8344a'],
    ['Castelo Verde', '#7ab08a', '#2a6a4a', '#ffd23a'],
  ],
  draw: ({ g, c, d }) => {
    const [wall, roof, flag] = c;
    g.cyl(10, 13, 12, 17, wall); crenel(g, 10, 13, 12, wall);
    [[3, 7], [22, 7]].forEach(([x, w]) => {
      g.cyl(x, 12, w, 18, sh(wall, 0)); g.poly([[x - 1, 12], [x + w / 2, 3.5], [x + w + 1, 12]], roof);
      g.poly([[x + w / 2, 3.5], [x + w + 1, 12], [x + w / 2, 12]], roof, -1);
      g.rect(x + w / 2 - 0.5, 14.5, 1.6, 3.4, '#ffd23a');
    });
    g.rect(6.4, 0.8, 0.9, 3.4, '#6a4a2a'); g.poly([[7.3, 0.8], [11, 2.2], [7.3, 3.6]], flag);
    g.rect(24.4, 0.8, 0.9, 3.4, '#6a4a2a'); g.poly([[25.3, 0.8], [29, 2.2], [25.3, 3.6]], flag);
    g.rect(13.5, 21.5, 5, 8.5, '#3a2a2a'); g.ell(16, 21.5, 2.5, 2.5, '#3a2a2a', false);
    g.rect(13.2, 17, 1.6, 3, '#ffd23a'); g.rect(17.2, 17, 1.6, 3, '#ffd23a');
    if (d >= 1) { g.over = true; for (let y = 14; y < 30; y += 3) g.rect(3, y, 26, 0.6, sh(wall, -1)); g.over = false; }
    g.rect(2, 30, 28, 2, '#5aa04a');
  },
};

const sword: GenDef = {
  id: 'sword', title: 'Espada', cat: 'fantasia',
  rows: [
    ['Espada de Ferro', '#c8d0dc', '#8a6a2a', '#6a3a1a', '#4a90e8'],
    ['Excalibur', '#e8f0ff', '#ffd23a', '#2a4a9a', '#e8344a'],
    ['Espada de Gelo', '#a8e0ff', '#6a8ad0', '#3a4a8a', '#ffffff'],
    ['Espada de Fogo', '#ff7a2a', '#8a2a1a', '#3a1a1a', '#ffd23a'],
    ['Espada Esmeralda', '#8af0b0', '#2a8a5a', '#1a4a3a', '#ffffff'],
    ['Espada Sombria', '#6a5a9a', '#2a2a3a', '#1a1a2a', '#ff4aff'],
  ],
  draw: ({ g, c, d }) => {
    const [bl, gd, gr, gem] = c;
    g.sym = true;
    g.poly([[16, 0.5], [12.6, 5], [19.4, 5]], bl);
    g.cyl(12.6, 5, 6.8, 16.5, bl);
    g.rect(15.4, 4, 1.2, 16, sh(bl, -1));
    g.rect(14, 5, 0.9, 12, sh(bl, 2));
    g.rect(6, 21, 20, 2.8, gd); g.ell(6, 22.4, 2, 2, gd); g.ell(5, 22.4, 1.4, 1.4, sh(gd, 1));
    g.rect(14.4, 23.8, 3.2, 5.4, gr);
    if (d >= 0) { g.rect(14.4, 25, 3.2, 0.8, sh(gr, -2)); g.rect(14.4, 27, 3.2, 0.8, sh(gr, -2)); }
    g.ell(16, 30, 2.6, 2, gd);
    g.ell(16, 22.4, 1.6, 1.6, gem, false);
  },
};

const potion: GenDef = {
  id: 'potion', title: 'Poção', cat: 'fantasia',
  rows: [
    ['Poção de Vida', '#e8344a', 'round'], ['Poção de Mana', '#3a7be0', 'tall'], ['Poção Venenosa', '#5ad04a', 'round'],
    ['Poção Arcana', '#9a52e8', 'tall'], ['Poção Dourada', '#ffc61a', 'round'], ['Poção do Amor', '#f06aa8', 'tall'],
  ],
  draw: ({ g, c, d }) => {
    const [liq, kind] = c;
    const glass = '#dff3ff';
    g.rect(13, 5.5, 6, 7, glass);
    if (kind === 'round') g.ell(16, 21, 11, 10, glass);
    else g.poly([[13, 11], [19, 11], [26.5, 29.5], [5.5, 29.5]], glass);
    g.over = true;
    if (kind === 'round') g.ell(16, 21, 11, 10, liq);
    else g.poly([[13, 11], [19, 11], [26.5, 29.5], [5.5, 29.5]], liq);
    g.rect(2, 8, 28, 8.5, glass);
    g.rect(2, 16.5, 28, 1.2, sh(liq, 2));
    g.over = false;
    g.rect(12.5, 2, 7, 4.2, '#a8743a'); g.rect(12.5, 2, 7, 1, '#c8944a');
    g.rect(8.5, 19, 1.4, 6, '#ffffff'); 
    g.ell(18, 24, 1.3, 1.3, sh(liq, 3), false); g.ell(14, 26, 0.9, 0.9, sh(liq, 3), false);
    if (d >= 1) { g.dot(20, 21, sh(liq, 3)); g.dot(24, 7, '#fff'); g.dot(7, 10, '#fff'); }
  },
};

const staff: GenDef = {
  id: 'staff', title: 'Cajado Mágico', cat: 'fantasia',
  rows: [
    ['Cajado de Cristal Azul', '#4ab0f0', '#8a5a34', '#c8d0dc'], ['Cajado de Fogo', '#ff7a2a', '#5a3a24', '#e0a82a'],
    ['Cajado da Floresta', '#5ad04a', '#6a4a2a', '#8a6a3a'], ['Cajado Arcano', '#b052f0', '#3a2a5a', '#e0a82a'],
    ['Cajado Estelar', '#ffd23a', '#8a5a34', '#c8d0dc'], ['Cajado Rosa', '#ff6ac8', '#6a4a5a', '#e0e0f0'],
  ],
  draw: ({ g, c, d }) => {
    const [orb, wood, metal] = c;
    g.sym = true;
    g.cyl(14.6, 12, 2.8, 19, wood);
    g.rect(13.8, 20, 4.4, 1.8, metal); g.rect(13.8, 25, 4.4, 1.8, metal);
    g.poly([[9, 10], [10, 3.5], [13.5, 11.5]], metal);
    g.poly([[10.5, 11.5], [12, 5], [14.5, 12.5]], metal, -1);
    g.rect(12.5, 11.2, 7, 1.8, metal);
    g.ell(16, 7, 5, 5, orb);
    g.ell(14.2, 5.2, 1.4, 1.2, '#ffffff', false);
    if (d >= 1) { g.sym = false; g.dot(6, 6, orb); g.dot(25, 10, orb); g.dot(26, 3, '#fff'); g.dot(4, 12, '#fff'); }
  },
};

const crystal: GenDef = {
  id: 'crystal', title: 'Cristal', cat: 'fantasia', realOk: true,
  rows: [
    ['Cristal Azul', '#4ab0f0'], ['Cristal Rosa', '#f06aa8'], ['Cristal Esmeralda', '#3ad08a'],
    ['Cristal Ametista', '#9a52e8'], ['Cristal Âmbar', '#ffb21a'], ['Cristal Rubi', '#e8344a'],
  ],
  draw: ({ g, c, d }) => {
    const [col] = c;
    const gem = (pts: [number, number][], mid: number) => {
      g.poly(pts, col);
      g.poly([pts[0], pts[pts.length - 1], [mid, 28.5]].slice(0, 3) as any, sh(col, 1));
    };
    g.ell(16, 29.5, 13, 2.4, '#5a5a70', false);
    g.poly([[3.5, 29], [4.5, 17], [8.5, 12], [12, 17], [12, 29]], col, -1);
    g.poly([[4.5, 17], [8.5, 12], [8.5, 29], [3.5, 29]], col, 1);
    g.poly([[28.5, 29], [27.5, 15], [23.5, 10], [20, 16], [20, 29]], col, -1);
    g.poly([[27.5, 15], [23.5, 10], [23.5, 29], [28.5, 29]], col, 0);
    gem([[16, 2], [22.5, 10], [21.5, 29], [10.5, 29], [9.5, 10]], 16);
    g.poly([[16, 2], [22.5, 10], [21.5, 29], [16, 29]], col, -1);
    g.poly([[16, 2], [9.5, 10], [10.5, 29], [16, 29]], col, 1);
    g.rect(11.5, 11, 1.4, 8, sh(col, 3));
    if (d >= 1) { g.dot(13.5, 7, '#ffffff'); g.dot(6.5, 16, '#ffffff'); g.dot(24.5, 14, sh(col, 3)); }
  },
};

const chest: GenDef = {
  id: 'chest', title: 'Baú', cat: 'fantasia',
  rows: [
    ['Baú de Madeira', '#9a5a2a', '#c8d0dc', 'closed'], ['Baú Aberto de Ouro', '#8a4a22', '#e0a82a', 'open'], ['Baú Dourado', '#e0a82a', '#8a5a1a', 'closed'],
    ['Baú de Gelo', '#6ab0f0', '#e8f4ff', 'closed'], ['Baú Pirata de Joias', '#6a3a22', '#aab2c0', 'gems'], ['Baú Sombrio', '#3a3250', '#8a52d8', 'closed'],
  ],
  draw: ({ g, c, d }) => {
    const [wood, metal, kind] = c;
    const open = kind !== 'closed';
    if (open) {
      g.poly([[5, 16], [7, 3], [25, 3], [27, 16]], wood, -1);
      g.rect(7.5, 3, 17, 2, metal);
    } else {
      g.ell(16, 16.5, 12.5, 9, wood); clearBelow(g, 16.5);
      g.rect(4, 15.5, 24, 1.8, metal);
    }
    g.slab(3.5, 16.5, 25, 13.5, wood);
    g.over = true;
    g.rect(8, 6, 2.6, 24, metal); g.rect(21.5, 6, 2.6, 24, metal);
    g.rect(3.5, 16.2, 25, 1.8, metal);
    g.over = false;
    if (open) {
      g.ell(16, 15.5, 11, 3.6, '#ffd23a');
      [[10, 13.5], [15, 12.5], [20, 14], [13, 15.5], [22, 15.8]].forEach(([x, y], i) => g.ell(x, y, 1.9, 1.5, kind === 'gems' ? ['#e8344a', '#4ab0f0', '#5ad04a', '#b052f0', '#ffd23a'][i] : '#ffe27a', false));
    }
    g.rect(14, 18.5, 4, 5, '#ffd23a'); g.dot(16, 20.5, DK);
    if (d >= 1) { g.dot(5, 21, sh(wood, -2)); g.dot(26, 26, sh(wood, -2)); }
  },
};

const crown: GenDef = {
  id: 'crown', title: 'Coroa', cat: 'fantasia',
  rows: [
    ['Coroa Real', '#ffd23a', '#e8344a', '#4ab0f0'], ['Coroa de Rubis', '#f0b82a', '#e8244a', '#ffffff'], ['Coroa de Esmeraldas', '#ffd23a', '#2ad08a', '#e8344a'],
    ['Coroa de Safiras', '#e8c050', '#3a7be0', '#ffffff'], ['Coroa de Prata', '#cfd6e4', '#9a52e8', '#4ab0f0'], ['Coroa Rosa', '#ffc0d8', '#ff6ac8', '#ffd23a'],
  ],
  draw: ({ g, c, d }) => {
    const [gold, g1, g2] = c;
    g.sym = true;
    g.poly([[4.5, 21], [2.5, 7], [10, 14], [16, 3.5], [22, 14], [29.5, 7], [27.5, 21]], gold);
    g.poly([[16, 3.5], [22, 14], [29.5, 7], [27.5, 21], [16, 21]], gold, -1);
    g.slab(4.5, 20, 23, 7.5, gold);
    g.ell(2.5, 6.5, 2, 2, gold); g.ell(16, 3, 2.2, 2.2, g1, false);
    g.ell(16, 23.8, 2.2, 2.2, g1, false); g.ell(9.5, 23.8, 1.6, 1.6, g2, false); g.ell(22.5, 23.8, 1.6, 1.6, g2, false);
    g.rect(5, 26.2, 22, 0.9, sh(gold, -2));
    g.dot(8, 21.5, sh(gold, 3));
    if (d >= 1) { g.dot(16, 12, g2); g.dot(11, 17, g2); g.dot(21, 17, g2); }
  },
};

export const fantasy: GenDef[] = [dragon, castle, sword, potion, staff, crystal, chest, crown];
