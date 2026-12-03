import { GenDef, sh } from '../pix';

const DK = '#1b1626';
const PINK = '#f58fa8';

const cat: GenDef = {
  id: 'cat', title: 'Gato', cat: 'animais', realOk: true,
  rows: [
    ['Gato Laranja', '#e8892b', '#fff0d6', '#6fd36f', 'tabby'],
    ['Gato Cinza', '#8b93a3', '#e6e9f0', '#f2c230', 'none'],
    ['Gato Preto', '#2e2b3a', '#5b5870', '#f2d230', 'none'],
    ['Gato Branco', '#f4f1ee', '#ffffff', '#4aa8ff', 'none'],
    ['Gato Siamês', '#efe0c8', '#fff6e6', '#4aa8ff', 'siamese'],
    ['Gato Malhado', '#f6f1ea', '#ffffff', '#7ad06a', 'calico'],
  ],
  draw: ({ g, c, d }) => {
    const [fur, lt, eye, pat] = c;
    const dk = sh(fur, -2);
    const siam = pat === 'siamese';
    const earC = siam ? '#6b4a3a' : fur;
    g.sym = true;
    g.ell(16, 29, 9, 5, fur);
    g.poly([[4.5, 15], [5.5, 2.5], [15, 8.5]], earC);
    g.poly([[7, 11.5], [7.4, 6], [11.5, 9]], siam ? '#4a3228' : PINK);
    g.ell(16, 18.5, 12, 9.5, fur);
    g.over = true;
    if (siam) g.ell(16, 21.5, 7.5, 6.5, '#7a5a48');
    if (pat === 'tabby') {
      g.rect(15, 9, 2, 4, dk); g.rect(12, 10, 1.6, 3, dk);
      g.rect(4.5, 17, 3.5, 1.5, dk); g.rect(5, 20.5, 3.5, 1.5, dk);
      g.rect(8, 28, 1.6, 4, dk); g.rect(11, 28, 1.6, 4, dk);
    }
    if (pat === 'calico') {
      g.sym = false;
      g.ell(10, 13.5, 4.5, 3.8, '#e08a2a', false);
      g.ell(23.5, 19, 4.2, 4.5, '#4a4458', false);
      g.sym = true;
    }
    g.over = false;
    g.ell(16, 22.5, 6, 4, lt);
    g.poly([[14.6, 20.4], [17.4, 20.4], [16, 22.2]], PINK);
    g.line(16, 22, 16, 23.6, dk, 0.8);
    g.line(16, 23.6, 13.6, 24.6, dk, 0.8);
    g.ell(11, 17.4, 2.4, 2.8, eye, false);
    g.ell(11, 17.6, 1, 2.2, DK, false);
    g.dot(10.2, 16.4, '#ffffff');
    if (d >= 1) {
      g.line(8, 22, 1.5, 20.5, lt, 0.6); g.line(8, 23.5, 1.5, 24, lt, 0.6);
    }
  },
};

const dog: GenDef = {
  id: 'dog', title: 'Cachorro', cat: 'animais', realOk: true,
  rows: [
    ['Beagle', '#c98a4b', '#6b3f1f', '#fff3e0', 'blaze'],
    ['Husky', '#8e98a8', '#3a3f4d', '#ffffff', 'mask'],
    ['Pug', '#e8c590', '#2b2230', '#3b2f3b', 'none'],
    ['Golden Retriever', '#e8b24a', '#c98a2c', '#f7dc9c', 'none'],
    ['Dálmata', '#fbfbfb', '#2a2a35', '#ffffff', 'spots'],
    ['Labrador Chocolate', '#6b4128', '#3f2414', '#c9a07a', 'none'],
  ],
  draw: ({ g, c, d }) => {
    const [fur, ear, snout, pat] = c;
    g.sym = true;
    g.ell(16, 29, 8.5, 5, fur);
    g.ell(5.5, 16, 4.3, 8.5, ear);
    g.ell(16, 16, 10.5, 10, fur);
    g.over = true;
    if (pat === 'blaze') g.poly([[15, 6], [17, 6], [18.5, 18], [13.5, 18]], '#fff8ec');
    if (pat === 'mask') { g.ell(16, 21, 9, 8, '#ffffff', false); g.ell(16, 8, 3, 3.5, '#ffffff', false); }
    if (pat === 'spots') {
      g.sym = false;
      g.ell(10, 10.5, 2.3, 2, '#2a2a35', false); g.ell(22.5, 14, 2.5, 2.2, '#2a2a35', false);
      g.ell(6, 18, 2, 3, '#555566', false); g.ell(25.5, 20, 1.8, 2, '#2a2a35', false);
      g.ell(15, 27, 2, 1.5, '#2a2a35', false);
      g.sym = true;
    }
    g.over = false;
    g.ell(16, 25.8, 2, 2.2, '#ff6f8d', false);
    g.ell(16, 21.5, 6, 4.6, snout);
    g.ell(16, 19.2, 2.7, 1.8, snout === '#3b2f3b' ? '#0e0b14' : DK, false);
    g.line(16, 20.5, 16, 23.2, DK, 0.8);
    g.line(16, 23.2, 13.4, 24.4, DK, 0.8);
    g.ell(11, 14, 1.7, 2, DK, false);
    g.dot(10.4, 13.2, '#ffffff');
    if (d >= 1) g.line(8.5, 11, 12.5, 11.8, sh(fur, -2), 1);
  },
};

