import { GenDef, lum, mix, sh } from '../pix';


const house: GenDef = {
  id: 'house', title: 'Casa', cat: 'construcoes', realOk: true,
  rows: [
    ['Casa Aconchegante', '#f0d8a8', '#c0392b', '#6a3a22', 'none'],
    ['Casa Azul', '#8ab8f0', '#3a4a8a', '#f4ecd8', 'flowers'],
    ['Chalé de Neve', '#c8956a', '#eef6ff', '#4a2a1a', 'snow'],
    ['Casa Verde', '#a8d8a0', '#2a6a4a', '#6a3a22', 'flowers'],
    ['Casa Rosa', '#ffc0d0', '#8a52d8', '#f4ecd8', 'none'],
    ['Cabana de Madeira', '#a8683a', '#6a4a2a', '#3a2a1a', 'none'],
  ],
  draw: ({ g, c, d }) => {
    const [wall, roof, door, ex] = c;
    const snow = ex === 'snow';
    g.ell(16, 30, 15, 2, snow ? '#eaf4ff' : '#5aa04a', false);
    g.rect(21.5, 4, 4, 8, '#8a5a4a'); g.rect(21, 3.4, 5, 1.4, '#6a3a2a');
    g.slab(5, 15, 22, 15, wall);
    if (d >= 1) { g.over = true; for (let y = 18; y < 30; y += 3) g.rect(5, y, 22, 0.5, sh(wall, -1)); g.over = false; }
    g.poly([[1.5, 16.5], [16, 3.5], [30.5, 16.5]], roof);
    g.poly([[16, 3.5], [30.5, 16.5], [16, 16.5]], roof, -1);
    g.rect(1.5, 16, 29, 1.2, sh(roof, -2));
    g.rect(13.5, 21, 5, 9, door); g.dot(17, 26, '#ffd23a');
    [[7.5, 18.5], [20.5, 18.5]].forEach(([x, y]) => { g.rect(x - 0.5, y - 0.5, 5, 5, '#6a4a3a'); g.rect(x, y, 4, 4, '#9ad8ff'); g.rect(x + 1.8, y, 0.5, 4, '#6a4a3a'); });
    g.ell(16, 11, 2, 2, '#ffd23a', false);
    if (ex === 'flowers') [[7, 30], [10, 30.5], [24, 30], [27, 30.5]].forEach(([x, y], i) => g.dot(x, y, ['#ff5a8a', '#ffd23a', '#fff', '#ff8a2a'][i]));
    if (snow) g.rect(2, 28.5, 28, 1.5, '#ffffff');
  },
};

