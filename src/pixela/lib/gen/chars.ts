import { GenDef, sh } from '../pix';

const DK = '#1b1626';

const robot: GenDef = {
  id: 'robot', title: 'Robô', cat: 'personagens',
  rows: [
    ['Robô Azul', '#5a8ae0', '#ffd23a', '#7af0ff', 'two'],
    ['Robô Vermelho', '#d8453a', '#ffd23a', '#ffe84a', 'one'],
    ['Robô Verde', '#4ab86a', '#ff8a2a', '#e8ffe0', 'two'],
    ['Robô Cinza', '#a8b0bc', '#e8344a', '#7af0ff', 'visor'],
    ['Robô Roxo', '#8a5ad8', '#7af0c0', '#ff6ac8', 'one'],
    ['Robô Dourado', '#e0b030', '#4a90e8', '#ffffff', 'visor'],
  ],
  draw: ({ g, c, d }) => {
    const [body, ac, eye, kind] = c;
    g.sym = true;
    g.rect(15.2, 2.5, 1.6, 4, '#9aa0b0'); g.ell(16, 2.4, 1.8, 1.8, ac, false);
    g.rect(4, 11, 3.4, 5.5, ac);
    g.slab(7, 6, 18, 14, body);
    g.rect(9.5, 9, 13, 7.5, '#1b2236');
    if (kind === 'two') { g.rect(11.5, 10.5, 3.2, 3.4, eye); g.rect(13.5, 15, 5, 0.9, eye); }
    if (kind === 'one') { g.ell(16, 12.6, 3.2, 3.2, eye, false); g.dot(15, 11.5, '#fff'); }
    if (kind === 'visor') { g.rect(11, 11, 10, 2.2, eye); g.rect(13, 15, 6, 0.9, ac); }
    g.slab(9, 21, 14, 8, body);
    g.rect(12.5, 23, 7, 3.2, '#1b2236');
    g.dot(13.5, 24, ac); g.dot(15.5, 24, eye); g.dot(17.5, 24, ac);
    g.rect(3.8, 21.5, 4, 7, sh(body, -1)); g.rect(3.5, 28, 4.5, 1.8, ac);
    g.rect(9.5, 29, 5, 2.4, ac);
    if (d >= 1) { g.dot(8, 7, sh(body, 2)); g.dot(24, 7, sh(body, -1)); }
  },
};

const knight: GenDef = {
  id: 'knight', title: 'Guerreiro', cat: 'personagens', realOk: true,
  rows: [
    ['Cavaleiro Real', '#9aa6bd', '#e8344a', '#7af0ff', 'plume'],
    ['Guerreiro Viking', '#b0b8c8', '#f4ecd8', '#ff7a2a', 'horns'],
    ['Gladiador Espartano', '#c8a43a', '#e8344a', '#ffffff', 'crest'],
    ['Guerreiro Sombrio', '#3a3946', '#ff3a3a', '#ff3a3a', 'spike'],
    ['Cavaleiro Dourado', '#f0c040', '#ffffff', '#4ad0ff', 'wings'],
    ['Paladino Azul', '#6a8ad0', '#ffd23a', '#ffffff', 'plume'],
  ],
  draw: ({ g, c, d }) => {
    const [ar, ex, eye, kind] = c;
    g.sym = true;
    if (kind === 'horns') { g.poly([[7, 12], [1.5, 3], [4, 14]], ex); g.poly([[7.5, 12.5], [3, 6], [5.5, 14]], sh(ex, -1)); }
    if (kind === 'wings') { g.poly([[7, 14], [0.5, 4], [2.5, 8], [1, 11], [4, 12], [3.5, 16]], ex); }
    if (kind === 'plume') g.poly([[13, 6], [16, 0.5], [24, 1], [29, 8], [22, 5.5]], ex);
    if (kind === 'crest') { g.poly([[13, 6], [14, 1], [18, 1], [19, 6]], ex); g.rect(10, 5, 12, 2, ex); }
    if (kind === 'spike') g.poly([[13, 6], [16, 0], [19, 6]], ex);
    g.poly([[6, 15], [7, 8], [16, 5], [25, 8], [26, 15], [25, 27], [20, 31], [12, 31], [7, 27]], ar);
    g.over = true;
    g.rect(6, 14, 3, 12, sh(ar, 1)); g.rect(23.5, 14, 3, 12, sh(ar, -1));
    g.rect(15, 6, 2, 6, sh(ar, 1));
    g.over = false;
    g.rect(8, 13.5, 16, 3.4, DK);
    g.rect(15, 16, 2, 12, DK);
    g.rect(9.5, 14.2, 4.4, 1.8, eye);
    for (let y = 19; y < 28; y += 2.6) { g.dot(11, y, DK); g.dot(12.6, y, DK); g.dot(8.6, y, DK); }
    if (d >= 1) g.ring(16, 18, 9.8, 0.8, sh(ar, -2));
  },
};