const lion: GenDef = {
  id: 'lion', title: 'Leão', cat: 'animais', realOk: true,
  rows: [
    ['Leão Dourado', '#b8651b', '#f2b84b', 'none'],
    ['Leão Branco', '#cfd8e6', '#fff4e0', 'none'],
    ['Leão Negro', '#2b2433', '#8a6a4a', 'none'],
    ['Leoa', '#d99a3a', '#f2b84b', 'nomane'],
    ['Leão Real', '#a8431b', '#f0a73a', 'crown'],
    ['Leão de Fogo', '#e0471b', '#ffc24a', 'none'],
  ],
  draw: ({ g, c, d }) => {
    const [mane, face, ex] = c;
    g.sym = true;
    if (ex !== 'nomane') {
      g.ell(16, 16, 14, 14, mane);
      for (let k = 0; k < 14; k++) {
        const a = (k / 14) * Math.PI * 2;
        g.ell(16 + Math.cos(a) * 12.5, 16 + Math.sin(a) * 12.5, 3.6, 3.6, mane, true, k % 2 ? 1 : 0);
      }
    }
    g.ell(8, 6.5, 3.2, 3.2, sh(ex === 'nomane' ? face : mane, -1));
    g.ell(8, 6.8, 1.5, 1.5, PINK);
    g.ell(16, 17.5, ex === 'nomane' ? 10.5 : 9.5, ex === 'nomane' ? 11 : 9.5, face);
    g.ell(16, 21.5, 5.5, 4, sh(face, 2));
    g.poly([[14.2, 18.5], [17.8, 18.5], [16, 20.8]], '#5a2b1a');
    g.line(16, 20.5, 16, 23, DK, 0.8);
    g.line(16, 23, 13.5, 24.2, DK, 0.8);
    g.ell(11, 14.8, 1.5, 1.8, DK, false);
    g.dot(10.4, 14, '#fff');
    g.dot(13, 22.5, sh(face, -2)); g.dot(12, 21.6, sh(face, -2));
    if (ex === 'crown') {
      g.poly([[9, 6], [10, 1], [13, 4], [16, 0.5], [19, 4], [22, 1], [23, 6]], '#ffd23a');
      g.rect(9, 5, 14, 2, '#e8a817');
      g.dot(16, 5.2, '#e8344a');
    }
    if (d >= 2) g.line(11, 12, 14, 12.6, sh(face, -2), 1);
  },
};

