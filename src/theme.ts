export interface Theme {
  id: string;
  name: string;
  isAnimated?: boolean;
  animatedClass?: string;
  colors: {
    bgApp: string;
    bgSurface: string;
    bgPanel: string;
    bgElement: string;
    borderSubtle: string;
    borderStrong: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    accentColor: string;
  };
}

export const themes: Theme[] = [
  // ==========================================
  // ✦ CORES GRATUITAS (OFICINA PIXEL ART RÚSTICA)
  // ==========================================
  {
    id: 'clean-dark',
    name: 'Taberna Rústica',
    colors: {
      bgApp: '#140e0a',
      bgSurface: '#1d140e',
      bgPanel: '#281c14',
      bgElement: '#38271c',
      borderSubtle: '#523927',
      borderStrong: '#8b5a2b',
      textPrimary: '#f6ead3',
      textSecondary: '#d8c29d',
      textMuted: '#9c8262',
      accentColor: '#c9721c',
    },
  },
  {
    id: 'nord-slate',
    name: 'Ferro & Carvalho',
    colors: {
      bgApp: '#131110',
      bgSurface: '#1d1917',
      bgPanel: '#28221e',
      bgElement: '#362e28',
      borderSubtle: '#4d4138',
      borderStrong: '#7a6350',
      textPrimary: '#f2eadf',
      textSecondary: '#cbbba8',
      textMuted: '#8f7d6a',
      accentColor: '#b36b3c',
    },
  },
  {
    id: 'marfim-paper',
    name: 'Pergaminho Quente',
    colors: {
      bgApp: '#f3efe6',
      bgSurface: '#e8e2d3',
      bgPanel: '#fbf8f1',
      bgElement: '#ddd5c3',
      borderSubtle: '#cfc5b0',
      borderStrong: '#b5a890',
      textPrimary: '#231f1a',
      textSecondary: '#4d453b',
      textMuted: '#7d7263',
      accentColor: '#d97706',
    },
  },
  {
    id: 'emerald-dark',
    name: 'Bosque Rústico',
    colors: {
      bgApp: '#0d140f',
      bgSurface: '#142018',
      bgPanel: '#1c2b21',
      bgElement: '#263a2c',
      borderSubtle: '#35513d',
      borderStrong: '#5b825b',
      textPrimary: '#eef6ea',
      textSecondary: '#c3d9be',
      textMuted: '#839e82',
      accentColor: '#5c9a57',
    },
  },
  {
    id: 'sapphire-dark',
    name: 'Ardósia Noturna',
    colors: {
      bgApp: '#0e131a',
      bgSurface: '#161e29',
      bgPanel: '#1e2938',
      bgElement: '#29374a',
      borderSubtle: '#384b63',
      borderStrong: '#5b7699',
      textPrimary: '#edf3fa',
      textSecondary: '#c2d1e5',
      textMuted: '#8296b0',
      accentColor: '#5685b8',
    },
  },
  {
    id: 'violet-studio',
    name: 'Alquimia Antiga',
    colors: {
      bgApp: '#15101a',
      bgSurface: '#1f1826',
      bgPanel: '#292033',
      bgElement: '#372b45',
      borderSubtle: '#4c3c5e',
      borderStrong: '#755c8f',
      textPrimary: '#f4eefc',
      textSecondary: '#d4c5e8',
      textMuted: '#9987b0',
      accentColor: '#8d66b3',
    },
  },
  {
    id: 'burgundy-dark',
    name: 'Vinho & Couro',
    colors: {
      bgApp: '#170d0f',
      bgSurface: '#241417',
      bgPanel: '#301c1f',
      bgElement: '#40262a',
      borderSubtle: '#59343a',
      borderStrong: '#874f57',
      textPrimary: '#faecee',
      textSecondary: '#e3c1c6',
      textMuted: '#a87d84',
      accentColor: '#b85050',
    },
  },
  {
    id: 'clean-light',
    name: 'Papel Claro',
    colors: {
      bgApp: '#eef2f7',
      bgSurface: '#e2e8f0',
      bgPanel: '#ffffff',
      bgElement: '#d8e1ec',
      borderSubtle: '#cbd5e1',
      borderStrong: '#94a3b8',
      textPrimary: '#0f172a',
      textSecondary: '#334155',
      textMuted: '#64748b',
      accentColor: '#2563eb',
    },
  },

  // ==========================================
  // 👑 CORES PRO (ANIMADAS & CINEMÁTICAS)
  // ==========================================
  {
    id: 'pro-purple-eclipse',
    name: 'Eclipse Roxo 🌌',
    isAnimated: true,
    animatedClass: 'theme-anim-purple-eclipse',
    colors: {
      bgApp: '#0c0714',
      bgSurface: '#160d26',
      bgPanel: '#211338',
      bgElement: '#2e1b4d',
      borderSubtle: '#3c2363',
      borderStrong: '#7c3aed',
      textPrimary: '#ffffff',
      textSecondary: '#ddd6fe',
      textMuted: '#a78bfa',
      accentColor: '#a855f7',
    },
  },
  {
    id: 'pro-aurora-borealis',
    name: 'Aurora Boreal ✨',
    isAnimated: true,
    animatedClass: 'theme-anim-aurora',
    colors: {
      bgApp: '#061316',
      bgSurface: '#0b2226',
      bgPanel: '#103136',
      bgElement: '#18474e',
      borderSubtle: '#1e5861',
      borderStrong: '#2dd4bf',
      textPrimary: '#f0fdf4',
      textSecondary: '#99f6e4',
      textMuted: '#5eead4',
      accentColor: '#14b8a6',
    },
  },
  {
    id: 'pro-cyber-pulse',
    name: 'Pulso Cyberpunk ⚡',
    isAnimated: true,
    animatedClass: 'theme-anim-cyber-pulse',
    colors: {
      bgApp: '#110619',
      bgSurface: '#1e0b2b',
      bgPanel: '#2b0f3e',
      bgElement: '#3d1557',
      borderSubtle: '#4d1a6e',
      borderStrong: '#f43f5e',
      textPrimary: '#ffffff',
      textSecondary: '#fbcfe8',
      textMuted: '#f472b6',
      accentColor: '#22d3ee',
    },
  },
  {
    id: 'pro-cosmic-nebula',
    name: 'Neblina Cósmica 🪐',
    isAnimated: true,
    animatedClass: 'theme-anim-cosmic-nebula',
    colors: {
      bgApp: '#0a0a1a',
      bgSurface: '#13132e',
      bgPanel: '#1c1c42',
      bgElement: '#27275c',
      borderSubtle: '#323275',
      borderStrong: '#818cf8',
      textPrimary: '#f5f3ff',
      textSecondary: '#c7d2fe',
      textMuted: '#a5b4fc',
      accentColor: '#6366f1',
    },
  },
  {
    id: 'pro-dragon-fire',
    name: 'Chama Dracônica 🔥',
    isAnimated: true,
    animatedClass: 'theme-anim-dragon-fire',
    colors: {
      bgApp: '#160706',
      bgSurface: '#260c0a',
      bgPanel: '#38120e',
      bgElement: '#4f1914',
      borderSubtle: '#61201a',
      borderStrong: '#f97316',
      textPrimary: '#fff7ed',
      textSecondary: '#ffedd5',
      textMuted: '#fdba74',
      accentColor: '#f97316',
    },
  },
  {
    id: 'pro-ocean-abyss',
    name: 'Abismo Oceânico 🌊',
    isAnimated: true,
    animatedClass: 'theme-anim-ocean-abyss',
    colors: {
      bgApp: '#05121c',
      bgSurface: '#092030',
      bgPanel: '#0e2e45',
      bgElement: '#144061',
      borderSubtle: '#184e75',
      borderStrong: '#38bdf8',
      textPrimary: '#f0f9ff',
      textSecondary: '#bae6fd',
      textMuted: '#7dd3fc',
      accentColor: '#0ea5e9',
    },
  },
  {
    id: 'pro-royal-gold',
    name: 'Ouro Imperador 👑',
    isAnimated: true,
    animatedClass: 'theme-anim-royal-gold',
    colors: {
      bgApp: '#141005',
      bgSurface: '#241c09',
      bgPanel: '#33280d',
      bgElement: '#473812',
      borderSubtle: '#594617',
      borderStrong: '#fbbf24',
      textPrimary: '#fffbeb',
      textSecondary: '#fef3c7',
      textMuted: '#fde68a',
      accentColor: '#f59e0b',
    },
  },
  {
    id: 'pro-matrix-flow',
    name: 'Fluxo Matriz 🧬',
    isAnimated: true,
    animatedClass: 'theme-anim-matrix-flow',
    colors: {
      bgApp: '#041208',
      bgSurface: '#07210e',
      bgPanel: '#0b3015',
      bgElement: '#10451e',
      borderSubtle: '#145726',
      borderStrong: '#22c55e',
      textPrimary: '#f0fdf4',
      textSecondary: '#bbf7d0',
      textMuted: '#86efac',
      accentColor: '#22c55e',
    },
  },
];