const city: GenDef = {
  id: 'city', title: 'Cidade', cat: 'construcoes', full: true, realOk: true,
  rows: [
    ['Cidade ao Entardecer', '#ff7a4a', '#ffd08a', '#a05a8a', '#3a2a5a', '#ffd23a', '#fff0a0'],
    ['Cidade Noturna', '#0a1030', '#2a2a6a', '#2a3a7a', '#141a3a', '#ffd23a', '#f4f0d0'],
    ['Cidade de Dia', '#4aa8ff', '#d6f0ff', '#9ab4d0', '#5a6a8a', '#ffffff', '#fff3a0'],
    ['Cidade Neon', '#2a0a4a', '#8a2a8a', '#4a1a7a', '#1a0a30', '#ff3ac8', '#7af0ff'],
    ['Cidade Gelada', '#8aa4c8', '#e8f0f8', '#c0d0e4', '#6a86aa', '#ffe27a', '#ffffff'],
    ['Cidade Dourada', '#ffb25a', '#fff0b0', '#d89a5a', '#8a4a2a', '#fff6c0', '#fff6d0'],
  ],
  draw: ({ g, c, d }) => {
    const [t, b, b1, b2, win, sun] = c;
    g.bands(Array.from({ length: 6 }, (_, i) => mix(t, b, i / 5)), 0, 32);
    if (lum(t) < 0.25) g.scatter(Math.round(g.w * g.w * 0.02), '#ffffff', true);
    g.ell(25, 7, 3.6, 3.6, sun, false);
    const back = [[0, 7, 15], [6, 6, 19], [12, 6, 13], [17, 7, 20], [23, 5, 16], [27, 6, 18]];
    const front = [[0, 5, 11], [4, 6, 17], [9, 5, 9], [13, 6, 14], [18, 5, 24], [22, 5, 12], [26, 6, 15]];
    const lay = (list: number[][], col: string, dens: number, seed: number) => list.forEach(([x, w, h], bi) => {
      g.slab(x, 32 - h, w, h, col);
      for (let wy = 32 - h + 2; wy < 29; wy += 3) for (let wx = x + 1; wx < x + w - 1.5; wx += 2.4) {
        if (((Math.round(wx) * 7 + Math.round(wy) * 13 + bi * 5 + seed) % 10) < dens) g.rect(wx, wy, 1.2, 1.4, win);
      }
    });
    lay(back, b1, 3, 1); g.over = false;
    lay(front, b2, 5, 4);
    g.rect(22.5, 32 - 24 - 4, 0.8, 4, b2);
    if (d >= 1) g.rect(0, 30.5, 32, 1.5, sh(b2, -2));
  },
};

const shop: GenDef = {
  id: 'shop', title: 'Loja', cat: 'construcoes',
  rows: [
    ['Padaria da Esquina', '#e8c8a0', '#e8344a', '#8a5a34'], ['Cafeteria Aconchegante', '#c8e0d0', '#2a8a5a', '#4a3020'],
    ['Floricultura', '#ffd8e8', '#f06aa8', '#2a8a5a'], ['Livraria', '#d0d8f0', '#3a4a9a', '#6a3a22'],
    ['Pizzaria', '#ffe8c0', '#d8342a', '#2a2a2a'], ['Loja de Doces', '#e0d0ff', '#8a52d8', '#f06aa8'],
  ],
  draw: ({ g, c, d }) => {
    const [wall, awn, door] = c;
    g.slab(4, 10, 24, 21, wall);
    g.rect(8, 2.5, 16, 6, awn); g.rect(8.8, 3.3, 14.4, 4.4, '#fff4e0');
    g.rect(10, 4.4, 5, 1, awn); g.rect(10, 6, 9, 1, awn);
    for (let i = 0; i < 6; i++) { g.rect(3 + i * 4.3, 10, 4.3, 4.5, i % 2 ? '#ffffff' : awn); g.ell(5.15 + i * 4.3, 14.5, 2.15, 1.6, i % 2 ? '#ffffff' : awn, false); }
    g.rect(6, 18, 12.5, 9, '#6a4a3a'); g.rect(6.8, 18.8, 10.9, 7.4, '#9ad8ff'); g.rect(6.8, 24.2, 10.9, 2, '#a8683a');
    [[8.5, '#e8344a'], [11.5, '#ffd23a'], [14.5, '#4ab648']].forEach(([x, cc]: any) => g.ell(x, 23.2, 1.4, 1.4, cc, false));
    g.rect(20.5, 18, 6, 13, door); g.rect(21.5, 19.2, 4, 4, '#9ad8ff'); g.dot(25, 25, '#ffd23a');
    if (d >= 1) g.rect(4, 29.5, 24, 1.5, sh(wall, -2));
  },
};