const wolf: GenDef = {
  id: 'wolf', title: 'Lobo', cat: 'animais', realOk: true,
  rows: [
    ['Lobo Cinzento', '#7d8798', '#d7dde8', '#f2c230', '#434a5a'],
    ['Lobo Branco', '#e6ebf3', '#ffffff', '#4aa8ff', '#9aa5b8'],
    ['Lobo Negro', '#33323f', '#6d6c80', '#ff5a3a', '#1c1b26'],
    ['Lobo Vermelho', '#a9573a', '#f0d2b0', '#ffd23a', '#6a3020'],
    ['Lobo Azul', '#5a7bb0', '#cfe0f5', '#7af0ff', '#34476b'],
    ['Lobo Lunar', '#6b6a9a', '#e0def7', '#fff27a', '#3a3a63'],
  ],
  draw: ({ g, c, d }) => {
    const [fur, lt, eye, dk] = c;
    g.sym = true;
    g.poly([[4.5, 16], [6, 1.5], [14.5, 9]], fur);
    g.poly([[7.5, 12], [7.8, 5.5], [11.8, 9.5]], dk);
    g.poly([[5, 11], [16, 7], [27, 11], [26.5, 19], [21, 28], [16, 30.5], [11, 28], [5.5, 19]], fur);
    g.poly([[3.5, 17], [9, 20.5], [7, 27]], lt);
    g.poly([[5.5, 19], [12, 22], [8.5, 27.5], [5, 24]], lt);
    g.over = true;
    g.poly([[16, 8], [12.5, 13], [16, 17], [19.5, 13]], dk);
    g.over = false;
    g.poly([[12, 19.5], [20, 19.5], [19, 27.5], [16, 30.5], [13, 27.5]], lt);
    g.ell(16, 28.6, 2.4, 1.6, DK, false);
    g.line(16, 29, 16, 31, DK, 0.8);
    g.poly([[8, 15.5], [13, 17], [12.3, 18.6], [8.7, 17.4]], eye);
    g.dot(11.2, 17.3, DK);
    g.line(7.5, 14, 13.5, 16.2, dk, 1.1);
    if (d >= 1) g.line(11, 21.5, 12.5, 24, dk, 0.8);
  },
};

const fox: GenDef = {
  id: 'fox', title: 'Raposa', cat: 'animais', realOk: true,
  rows: [
    ['Raposa Vermelha', '#e8651f', '#fff4e6', '#2a1a1a', '#ffc933'],
    ['Raposa Ártica', '#eef2f8', '#ffffff', '#6a7488', '#4aa8ff'],
    ['Raposa Prateada', '#8c93a3', '#e8ecf4', '#2a2d38', '#ffd23a'],
    ['Raposa do Deserto', '#e6b779', '#fff3dc', '#8a5a34', '#3a2a1a'],
    ['Raposa Dourada', '#f0a62a', '#fff6d8', '#7a4a14', '#5a3a20'],
    ['Raposa Mágica', '#a96bd8', '#f6e8ff', '#3a2a63', '#7af0ff'],
  ],
  draw: ({ g, c }) => {
    const [fur, wh, dk, eye] = c;
    g.sym = true;
    g.poly([[3.5, 13], [4.5, 1], [13.5, 9]], fur);
    g.poly([[6.3, 10.5], [6.6, 4.8], [10.7, 8.6]], dk);
    g.poly([[3.5, 9.5], [16, 13], [28.5, 9.5], [27.5, 18], [16, 30], [4.5, 18]], fur);
    g.poly([[4.5, 17], [10.5, 18], [16, 21.5], [21.5, 18], [27.5, 17], [16, 30]], wh);
    g.poly([[16, 11], [13.5, 15], [16, 18], [18.5, 15]], sh(fur, 1));
    g.ell(16, 29, 1.8, 1.4, dk, false);
    g.ell(10.5, 15.2, 2.3, 2, eye, false);
    g.ell(10.9, 15.2, 1, 1.7, DK, false);
    g.line(6.5, 13, 12.5, 14, dk, 1);
    g.dot(10, 14.5, '#fff');
  },
};

