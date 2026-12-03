import { GenDef, sh } from '../pix';

const DK = '#1b1626';
const wheel = (g: any, x: number, y: number, r: number) => {
  g.ell(x, y, r, r, '#23232e', false);
  g.ell(x, y, r * 0.5, r * 0.5, '#c8d0dc', false);
  g.ell(x, y, r * 0.18, r * 0.18, '#6a7080', false);
};

const car: GenDef = {
  id: 'car', title: 'Carro', cat: 'objetos', realOk: true,
  rows: [
    ['Carro Vermelho', '#e0342a', 'sedan'], ['Esportivo Amarelo', '#ffc61a', 'sport'], ['Hatch Azul', '#3a7be0', 'hatch'],
    ['Picape Verde', '#3a9a5a', 'truck'], ['Van Branca', '#f2f4f8', 'van'], ['Táxi Urbano', '#ffd23a', 'taxi'],
  ],
  draw: ({ g, c, d }) => {
    const [body, kind] = c;
    const win = '#9ad8ff';
    g.ell(16, 29.5, 14, 1.4, '#7A8094', false);
    if (kind === 'van') {
      g.slab(2, 7, 27, 16, body); g.rect(4, 10, 8, 6, win); g.rect(13.5, 10, 6, 6, win); g.rect(21, 10, 6, 6, win);
      g.rect(2, 19, 27, 1.4, sh(body, -2));
    } else if (kind === 'truck') {
      g.slab(2, 14, 14, 9.5, sh(body, -1)); g.rect(2, 13, 14, 1.4, sh(body, -2));
      g.poly([[16, 23], [16, 8.5], [24, 8.5], [28, 15.5], [29, 23]], body);
      g.poly([[17.5, 15], [17.5, 10.3], [23, 10.3], [25.7, 15]], win);
      g.slab(2, 19, 27, 5, body);
    } else {
      g.slab(2, 16.5, 27, 8, body);
      const cab = kind === 'sport' ? [[9, 17], [14, 11.5], [20, 11.5], [26, 17]] : kind === 'hatch' ? [[6, 17], [8, 9.5], [21, 9.5], [26, 17]] : [[7, 17], [11, 9.5], [21, 9.5], [25, 17]];
      g.poly(cab as any, body);
      const w = kind === 'sport' ? [[11, 16], [14.5, 12.8], [16, 12.8], [16, 16]] : [[kind === 'hatch' ? 8 : 9.5, 16], [kind === 'hatch' ? 9.5 : 12, 11], [15.6, 11], [15.6, 16]];
      g.poly(w as any, win);
      g.poly((kind === 'sport' ? [[17.4, 16], [17.4, 12.8], [19.5, 12.8], [23.5, 16]] : [[17.4, 16], [17.4, 11], [20.6, 11], [23.3, 16]]) as any, win);
      if (kind === 'taxi') { g.rect(12, 7, 7, 2.6, '#fff'); g.rect(13.5, 7.8, 4, 1, DK); }
    }
    g.rect(2, 21, 27.5, 1.4, sh(body, -2));
    g.rect(28, 17.5, 2.4, 2.4, '#fff27a'); g.rect(1.2, 17.5, 1.8, 2.6, '#e8344a');
    wheel(g, 8.5, 24.5, 3.8); wheel(g, 23, 24.5, 3.8);
    if (d >= 1) { g.rect(15.8, 17.5, 0.9, 3, sh(body, -2)); g.dot(3, 22.5, '#c8d0dc'); }
  },
};