const lighthouse: GenDef = {
  id: 'lighthouse', title: 'Farol', cat: 'construcoes', realOk: true,
  rows: [
    ['Farol Vermelho', '#e8344a', '#c0392b'], ['Farol Azul', '#3a7be0', '#2a4a9a'], ['Farol Verde', '#2ab868', '#1a6a3a'],
    ['Farol Amarelo', '#ffb21a', '#8a4a1a'], ['Farol Roxo', '#8a52d8', '#4a2a8a'], ['Farol Rosa', '#f06aa8', '#8a2a5a'],
  ],
  draw: ({ g, c, d }) => {
    const [st, roof] = c;
    g.poly([[20, 8], [31, 3], [31, 12]], '#fff6b0'); g.poly([[12, 8], [1, 3], [1, 12]], '#fff6b0');
    g.ell(16, 30, 14, 3, '#6a7080'); g.ell(16, 29, 10, 2, '#8a90a0', false);
    g.poly([[10.5, 29], [12.8, 10], [19.2, 10], [21.5, 29]], '#f4f6ff');
    g.over = true;
    [[24, 29], [16.5, 22]].forEach(([y1, y2]) => g.poly([[9, y1 + 3], [9, y2], [23, y2], [23, y1 + 3]], st));
    [[14.5, 17.8]].forEach(([y1, y2]) => g.rect(8, y1, 16, y2 - y1, st));
    g.poly([[16, 10], [19.2, 10], [21.5, 29], [16, 29]], '#000000', 0);
    g.over = false;
    g.rect(10.5, 9, 11, 1.6, '#444a58');
    g.rect(12.5, 5, 7, 4.2, '#ffe27a'); g.rect(15.4, 5, 1.2, 4.2, '#c8a43a');
    g.poly([[11, 5], [16, 0.5], [21, 5]], roof);
    g.rect(14.5, 24, 3, 5, '#4a3a3a');
    if (d >= 1) { g.rect(2, 30.5, 5, 0.8, '#6ab0f0'); g.rect(25, 31, 5, 0.8, '#6ab0f0'); }
  },
};

const windmill: GenDef = {
  id: 'windmill', title: 'Moinho', cat: 'construcoes',
  rows: [
    ['Moinho Holandês', '#e8d0a0', '#c0392b', '#f4ecd8'], ['Moinho Azul', '#a8c8f0', '#3a4a8a', '#ffffff'], ['Moinho Rústico', '#b8885a', '#6a4a2a', '#e8d0a0'],
    ['Moinho Rosa', '#ffc8d8', '#8a52d8', '#ffffff'], ['Moinho de Pedra', '#aab0bc', '#4a5a7a', '#f4ecd8'], ['Moinho Verde', '#c8e0a0', '#2a6a4a', '#fff4d8'],
  ],
  draw: ({ g, c, d }) => {
    const [wall, roof, blade] = c;
    g.ell(16, 30, 15, 2, '#5aa04a', false);
    g.poly([[10.5, 30], [12.8, 13], [19.2, 13], [21.5, 30]], wall);
    g.poly([[16, 13], [19.2, 13], [21.5, 30], [16, 30]], wall, -1);
    g.ell(16, 13, 5.2, 3.6, roof);
    for (let k = 0; k < 4; k++) {
      const a = ((45 + 90 * k) * Math.PI) / 180, ex = 16 + Math.cos(a) * 12, ey = 11 + Math.sin(a) * 12;
      g.line(16, 11, ex, ey, '#6a4a2a', 1.4);
      const px = -Math.sin(a) * 2.6, py = Math.cos(a) * 2.6;
      g.line(16 + Math.cos(a) * 3 + px, 11 + Math.sin(a) * 3 + py, ex + px, ey + py, blade, 2.2);
    }
    g.ell(16, 11, 1.8, 1.8, '#6a4a2a', false);
    g.rect(14.4, 24, 3.2, 6, '#5a3a24'); g.rect(14.6, 18, 2.8, 3, '#9ad8ff');
    if (d >= 1) g.rect(11.5, 22, 9, 0.6, sh(wall, -2));
  },
};