const owl: GenDef = {
  id: 'owl', title: 'Coruja', cat: 'animais', realOk: true,
  rows: [
    ['Coruja Marrom', '#8a5a34', '#f0d6a8', '#ffb627', '#f08a1c'],
    ['Coruja das Neves', '#f1f3f8', '#ffffff', '#ffd23a', '#2a2a35'],
    ['Coruja Azul', '#3d5fae', '#bfd6ff', '#ffe24a', '#ff9a2a'],
    ['Coruja Roxa', '#7a4ab0', '#e0c8ff', '#7affc0', '#ffb627'],
    ['Coruja Cinzenta', '#707a8c', '#dbe0ea', '#ffa500', '#e8a21a'],
    ['Coruja Dourada', '#d49a2a', '#fff0b8', '#45c2ff', '#8a4a1a'],
  ],
  draw: ({ g, c, d }) => {
    const [body, belly, eye, beak] = c;
    g.sym = true;
    g.poly([[6.5, 9], [5.5, 1.5], [13, 6]], sh(body, -1));
    g.ell(16, 18, 11, 12.5, body);
    g.ell(6.5, 20, 4, 8.5, sh(body, -1));
    g.ell(16, 22.5, 7, 8, belly);
    if (d >= 1) for (let y = 18; y < 29; y += 3) for (let x = 12; x < 21; x += 3) g.dot(x + ((y / 3) % 2) * 1.5 - 0.5, y, sh(belly, -1));
    g.ell(16, 13.5, 10, 6.5, sh(body, 1));
    g.ell(11.3, 13.5, 4.4, 4.4, '#ffffff');
    g.ell(11.5, 13.8, 2.5, 2.5, eye, false);
    g.ell(11.7, 13.9, 1.1, 1.3, DK, false);
    g.poly([[14.3, 15.5], [17.7, 15.5], [16, 20]], beak);
    g.rect(11, 29.5, 3, 1.8, beak);
    g.rect(18, 29.5, 3, 1.8, beak);
  },
};

const penguin: GenDef = {
  id: 'penguin', title: 'Pinguim', cat: 'animais',
  rows: [
    ['Pinguim Imperador', '#2a3550', '#fff3d0', '#ff9a2a', 'none', ''],
    ['Pinguim Azul', '#3b6fb6', '#d4ecff', '#ffb02a', 'none', ''],
    ['Pinguim de Cachecol', '#2c3243', '#ffffff', '#ff8a1c', 'scarf', '#e8344a'],
    ['Pinguim Natalino', '#2c3243', '#ffffff', '#ff8a1c', 'santa', '#e8232f'],
    ['Pinguim Rei', '#3a3a4a', '#fff8e0', '#ffa21c', 'crown', '#ffd23a'],
    ['Pinguim Rosa', '#d9619a', '#ffe3f0', '#ffd23a', 'scarf', '#6fd0ff'],
  ],
  draw: ({ g, c }) => {
    const [body, belly, beak, acc, ac] = c;
    g.sym = true;
    g.ell(16, 17, 10, 13.5, body);
    g.ell(16, 19.5, 6.8, 10.3, belly);
    g.ell(5, 19.5, 2.8, 7, sh(body, -1));
    g.ell(12.3, 10.8, 2.3, 2.5, '#ffffff', false);
    g.ell(12.7, 11.1, 1.1, 1.3, DK, false);
    g.ell(16, 29.5, 4, 1.8, beak);
    g.poly([[13.7, 13], [18.3, 13], [16, 16.8]], beak);
    if (acc === 'scarf') { g.rect(7, 15.4, 18, 2.8, ac); g.sym = false; g.rect(18, 16, 3.2, 7, sh(ac, -1)); g.sym = true; }
    if (acc === 'santa') {
      g.sym = false;
      g.poly([[8, 7], [24, 7], [17, 0.5], [22, 3]], ac); g.poly([[8, 7], [24, 7], [18, 1.5]], ac);
      g.rect(7, 6, 18, 2.4, '#ffffff'); g.ell(22.5, 2, 1.8, 1.8, '#fff'); g.sym = true;
    }
    if (acc === 'crown') {
      g.poly([[9.5, 6], [10.5, 1.5], [13, 4], [16, 0.5], [19, 4], [21.5, 1.5], [22.5, 6]], ac);
      g.dot(16, 4, '#e8344a');
    }
  },
};