const moto: GenDef = {
  id: 'moto', title: 'Moto', cat: 'objetos', realOk: true,
  rows: [
    ['Moto Esportiva Vermelha', '#e0342a'], ['Moto Azul', '#3a7be0'], ['Moto Preta', '#3a3a48'],
    ['Moto Laranja', '#f08a1c'], ['Moto Verde', '#3a9a5a'], ['Moto Roxa', '#8a52d8'],
  ],
  draw: ({ g, c, d }) => {
    const [col] = c;
    g.ring(7, 23, 5.2, 1.7, '#23232e'); g.ring(25.5, 23, 5.2, 1.7, '#23232e');
    g.ell(7, 23, 1.2, 1.2, '#c8d0dc', false); g.ell(25.5, 23, 1.2, 1.2, '#c8d0dc', false);
    g.line(7, 23, 13.5, 17, '#8a90a0', 1.4);
    g.line(25.5, 23, 22, 12, '#aab2c0', 1.6);
    g.line(22, 12, 26.5, 10.5, DK, 1.4);
    g.ell(28, 12.5, 1.8, 1.8, '#fff27a', false);
    g.rect(12, 17, 7.5, 5.6, '#5a6070'); g.rect(13, 18, 5, 1.2, '#8a90a0');
    g.line(11, 21, 2.5, 22, '#aab2c0', 1.8);
    g.poly([[8, 13], [14, 12], [14, 16], [8, 16]], '#2a2a35');
    g.ell(17.5, 13.8, 5.6, 3.4, col);
    g.poly([[6, 16], [12, 15], [10, 18.5], [4, 18]], col, -1);
    if (d >= 1) { g.dot(15, 12.2, sh(col, 3)); g.line(11, 15.2, 20, 15.2, sh(col, -2), 0.8); }
  },
};

const bicycle: GenDef = {
  id: 'bike', title: 'Bicicleta', cat: 'objetos',
  rows: [
    ['Bicicleta Vermelha', '#e0342a'], ['Bicicleta Azul', '#3a7be0'], ['Bicicleta Verde', '#3a9a5a'],
    ['Bicicleta Amarela', '#ffc61a'], ['Bicicleta Rosa', '#f06aa8'], ['Bicicleta Preta', '#3a3a48'],
  ],
  draw: ({ g, c, d }) => {
    const [col] = c;
    g.ring(7, 22, 6, 1.4, '#23232e'); g.ring(25, 22, 6, 1.4, '#23232e');
    g.dot(7, 22, '#c8d0dc'); g.dot(25, 22, '#c8d0dc');
    const t = 1.5;
    g.line(7, 22, 15, 22, col, t); g.line(7, 22, 13, 12.5, col, t); g.line(15, 22, 13, 12.5, col, t);
    g.line(13, 12.5, 21.5, 12, col, t); g.line(15, 22, 21.5, 12, col, t); g.line(21.5, 12, 25, 22, '#aab2c0', t);
    g.line(20, 9.5, 24.5, 9.5, DK, 1.4); g.line(21.5, 12, 21, 9.5, '#aab2c0', 1.2);
    g.rect(10.5, 10, 5, 1.8, '#2a2a35'); g.line(13, 12.5, 13, 10.5, '#aab2c0', 1.1);
    g.rect(13.5, 23.2, 3, 1.4, '#2a2a35');
    if (d >= 1) { g.rect(24, 4, 6, 4.5, sh(col, 1)); g.line(22, 9.5, 25, 8.5, '#aab2c0', 0.8); }
  },
};

const computer: GenDef = {
  id: 'computer', title: 'Computador', cat: 'objetos', realOk: true,
  rows: [
    ['Computador Programador', 'code', '#4ae08a'], ['Computador Gamer', 'game', '#ff5ac8'], ['Computador de Dados', 'chart', '#4ab0f0'],
    ['Computador de Arte', 'paint', '#ffd23a'], ['Computador Espacial', 'space', '#8a7af0'], ['Computador Retro', 'sun', '#ff8a2a'],
  ],
  draw: ({ g, c, d }) => {
    const [m, ac] = c;
    g.slab(2.5, 2.5, 27, 19.5, '#cfd4e0');
    g.rect(4.5, 4.5, 23, 15.5, '#141a2e');
    if (m === 'code') [[1, 10], [3, 7], [3, 12], [5, 8], [3, 5], [1, 9], [3, 13]].forEach(([x, w], i) => g.rect(6 + x, 6 + i * 2, w, 1, ['#4ae08a', '#ff8ac8', '#7ad0ff', '#ffd23a'][i % 4]));
    if (m === 'game') { g.rect(5, 15, 22, 5, '#3a9a5a'); g.rect(5, 14.4, 22, 1, '#6ad05a'); g.rect(10, 11, 3, 4, ac); g.ell(21, 8, 2.2, 2.2, '#ffd23a', false); g.rect(18, 12.5, 4, 2, '#8a5ad8'); }
    if (m === 'chart') [[7, 6], [11, 9], [15, 5], [19, 11], [23, 8]].forEach(([x, h], i) => g.rect(x, 19.5 - h, 2.6, h, [ac, '#ff5a8a', '#ffd23a', '#4ae08a', ac][i]));
    if (m === 'paint') { g.ell(12, 11, 4, 4, '#e8344a'); g.ell(19, 12, 4, 4, '#4ab0f0'); g.ell(15.5, 15, 3, 3, ac); g.rect(6, 6, 3, 1.5, '#4ae08a'); }
    if (m === 'space') { g.scatter(g.w * 0.4 | 0, '#fff'); g.ell(16, 12, 4.5, 4.5, ac); g.ring(16, 12, 7, 0.9, '#d8d0ff'); }
    if (m === 'sun') { g.bands(['#2a1a5a', '#8a2a6a', '#e0452a'], 4.5, 14); g.ell(16, 14, 5, 5, ac); g.rect(5, 14, 22, 6, '#2a1a40'); [15.5, 17, 18.5].forEach((y) => g.rect(5, y, 22, 0.6, '#8a2a8a')); }
    g.rect(13, 22, 6, 3, '#aab2c0'); g.rect(9, 24.6, 14, 2.2, '#cfd4e0');
    g.slab(3, 27.5, 26, 3.6, '#e8ebf2');
    if (d >= 1) for (let x = 5; x < 28; x += 2.5) g.rect(x, 28.5, 1.5, 1, '#9aa2b4');
    g.dot(26, 21, ac);
  },
};