const monster: GenDef = {
  id: 'monster', title: 'Monstrinho', cat: 'personagens',
  rows: [
    ['Monstro Roxo', '#8a5ad8', '#d8c0ff', '2', '#f4ecd8'],
    ['Monstro Ciclope Verde', '#4ab86a', '#bfeea8', '1', '#f4ecd8'],
    ['Monstro Laranja', '#f08a1c', '#ffd6a0', '2', '#7a3a1a'],
    ['Monstro de Três Olhos', '#3a8ae8', '#bfe0ff', '3', '#ffd23a'],
    ['Monstro Rosa', '#f06aa8', '#ffd0e4', '1', '#8a2a5a'],
    ['Monstro Vermelho', '#d8342a', '#ffb0a0', '3', '#2a1a1a'],
  ],
  draw: ({ g, c, d }) => {
    const [body, belly, eyes, horn] = c;
    g.sym = true;
    g.poly([[8.5, 10], [5.5, 1.5], [13, 7.5]], horn);
    g.ell(16, 19, 12.5, 11, body);
    g.ell(16, 24, 7.5, 5.5, belly);
    g.ell(3.8, 22, 3, 3, body); g.ell(9.5, 30.2, 4, 2, sh(body, -1));
    const e = (x: number, y: number, r: number) => { g.ell(x, y, r, r * 1.05, '#ffffff', false); g.ell(x + r * 0.2, y + r * 0.1, r * 0.5, r * 0.55, DK, false); };
    if (eyes === '1') e(16, 13.5, 5.2);
    if (eyes === '2') e(11, 13, 3.6);
    if (eyes === '3') { e(16, 11.5, 3.8); e(8.5, 15, 2.6); }
    g.rect(11, 20, 10, 2.4, '#2a1020');
    g.rect(11.8, 20, 1.6, 1.3, '#fff'); g.rect(17.8, 20, 1.6, 1.3, '#fff');
    g.rect(14.5, 21.4, 3, 1, '#ff7a93');
    if (d >= 1) { g.dot(6, 17, sh(body, -2)); g.dot(8, 25, sh(body, 2)); }
  },
};

const ghost: GenDef = {
  id: 'ghost', title: 'Fantasminha', cat: 'personagens',
  rows: [
    ['Fantasma Branco', '#f2f4ff', '#ffa0b8', 'none', ''],
    ['Fantasma Azul', '#9ad0ff', '#ff9ac0', 'hat', '#2a2a40'],
    ['Fantasma Rosa', '#ffb0d0', '#ff7a9a', 'bow', '#6ab0ff'],
    ['Fantasma Verde', '#a8f0b8', '#ff9ab0', 'none', ''],
    ['Fantasma Roxo', '#c8a8ff', '#ff9ad0', 'crown', '#ffd23a'],
    ['Fantasma Amarelo', '#fff0a0', '#ff9a8a', 'hat', '#8a2a2a'],
  ],
  draw: ({ g, c, d }) => {
    const [body, blush, acc, ac] = c;
    g.sym = true;
    g.ell(16, 14, 11.5, 11.5, body);
    g.cyl(4.5, 14, 23, 12, body);
    [7.5, 16].forEach((x, i) => g.ell(x, 26.5, 3.8, 3.4, body, true, i ? 0 : 0));
    g.ell(3.2, 19, 2.4, 3.2, sh(body, -1));
    g.ell(11.5, 13.5, 2, 3, DK, false); g.dot(10.8, 12, '#fff');
    g.ell(16, 19.5, 1.8, 2.2, DK, false);
    g.ell(7.6, 18, 2.2, 1.3, blush, false);
    if (acc === 'hat') { g.rect(10, 0.5, 12, 6, ac); g.rect(7.5, 5.5, 17, 2, ac); g.rect(10, 4, 12, 1.4, '#e8344a'); }
    if (acc === 'bow') { g.sym = false; g.poly([[16, 4.5], [9, 1.5], [9, 7.5]], ac); g.poly([[16, 4.5], [23, 1.5], [23, 7.5]], ac); g.dot(16, 4.5, sh(ac, -2)); g.sym = true; }
    if (acc === 'crown') { g.poly([[10, 5], [10.5, 0.5], [13, 3], [16, 0], [19, 3], [21.5, 0.5], [22, 5]], ac); }
    if (d >= 1) g.dot(9, 8, '#ffffff');
  },
};

const alien: GenDef = {
  id: 'alien', title: 'Alienígena', cat: 'personagens',
  rows: [
    ['Alienígena Verde', '#7ad05a', '#1b1626', '#ffe84a'],
    ['Alienígena Roxo', '#a46ad8', '#1b1626', '#7af0ff'],
    ['Alienígena Azul', '#4ab0f0', '#14284a', '#ff6ac8'],
    ['Alienígena Rosa', '#f08ac0', '#3a1030', '#ffe84a'],
    ['Alienígena Laranja', '#f0a040', '#2a1a10', '#7af0ff'],
    ['Alienígena Cinzento', '#c0c8d4', '#10131c', '#ff4a4a'],
  ],
  draw: ({ g, c, d }) => {
    const [skin, eye, ant] = c;
    g.sym = true;
    g.line(11, 5, 7.5, 1.5, skin, 1); g.ell(7.5, 1.8, 1.8, 1.8, ant, false);
    g.ell(16, 13, 12.5, 11.5, skin);
    g.poly([[5, 16], [27, 16], [21, 30], [11, 30]], skin);
    g.poly([[6, 10.5], [14, 13.5], [12.5, 19.5], [8, 17.5]], eye);
    g.dot(10.5, 14.2, '#ffffff'); g.dot(9.2, 15.5, '#ffffff');
    g.dot(15, 22.5, sh(skin, -2)); 
    g.line(13.5, 25, 18.5, 25, sh(skin, -2), 0.8);
    if (d >= 1) { g.dot(8, 7, sh(skin, 2)); g.dot(10, 6, sh(skin, 2)); }
  },
};