const rabbit: GenDef = {
  id: 'rabbit', title: 'Coelho', cat: 'animais',
  rows: [
    ['Coelho Branco', '#f6f2f4', '#f7a8bb', '#c0305a', 'none', ''],
    ['Coelho Marrom', '#a8744a', '#e6b8a0', '#2a1a1a', 'none', ''],
    ['Coelho Cinza', '#9aa1b0', '#f0c2cf', '#2a2a35', 'none', ''],
    ['Coelho Rosa', '#f4a6c6', '#fff0f6', '#8a2a5a', 'none', ''],
    ['Coelho da Páscoa', '#f6f2f4', '#f7a8bb', '#3a7bd8', 'bow', '#e8344a'],
    ['Coelho Dourado', '#e8b868', '#fff2d8', '#4a2a10', 'bow', '#4a90e8'],
  ],
  draw: ({ g, c, d }) => {
    const [fur, inner, eye, acc, ac] = c;
    g.sym = true;
    g.ell(16, 30, 8, 4, fur);
    g.ell(11, 8, 3.4, 9, fur);
    g.ell(11, 8.8, 1.7, 6.5, inner);
    g.ell(16, 21, 10, 8.5, fur);
    g.ell(10.5, 24, 3.2, 2.6, sh(fur, 1), false);
    g.ell(10.8, 20.2, 1.6, 1.9, eye, false);
    g.dot(10.2, 19.5, '#fff');
    g.ell(16, 22.5, 1.8, 1.2, '#ee7f9e', false);
    g.line(16, 23.5, 16, 24.6, DK, 0.7);
    g.line(16, 24.6, 14.2, 25.4, DK, 0.7);
    g.rect(15, 25, 2, 2, '#ffffff');
    if (d >= 1) g.rect(15, 26.9, 2, 0.5, sh(fur, -2));
    if (acc === 'bow') { g.poly([[16, 29.5], [10.5, 27], [10.5, 32]], ac); g.dot(16, 29.5, sh(ac, -2)); }
  },
};

const bear: GenDef = {
  id: 'bear', title: 'Urso', cat: 'animais',
  rows: [
    ['Panda Gigante', '#fafafa', '#25222c', '#fafafa', 'panda'],
    ['Urso Pardo', '#9a6338', '#6b3f1f', '#e0b88a', 'bear'],
    ['Urso Polar', '#f2f6fb', '#c9d5e6', '#ffffff', 'polar'],
    ['Coala', '#a2a6b2', '#e8c8d2', '#c2c6d0', 'koala'],
    ['Urso Rosa', '#f2a0c0', '#c85a8a', '#ffd9e8', 'bear'],
    ['Panda Vermelho', '#d0602a', '#fff0e0', '#fff4e8', 'bear'],
  ],
  draw: ({ g, c }) => {
    const [fur, patch, muz, kind] = c;
    g.sym = true;
    if (kind === 'koala') {
      g.ell(5, 9, 5.5, 5.5, fur); g.ell(5, 9, 3.2, 3.2, patch);
    } else {
      g.ell(7, 7.2, 4, 4, kind === 'panda' ? patch : sh(fur, -1));
      if (kind !== 'panda') g.ell(7, 7.5, 2, 2, kind === 'bear' ? sh(fur, 1) : patch);
    }
    g.ell(16, 17.5, 12, 11, fur);
    if (kind === 'panda') g.ell(10.5, 15.5, 3, 3.9, patch, false);
    g.ell(16, 22, 5.3, 4, muz);
    if (kind === 'koala') g.ell(16, 19, 3, 4.2, '#2a2530');
    else g.ell(16, 19.8, 2.3, 1.6, DK, false);
    g.line(16, 21, 16, 23.6, DK, 0.8);
    g.line(16, 23.6, 13.7, 24.7, DK, 0.8);
    if (kind === 'panda') { g.ell(10.5, 15.5, 1.1, 1.3, '#fff', false); g.dot(10.5, 15.2, DK); }
    else g.ell(10.5, 15, 1.4, 1.6, DK, false);
    if (kind !== 'panda') g.dot(10, 14.3, '#fff');
    g.sym = false;
    g.rect(8, 28, 6, 2, fur); g.rect(18, 28, 6, 2, fur);
  },
};