const gamepad: GenDef = {
  id: 'gamepad', title: 'Controle', cat: 'objetos',
  rows: [
    ['Controle Vermelho', '#e0342a'], ['Controle Azul', '#3a7be0'], ['Controle Preto', '#3a3a48'],
    ['Controle Branco', '#f2f4f8'], ['Controle Roxo', '#8a52d8'], ['Controle Verde', '#3a9a5a'],
  ],
  draw: ({ g, c, d }) => {
    const [col] = c;
    g.ell(6, 21.5, 5.5, 7, col); g.ell(26, 21.5, 5.5, 7, col);
    g.ell(16, 15.5, 13.5, 8.5, col);
    g.rect(6.5, 13.5, 6, 2, '#23232e'); g.rect(8.7, 11.4, 2, 6.2, '#23232e');
    [[24.5, 11.8, '#e8344a'], [27.2, 14.5, '#ffd23a'], [24.5, 17.2, '#4ae08a'], [21.8, 14.5, '#4ab0f0']].forEach(([x, y, cc]: any) => g.ell(x, y, 1.7, 1.7, cc, false));
    g.ell(12.5, 21, 2.6, 2.6, '#2a2a35'); g.ell(12.5, 21, 1.4, 1.4, '#4a4a58', false);
    g.ell(19.5, 21, 2.6, 2.6, '#2a2a35'); g.ell(19.5, 21, 1.4, 1.4, '#4a4a58', false);
    g.rect(14, 12.5, 1.6, 1, '#23232e'); g.rect(17, 12.5, 1.6, 1, '#23232e');
    if (d >= 1) { g.rect(7, 6.5, 5, 2.4, sh(col, -1)); g.rect(20, 6.5, 5, 2.4, sh(col, -1)); }
  },
};

const camera: GenDef = {
  id: 'camera', title: 'Câmera', cat: 'objetos', realOk: true,
  rows: [
    ['Câmera Retrô', '#cfd4e0', '#6a4a34', '#4ab0f0'], ['Câmera Preta', '#3a3a48', '#23232e', '#8a7af0'], ['Câmera Vermelha', '#e0342a', '#f2f2f2', '#4ab0f0'],
    ['Câmera Verde-Menta', '#7ad8b8', '#f2f2f2', '#ff8ac8'], ['Câmera Amarela', '#ffd23a', '#2a2a35', '#4ab0f0'], ['Câmera Rosa', '#f58ac0', '#f2f2f2', '#7af0ff'],
  ],
  draw: ({ g, c, d }) => {
    const [body, band, lens] = c;
    g.slab(3, 9, 26, 18, body);
    g.slab(9, 5.5, 8, 4.5, body); g.rect(21, 6, 5, 3.4, '#fff8c8'); g.rect(5, 6, 3.4, 3.2, '#2a2a35');
    g.rect(3, 12.5, 26, 11, band);
    g.rect(3, 12.5, 26, 1, sh(band, 1));
    g.ell(16, 18, 8.2, 8.2, '#2a2a35'); g.ell(16, 18, 6.2, 6.2, '#4a5a7a'); g.ell(16, 18, 4.2, 4.2, lens);
    g.ell(16, 18, 1.8, 1.8, '#14284a', false); g.dot(13.8, 15.6, '#ffffff'); g.dot(14.8, 14.8, '#ffffff');
    g.rect(24.5, 10, 2.4, 1.2, '#e8344a');
    if (d >= 1) { g.dot(5, 26, sh(body, -2)); g.rect(21, 25, 5, 1, sh(body, -2)); }
  },
};