const pyramids: GenDef = {
  id: 'pyramid', title: 'Pirâmides', cat: 'construcoes', full: true, realOk: true,
  rows: [
    ['Pirâmides do Egito', '#4aa8ff', '#fff0c0', '#e8c070', '#f0d890', '#fff3a0'],
    ['Pirâmides no Pôr do Sol', '#ff7a4a', '#ffd08a', '#c8803a', '#e0a860', '#fff0a0'],
    ['Pirâmides Noturnas', '#0a1030', '#2a2a6a', '#6a6a9a', '#3a3a6a', '#f4f0d0'],
    ['Pirâmides Rosadas', '#a05ad0', '#ffa0c0', '#f0a0b8', '#d880a0', '#ffffff'],
    ['Pirâmides do Oásis', '#3aa0f0', '#bfe8ff', '#d8b060', '#e8c880', '#ffffff'],
    ['Pirâmides Douradas', '#ffb21a', '#fff0a0', '#f0c030', '#f8d870', '#ffffff'],
  ],
  draw: ({ g, c, d }) => {
    const [t, b, sand, ground, sun] = c;
    g.bands(Array.from({ length: 6 }, (_, i) => mix(t, b, i / 5)), 0, 28);
    if (lum(t) < 0.25) g.scatter(Math.round(g.w * g.w * 0.025), '#ffffff', true);
    g.ell(7, 8, 3.8, 3.8, sun, false);
    g.poly([[26, 14], [19, 28], [33, 28]], sand);
    g.poly([[26, 14], [33, 28], [26, 28]], sand, -2);
    g.poly([[15, 5], [1.5, 28], [29, 28]], sand);
    g.poly([[15, 5], [29, 28], [17, 28]], sand, -2);
    if (d >= 1) { g.over = true; for (let y = 9; y < 28; y += 3.5) g.rect(0, y, 32, 0.6, sh(sand, -1)); g.over = false; }
    g.rect(0, 28, 32, 4, ground);
    g.ell(8, 30, 6, 1.4, sh(ground, -1), false); g.ell(25, 31, 7, 1.2, sh(ground, 1), false);
  },
};

const tent: GenDef = {
  id: 'tent', title: 'Acampamento', cat: 'construcoes',
  rows: [
    ['Barraca Laranja', '#f08a1c', '#ffb25a'], ['Barraca Verde', '#3a9a5a', '#6ad08a'], ['Barraca Azul', '#3a7be0', '#6ab0f0'],
    ['Barraca Vermelha', '#d8342a', '#ff7a6a'], ['Barraca Roxa', '#8a52d8', '#c8a0ff'], ['Barraca Amarela', '#ffc61a', '#fff0a0'],
  ],
  draw: ({ g, c, d }) => {
    const [tent, lt] = c;
    g.ell(16, 28.5, 15, 2.6, '#4a9a48', false);
    g.poly([[12, 5], [1, 26.5], [24, 26.5]], tent);
    g.poly([[12, 5], [1, 26.5], [12, 26.5]], tent, 1);
    g.poly([[12, 12], [7.5, 26.5], [16.5, 26.5]], '#2a2030');
    g.poly([[12, 12], [7.5, 26.5], [12, 26.5]], '#3a3048');
    g.line(12, 5, 12, 2, '#6a4a2a', 0.9); g.poly([[12.5, 1.5], [17, 3], [12.5, 4.5]], lt);
    g.line(1, 26.5, 5, 25, lt, 0.9);
    g.line(25.5, 28, 30.5, 25.5, '#6a3a22', 1.5); g.line(25.5, 25.5, 30.5, 28, '#8a5a34', 1.5);
    g.poly([[25.7, 24], [28, 15], [30.3, 24]], '#ff7a1a');
    g.poly([[26.8, 24], [28, 18.5], [29.2, 24]], '#ffd23a');
    if (d >= 1) { g.dot(24, 11, '#ffd23a'); g.dot(30, 12, '#ffd23a'); }
  },
};

export const buildings: GenDef[] = [house, city, shop, lighthouse, windmill, pyramids, tent];