const frog: GenDef = {
  id: 'frog', title: 'Sapo', cat: 'animais',
  rows: [
    ['Sapo Verde', '#4cb84a', '#d8f2a8', '#ffd23a', 'none'],
    ['Rã Tomate', '#e8502a', '#ffc58a', '#ffd23a', 'none'],
    ['Rã Azul', '#2e8ae0', '#bfe6ff', '#ffe24a', 'spots'],
    ['Rã Dourada', '#f0b82a', '#fff0b0', '#4a2a10', 'none'],
    ['Rã Roxa', '#8a5ad0', '#e6d4ff', '#7affa8', 'spots'],
    ['Sapo Príncipe', '#4cb84a', '#d8f2a8', '#ffd23a', 'crown'],
  ],
  draw: ({ g, c }) => {
    const [skin, belly, eye, ex] = c;
    g.sym = true;
    g.ell(5, 28, 4.2, 2.6, sh(skin, -1));
    g.ell(16, 22, 12.5, 8, skin);
    g.ell(16, 25.5, 8, 4.6, belly);
    g.ell(9.5, 11.5, 4.6, 4.6, skin);
    g.ell(9.5, 11.5, 3.2, 3.2, '#ffffff');
    g.ell(9.9, 11.8, 1.8, 1.9, eye, false);
    g.ell(10, 12, 0.9, 1.2, DK, false);
    g.line(6.5, 21, 11.5, 23.8, DK, 0.8);
    g.line(11.5, 23.8, 16, 23.8, DK, 0.8);
    g.ell(7, 22.5, 1.8, 1.3, '#ff9db0', false);
    g.dot(14, 17, sh(skin, -2)); 
    if (ex === 'spots') { g.over = true; g.ell(8, 21, 1.6, 1.4, sh(skin, -2), false); g.ell(12, 18.5, 1.4, 1.2, sh(skin, -2), false); g.ell(5.5, 24, 1.3, 1.1, sh(skin, -2), false); g.over = false; }
    if (ex === 'crown') {
      g.poly([[12, 8], [12.5, 3], [14.5, 5.5], [16, 2], [17.5, 5.5], [19.5, 3], [20, 8]], '#ffd23a');
      g.dot(16, 6.5, '#e8344a');
    }
  },
};

const butterfly: GenDef = {
  id: 'butterfly', title: 'Borboleta', cat: 'animais', realOk: true,
  rows: [
    ['Borboleta Monarca', '#f08a1c', '#ffc24a', '#2a1a18', '#2a1a18'],
    ['Borboleta Azul', '#2e8ae0', '#7ad0ff', '#14284a', '#1b1626'],
    ['Borboleta Rosa', '#f06aa8', '#ffc0dc', '#7a1a4a', '#3a1a30'],
    ['Borboleta Limão', '#f2d62a', '#fff6a0', '#6a5a10', '#2a2410'],
    ['Borboleta Roxa', '#8a52d8', '#d4b4ff', '#3a1a6a', '#1b1626'],
    ['Borboleta Esmeralda', '#2cc088', '#9af0c8', '#0f4a3a', '#10261f'],
  ],
  draw: ({ g, c, d }) => {
    const [w1, w2, edge, body] = c;
    g.sym = true;
    g.ell(8, 11, 7.8, 8.8, w1);
    g.ell(10.5, 22, 5.8, 6.4, w2);
    g.over = true;
    g.ring(8, 11, 5.6, 1.1, edge);
    g.ell(7, 9.5, 2.2, 2.6, w2, false);
    g.ell(9.5, 22.5, 2.2, 2.2, w1, false);
    if (d >= 1) { g.dot(3, 8, '#fff'); g.dot(5, 4.5, '#fff'); g.dot(5, 26, '#fff'); }
    g.over = false;
    g.line(16, 6, 12, 1.5, body, 0.8);
    g.ell(16, 17, 1.9, 10.5, body, false);
    g.ell(16, 7, 2, 2, body, false);
  },
};

const fish: GenDef = {
  id: 'fish', title: 'Peixe', cat: 'animais',
  rows: [
    ['Peixe Dourado', '#f08a1c', '#ffc66a', '#ff6a1a', 'none'],
    ['Peixe-Palhaço', '#ff7a1a', '#ffa855', '#ff5a10', '#ffffff'],
    ['Peixe Azul', '#2e7ae0', '#9ad0ff', '#1c4fb0', 'none'],
    ['Peixe Tropical', '#f2d62a', '#fff6a0', '#2e8ae0', '#2e8ae0'],
    ['Peixe Rosa', '#f06aa8', '#ffc0dc', '#c83a82', 'none'],
    ['Peixe Esmeralda', '#2cc088', '#b8f4d8', '#14886a', '#14886a'],
  ],
  draw: ({ g, c, d }) => {
    const [body, belly, fin, st] = c;
    g.poly([[23, 16], [30, 7], [29, 16], [30, 25]], fin);
    g.poly([[9, 9], [14, 2.5], [21, 6], [22, 11]], fin);
    g.poly([[11, 22], [16, 28], [20, 21]], fin);
    g.ell(15, 16, 11.5, 8.5, body);
    g.over = true;
    g.ell(14, 20, 9, 4.6, belly);
    if (st !== 'none') { g.rect(12, 6, 2.6, 20, st); g.rect(18, 6, 2.2, 20, st); }
    if (d >= 1) for (let y = 12; y < 21; y += 3) for (let x = 15; x < 24; x += 3) g.dot(x + ((y / 3) % 2) * 1.4, y, sh(body, -1));
    g.over = false;
    g.ell(13.5, 18, 3, 2, fin);
    g.ell(8, 14, 2.3, 2.3, '#ffffff', false);
    g.ell(8.3, 14.2, 1.1, 1.2, DK, false);
    g.line(4.5, 18, 6.5, 18.6, DK, 0.7);
  },
};