export const FREE_THEME_IDS: ReadonlySet<string> = new Set([
  'clean-dark',
  'nord-slate',
  'marfim-paper',
  'emerald-dark',
  'sapphire-dark',
  'violet-studio',
  'burgundy-dark',
  'clean-light',
]);

export function applyTheme(theme: Theme) {
  const root = document.documentElement;
  const body = document.body;

  // Set CSS Variables
  root.style.setProperty('--bg-app', theme.colors.bgApp);
  root.style.setProperty('--bg-surface', theme.colors.bgSurface);
  root.style.setProperty('--bg-panel', theme.colors.bgPanel);
  root.style.setProperty('--bg-element', theme.colors.bgElement);
  root.style.setProperty('--border-subtle', theme.colors.borderSubtle);
  root.style.setProperty('--border-strong', theme.colors.borderStrong);
  root.style.setProperty('--text-primary', theme.colors.textPrimary);
  root.style.setProperty('--text-secondary', theme.colors.textSecondary);
  root.style.setProperty('--text-muted', theme.colors.textMuted);
  root.style.setProperty('--accent-color', theme.colors.accentColor);

  root.setAttribute('data-theme-id', theme.id);

  // Remove existing animated theme classes
  const animClasses = [
    'theme-anim-purple-eclipse',
    'theme-anim-aurora',
    'theme-anim-cyber-pulse',
    'theme-anim-cosmic-nebula',
    'theme-anim-dragon-fire',
    'theme-anim-ocean-abyss',
    'theme-anim-royal-gold',
    'theme-anim-matrix-flow',
  ];
  animClasses.forEach((c) => body.classList.remove(c));

  // Add animated class if PRO theme
  if (theme.isAnimated && theme.animatedClass) {
    body.classList.add(theme.animatedClass);
  }
}