const wizard: GenDef = {
  id: 'wizard', title: 'Mago', cat: 'personagens', realOk: false,
  rows: [
    ['Mago Azul', '#3a5ad0', '#4a3aa0', '#f4f4f8', '#ffd23a'],
    ['Mago Vermelho', '#d8342a', '#8a1a2a', '#e0e0e8', '#ffd23a'],
    ['Mago Roxo', '#8a4ad0', '#4a2a8a', '#d8d8f0', '#7af0ff'],
    ['Mago Verde', '#2a9a5a', '#1a5a3a', '#c8a878', '#fff27a'],
    ['Mago Negro', '#2a2a3a', '#14141e', '#9a9aa8', '#ff5a5a'],
    ['Mago Dourado', '#e0a830', '#8a5a1a', '#fff4e0', '#4ad0ff'],
  ],
  draw: ({ g, c, d }) => {
    const [hat, robe, beard, star] = c;
    g.sym = true;
    g.ell(16, 31, 14, 3.4, robe);
    g.poly([[16, 0.5], [8.5, 14], [23.5, 14]], hat);
    g.poly([[16, 0.5], [23.5, 14], [16, 14]], hat, -1);
    g.ell(16, 14, 12.5, 2.6, hat);
    g.rect(9.5, 11, 13, 1.6, sh(hat, -2));
    g.ell(16, 7.5, 1.6, 1.6, star, false); g.dot(13, 11, star);
    g.ell(16, 19.5, 6.4, 5.6, '#f2c9a0');
    g.poly([[9.5, 20], [22.5, 20], [20, 31], [16, 28.5], [12, 31]], beard);
    g.ell(13, 22.3, 2.6, 1.3, beard);
    g.ell(16, 20.8, 1.5, 1.3, '#e8a88a');
    g.ell(12.6, 18, 1.1, 1.3, DK, false);
    g.line(9, 16.5, 12.5, 16.8, beard, 1.1);
    if (d >= 1) g.dot(15, 29, sh(beard, -2));
  },
};

const skull: GenDef = {
  id: 'skull', title: 'Caveira', cat: 'personagens',
  rows: [
    ['Caveira Clássica', '#f2ecd8', '#ff4a4a', 'none'],
    ['Caveira Pirata', '#f2ecd8', '#ffd23a', 'bandana'],
    ['Caveira Real', '#f6efdc', '#a8ff7a', 'crown'],
    ['Caveira de Gelo', '#cfeaff', '#4ad0ff', 'none'],
    ['Caveira Neon', '#e8dcff', '#ff4aff', 'none'],
    ['Caveira de Fogo', '#f2ecd8', '#ff9a2a', 'flames'],
  ],
  draw: ({ g, c, d }) => {
    const [bone, glow, ex] = c;
    g.sym = true;
    if (ex === 'flames') { g.poly([[6, 9], [4, 1], [10, 6], [13, 0], [16, 5]], '#ff7a1a'); g.poly([[8, 9], [7, 4], [11, 7]], '#ffd23a'); }
    g.ell(16, 13.5, 12, 11.5, bone);
    g.rect(9, 20, 14, 9, bone);
    g.ell(16, 28.5, 7, 2.2, bone);
    g.ell(10.8, 14.5, 3.6, 4, DK, false);
    g.ell(10.8, 15, 1.5, 1.7, glow, false);
    g.poly([[14.3, 20.5], [17.7, 20.5], [16, 17.5]], DK);
    for (let x = 12; x < 17; x += 2.4) g.rect(x, 24, 0.9, 5, sh(bone, -3));
    g.rect(9.5, 24, 13, 0.9, sh(bone, -3));
    if (ex === 'bandana') { g.rect(4.5, 6.5, 23, 3.4, '#e8344a'); g.sym = false; g.poly([[26, 8], [31, 5.5], [30.5, 11]], '#e8344a'); g.rect(8, 7.2, 1.2, 1.2, '#fff'); g.rect(15, 7.2, 1.2, 1.2, '#fff'); g.rect(21, 7.2, 1.2, 1.2, '#fff'); g.sym = true; }
    if (ex === 'crown') g.poly([[8, 5], [8.5, 0.5], [12, 3.5], [16, 0], [20, 3.5], [23.5, 0.5], [24, 5]], '#ffd23a');
    if (d >= 1) g.line(19, 6, 17, 10, sh(bone, -3), 0.7);
  },
};

export const chars: GenDef[] = [robot, knight, monster, ghost, alien, wizard, skull];