const bird: GenDef = {
  id: 'bird', title: 'Pássaro', cat: 'animais', realOk: true,
  rows: [
    ['Arara Azul', '#2f6ee0', '#ffd23a', '#1b3f9a', '#2a2a2a'],
    ['Cardeal', '#d9262c', '#e8594f', '#a31a20', '#f5a623'],
    ['Canário', '#ffd11a', '#fff2a0', '#e0a800', '#f08a1c'],
    ['Azulão', '#4aa3ff', '#f4f9ff', '#2b6fc9', '#f5a623'],
    ['Papagaio', '#3fbf4f', '#9be37a', '#1f8a38', '#ef4b3c'],
    ['Pardal', '#a6733f', '#e8d9bc', '#6d4a28', '#3d3a35'],
  ],
  draw: ({ g, c, d }) => {
    const [body, belly, wing, beak] = c;
    g.rect(1.5, 26, 29, 2.4, '#7a4a2a');
    if (d >= 1) g.rect(6, 28, 1.6, 2.2, '#5a8a3a');
    g.poly([[8, 15], [0.5, 23.5], [3, 25.5], [12, 21]], wing);
    g.ell(15, 17, 9, 8, body);
    g.ell(14.5, 20.5, 6.5, 4.8, belly);
    g.ell(21, 11, 6, 5.8, body);
    g.ell(12, 16.5, 6.4, 4.2, wing);
    g.ell(23, 10, 1.8, 1.8, '#ffffff', false);
    g.ell(23.3, 10.2, 0.9, 0.9, DK, false);
    g.poly([[26.3, 8.8], [31, 11.8], [26.3, 13.2]], beak);
    g.rect(13, 24, 1.2, 2.2, beak); g.rect(17, 24, 1.2, 2.2, beak);
  },
};

const ladybug: GenDef = {
  id: 'ladybug', title: 'Joaninha', cat: 'animais',
  rows: [
    ['Joaninha Vermelha', '#e0262c', '#1b1626', '#ffffff'],
    ['Joaninha Amarela', '#ffcf2a', '#3a2a10', '#fff6c0'],
    ['Joaninha Azul', '#3a8ae8', '#14284a', '#d4ecff'],
    ['Joaninha Rosa', '#f06aa8', '#4a1a38', '#ffe0ee'],
    ['Joaninha Laranja', '#f08a1c', '#3a1a10', '#ffe0b0'],
    ['Joaninha Verde', '#3fbf4f', '#10301a', '#d8f8c0'],
  ],
  draw: ({ g, c, d }) => {
    const [shell, spot, hi] = c;
    g.sym = true;
    if (d >= 0) { g.line(6, 11, 2, 8, spot, 1); g.line(5, 17, 1.5, 17, spot, 1); g.line(6, 23, 2.5, 26, spot, 1); }
    g.line(13, 4.5, 11, 1.5, spot, 0.8);
    g.ell(16, 18, 11, 11.5, shell);
    g.ell(16, 7, 6, 4.6, spot);
    g.ell(12.5, 7, 1.4, 1.4, hi, false);
    g.line(16, 8, 16, 29, spot, 0.9);
    g.ell(10.5, 14.5, 2.5, 2.5, spot, false);
    g.ell(8.5, 22, 2.1, 2.1, spot, false);
    g.ell(11.5, 25, 1.4, 1.4, spot, false);
    g.dot(8, 12, hi);
  },
};

export const animals: GenDef[] = [cat, dog, lion, wolf, fox, owl, penguin, rabbit, bear, frog, butterfly, fish, bird, ladybug];