const clock: GenDef = {
  id: 'clock', title: 'Relógio', cat: 'objetos', realOk: true,
  rows: [
    ['Despertador Vermelho', '#e0342a', '#ffd23a'], ['Despertador Azul', '#3a7be0', '#e8ebf2'], ['Despertador Amarelo', '#ffc61a', '#e8344a'],
    ['Despertador Rosa', '#f06aa8', '#ffe27a'], ['Despertador Verde', '#3a9a5a', '#e8ebf2'], ['Despertador Preto', '#3a3a48', '#ffd23a'],
  ],
  draw: ({ g, c, d }) => {
    const [body, bell] = c;
    g.sym = true;
    g.ell(7.5, 5.5, 4.2, 3.2, bell); g.line(16, 3, 16, 5.5, '#aab2c0', 1);
    g.line(8, 28, 5, 31, '#4a4a58', 1.4);
    g.ell(16, 17.5, 12.8, 12.8, body);
    g.ell(16, 17.5, 10, 10, '#fff8e8', false);
    g.sym = false;
    [[16, 9.3], [24.2, 17.5], [16, 25.7], [7.8, 17.5]].forEach(([x, y]) => g.dot(x, y, DK));
    g.line(16, 17.5, 16, 11.2, DK, 1.3); g.line(16, 17.5, 21, 19.5, '#e8344a', 1.1);
    g.ell(16, 17.5, 1.2, 1.2, DK, false);
    if (d >= 1) { g.dot(20.5, 12.5, DK); g.dot(11.5, 12.5, DK); g.dot(20.5, 22.5, DK); g.dot(11.5, 22.5, DK); }
  },
};

const books: GenDef = {
  id: 'books', title: 'Livros', cat: 'objetos',
  rows: [
    ['Pilha de Livros Clássica', '#c0392b', '#2a5aa0', '#2f8a4a', '#e0a82a'], ['Pilha de Livros Azul', '#3a7be0', '#6ab0f0', '#1a3a8a', '#f0f0f8'],
    ['Pilha de Livros Verde', '#2f8a4a', '#6ad08a', '#1a5a3a', '#ffd23a'], ['Pilha de Livros Roxa', '#8a52d8', '#d4b4ff', '#4a2a8a', '#ffd23a'],
    ['Pilha de Livros Quente', '#f08a1c', '#e8344a', '#ffd23a', '#8a3a1a'], ['Pilha de Livros Rosa', '#f06aa8', '#ffc0dc', '#c83a82', '#6ab0f0'],
  ],
  draw: ({ g, c, d }) => {
    const xs = [3, 5.5, 2.5, 4.5], ws = [26, 22, 25, 21];
    c.slice(0, 4).forEach((col, i) => {
      const y = 25 - i * 6, x = xs[i], w = ws[i];
      g.slab(x, y, w, 5.6, col);
      g.rect(x + w - 1.5, y + 0.8, 1.2, 4, '#f6f0e0');
      g.rect(x + 3, y, 1, 5.6, sh(col, -2)); g.rect(x + 6, y, 1, 5.6, sh(col, -2));
      g.rect(x + 9, y + 2, 5, 1.4, i % 2 ? '#fff' : '#ffd23a');
      if (d >= 1) g.rect(x + 1.5, y + 0.6, 0.8, 4.4, sh(col, 1));
    });
    g.rect(3, 30.4, 26, 1, '#8a90a0');
    g.ell(18, 2.8, 2.4, 2, '#4ab648'); g.ell(14, 3.6, 1.6, 1.4, '#6ad05a', false);
  },
};

export const objects: GenDef[] = [car, moto, bicycle, computer, gamepad, camera, clock, books];
