import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2, Plus, Download, Palette, Settings, HelpCircle, X, PlayCircle, BookOpen, Pencil, Layers as LayersIcon, Film, Play, Copy, Sun, Check, Star, Image as ImageIcon, FileImage, User, Home, LogOut, Shield, Award, Mail, Lock, Eye, EyeOff, ChevronRight, Share2, RefreshCw, ArrowRight, Send, ArrowLeft, Instagram, MessageSquare, ExternalLink, Sparkles, ZoomIn, Search, Box } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { Toast } from '@capacitor/toast';
import GIF from 'gif.js';
import { sound } from './sound';
import { ProjectConfig } from './types';
import { themes, applyTheme } from './theme';
import type { Theme } from './theme';
import { generateId, getAvatarFallback } from './utils';


import { CONFIG } from './config';
import OnboardingTutorial from './components/OnboardingTutorial';
import { DrawingTipsModal } from './components/DrawingTipsModal';
import { PixelaModal } from './pixela/PixelaModal';
import { VoxelStudioModal } from './voxel3d/VoxelStudioModal';
import { VoxelPreviewStage, type VoxelPresetKey } from './voxel3d/VoxelPreviewStage';
import { getAll as getPixelaDrawings, DIFF_LABEL as PIXELA_DIFF_LABEL } from './pixela/lib/catalog';
import { Thumb as PixelaThumb } from './pixela/components/ui';
import { authService } from './services/authService';


export interface SavedAccountItem {
  email: string;
  password?: string;
  display_name: string;
  avatar_url?: string | null;
  is_pro: boolean;
  pro_plan?: string;
  last_login: number;
}

export default function StartMenu({ onStart }: { onStart: (config: ProjectConfig, isPro: boolean, userName: string) => void }) {
  const [name, setName] = useState('My Pixel Art');
  const [size, setSize] = useState(16);
  const [customWidth, setCustomWidth] = useState(16);
  const [customHeight, setCustomHeight] = useState(16);
  const [isCustom, setIsCustom] = useState(false);
  const [savedProjects, setSavedProjects] = useState<ProjectConfig[]>([]);
  const [trashedProjects, setTrashedProjects] = useState<(ProjectConfig & { deletedAt: number })[]>(() => {
    try {
      const raw = localStorage.getItem('dragonart_project_trash');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [showProjectTrash, setShowProjectTrash] = useState(false);
  const [showProjectTrashTip, setShowProjectTrashTip] = useState(false);

  const persistTrash = (items: (ProjectConfig & { deletedAt: number })[]) => {
    const prevLen = trashedProjects.length;
    setTrashedProjects(items);
    if (items.length > prevLen && !localStorage.getItem('dragonart_trash_tip_start_seen')) {
      localStorage.setItem('dragonart_trash_tip_start_seen', '1');
      setShowProjectTrashTip(true);
    }
    try {
      localStorage.setItem('dragonart_project_trash', JSON.stringify(items.slice(0, 30)));
    } catch {}
  };
  const [activeTab, setActiveTab] = useState<'home' | 'profile'>('home');
  const [selectedProjects, setSelectedProjects] = useState<string[]>([]);
  const [profileName, setProfileName] = useState(() => localStorage.getItem('pixel_profile_name') || 'Artista Pixel');
  const [profileImage, setProfileImage] = useState<string | null>(() => localStorage.getItem('pixel_profile_image') || null);
  const [showPaintingsModal, setShowPaintingsModal] = useState(false);
  const [showVoxelStudio, setShowVoxelStudio] = useState(false);
  const [voxelPreset, setVoxelPreset] = useState<VoxelPresetKey>('warrior');
  const [selectedPaintingId, setSelectedPaintingId] = useState<string | null>(null);
  const [paintingPreviewIdx, setPaintingPreviewIdx] = useState(0);
  const pixelaAll = React.useMemo(() => getPixelaDrawings(), []);
  const pixelaShowcase = React.useMemo(() => pixelaAll.slice(0, 28), [pixelaAll]);

  useEffect(() => {
    if (activeTab !== 'home' || pixelaShowcase.length === 0) return;
    const timer = setInterval(() => {
      setPaintingPreviewIdx((prev) => (prev + 1) % pixelaShowcase.length);
    }, 2200);
    return () => clearInterval(timer);
  }, [activeTab, pixelaShowcase.length]);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordChangeSuccess, setPasswordChangeSuccess] = useState<string | null>(null);
  const [passwordChangeError, setPasswordChangeError] = useState<string | null>(null);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Supabase Auth State & Gerenciador de 10 Contas
  const [savedAccounts, setSavedAccounts] = useState<SavedAccountItem[]>(() => {
    try {
      const saved = localStorage.getItem('pixel_saved_accounts');
      return saved ? JSON.parse(saved) : [];
    } catch (_) {
      return [];
    }
  });
  const [revealedPasswordEmail, setRevealedPasswordEmail] = useState<string | null>(null);
  const [showSavedAccountsList, setShowSavedAccountsList] = useState(false);

  const saveAccountToMultiList = (account: SavedAccountItem) => {
    setSavedAccounts(prev => {
      const filtered = prev.filter(acc => acc.email.toLowerCase() !== account.email.toLowerCase());
      const updated = [account, ...filtered].slice(0, 10);
      localStorage.setItem('pixel_saved_accounts', JSON.stringify(updated));
      return updated;
    });
  };

  const handleRevealPasswordWithBiometrics = async (account: SavedAccountItem) => {
    try {
      if (window.PublicKeyCredential && PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable) {
        const isAvailable = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
        if (isAvailable) {
          const challenge = new Uint8Array(32);
          window.crypto.getRandomValues(challenge);
          await navigator.credentials.get({
            publicKey: {
              challenge,
              timeout: 60000,
              userVerification: 'required'
            }
          }).catch(() => {});
        }
      }
      setRevealedPasswordEmail(prev => prev === account.email ? null : account.email);
    } catch (_) {
      setRevealedPasswordEmail(prev => prev === account.email ? null : account.email);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    sound.playClick();
    setPasswordChangeSuccess(null);
    setPasswordChangeError(null);

    if (!newPassword || newPassword.length < 6) {
      setPasswordChangeError('A nova senha deve ter no mínimo 6 caracteres.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordChangeError('As senhas não coincidem.');
      return;
    }

    setIsChangingPassword(true);
    try {
      await authService.updatePassword(newPassword);
      
      const currentEmail = session?.user?.email || localStorage.getItem('pixel_user_email') || '';
      setSavedAccounts(prev => {
        const updated = prev.map(acc => {
          if (acc.email.toLowerCase() === currentEmail.toLowerCase()) {
            return { ...acc, password: newPassword };
          }
          return acc;
        });
        localStorage.setItem('pixel_saved_accounts', JSON.stringify(updated));
        return updated;
      });

      setPasswordChangeSuccess('Senha alterada e salva no banco de dados! 🔒✨');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setPasswordChangeError(err.message || 'Erro ao alterar a senha.');
    } finally {
      setIsChangingPassword(false);
    }
  };

  const [session, setSession] = useState<any | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register'>(() => {
    try {
      const saved = localStorage.getItem('pixel_saved_accounts');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) && parsed.length > 0 ? 'login' : 'register';
    } catch {
      return 'register';
    }
  });
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [registerName, setRegisterName] = useState('');
  const [experienceLevel, setExperienceLevel] = useState<'iniciante' | 'intermediario' | 'avancado' | 'mestre'>('iniciante');
  const [selectedBadge, setSelectedBadge] = useState('leaf');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);  
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const isPro = true; // App 100% Gratuito (Free)
  const [previewTheme, setPreviewTheme] = useState<Theme | null>(null);
  const [projectGridSize, setProjectGridSize] = useState(() => {
    const saved = localStorage.getItem('pixel_grid_size');
    return saved ? parseInt(saved, 10) : 3;
  });

  useEffect(() => {
    localStorage.setItem('pixel_grid_size', projectGridSize.toString());
  }, [projectGridSize]);
  const carouselImages = [
    { url: '/arts/dragon_art_1.jpg', title: 'Gatinhos ao Sol' },
    { url: '/arts/dragon_art_2.jpg', title: 'Riacho Místico 2K' },
    { url: '/arts/dragon_art_3.jpg', title: 'Guerreiro na Planície' },
    { url: '/arts/dragon_art_4.jpg', title: 'Guardião das Ruínas' },
    { url: '/63b2de4429b84bb6e1cc632f2b8b9361.webp', title: 'Cyber Dragon' },
    { url: '/d8395ee034cea71454588d9427dfcbcd.gif', title: 'Cenário Animado' },
    { url: '/e4278f35dfc32b3970459ea2e25e066e.gif', title: 'Mundo Retrô' },
    { url: '/eac26181f6a03a98c7828992be7e346a.gif', title: 'Universo Pixel' }
  ];
  
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const isLongPress = useRef(false);

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [projectSearch, setProjectSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState<'all' | 'animated' | 'static'>('all');
  const [renamingProject, setRenamingProject] = useState<{ id: string; name: string } | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showTutorials, setShowTutorials] = useState(false);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);




  const defaultShortcuts: Record<string, string> = {
    pencil: 'p', eraser: 'e', fill: 'g', picker: 'i',
    shape: 'u', select: 'm', hand: 'h', text: 't',
    undo: 'z', redo: 'y', grid: 'k', play: ' ',
    clear: 'delete', sound: 's',
    zoomIn: '=', zoomOut: '-', resetView: '0',
    save: 'ctrl+s', newFrame: 'n',
  };

  const shortcutLabels: Record<string, string> = {
    pencil: 'Lápis', eraser: 'Borracha', fill: 'Balde', picker: 'Conta-gotas',
    shape: 'Formas', select: 'Seleção', hand: 'Mover (Mão)', text: 'Texto',
    undo: 'Desfazer (Ctrl+)', redo: 'Refazer (Ctrl+)', grid: 'Malha', play: 'Animação',
    clear: 'Limpar Camada', sound: 'Mutar/Desmutar Som',
    zoomIn: 'Zoom +', zoomOut: 'Zoom -', resetView: 'Resetar Zoom',
    save: 'Salvar Projeto', newFrame: 'Novo Frame',
  };

  const shortcutCategories = [
    { name: 'Ferramentas', keys: ['pencil', 'eraser', 'fill', 'picker', 'shape', 'select', 'hand', 'text'] },
    { name: 'Edição', keys: ['undo', 'redo', 'clear', 'newFrame'] },
    { name: 'Visualização', keys: ['grid', 'play', 'zoomIn', 'zoomOut', 'resetView'] },
    { name: 'Sistema', keys: ['save', 'sound'] },
  ];

  const [shortcuts, setShortcuts] = useState<Record<string, string>>(() => {
    const saved = localStorage.getItem('pixel_shortcuts');
    const parsed = saved ? JSON.parse(saved) : {};
    return { ...defaultShortcuts, ...parsed };
  });
  const [shortcutConfigMode, setShortcutConfigMode] = useState<string | null>(null);

  // Theming state
  const [currentThemeId, setCurrentThemeId] = useState<string>('clean-dark');


  // Sound state
  const [sfxEnabled, setSfxEnabled] = useState(() => sound.isSfxEnabled());
  const [bgmEnabled, setBgmEnabled] = useState(() => sound.isBgmEnabled());
  
  // Audio state
  // Quiz & Onboarding State
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState<'welcome' | 'auth' | 'quiz' | 'thankyou' | null>('auth');
  const [quizIndex, setQuizIndex] = useState(0);

  const quizQuestions = [
    {
      question: "Qual é o seu objetivo principal no WyrmPIXEL?",
      options: ["🎮 Criar Sprites para Jogos 2D", "🎬 Fazer Animações Pixel Art", "🎨 Ilustrações para Redes Sociais", "🚀 Aprender Pixel Art do Zero"]
    },
    {
      question: "Qual tamanho de tela você mais pretende usar?",
      options: ["16x16 px (Retrô 8-bit Clássico)", "32x32 px (Estilo SNES/GBA)", "64x64 px (Pixel Art HD Detalhada)", "Tamanhos Livres Personalizados"]
    },
    {
      question: "Como você prefere exportar suas artes?",
      options: ["🎞️ Spritesheet para Engines (Unity/Godot)", "📹 Vídeo Timelapse 4K/8K para Redes", "🖼️ GIF Animado de Alta Resolução", "📷 Imagem PNG sem Perda de Qualidade"]
    },
    {
      question: "Qual o seu nível atual com Pixel Art?",
      options: ["🌱 Iniciante (Querendo aprender)", "🌿 Já sei o básico", "🌳 Intermediário / Avançado", "⚡ Sou Artista Profissional"]
    },
    {
      question: "O que mais te apaixona na arte em pixels?",
      options: ["🕹️ A nostalgia dos games antigos", "🧩 O desafio de transformar cada pixel", "✨ O visual moderno e vibrante", "💡 A liberdade de criar mundos"]
    },
    {
      question: "Qual estilo de paleta de cores mais combina com você?",
      options: ["⚡ Neon & Cyberpunk", "🍂 Vintage & Paletas Retrô", "🌈 Cores Vibrantes & Alegres", "🌙 Tons Escuros & Fantasia"]
    },
    {
      question: "Quanto tempo pretende se dedicar ao estúdio?",
      options: ["⏱️ 15 a 30 min por dia (Hobby)", "⌛ 1 hora por dia", "🔥 Várias horas (Foco Profissional)", "🎉 Finais de semana"]
    },
    {
      question: "Deseja compartilhar suas artes na comunidade do App?",
      options: ["🚀 Com certeza! Quero mostrar minhas criações", "💬 Sim, quero feedback e sugestões", "👀 Quero ver artes de outros criadores", "🔒 Prefiro manter no meu dispositivo"]
    },
    {
      question: "Qual recurso do WyrmPIXEL você quer testar primeiro?",
      options: ["🤖 Traço Inteligente com IA", "🎥 Gravação de Timelapse em HD/4K", "🖌️ Pincéis e Texturas Especiais", "🧅 Animação Onion Skin de Camadas"]
    },
    {
      question: "Pronto para liberar todo o seu potencial criativo?",
      options: ["🚀 SIM! VAMOS COMEÇAR A CRIAR AGORA!", "🔥 Com certeza, bora pra cima!", "✨ Estou super motivado!"]
    }
  ];

  const avatars = Array.from({ length: 15 }, (_, i) => `/avatars/avatar_${i + 1}.jpg`);
  const proAvatars = [
    '/avatars/pro/0163e8951593014cb6f914cc9a4b9997.gif',
    '/avatars/pro/0339983a96ad03b9eac740cc2e91f8e4.gif',
    '/avatars/pro/1bf09baf6c26978e2bc031a5ff18d262.gif',
    '/avatars/pro/555076dfc489b51a130e7ebc28900f2f.gif',
    '/avatars/pro/56a2d535b69a257a6f1ca28c428d1ad6.gif',
    '/avatars/pro/6c62876ccccef57dd0377eb5f9d1af07.gif',
    '/avatars/pro/7a1d6f55ba4cfc1065e8095d52e4cc56.gif',
    '/avatars/pro/8c07255e857006529ff2afb00ace29cc.gif',
    '/avatars/pro/91a5fc1eba717eb1ca8652575b2691bf.gif',
    '/avatars/pro/f23c314c7bb9ce67cd1b4be16cd7b316.gif'
  ];

  const toggleSfx = () => {
    const newVal = !sfxEnabled;
    sound.setSfxEnabled(newVal);
    setSfxEnabled(newVal);
  };

  const toggleBgm = () => {
    const newVal = !bgmEnabled;
    sound.setBgmEnabled(newVal);
    setBgmEnabled(newVal);
  };

  // Global click sound for the menu
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('button')) {
        sound.playClick();
      }
    };
    document.addEventListener('click', handleGlobalClick, { capture: true });
    return () => document.removeEventListener('click', handleGlobalClick, { capture: true });
  }, []);

  useEffect(() => {
    if (!shortcutConfigMode) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      
      if (e.key === 'Escape') {
        setShortcutConfigMode(null);
        return;
      }

      const newKey = e.key.toLowerCase();
      if (['shift', 'control', 'alt', 'meta'].includes(newKey)) return;

      setShortcuts(prev => {
        const updated = { ...prev, [shortcutConfigMode]: newKey };
        localStorage.setItem('pixel_shortcuts', JSON.stringify(updated));
        return updated;
      });
      setShortcutConfigMode(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcutConfigMode]);

  const loadProjects = useCallback(() => {
    try {
      let mainProjects: ProjectConfig[] = [];
      const mainStr = localStorage.getItem('pixel_projects');
      if (mainStr) {
        try { mainProjects = JSON.parse(mainStr); } catch (e) {}
      }

      // Legacy key migration (merge from pixel_projects_guest or user keys)
      const keysToMigrate = ['pixel_projects_guest'];
      if (session?.user?.id) {
        keysToMigrate.push(`pixel_projects_${session.user.id}`);
      }

      let merged = [...mainProjects];
      let needsResave = false;

      keysToMigrate.forEach(k => {
        const legacyStr = localStorage.getItem(k);
        if (legacyStr) {
          try {
            const legacyProjs = JSON.parse(legacyStr) as ProjectConfig[];
            if (Array.isArray(legacyProjs)) {
              legacyProjs.forEach(lp => {
                if (!merged.some(m => m.id === lp.id)) {
                  merged.push(lp);
                  needsResave = true;
                }
              });
            }
          } catch (e) {}
        }
      });

      // Check emergency crash recovery slot
      const recoveryStr = localStorage.getItem('pixel_project_recovery');
      if (recoveryStr) {
        try {
          const rec = JSON.parse(recoveryStr) as ProjectConfig;
          if (rec && rec.id && rec.frames && rec.frames.length > 0) {
            const idx = merged.findIndex(m => m.id === rec.id);
            if (idx === -1) {
              merged.unshift(rec);
              needsResave = true;
            } else if ((rec.updatedAt || 0) > (merged[idx].updatedAt || 0)) {
              merged[idx] = { ...merged[idx], ...rec };
              needsResave = true;
            }
          }
          localStorage.removeItem('pixel_project_recovery');
        } catch (e) {}
      }

      merged.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

      if (needsResave) {
        try {
          localStorage.setItem('pixel_projects', JSON.stringify(merged));
        } catch (e) {}
      }

      setSavedProjects(merged);
    } catch (e) {
      console.warn('Failed to load projects:', e);
    }
  }, [session]);

  useEffect(() => {
    loadProjects();
    window.addEventListener('focus', loadProjects);
    window.addEventListener('storage', loadProjects);
    return () => {
      window.removeEventListener('focus', loadProjects);
      window.removeEventListener('storage', loadProjects);
    };
  }, [loadProjects]);

  const getStorageKey = () => 'pixel_projects';

  const loadProjectsForUser = async (_userId?: string) => {
    loadProjects();
    try {
      const cloudProjects = await authService.loadCloudProjects();
      if (cloudProjects.length > 0) {
        setSavedProjects(prev => {
          const map = new Map<string, ProjectConfig>();
          [...prev, ...cloudProjects].forEach(p => {
            const existing = map.get(p.id);
            if (!existing || (p.updatedAt || 0) >= (existing.updatedAt || 0)) {
              map.set(p.id, p);
            }
          });
          const merged = Array.from(map.values()).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
          try {
            localStorage.setItem('pixel_projects', JSON.stringify(merged));
          } catch {}
          return merged;
        });
      }
    } catch {}
  };

  useEffect(() => {
    // Load Theme
    try {
      const savedTheme = localStorage.getItem('pixel_theme');
      if (savedTheme) {
        setCurrentThemeId(savedTheme);
        const themeConfig = themes.find(t => t.id === savedTheme);
        if (themeConfig) applyTheme(themeConfig);
      } else {
        const defaultTheme = themes.find(t => t.id === 'clean-dark');
        if (defaultTheme) {
          applyTheme(defaultTheme);
          setCurrentThemeId('clean-dark');
        }
      }
    } catch (e) {
      console.warn('Failed to load theme:', e);
      const defaultTheme = themes.find(t => t.id === 'default');
      if (defaultTheme) applyTheme(defaultTheme);
    }
  }, []);

  const changeTheme = (themeId: string) => {
    const themeConfig = themes.find(t => t.id === themeId);
    if (!themeConfig) return;

    // Todos os temas são 100% gratuitos
    setCurrentThemeId(themeId);
    localStorage.setItem('pixel_theme', themeId);
    applyTheme(themeConfig);
  };



  const cancelThemePreview = () => {
    const savedId = currentThemeId;
    const savedTheme = themes.find(t => t.id === savedId);
    if (savedTheme) applyTheme(savedTheme);
    setPreviewTheme(null);
    setShowSettings(true);
  };

  const deleteProject = (id: string) => {
    const target = savedProjects.find(p => p.id === id);
    if (target) {
      persistTrash([{ ...target, deletedAt: Date.now() }, ...trashedProjects.filter(t => t.id !== id)]);
    }
    const updated = savedProjects.filter(p => p.id !== id);
    setSavedProjects(updated);
    setSelectedProjects(prev => prev.filter(pid => pid !== id));
    try {
      localStorage.setItem(getStorageKey(), JSON.stringify(updated));
    } catch (e) {
      console.error("Storage quota exceeded", e);
    }
    authService.deleteCloudProject(id).catch(() => {});
    sound.playAction();
  };

  const deleteSelectedProjects = () => {
    const removed = savedProjects
      .filter(p => selectedProjects.includes(p.id))
      .map(p => ({ ...p, deletedAt: Date.now() }));
    if (removed.length > 0) {
      persistTrash([...removed, ...trashedProjects]);
    }
    const updated = savedProjects.filter(p => !selectedProjects.includes(p.id));
    setSavedProjects(updated);
    setSelectedProjects([]);
    try {
      localStorage.setItem(getStorageKey(), JSON.stringify(updated));
    } catch (e) {}
  };

  const restoreTrashedProject = (id: string) => {
    const item = trashedProjects.find(p => p.id === id);
    if (!item) return;
    sound.playClick();
    const { deletedAt: _deletedAt, ...cleanProject } = item;
    const restored: ProjectConfig = { ...cleanProject, updatedAt: Date.now() };
    const updatedProjects = [restored, ...savedProjects.filter(p => p.id !== id)];
    setSavedProjects(updatedProjects);
    try {
      localStorage.setItem(getStorageKey(), JSON.stringify(updatedProjects));
    } catch {}
    persistTrash(trashedProjects.filter(p => p.id !== id));
    authService.saveCloudProject(restored).catch(() => {});
  };

  const removeTrashedForever = (id: string) => {
    sound.playClick();
    persistTrash(trashedProjects.filter(p => p.id !== id));
  };

  const emptyProjectTrash = () => {
    if (!window.confirm('Tem certeza que deseja limpar toda a lixeira de projetos? Esta ação não pode ser desfeita.')) return;
    sound.playClick();
    persistTrash([]);
  };

  const toggleSelectAll = () => {
    if (selectedProjects.length === savedProjects.length) {
      setSelectedProjects([]);
    } else {
      setSelectedProjects(savedProjects.map(p => p.id));
    }
  };

  const duplicateProject = (id: string) => {
    const project = savedProjects.find(p => p.id === id);
    if (!project) return;
    
    const newProject = { 
      ...project, 
      id: generateId(), 
      name: `${project.name} (Cópia)`,
      updatedAt: Date.now()
    };
    
    const updated = [newProject, ...savedProjects];
    setSavedProjects(updated);
    localStorage.setItem(getStorageKey(), JSON.stringify(updated));
    authService.saveCloudProject(newProject).catch(() => {});
    sound.playAction();
  };

  const renameProject = (id: string) => {
    const project = savedProjects.find(p => p.id === id);
    if (!project) return;
    setRenamingProject({ id: project.id, name: project.name });
    sound.playClick();
  };

  const commitRenameProject = () => {
    if (!renamingProject) return;
    const trimmed = renamingProject.name.trim();
    if (!trimmed) {
      setRenamingProject(null);
      return;
    }
    let updatedProj: ProjectConfig | undefined;
    const updated = savedProjects.map(p => {
      if (p.id === renamingProject.id) {
        updatedProj = { ...p, name: trimmed, updatedAt: Date.now() };
        return updatedProj;
      }
      return p;
    });
    setSavedProjects(updated);
    try {
      localStorage.setItem(getStorageKey(), JSON.stringify(updated));
    } catch (e) {}
    if (updatedProj) authService.saveCloudProject(updatedProj).catch(() => {});
    setRenamingProject(null);
    sound.playAction();
  };

  const handlePointerDown = (id: string, e: React.PointerEvent) => {
    isLongPress.current = false;
    longPressTimer.current = setTimeout(() => {
      isLongPress.current = true;
      if (!selectedProjects.includes(id)) {
        setSelectedProjects(prev => [...prev, id]);
        sound.playClick();
        if (window.navigator.vibrate) window.navigator.vibrate(50);
      }
    }, 500);
  };

  const handlePointerUp = (id: string, p: ProjectConfig) => {
    if (longPressTimer.current) clearTimeout(longPressTimer.current);
    if (isLongPress.current) return;

    if (selectedProjects.length > 0) {
      if (selectedProjects.includes(id)) {
        setSelectedProjects(prev => prev.filter(pid => pid !== id));
      } else {
        setSelectedProjects(prev => [...prev, id]);
      }
    } else {
      sound.init();
      sound.playAction();
      onStart(p, isPro, profileName);
    }
  };

  const [exportingId, setExportingId] = useState<string | null>(null);

  const saveToGallery = async (dataUrl: string, fileName: string) => {
    if (Capacitor.isNativePlatform()) {
      try {
        const base64 = dataUrl.split(',')[1];
        const folder = fileName.endsWith('.gif') ? 'DCIM/DragonArt' : 'Pictures/DragonArt';
        await Filesystem.writeFile({
          path: `${folder}/${fileName}`,
          data: base64,
          directory: Directory.ExternalStorage,
          recursive: true,
        });
        await Toast.show({ text: `✅ Salvo em ${folder}!`, duration: 'long' });
      } catch {
        const link = document.createElement('a');
        link.download = fileName; link.href = dataUrl; link.click();
      }
    } else {
      const link = document.createElement('a');
      link.download = fileName; link.href = dataUrl; link.click();
    }
  };

  const saveBlobToGallery = async (blob: Blob, fileName: string) => {
    if (Capacitor.isNativePlatform()) {
      try {
        const base64 = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
          reader.readAsDataURL(blob);
        });
        await Filesystem.writeFile({
          path: `DCIM/DragonArt/${fileName}`,
          data: base64,
          directory: Directory.ExternalStorage,
          recursive: true,
        });
        await Toast.show({ text: `✅ GIF salvo!`, duration: 'long' });
      } catch {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = fileName; a.click();
        URL.revokeObjectURL(url);
      }
    } else {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = fileName; a.click();
      URL.revokeObjectURL(url);
    }
  };

  const renderProjectToCanvas = (p: ProjectConfig, frameIdx: number, scale: number, format: 'png' | 'jpeg' = 'png'): HTMLCanvasElement | null => {
    const canvas = document.createElement('canvas');
    canvas.width = p.width * scale;
    canvas.height = p.height * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.imageSmoothingEnabled = false;

    if (format === 'jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    if (!p.frames || p.frames.length === 0) return canvas;

    const frame = p.frames[frameIdx] || p.frames[0];
    frame.layers?.forEach((layer: any) => {
      if (!layer.visible) return;
      for (let y = 0; y < p.height; y++) {
        for (let x = 0; x < p.width; x++) {
          const color = layer.data[y * p.width + x];
          if (color) {
            ctx.fillStyle = color;
            ctx.fillRect(x * scale, y * scale, scale, scale);
          }
        }
      }
    });

    frame.texts?.forEach((t: any) => {
      ctx.font = `${t.italic ? 'italic ' : ''}${t.bold ? 'bold ' : ''}${t.size * scale}px ${t.font}`;
      ctx.fillStyle = t.color;
      ctx.textBaseline = 'top';
      ctx.fillText(t.text, t.x * scale, t.y * scale);
    });

    return canvas;
  };

  const downloadProject = async (p: ProjectConfig, format: 'png' | 'jpeg' = 'png', scaleResolution?: number) => {
    let targetHeight = p.height;
    if (scaleResolution === 1) targetHeight = 1080;
    else if (scaleResolution === 4) targetHeight = 2160;
    const scale = Math.max(1, Math.floor(targetHeight / p.height));

    const canvas = renderProjectToCanvas(p, 0, scale, format);
    if (!canvas) return;

    const fileName = `${p.name}-${targetHeight}p.${format === 'jpeg' ? 'jpg' : 'png'}`;
    const dataUrl = canvas.toDataURL(`image/${format}`, format === 'jpeg' ? 0.92 : undefined);
    await saveToGallery(dataUrl, fileName);
  };

  const downloadGif = async (p: ProjectConfig, scaleResolution?: number) => {
    if (!p.frames || p.frames.length < 2) return;
    setExportingId(p.id);
    try {
      let targetHeight = p.height;
      if (scaleResolution === 1) targetHeight = 1080;
      else if (scaleResolution === 4) targetHeight = 2160;
      const scale = Math.max(1, Math.floor(targetHeight / p.height));
      const gif = new GIF({ workers: 2, quality: 10, workerScript: 'gif.worker.js', width: p.width * scale, height: p.height * scale });
      const delay = 1000 / (p.fps || 8);
      for (let i = 0; i < p.frames.length; i++) {
        const canvas = renderProjectToCanvas(p, i, scale);
        if (canvas) {
          gif.addFrame(canvas, { delay });
        }
      }
      gif.on('finished', async (blob: Blob) => {
        await saveBlobToGallery(blob, `${p.name}-animation.gif`);
        setExportingId(null);
      });
      gif.render();
    } catch (err) {
      console.error('GIF export failed', err);
      setExportingId(null);
    }
  };

  const addWatermark = (canvas: HTMLCanvasElement, userName: string, isProUser: boolean = false) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return canvas;
    
    const size = Math.max(9, Math.floor(canvas.height * 0.018));
    const padding = size * 0.5;
    
    // Professional watermark text
    const text = isProUser ? `DragonArt PRO \u00b7 ${userName}` : `DragonArt \u00b7 ${userName}`;
    
    ctx.save();
    ctx.font = `bold ${size}px Inter, -apple-system, sans-serif`;
    const metrics = ctx.measureText(text);
    const rectWidth = metrics.width + padding * 2;
    const rectHeight = size + padding;
    const margin = size * 0.4;
    const x = canvas.width - rectWidth - margin;
    const y = canvas.height - rectHeight - margin;

    const r = Math.max(4, size * 0.4);
    
    // Background box
    if (isProUser) {
      // Premium Golden/Dark Gradient for PRO
      const grad = ctx.createLinearGradient(x, y, x + rectWidth, y + rectHeight);
      grad.addColorStop(0, 'rgba(10, 10, 10, 0.85)');
      grad.addColorStop(1, 'rgba(30, 20, 0, 0.9)');
      ctx.fillStyle = grad;
    } else {
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = '#000000';
    }
    
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + rectWidth - r, y);
    ctx.quadraticCurveTo(x + rectWidth, y, x + rectWidth, y + r);
    ctx.lineTo(x + rectWidth, y + rectHeight - r);
    ctx.quadraticCurveTo(x + rectWidth, y + rectHeight, x + rectWidth - r, y + rectHeight);
    ctx.lineTo(x + r, y + rectHeight);
    ctx.quadraticCurveTo(x, y + rectHeight, x, y + rectHeight - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();

    if (isProUser) {
      // Golden border for PRO
      ctx.strokeStyle = 'rgba(234, 179, 8, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else {
      ctx.globalAlpha = 0.06;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Text color
    if (isProUser) {
      ctx.fillStyle = '#fbbf24'; // Golden Yellow
      // Subtle glow
      ctx.shadowColor = 'rgba(234, 179, 8, 0.4)';
      ctx.shadowBlur = 4;
    } else {
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = '#ffffff';
    }
    
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + padding, y + rectHeight / 2);
    
    // Add a tiny sparkle for PRO
    if (isProUser) {
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.arc(x + 5, y + 5, 1, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    return canvas;
  };

  const shareProject = async (p: ProjectConfig, format: 'png' | 'jpeg' = 'png') => {
    console.log('Share Project triggered for:', p.name, format);
    const scale = Math.max(1, Math.floor(1080 / p.height));
    const canvas = renderProjectToCanvas(p, 0, scale, format);
    if (!canvas) {
      console.error('Failed to render project to canvas for sharing');
      return;
    }
    const userName = session?.user?.user_metadata?.display_name || profileName;
    const dataUrl = canvas.toDataURL(`image/${format}`, format === 'jpeg' ? 0.92 : undefined);
    
    if (Capacitor.isNativePlatform()) {
      try {
        const fileName = `DragonArt_${Date.now()}.${format === 'jpeg' ? 'jpg' : 'png'}`;
        const base64Data = dataUrl.split(',')[1];
        
        const writeResult = await Filesystem.writeFile({
          path: fileName,
          data: base64Data,
          directory: Directory.Cache
        });

        await Share.share({
          title: p.name,
          text: `Olha minha arte feita no DragonArt por ${userName}! 🐉🎨`,
          url: writeResult.uri,
          dialogTitle: 'Compartilhar Arte'
        });
        return;
      } catch (err) {
        console.error('Native share failed:', err);
        try {
          await Share.share({
            title: p.name,
            text: `Olha minha arte feita no DragonArt por ${userName}! 🐉🎨`,
            dialogTitle: 'Compartilhar Arte'
          });
          return;
        } catch (e) {}
      }
    }

    if (navigator.share && navigator.canShare) {
      try {
        const blob = await (await fetch(dataUrl)).blob();
        const file = new File([blob], `${p.name}.${format === 'jpeg' ? 'jpg' : 'png'}`, { type: `image/${format}` });
        await navigator.share({ title: `${p.name} - DragonArt`, text: `Olha minha arte feita no DragonArt por ${userName}! 🐉🎨`, files: [file] });
        return;
      } catch {}
    }

    // Fallback no PC/navegador sem Web Share: copia para área de transferência ou baixa o arquivo
    await saveToGallery(dataUrl, `${p.name}.${format === 'jpeg' ? 'jpg' : 'png'}`);
  };

  const [openingProject, setOpeningProject] = useState<ProjectConfig | null>(null);

  const openProjectWithTransition = (project: ProjectConfig) => {
    sound.init();
    sound.playAction();
    onStart(project, true, profileName);
  };

  const handleStart = () => {
    sound.init();
    sound.playAction();
    
    const newConfig: ProjectConfig = { id: generateId(), name: name.trim() || 'Novo Sprite', width: isCustom ? customWidth : size, height: isCustom ? customHeight : size, updatedAt: Date.now() };
    const updatedProjects = [newConfig, ...savedProjects];
    setSavedProjects(updatedProjects);
    localStorage.setItem(getStorageKey(), JSON.stringify(updatedProjects));
    authService.saveCloudProject(newConfig).catch(() => {});
    openProjectWithTransition(newConfig);
  };

  const handleExportFromPainting = (title: string, pWidth: number, pHeight: number, pixels: string[]) => {
    setShowPaintingsModal(false);
    const frameId = generateId();
    const layerId = generateId();
    const newConfig: ProjectConfig = {
      id: generateId(),
      name: title,
      width: pWidth,
      height: pHeight,
      fps: 8,
      updatedAt: Date.now(),
      frames: [
        {
          id: frameId,
          layers: [
            {
              id: layerId,
              name: 'Pintura',
              data: pixels,
              visible: true,
              locked: false,
            },
          ],
        },
      ],
    };
    const updatedProjects = [newConfig, ...savedProjects];
    setSavedProjects(updatedProjects);
    try {
      localStorage.setItem(getStorageKey(), JSON.stringify(updatedProjects));
    } catch {}
    authService.saveCloudProject(newConfig).catch(() => {});
    openProjectWithTransition(newConfig);
  };

  const avatarFileInputRef = useRef<HTMLInputElement>(null);
  const importPhotoProjectInputRef = useRef<HTMLInputElement>(null);

  const handleCustomAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const src = event.target?.result as string;
      if (!src) return;
      const img = new Image();
      img.onload = () => {
        const targetSize = 256;
        const canvas = document.createElement('canvas');
        canvas.width = targetSize;
        canvas.height = targetSize;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, targetSize, targetSize);
          const compressed = canvas.toDataURL('image/jpeg', 0.88);
          setProfileImage(compressed);
          try {
            localStorage.setItem('pixel_profile_image', compressed);
          } catch {}
          authService.updateProfile({ avatar_url: compressed }).catch(() => {});
          setShowAvatarPicker(false);
          sound.playClick();
        }
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const handleImportPhotoAsProject = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const src = event.target?.result as string;
      if (!src) return;
      const img = new Image();
      img.onload = () => {
        const targetW = isCustom ? Math.max(8, Math.min(256, customWidth)) : Math.max(32, size);
        const targetH = isCustom ? Math.max(8, Math.min(256, customHeight)) : Math.max(32, size);
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, targetW, targetH);
        const scaleFit = Math.min(targetW / img.width, targetH / img.height);
        const dw = Math.max(1, Math.round(img.width * scaleFit));
        const dh = Math.max(1, Math.round(img.height * scaleFit));
        const dx = Math.floor((targetW - dw) / 2);
        const dy = Math.floor((targetH - dh) / 2);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'medium';
        ctx.drawImage(img, dx, dy, dw, dh);
        const imgData = ctx.getImageData(0, 0, targetW, targetH).data;
        const pixels = new Array(targetW * targetH).fill('');
        for (let i = 0; i < targetW * targetH; i++) {
          const a = imgData[i * 4 + 3];
          if (a >= 40) {
            const r = imgData[i * 4].toString(16).padStart(2, '0');
            const g = imgData[i * 4 + 1].toString(16).padStart(2, '0');
            const b = imgData[i * 4 + 2].toString(16).padStart(2, '0');
            pixels[i] = `#${r}${g}${b}`;
          }
        }
        const cleanFileName = file.name.replace(/\.[^/.]+$/, '').slice(0, 28) || 'Foto Importada';
        handleExportFromPainting(cleanFileName, targetW, targetH, pixels);
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const handleUpdateProfileName = (newName: string) => {
    setProfileName(newName);
    localStorage.setItem('pixel_profile_name', newName);
  };

  useEffect(() => {
    let cancelled = false;
    authService.getSession().then((activeSession) => {
      if (cancelled) return;
      setSession(activeSession);
      if (activeSession?.user) {
        const meta = activeSession.user.user_metadata || {};
        if (meta.display_name) {
          setProfileName(meta.display_name);
          localStorage.setItem('pixel_profile_name', meta.display_name);
        }
        if (meta.avatar_url) {
          setProfileImage(meta.avatar_url);
          localStorage.setItem('pixel_profile_image', meta.avatar_url);
        }
        loadProjectsForUser(activeSession.user.id);
        setOnboardingStep(null);
      } else {
        loadProjectsForUser(undefined);
        setOnboardingStep('auth');
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSignUp = async () => {
    setAuthLoading(true);
    setAuthError(null);
    setAuthSuccess(null);
    try {
      const displayName = (registerName || profileName || 'Artista Pixel').trim();
      const { session: newSession } = await authService.signUp({
        email: authEmail,
        password: authPassword,
        displayName,
        avatarUrl: profileImage || avatars[0],
        experienceLevel,
        badge: selectedBadge,
      });

      setProfileName(displayName);
      localStorage.setItem('pixel_profile_name', displayName);
      if (profileImage) localStorage.setItem('pixel_profile_image', profileImage);

      saveAccountToMultiList({
        email: authEmail.trim().toLowerCase(),
        password: authPassword,
        display_name: displayName,
        avatar_url: profileImage || avatars[0],
        is_pro: true,
        pro_plan: 'free',
        last_login: Date.now()
      });

      setSession(newSession);
      await loadProjectsForUser(newSession.user.id);
      setAuthSuccess('Conta criada e salva no banco de dados!');
      setOnboardingStep(null);
      sound.playAction();
    } catch (err: any) {
      setAuthError(err.message || 'Erro ao criar conta no banco de dados.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    setAuthSuccess(null);
    try {
      const { session: activeSession } = await authService.signIn(authEmail, authPassword);
      setSession(activeSession);

      const meta = activeSession.user.user_metadata || {};
      const displayName = meta.display_name || profileName || 'Artista Pixel';
      setProfileName(displayName);
      localStorage.setItem('pixel_profile_name', displayName);

      if (meta.avatar_url) {
        setProfileImage(meta.avatar_url);
        localStorage.setItem('pixel_profile_image', meta.avatar_url);
      }

      saveAccountToMultiList({
        email: authEmail.trim().toLowerCase(),
        password: authPassword,
        display_name: displayName,
        avatar_url: meta.avatar_url || profileImage,
        is_pro: true,
        pro_plan: 'free',
        last_login: Date.now()
      });

      await loadProjectsForUser(activeSession.user.id);
      setAuthSuccess('Login efetuado com sucesso!');
      setOnboardingStep(null);
      sound.playAction();
      setTimeout(() => setAuthSuccess(null), 2000);
    } catch (err: any) {
      setAuthError(err.message || 'Erro ao realizar login.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    setAuthLoading(true);
    try {
      await authService.signOut();
      setSession(null);
      localStorage.removeItem('pixel_onboarding_completed');
      setAuthError(null);
      setAuthSuccess('Desconectado com sucesso.');
      setAuthMode('login');
      setOnboardingStep('auth');
    } catch (err: any) {
      console.error(err);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'Tem certeza que deseja EXCLUIR permanentemente sua conta e todos os seus dados salvos no DragonArt? Esta ação não pode ser desfeita.'
    );
    if (!confirmed) return;
    sound.playClick();
    setAuthLoading(true);
    try {
      const currentEmail = (session?.user?.email || localStorage.getItem('pixel_user_email') || '').toLowerCase();
      await authService.deleteAccount();
      if (currentEmail) {
        setSavedAccounts((prev) => {
          const filtered = prev.filter((a) => a.email.toLowerCase() !== currentEmail);
          localStorage.setItem('pixel_saved_accounts', JSON.stringify(filtered));
          return filtered;
        });
      }
      localStorage.removeItem('pixel_projects');
      localStorage.removeItem('pixel_onboarding_completed');
      setSavedProjects([]);
      setSession(null);
      setProfileName('Artista Pixel');
      setProfileImage(null);
      setShowSettings(false);
      setActiveTab('home');
      setAuthError(null);
      setAuthSuccess('Conta e dados excluídos permanentemente.');
      setAuthMode('login');
      setOnboardingStep('auth');
    } catch (err: any) {
      console.error(err);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    setAuthLoading(true);
    setAuthError(null);
    setAuthSuccess(null);

    localStorage.setItem('pixel_profile_name', profileName);
    if (profileImage) localStorage.setItem('pixel_profile_image', profileImage);

    try {
      await authService.updateProfile({
        display_name: profileName,
        avatar_url: profileImage,
      });
      setAuthSuccess('Nome e Foto salvos no banco de dados!');
      setTimeout(() => setAuthSuccess(null), 3000);
    } catch (err: any) {
      setAuthError(err.message || 'Erro ao salvar perfil.');
    } finally {
      setAuthLoading(false);
    }
  };


  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-app)] font-sans text-[var(--text-primary)] relative transition-colors duration-300 pb-24 overflow-x-hidden">

      {/* ========== ONBOARDING / TELA DE CADASTRO & LOGIN ========== */}
      <AnimatePresence>
        {onboardingStep === 'auth' && !session && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[5000] flex items-center justify-center p-4 bg-black/80 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 16 }}
              className="w-full max-w-md pixel-floating-panel rounded-lg overflow-hidden relative my-auto p-6 sm:p-7"
            >
              <button
                onClick={() => { setOnboardingStep(null); sound.playClick(); }}
                className="absolute top-4 right-4 p-2 text-[#cbb292] hover:text-[#fff6e3] bg-[#1b120c] hover:bg-[#5c201b] border border-[#523722] rounded transition-all"
                title="Fechar"
              >
                <X size={18} />
              </button>

              <div className="flex flex-col items-center text-center">
                {/* Nova Logo em Destaque */}
                <div className="flex items-center gap-3.5 mb-5">
                  <div className="p-1.5 bg-[#0e0805] border-2 border-[#f0c46c] rounded-lg shadow-[0_4px_0_#090503]">
                    <img src="/logo.png" alt="DragonArt Logo" className="w-14 h-14 object-contain image-pixelated rounded" />
                  </div>
                  <div className="text-left">
                    <h2 className="font-pixel text-lg text-[#f6ead3] tracking-wider uppercase">
                      DRAGON<span className="text-[#f5c258]">ART</span>
                    </h2>
                    <p className="text-[11px] text-[#cbb292] font-bold uppercase tracking-widest mt-0.5">
                      Oficina de Pixel Art
                    </p>
                  </div>
                </div>

                {/* Abas Entrar vs Criar Conta */}
                <div className="w-full grid grid-cols-2 gap-1.5 bg-[#1b120c] p-1.5 rounded-md border-2 border-[#523722] mb-4">
                  <button
                    onClick={() => { setAuthMode('register'); setAuthError(null); sound.playClick(); }}
                    className={`py-2.5 text-xs font-black uppercase tracking-wider rounded border transition-all ${
                      authMode === 'register'
                        ? 'bg-[var(--accent-color)] border-[#f0c46c] text-[#fff6e3] shadow-[0_2px_0_#090503]'
                        : 'border-transparent text-[#cbb292] hover:text-[#f6ead3]'
                    }`}
                  >
                    Criar Conta
                  </button>
                  <button
                    onClick={() => { setAuthMode('login'); setAuthError(null); sound.playClick(); }}
                    className={`py-2.5 text-xs font-black uppercase tracking-wider rounded border transition-all ${
                      authMode === 'login'
                        ? 'bg-[var(--accent-color)] border-[#f0c46c] text-[#fff6e3] shadow-[0_2px_0_#090503]'
                        : 'border-transparent text-[#cbb292] hover:text-[#f6ead3]'
                    }`}
                  >
                    Entrar
                  </button>
                </div>

                {/* Contas Salvas neste Dispositivo */}
                {savedAccounts.length > 0 && (
                  <div className="w-full mb-4 text-left">
                    <button
                      type="button"
                      onClick={() => setShowSavedAccountsList(prev => !prev)}
                      className="w-full p-3 bg-[#1b120c] hover:bg-[#2a1c13] border-2 border-[#6e4826] rounded-md flex items-center justify-between transition-all mb-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded bg-[#362417] border border-[#8b5a2b] flex items-center justify-center text-[#f5c258]">
                          <User size={16} />
                        </div>
                        <div>
                          <span className="text-xs font-extrabold text-[#f6ead3] block">
                            Contas Salvas ({savedAccounts.length}/10)
                          </span>
                          <span className="text-[10px] text-[#cbb292] font-semibold">
                            Toque para troca rápida
                          </span>
                        </div>
                      </div>
                      <ChevronRight size={18} className={`text-[#f5c258] transition-transform duration-200 ${showSavedAccountsList ? 'rotate-90' : ''}`} />
                    </button>

                    <AnimatePresence>
                      {showSavedAccountsList && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="space-y-2 overflow-hidden max-h-56 overflow-y-auto pr-1 custom-scrollbar"
                        >
                          {savedAccounts.map((acc, index) => (
                            <div
                              key={index}
                              className="p-2.5 bg-[#1b120c] border-2 border-[#523722] rounded-md flex items-center justify-between gap-2"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-9 h-9 rounded overflow-hidden border border-[#8b5a2b] shrink-0 bg-[#140d08] flex items-center justify-center">
                                  {acc.avatar_url ? (
                                    <img src={acc.avatar_url} alt={acc.display_name} className="w-full h-full object-cover" />
                                  ) : (
                                    <User size={16} className="text-[#cbb292]" />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <span className="text-xs font-bold text-[#f6ead3] truncate block">
                                    {acc.display_name || 'Artista'}
                                  </span>
                                  <span className="text-[10px] text-[#9c8262] truncate block">
                                    {acc.email}
                                  </span>
                                  {revealedPasswordEmail === acc.email && acc.password && (
                                    <div className="mt-1 px-2 py-0.5 bg-[#140d08] rounded text-[10px] text-[#86efac] font-mono border border-[#2f6f44]">
                                      Senha: {acc.password}
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                {acc.password && (
                                  <button
                                    type="button"
                                    onClick={() => handleRevealPasswordWithBiometrics(acc)}
                                    title="Ver Senha"
                                    className="p-2 text-[#cbb292] hover:text-[#fff6e3] bg-[#241811] rounded border border-[#523722]"
                                  >
                                    {revealedPasswordEmail === acc.email ? <EyeOff size={14} /> : <Eye size={14} />}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAuthEmail(acc.email);
                                    if (acc.password) setAuthPassword(acc.password);
                                    setAuthMode('login');
                                    sound.playClick();
                                    setTimeout(() => {
                                      document.getElementById('btn-submit-auth')?.click();
                                    }, 100);
                                  }}
                                  className="px-3 py-2 bg-[var(--accent-color)] hover:brightness-110 text-[#fff6e3] font-bold text-[10px] uppercase rounded border border-[#f0c46c]"
                                >
                                  Entrar
                                </button>
                              </div>
                            </div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {/* Formulário */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (authMode === 'login') handleSignIn();
                    else handleSignUp();
                  }}
                  className="w-full space-y-3.5 text-left"
                >
                  {authMode === 'register' && (
                    <div className="flex flex-col items-center p-3.5 bg-[#1b120c] rounded-md border-2 border-[#523722]">
                      <label className="text-[11px] font-bold text-[#f5c258] uppercase tracking-wider mb-2.5 self-start flex items-center gap-1.5">
                        <User size={13} /> Escolha seu Avatar
                      </label>

                      <div
                        onClick={() => avatarFileInputRef.current?.click()}
                        className="relative group cursor-pointer w-16 h-16 rounded-md border-2 border-[#f0c46c] overflow-hidden bg-[#140d08] flex items-center justify-center mb-3"
                      >
                        {profileImage ? (
                          <img src={profileImage} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                          <User size={30} className="text-[#9c8262]" />
                        )}
                        <div className="absolute inset-0 bg-black/65 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[9px] font-bold uppercase text-[#fff6e3]">
                          Foto
                        </div>
                      </div>

                      <div className="w-full flex items-center gap-2 overflow-x-auto pb-1 hide-scrollbar">
                        {[...avatars.slice(0, 8), ...proAvatars.slice(0, 4)].map((url, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => {
                              setProfileImage(url);
                              localStorage.setItem('pixel_profile_image', url);
                              sound.playClick();
                            }}
                            className={`w-10 h-10 rounded overflow-hidden shrink-0 border-2 transition-all ${
                              profileImage === url ? 'border-[#f0c46c] scale-105' : 'border-[#523722] hover:border-[#8b5a2b]'
                            }`}
                          >
                            <img src={url} alt={`Avatar ${i + 1}`} className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {authMode === 'register' && (
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9c8262]" size={17} />
                      <input
                        type="text"
                        placeholder="Seu Nome de Artista"
                        value={registerName}
                        onChange={e => {
                          setRegisterName(e.target.value);
                          setProfileName(e.target.value);
                        }}
                        className="w-full bg-[#1b120c] border-2 border-[#523722] focus:border-[#f0c46c] rounded-md py-3 pl-10 pr-4 text-[#f6ead3] text-sm outline-none font-bold"
                      />
                    </div>
                  )}

                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9c8262]" size={17} />
                    <input
                      type="email"
                      required
                      placeholder="Seu E-mail"
                      value={authEmail}
                      onChange={e => setAuthEmail(e.target.value)}
                      className="w-full bg-[#1b120c] border-2 border-[#523722] focus:border-[#f0c46c] rounded-md py-3 pl-10 pr-4 text-[#f6ead3] text-sm outline-none font-bold"
                    />
                  </div>

                  <div className="relative">
                    <Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9c8262]" />
                    <input
                      type={showAuthPassword ? 'text' : 'password'}
                      required
                      placeholder="Sua Senha (mínimo 6 dígitos)"
                      value={authPassword}
                      onChange={e => setAuthPassword(e.target.value)}
                      className="w-full bg-[#1b120c] border-2 border-[#523722] focus:border-[#f0c46c] rounded-md py-3 pl-10 pr-11 text-[#f6ead3] text-sm outline-none font-bold"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAuthPassword(prev => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#cbb292] hover:text-[#fff6e3] p-1"
                    >
                      {showAuthPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>

                  <button
                    id="btn-submit-auth"
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-3.5 bg-[var(--accent-color)] hover:brightness-110 text-[#fff6e3] font-black uppercase tracking-widest text-xs rounded-md border-2 border-[#f0c46c] shadow-[0_3px_0_#090503] active:translate-y-0.5 transition-all disabled:opacity-50"
                  >
                    {authLoading
                      ? 'PROCESSANDO...'
                      : authMode === 'login'
                      ? 'ENTRAR NA CONTA'
                      : 'CRIAR CONTA E ENTRAR'}
                  </button>
                </form>

                {authError && (
                  <p className="mt-3 px-3 py-2 bg-[#3d1a16] border border-[#991b1b] rounded text-[#fecaca] text-xs font-bold text-center w-full">
                    {authError}
                  </p>
                )}
                {authSuccess && (
                  <p className="mt-3 px-3 py-2 bg-[#163a24] border border-[#2f6f44] rounded text-[#86efac] text-xs font-bold text-center w-full">
                    {authSuccess}
                  </p>
                )}

                <button
                  onClick={() => { setOnboardingStep(null); sound.playClick(); }}
                  className="mt-4 text-[#cbb292] hover:text-[#fff6e3] font-bold uppercase tracking-wider text-[11px] transition-all"
                >
                  Continuar sem Logar ➔
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Conteúdo com Abas */}
      <div className="flex-1 flex flex-col">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex-1 flex flex-col pixel-grid-bg"
            >
              {/* Top Navigation Profissional & Clean */}
              <div className="bg-[var(--bg-panel)] px-4 sm:px-6 py-3.5 border-b-4 border-[#0e0805] shadow-[inset_0_-2px_0_var(--border-strong),0_4px_0_#090503] sticky top-0 z-40">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 md:gap-5">
                  
                  {/* Brand / Logo em Destaque */}
                  <div className="flex items-center gap-3.5 group cursor-pointer" onClick={() => sound.playClick()}>
                    <motion.div
                      animate={{ y: [0, -2, 0] }}
                      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                      className="relative p-1.5 bg-[#0e0805] rounded-lg border-2 border-[#f0c46c] shadow-[inset_0_0_0_1px_#8b5a2b,0_4px_0_#090503] shrink-0"
                    >
                      <img 
                        src="/logo.png" 
                        alt="DragonArt Logo" 
                        className="w-14 h-14 sm:w-16 sm:h-16 object-contain image-pixelated rounded"
                      />
                    </motion.div>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h1 className="font-pixel text-base sm:text-xl tracking-wider text-[#f6ead3] uppercase leading-relaxed" style={{ textShadow: '0 2px 0 rgba(0,0,0,0.9)' }}>
                          Dragon<span className="text-[#f5c258]">ART</span>
                        </h1>
                        <span className="font-pixel text-[8px] text-[#86efac] bg-[#163a24] px-2 py-1 rounded-[3px] border border-[#2f6f44] tracking-wider uppercase shadow-[2px_2px_0_#090503]">
                          FREE STUDIO
                        </span>
                      </div>
                      <p className="text-[11px] sm:text-xs font-semibold text-[#d8c29d] tracking-wide hidden sm:block mt-0.5">
                        Crie & Anime Pixel Art • Tudo Liberado • v{CONFIG.VERSION}
                      </p>
                    </div>
                  </div>

                  {/* Seletor de Abas + Controles da Barra Direita */}
                  <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-center sm:justify-end w-full md:w-auto">
                    
                    {/* Seletor de Abas Principal */}
                    <div className="flex items-center gap-1 bg-[#1b120c] p-1 rounded-md border-2 border-[#523722] shadow-[0_2px_0_#090503] shrink-0">
                      <button
                        onClick={() => { sound.playClick(); setActiveTab('home'); }}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-black uppercase tracking-wider transition-all duration-150 ${activeTab === 'home' ? 'bg-[var(--accent-color)] text-[#fff6e3] border border-[#f0c46c] shadow-[0_2px_0_#090503]' : 'text-[#d8c29d] hover:text-[#fff6e3] hover:bg-[#332318]'}`}
                      >
                        <Home size={14} />
                        <span>Projetos</span>
                      </button>
                      <button
                        onClick={() => { sound.playClick(); setActiveTab('profile'); }}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-black uppercase tracking-wider transition-all duration-150 ${activeTab === 'profile' ? 'bg-[var(--accent-color)] text-[#fff6e3] border border-[#f0c46c] shadow-[0_2px_0_#090503]' : 'text-[#d8c29d] hover:text-[#fff6e3] hover:bg-[#332318]'}`}
                      >
                        <User size={14} />
                        <span>Perfil</span>
                      </button>
                    </div>

                    {/* Barra de Ações Rápidas Rústicas */}
                    <div className="flex items-center gap-1.5 bg-[#1b120c] p-1.5 rounded-md border-2 border-[#523722]">
                      
                      {/* Botão de Perfil / User */}
                      {session ? (
                        <button
                          onClick={() => { sound.playClick(); setActiveTab('profile'); }}
                          className="flex items-center gap-2 px-2.5 py-1.5 rounded bg-[#2a1d14] hover:bg-[#38271c] text-[#f6ead3] border border-[#523722] transition-all active:translate-y-0.5 group"
                          title="Ver Perfil de Artista"
                        >
                          <div className="w-5 h-5 rounded-sm overflow-hidden border border-[#f0c46c] shrink-0">
                            {profileImage ? (
                              <img src={profileImage} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                              <User size={12} className="text-[#d8c29d] m-auto" />
                            )}
                          </div>
                          <span className="text-xs font-bold truncate max-w-[80px] hidden lg:inline">{profileName}</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => { sound.playClick(); setAuthMode('login'); setOnboardingStep('auth'); }}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[var(--accent-color)] hover:brightness-110 text-[#fff6e3] border border-[#f0c46c] font-bold text-xs uppercase tracking-wider shadow-[0_2px_0_#090503] transition-all active:translate-y-0.5"
                        >
                          <User size={14} />
                          <span>Entrar</span>
                        </button>
                      )}

                      {/* Botão Dinâmico Pintar por Números (400 desenhos Pixela) */}
                      {pixelaShowcase.length > 0 && (() => {
                        const previewCurr = pixelaShowcase[paintingPreviewIdx % pixelaShowcase.length];
                        const previewNext = pixelaShowcase[(paintingPreviewIdx + 1) % pixelaShowcase.length];
                        return (
                          <button
                            onClick={() => {
                              sound.playClick();
                              setSelectedPaintingId(null);
                              setShowPaintingsModal(true);
                            }}
                            className="relative flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-md bg-gradient-to-r from-[#3a2411] via-[#4f3116] to-[#3a2411] hover:brightness-110 text-[#f5d799] border border-[#c98a2c] shadow-[0_2px_0_#090503,inset_0_1px_0_rgba(255,226,154,0.2)] transition-all active:translate-y-0.5 group overflow-hidden"
                            title={`Pintura por Números (${pixelaAll.length} Desenhos Prontos)`}
                          >
                            {/* Pilha dinâmica de mini-quadros dos desenhos reais */}
                            <div className="relative w-8 h-7 shrink-0 flex items-center justify-center">
                              <div className="absolute right-0 w-5 h-5 rounded-[3px] border border-[#8b5a2b] bg-[#161927] overflow-hidden p-0.5 rotate-12 opacity-75 scale-90 transition-transform group-hover:rotate-[18deg] flex items-center justify-center">
                                <PixelaThumb d={previewNext} className="w-full h-full object-contain" />
                              </div>
                              <AnimatePresence mode="wait">
                                <motion.div
                                  key={previewCurr.id}
                                  initial={{ opacity: 0, scale: 0.78, rotate: -10 }}
                                  animate={{ opacity: 1, scale: 1, rotate: -3 }}
                                  exit={{ opacity: 0, scale: 0.78, rotate: 6 }}
                                  transition={{ duration: 0.25 }}
                                  className="relative z-10 w-6 h-6 rounded-[4px] border-2 border-[#f5c258] bg-[#161927] overflow-hidden p-0.5 shadow-md group-hover:scale-110 flex items-center justify-center"
                                >
                                  <PixelaThumb d={previewCurr} className="w-full h-full object-contain" />
                                </motion.div>
                              </AnimatePresence>
                            </div>
                            <div className="flex flex-col items-start leading-none">
                              <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-[#fff6e3]">
                                Colorir
                              </span>
                              <span className="text-[8px] font-bold text-[#f5c258] uppercase tracking-tight hidden sm:inline">
                                {pixelaAll.length} Artes
                              </span>
                            </div>
                            <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80] animate-pulse shrink-0" />
                          </button>
                        );
                      })()}

                      {/* Botão Aprender */}
                      <button 
                        onClick={() => { sound.playClick(); setShowTutorials(true); }} 
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#2a1d14] hover:bg-[#38271c] text-[#f6ead3] border border-[#523722] transition-all active:translate-y-0.5 group" 
                        title="Guia & Tutoriais"
                      >
                        <BookOpen size={15} className="text-[#f5c258] shrink-0" />
                        <span className="text-xs font-bold uppercase tracking-wider hidden md:inline">Aprender</span>
                      </button>

                      {/* Botão Instagram Clean */}
                      <a 
                        href={CONFIG.INSTAGRAM_URL} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="p-2 rounded bg-[#421f29] hover:bg-[#592937] text-[#f2a0b5] border border-[#8c4358] transition-all active:translate-y-0.5 group flex items-center justify-center" 
                        title="Siga no Instagram (@dragonart_pixel)"
                      >
                        <Instagram size={15} />
                      </a>
                      
                      {/* Botão Configurações */}
                      <button 
                        onClick={() => { sound.playClick(); setShowSettings(true); }} 
                        className="p-2 rounded bg-[#2a1d14] hover:bg-[#38271c] text-[#f6ead3] border border-[#523722] transition-all active:translate-y-0.5 flex items-center justify-center" 
                        title="Configurações do App"
                      >
                        <Settings size={15} />
                      </button>
                    </div>

                  </div>
                </div>
              </div>

              {/* Banner Oficina Rústica Pixel Art (Nano Banana Pro) */}
              <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 mt-4">
                <div className="pixel-panel p-2 rounded-lg overflow-hidden">
                  <div className="relative h-28 sm:h-36 w-full rounded overflow-hidden border-2 border-[#120a06]">
                    <img
                      src="/assets/rustic_pixel_banner.jpg"
                      alt="Oficina Pixel Art DragonArt"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#140d08]/90 via-[#140d08]/55 to-transparent flex flex-col justify-center px-4 sm:px-6">
                      <span className="font-pixel text-[9px] sm:text-xs text-[#f5c258] uppercase tracking-wider">
                        Oficina de Criação Pixel Art
                      </span>
                      <p className="text-[11px] sm:text-xs text-[#f6ead3] font-bold mt-1 max-w-md">
                        Sprites, tilesets, animações quadro a quadro e texturas com acabamento artesanal.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Carousel - Galeria de Artes DragonArt */}
              <div className="w-full bg-[var(--bg-surface)] border-y-2 border-[#523722] py-5 overflow-hidden relative flex flex-col gap-3 mt-4">
                <div className="max-w-6xl mx-auto w-full px-6 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Star className="text-[#f5c258] fill-[#f5c258]" size={16} />
                    <h3 className="text-[10px] font-black text-[#f6ead3] uppercase tracking-[0.2em]">Artes Feitas DragonArt</h3>
                    <span className="text-[9px] font-bold text-[#f5c258] bg-[#3d2912] px-2 py-0.5 rounded border border-[#8b5a2b]">HD</span>
                  </div>
                  <span className="text-[9px] text-[#9c8262] font-bold hidden sm:inline">Arraste para explorar 👉</span>
                </div>
                <div className="flex gap-4 px-4 overflow-x-auto scrollbar-none snap-x snap-mandatory touch-pan-x cursor-grab active:cursor-grabbing pb-2">
                  {carouselImages.map((img, i) => (
                    <motion.div
                      key={i}
                      whileHover={{ scale: 1.03, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => { sound.playClick(); setZoomedImage(img.url); }}
                      className="shrink-0 w-48 sm:w-56 aspect-[4/3] bg-[#140d08] rounded-md overflow-hidden border-2 border-[#523722] hover:border-[#f0c46c] shadow-[0_3px_0_#090503] relative group transition-all snap-start cursor-pointer"
                    >
                      <img src={img.url} alt={img.title} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#140d08]/90 via-transparent to-transparent" />
                      <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between">
                        <span className="text-[10px] font-black text-[#f6ead3] truncate">{img.title}</span>
                        <div className="p-1 bg-[#f5c258] text-[#140d08] rounded-[2px] border border-[#120a06] shrink-0"><ZoomIn size={10} /></div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Fim do Carousel */}

              {/* Main Grid */}
              <div className="flex-1 max-w-6xl mx-auto w-full p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-4 pixel-panel p-5 sm:p-6 rounded-lg">
                  <h2 className="font-pixel text-xs sm:text-sm tracking-wide mb-6 flex items-center gap-3 text-[#f6ead3]">
                    <div className="p-2 bg-[#1b120c] border border-[#8b5a2b] rounded text-[#f5c258]"><Plus size={18} /></div>
                    Novo Desenho
                  </h2>
                  <div className="space-y-5">
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-[#1b120c] border-2 border-[#523722] p-3.5 rounded-md focus:border-[#f0c46c] outline-none font-bold text-[#f6ead3]" />
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { s: 16, tag: 'Ícone / Item' },
                        { s: 32, tag: 'Sprite Padrão' },
                        { s: 64, tag: 'Personagem' },
                        { s: 128, tag: 'Cena / Boss' },
                      ].map(({ s, tag }) => (
                        <button
                          key={s}
                          onClick={() => { setSize(s); setIsCustom(false); }}
                          className={`py-2.5 px-3 rounded-xl font-bold transition-all flex flex-col items-center justify-center border ${
                            !isCustom && size === s
                              ? 'bg-[var(--accent-color)] text-white border-white/30 shadow-md shadow-[var(--accent-color)]/25'
                              : 'bg-white/[0.04] text-[var(--text-secondary)] border-white/5 hover:bg-white/[0.08] hover:text-white'
                          }`}
                        >
                          <span className="text-sm font-black">{s}×{s}</span>
                          <span className={`text-[9px] font-semibold ${!isCustom && size === s ? 'text-white/90' : 'text-[var(--text-muted)]'}`}>{tag}</span>
                        </button>
                      ))}
                      <button
                        onClick={() => {
                          sound.playClick();
                          setIsCustom(true);
                        }}
                        className={`col-span-2 py-2.5 rounded-md font-bold text-xs border-2 transition-all flex items-center justify-center gap-2 ${
                          isCustom
                            ? 'bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c]'
                            : 'bg-[#1b120c] text-[#d8c29d] border-[#523722] hover:bg-[#2a1c13] hover:text-[#fff6e3]'
                        }`}
                      >
                        Tamanho Personalizado (Livre)
                      </button>
                    </div>

                    <AnimatePresence>
                      {isCustom && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden space-y-4"
                        >
                          <div className="flex gap-4">
                            <div className="flex-1">
                              <label className="block text-xs font-bold mb-1 text-[var(--text-muted)]">Largura (px)</label>
                              <input 
                                type="number" 
                                min="1" max="512"
                                value={customWidth}
                                onChange={(e) => setCustomWidth(Math.max(1, Math.min(512, parseInt(e.target.value) || 1)))}
                                className="w-full bg-white/5 border border-white/10 p-3 rounded-xl focus:border-[var(--accent-color)] outline-none font-bold text-center"
                              />
                            </div>
                            <div className="flex items-end pb-3 font-bold text-[var(--text-muted)]">x</div>
                            <div className="flex-1">
                              <label className="block text-xs font-bold mb-1 text-[var(--text-muted)]">Altura (px)</label>
                              <input 
                                type="number" 
                                min="1" max="512"
                                value={customHeight}
                                onChange={(e) => setCustomHeight(Math.max(1, Math.min(512, parseInt(e.target.value) || 1)))}
                                className="w-full bg-white/5 border border-white/10 p-3 rounded-xl focus:border-[var(--accent-color)] outline-none font-bold text-center"
                              />
                            </div>
                          </div>


                          {/* Dynamic Canvas Preview */}
                          <motion.div 
                            layout
                            className="flex flex-col items-center gap-3 p-4 bg-black/20 rounded-2xl border border-white/5"
                          >
                            <div className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-[0.15em]">
                              Pré-visualização da Folha
                            </div>
                            <div className="relative flex items-center justify-center w-full" style={{ minHeight: '120px', maxHeight: '180px' }}>
                              <motion.div
                                layout
                                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                                className="border-2 border-[var(--accent-color)] shadow-lg  rounded-sm overflow-hidden"
                                style={{
                                  width: `${Math.min(160, Math.max(32, (customWidth / Math.max(customWidth, customHeight)) * 160))}px`,
                                  height: `${Math.min(160, Math.max(32, (customHeight / Math.max(customWidth, customHeight)) * 160))}px`,
                                  backgroundImage: 'conic-gradient(rgba(255,255,255,0.05) 90deg, transparent 90deg 180deg, rgba(255,255,255,0.05) 180deg 270deg, transparent 270deg)',
                                  backgroundSize: '12px 12px',
                                  backgroundColor: 'rgba(0,0,0,0.2)'
                                }}
                              >
                                <div className="w-full h-full flex items-center justify-center">
                                  <span className="text-[10px] font-black text-[var(--accent-color)] drop-shadow-md" style={{ fontFamily: '"Press Start 2P", monospace' }}>
                                    {customWidth}×{customHeight}
                                  </span>
                                </div>
                              </motion.div>
                            </div>
                            <div className="flex items-center gap-4 text-[10px] text-[var(--text-muted)] font-bold">
                              <span>{customWidth * customHeight} pixels</span>
                              <span>•</span>
                              <span>{customWidth > customHeight ? 'Paisagem' : customWidth < customHeight ? 'Retrato' : 'Quadrado'}</span>
                            </div>
                          </motion.div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <button onClick={handleStart} className="w-full bg-[var(--accent-color)] hover:brightness-110 p-4 rounded-xl border-2 border-[#f0c46c] text-[#fff6e3] font-black text-base sm:text-lg shadow-[0_4px_0_#090503] flex items-center justify-center gap-2 active:translate-y-0.5 transition-all">
                      <Palette size={22} /> CRIAR AGORA
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        importPhotoProjectInputRef.current?.click();
                      }}
                      className="w-full py-3 px-4 bg-[#1b120c] hover:bg-[#2a1c13] text-[#f5c258] rounded-md border-2 border-[#6e4826] hover:border-[#f0c46c] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:translate-y-0.5"
                    >
                      <ImageIcon size={16} /> Importar Foto para Desenhar
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-8 flex flex-col gap-6">
                  <div className="flex flex-col gap-3 pixel-panel p-4 rounded-lg">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-lg bg-[var(--accent-color)]/15 text-[var(--accent-color)] border border-[var(--accent-color)]/35">
                          <LayersIcon size={18} />
                        </div>
                        <div>
                          <h2 className="font-pixel text-xs sm:text-sm text-white flex items-center gap-2.5 leading-relaxed">
                            Meus Projetos
                            <span className="font-pixel text-[9px] px-2 py-1 rounded bg-white/10 text-white/90 border border-white/15">
                              {savedProjects.length}
                            </span>
                          </h2>
                          <p className="text-[11px] text-[var(--text-muted)]">Salvos automaticamente no dispositivo</p>
                        </div>
                      </div>
                      <div className="relative flex flex-wrap items-center gap-2 self-stretch sm:self-auto justify-between">
                        <button
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setShowProjectTrashTip(false);
                            setShowProjectTrash(true);
                          }}
                          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#2a1514] hover:bg-[#471c19] border text-[#fca5a5] text-[10px] font-black uppercase tracking-wider transition-all active:scale-95 ${
                            showProjectTrashTip ? 'border-[#f5c258] ring-2 ring-[#f5c258]/60 animate-pulse' : 'border-[#7f1d1d]'
                          }`}
                          title="Abrir Lixeira de Projetos Deletados"
                        >
                          <Trash2 size={13} />
                          <span>Lixeira</span>
                          {trashedProjects.length > 0 && (
                            <span className="px-1.5 py-0.2 rounded bg-[#7f1d1d] text-[#fff6e3] text-[9px]">
                              {trashedProjects.length}
                            </span>
                          )}
                        </button>
                        <AnimatePresence>
                          {showProjectTrashTip && (
                            <motion.div
                              initial={{ opacity: 0, y: -8, scale: 0.95 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: -6, scale: 0.95 }}
                              className="absolute left-0 top-full mt-2 z-[90] w-[275px] max-w-[85vw] pixel-floating-panel rounded-lg p-3 border-2 border-[#f5c258] shadow-2xl text-[#f6ead3]"
                            >
                              <div className="flex items-start gap-2">
                                <Trash2 size={16} className="text-[#f5c258] shrink-0 mt-0.5 animate-bounce" />
                                <div className="flex-1 min-w-0">
                                  <div className="text-[10px] font-black uppercase text-[#f5c258]">
                                    Apagou por acidente?
                                  </div>
                                  <p className="text-[11px] text-[#e2cfb0] mt-1 leading-snug">
                                    Seu projeto foi guardado aqui na <strong>Lixeira</strong>! Você pode recuperar a qualquer hora ou limpar quando quiser.
                                  </p>
                                  <div className="flex items-center gap-1.5 mt-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        sound.playClick();
                                        setShowProjectTrashTip(false);
                                        setShowProjectTrash(true);
                                      }}
                                      className="px-2 py-1 rounded bg-[var(--accent-color)] text-[#fff6e3] text-[9px] font-black uppercase border border-[#f0c46c]"
                                    >
                                      Ver Lixeira
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        sound.playClick();
                                        setShowProjectTrashTip(false);
                                      }}
                                      className="px-2 py-1 rounded bg-[#1b120c] text-[#d8c29d] text-[9px] font-bold uppercase border border-[#523722]"
                                    >
                                      Entendi
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                        <div className="flex items-center gap-2 bg-black/30 px-3 py-1.5 rounded-xl border border-white/10">
                          <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Grade:</span>
                          <input 
                            type="range" 
                            min="1" max="5" 
                            value={projectGridSize} 
                            onChange={(e) => setProjectGridSize(Number(e.target.value))}
                            className="w-24 accent-[var(--accent-color)]"
                          />
                        </div>
                      </div>
                    </div>

                    {savedProjects.length > 0 && (
                      <div className="flex flex-col sm:flex-row gap-2 pt-1">
                        <div className="relative flex-1">
                          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" />
                          <input
                            type="text"
                            value={projectSearch}
                            onChange={(e) => setProjectSearch(e.target.value)}
                            placeholder="Buscar projeto pelo nome..."
                            className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-black/30 border border-white/10 text-xs text-white placeholder:text-white/35 focus:border-[var(--accent-color)]"
                          />
                        </div>
                        <div className="flex items-center gap-1 bg-black/30 p-1 rounded-xl border border-white/10 shrink-0">
                          {[
                            { id: 'all', label: 'Todos' },
                            { id: 'animated', label: 'Animações' },
                            { id: 'static', label: 'Sprites' },
                          ].map(tab => (
                            <button
                              key={tab.id}
                              onClick={() => setProjectFilter(tab.id as any)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                                projectFilter === tab.id
                                  ? 'bg-[var(--accent-color)] text-white shadow'
                                  : 'text-white/60 hover:text-white'
                              }`}
                            >
                              {tab.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className={`grid gap-4 ${
                    {
                      1: "grid-cols-1",
                      2: "grid-cols-2",
                      3: "grid-cols-2 sm:grid-cols-3",
                      4: "grid-cols-3 sm:grid-cols-4 lg:grid-cols-5",
                      5: "grid-cols-4 sm:grid-cols-5 lg:grid-cols-6",
                    }[projectGridSize] || "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                  }`}>
                    {savedProjects.length === 0 ? (
                      <div className="col-span-full py-16 px-6 text-center bg-[#141418]/60 backdrop-blur-2xl rounded-3xl border border-white/5 flex flex-col items-center justify-center gap-3">
                        <div className="p-4 bg-[var(--accent-color)]/10 rounded-2xl text-[var(--accent-color)] border border-[var(--accent-color)]/20 shadow-inner">
                          <Palette size={36} />
                        </div>
                        <h3 className="text-base font-bold text-white tracking-wide">Sua galeria está vazia</h3>
                        <p className="text-xs text-white/50 max-w-sm">Crie seu primeiro projeto de pixel art no painel ao lado para começar a desenhar!</p>
                      </div>
                    ) : (
                      savedProjects
                        .filter(p => {
                          if (projectFilter === 'animated' && (!p.frames || p.frames.length <= 1)) return false;
                          if (projectFilter === 'static' && p.frames && p.frames.length > 1) return false;
                          if (projectSearch.trim() && !p.name.toLowerCase().includes(projectSearch.trim().toLowerCase())) return false;
                          return true;
                        })
                        .map(p => (
                        <div 
                          key={p.id} 
                          className="pixel-panel hover:border-[#f0c46c] rounded-lg transition-all duration-200 hover:-translate-y-1 shadow-[0_4px_0_#090503] relative group flex flex-col"
                        >
                          <div 
                            className="cursor-pointer relative aspect-square checkerboard-bg flex items-center justify-center p-3 overflow-hidden rounded-t-md border-b-2 border-[#523722]"
                            onClick={() => openProjectWithTransition(p)}
                          >
                            <div className="absolute inset-0 bg-black/20 pointer-events-none" />
                            {p.thumbnail ? (
                              <img 
                                src={p.thumbnail} 
                                alt={p.name} 
                                className="relative z-10 w-full h-full object-contain image-pixelated group-hover:scale-105 transition-transform duration-200" 
                              />
                            ) : (
                              <Palette className="relative z-10 text-[#9c8262] group-hover:text-[#f5c258] transition-colors" size={48} />
                            )}
                            
                            {/* Overlay de hover play */}
                            <div className="absolute inset-0 z-20 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <div className="p-3 bg-[var(--accent-color)] text-[#fff6e3] rounded-md border-2 border-[#f0c46c] shadow-[3px_3px_0_#090503] transform scale-75 group-hover:scale-100 transition-transform">
                                <Play size={22} className="fill-white translate-x-0.5" />
                              </div>
                            </div>

                            {/* Dimensions Badge */}
                            <div className="absolute top-2.5 left-2.5 z-20 bg-[#140d08]/90 font-pixel text-[8px] text-[#f5c258] px-2 py-1 rounded border border-[#6e4826] tracking-wider uppercase shadow-[2px_2px_0_#090503]">
                              {p.width}×{p.height}px{p.frames && p.frames.length > 1 ? ` • ${p.frames.length}f` : ''}
                            </div>
                          </div>

                          <div className="p-3.5 flex items-center justify-between gap-2 bg-[#1b120c] rounded-b-md">
                            <div 
                              className="min-w-0 flex-1 cursor-pointer" 
                              onClick={() => openProjectWithTransition(p)}
                            >
                              <h4 className="font-bold truncate text-sm text-[#f6ead3] group-hover:text-[#fff6e3] transition-colors">{p.name}</h4>
                              <span className="text-[10px] font-bold text-[#f5c258] tracking-wider uppercase">Abrir Projeto</span>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button 
                                type="button"
                                onClick={(e) => { 
                                  e.stopPropagation(); 
                                  sound.playClick();
                                  shareProject(p); 
                                }} 
                                className="p-2 text-[#cbb292] hover:text-[#f5c258] bg-[#241811] hover:bg-[#362417] border border-[#523722] rounded-md transition-colors" 
                                title="Compartilhar / Salvar"
                              >
                                <Share2 size={16} />
                              </button>
                              <button 
                                type="button"
                                onClick={(e) => { 
                                  e.stopPropagation(); 
                                  sound.playClick();
                                  setOpenMenuId(openMenuId === p.id ? null : p.id); 
                                }} 
                                className="p-2 text-[#f5c258] hover:text-[#fff6e3] bg-[#2a1c13] hover:bg-[#3d291a] border border-[#8b5a2b] rounded-md transition-colors" 
                                title="Configurações do Projeto"
                              >
                                <Settings size={16} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Vitrine Dinâmica Lá Embaixo: 400 Desenhos Prontos para Pintar por Números */}
              {pixelaShowcase.length > 0 && (
                <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 pb-8">
                  <div className="pixel-panel rounded-lg p-4 sm:p-5 flex flex-col gap-3.5 border-2 border-[#6e4826]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-md bg-[#161927] border-2 border-[#f0c46c] p-1 flex items-center justify-center shrink-0 overflow-hidden shadow">
                          <PixelaThumb
                            d={pixelaShowcase[(paintingPreviewIdx + 3) % pixelaShowcase.length]}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-pixel text-[10px] sm:text-xs text-[#f6ead3] uppercase tracking-wide">
                              Desenhos para Pintar
                            </h3>
                            <span className="px-1.5 py-0.5 rounded bg-[#f5c258] text-[#140d08] text-[9px] font-black uppercase">
                              {pixelaAll.length} Grátis
                            </span>
                          </div>
                          <p className="text-[11px] text-[#cbb292] font-medium">
                            Toque em qualquer desenho abaixo para colorir por números com XP, níveis e dicas
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          sound.playClick();
                          setSelectedPaintingId(null);
                          setShowPaintingsModal(true);
                        }}
                        className="px-3 py-1.5 rounded-md bg-[var(--accent-color)] hover:brightness-110 text-[#fff6e3] border border-[#f0c46c] text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-[0_2px_0_#090503] active:translate-y-0.5 transition-all"
                      >
                        <span>Ver Todos ({pixelaAll.length})</span>
                        <ChevronRight size={13} />
                      </button>
                    </div>

                    {/* Carrossel horizontal arrastável com desenhos do novo sistema Pixela */}
                    <div
                      style={{ touchAction: 'pan-x', WebkitOverflowScrolling: 'touch' }}
                      className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar snap-x snap-mandatory"
                    >
                      {pixelaShowcase.map((item) => (
                        <motion.button
                          key={item.id}
                          whileHover={{ y: -3, scale: 1.03 }}
                          whileTap={{ scale: 0.96 }}
                          onClick={() => {
                            sound.playClick();
                            setSelectedPaintingId(item.id);
                            setShowPaintingsModal(true);
                          }}
                          className="shrink-0 w-28 sm:w-32 bg-[#1b120c] hover:bg-[#2a1c13] border-2 border-[#523722] hover:border-[#f5c258] rounded-md overflow-hidden shadow-[0_3px_0_#090503] flex flex-col text-left snap-start transition-colors group"
                        >
                          <div className="relative w-full aspect-square bg-[#161927] p-2.5 flex items-center justify-center overflow-hidden border-b border-[#523722]">
                            <PixelaThumb
                              d={item}
                              className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-200"
                            />
                            <span className="absolute top-1 left-1 px-1 py-0.5 rounded bg-[#140d08]/85 text-[#f5c258] text-[7px] font-black uppercase border border-[#6e4826]">
                              {item.colors} cores
                            </span>
                            <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-[#2d573b]/95 text-[#fff6e3] text-[7px] font-black uppercase opacity-90 group-hover:opacity-100">
                              Pintar
                            </span>
                          </div>
                          <div className="p-2 flex flex-col gap-0.5">
                            <span className="text-[10px] font-black text-[#f6ead3] truncate w-full">
                              {item.name}
                            </span>
                            <span className="text-[8px] font-bold text-[#9c8262] truncate w-full">
                              {PIXELA_DIFF_LABEL[item.difficulty]} • {item.width}×{item.height}
                            </span>
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Área Dinâmica 3D ao Vivo Lá Embaixo (Visualização 360° + Acesso Rápido ao Estúdio Voxel) */}
              <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 pb-10">
                <div className="pixel-panel rounded-lg p-4 sm:p-5 flex flex-col gap-4 border-2 border-[#8b5a2b]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-md bg-[#1c3252] border-2 border-[#60a5fa] text-[#93c5fd]">
                        <Box size={20} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-pixel text-[10px] sm:text-xs text-[#f6ead3] uppercase tracking-wide">
                            Oficina Pixel Art Voxel 3D
                          </h3>
                          <span className="px-1.5 py-0.5 rounded bg-[#60a5fa] text-[#0b1526] text-[9px] font-black uppercase">
                            Ao Vivo 360°
                          </span>
                        </div>
                        <p className="text-[11px] text-[#cbb292] font-medium">
                          Gire o modelo 3D abaixo com o dedo e toque para esculpir com profundidade, arrastar blocos, esticar, afundar e separar peças
                        </p>
                      </div>
                    </div>
                  </div>

                  <VoxelPreviewStage
                    onOpenStudio={(preset) => {
                      setVoxelPreset(preset);
                      setShowVoxelStudio(true);
                    }}
                  />
                </div>
              </div>
            </motion.div>
          )}

          {/* Aba de Perfil do Artista - Layout Clean & Otimizado */}
          {activeTab === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="flex-1 max-w-6xl mx-auto w-full p-4 sm:p-6 flex flex-col gap-6"
            >
              {/* Header Rústico do Perfil com Botão X de Voltar */}
              <div className="pixel-floating-panel rounded-lg p-6 sm:p-7 relative overflow-hidden flex flex-col gap-6">
                
                {/* Botão X para Voltar ao Menu Principal */}
                <div className="flex items-center justify-between border-b-2 border-[#523722] pb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-[#1b120c] text-[#f5c258] rounded-md border border-[#8b5a2b]">
                      <User size={20} />
                    </div>
                    <div>
                      <h2 className="font-pixel text-base sm:text-lg text-[#f6ead3] tracking-wide">Meu Perfil de Artista</h2>
                      <p className="text-xs text-[#cbb292]">Gerencie sua foto, nome e veja suas estatísticas</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {session && (
                      <>
                        <button
                          onClick={() => { sound.playClick(); handleSignOut(); }}
                          className="p-2.5 bg-[#361614] hover:bg-[#5c201b] text-[#f5b4ad] rounded-md border border-[#7f1d1d] transition-all active:scale-95 flex items-center gap-2 font-bold text-xs"
                          title="Sair da Conta (Logout)"
                        >
                          <LogOut size={16} />
                          <span>Deslogar</span>
                        </button>
                        <button
                          onClick={handleDeleteAccount}
                          className="p-2.5 bg-[#241010] hover:bg-[#6e1a1a] text-[#fca5a5] rounded-md border border-[#991b1b] transition-all active:scale-95 flex items-center gap-1.5 font-bold text-xs"
                          title="Excluir conta e todos os dados permanentemente"
                        >
                          <Trash2 size={15} />
                          <span className="hidden sm:inline">Excluir Conta</span>
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => { sound.playClick(); setActiveTab('home'); }}
                      className="p-2.5 bg-[#1b120c] hover:bg-[#38271c] text-[#d8c29d] hover:text-[#fff6e3] rounded-md border border-[#523722] transition-all active:scale-95 flex items-center gap-2 font-bold text-xs"
                      title="Voltar aos Projetos (X)"
                    >
                      <span>Voltar</span>
                      <X size={18} />
                    </button>
                  </div>
                </div>

                {/* Perfil & Detalhes do Usuário */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left w-full md:w-auto">
                    
                    {/* Foto de Perfil / Avatar */}
                    <div 
                      className="relative group shrink-0 cursor-pointer" 
                      onClick={() => { sound.playClick(); setShowAvatarPicker(true); }}
                      title="Clique para alterar sua foto de perfil"
                    >
                      <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-lg overflow-hidden border-4 border-[#f0c46c] shadow-[0_4px_0_#090503] bg-[#140d08] flex items-center justify-center relative transition-all duration-200 group-hover:scale-105">
                        {profileImage ? (
                          <img src={profileImage} alt="Perfil" className="w-full h-full object-cover" />
                        ) : (
                          <User size={48} className="text-[#9c8262] group-hover:text-[#f6ead3] transition-colors" />
                        )}
                        
                        <div className="absolute inset-0 bg-black/65 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center text-[#fff6e3]">
                          <ImageIcon size={22} className="text-[#f5c258] mb-1" />
                          <span className="text-[9px] font-black uppercase tracking-widest text-center px-1">Alterar Foto</span>
                        </div>
                      </div>

                      <button
                        onClick={(e) => { e.stopPropagation(); sound.playClick(); avatarFileInputRef.current?.click(); }}
                        className="absolute -bottom-1 -right-1 p-2 bg-[var(--accent-color)] hover:brightness-110 text-[#fff6e3] rounded-md shadow-md border-2 border-[#140d08] group-hover:scale-110 transition-transform"
                        title="Enviar Foto da Galeria / PC"
                      >
                        <ImageIcon size={14} />
                      </button>
                    </div>

                    {/* Nome do Artista & Status */}
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2 justify-center sm:justify-start">
                        <input
                          type="text"
                          value={profileName}
                          onChange={(e) => handleUpdateProfileName(e.target.value)}
                          onBlur={() => authService.updateProfile({ display_name: profileName }).catch(() => {})}
                          placeholder="Seu Nome de Artista..."
                          className="text-xl sm:text-2xl font-black bg-[#1b120c] focus:bg-[#140d08] border-2 border-[#523722] focus:border-[#f0c46c] px-3.5 py-1 rounded-md outline-none text-[#f6ead3] transition-all max-w-[260px]"
                        />
                        <Pencil size={16} className="text-[#cbb292] shrink-0" />
                      </div>
                      <div className="flex items-center gap-2 justify-center sm:justify-start flex-wrap">
                        <span className="text-[11px] font-bold text-[#86efac] bg-[#163a24] px-3 py-0.5 rounded border border-[#2f6f44] uppercase tracking-wider flex items-center gap-1">
                          <Check size={12} /> Estúdio Completo Free
                        </span>
                        <span className="text-xs font-semibold text-[#cbb292]">
                          {savedProjects.length} Artes Criadas
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Estatísticas Limpas + Botão Baixar APK */}
                  <div className="flex items-center gap-6 bg-[#1b120c] px-6 py-4 rounded-md border-2 border-[#523722] shrink-0 w-full md:w-auto justify-around flex-wrap">
                    <div className="text-center">
                      <div className="text-2xl font-black text-[#f5c258]">{savedProjects.length}</div>
                      <div className="text-[10px] font-bold text-[#cbb292] uppercase tracking-widest mt-0.5">Projetos</div>
                    </div>
                    <div className="w-px h-8 bg-[#523722]" />
                    <div className="text-center">
                      <div className="text-2xl font-black text-[#86efac]">
                        {savedProjects.reduce((acc, p) => acc + (p.frames?.length || 1), 0)}
                      </div>
                      <div className="text-[10px] font-bold text-[#cbb292] uppercase tracking-widest mt-0.5">Quadros</div>
                    </div>
                    {!Capacitor.isNativePlatform() && (
                      <a
                        href={CONFIG.DOWNLOAD_APK_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2.5 bg-[#163a24] hover:bg-[#1e4d30] text-[#86efac] border border-[#2f6f44] text-xs font-black rounded-md transition-all flex items-center justify-center gap-2 no-underline uppercase tracking-wider ml-auto"
                      >
                        <Download size={16} /> <span>Baixar APK Android</span>
                      </a>
                    )}
                  </div>
                </div>

                {/* Card de Segurança da Conta & Alteração de Senha */}
                <div className="mt-2 bg-[#1b120c] rounded-md p-5 sm:p-6 border-2 border-[#523722] space-y-4">
                  <div className="flex items-center justify-between gap-4 border-b border-[#402b1c] pb-4 flex-wrap">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-[#362417] border border-[#8b5a2b] rounded-md text-[#f5c258]">
                        <Lock size={20} />
                      </div>
                      <div>
                        <h3 className="text-base font-black text-[#f6ead3] uppercase tracking-wider">Segurança da Conta & Senha</h3>
                        <p className="text-xs text-[#cbb292]">E-mail Cadastrado: <strong className="text-[#f5c258]">{session?.user?.email || localStorage.getItem('pixel_user_email') || 'Visitante'}</strong></p>
                      </div>
                    </div>
                    <span className="text-[10px] font-black uppercase text-[#86efac] bg-[#163a24] px-3 py-1 rounded border border-[#2f6f44]">
                      {session ? '✓ CONTA CONECTADA' : 'MODO VISITANTE'}
                    </span>
                  </div>

                  <form onSubmit={handleChangePassword} className="space-y-4 pt-2">
                    <h4 className="text-xs font-bold text-[#e8d5b7] uppercase tracking-wider">Alterar Senha de Acesso</h4>

                    {passwordChangeSuccess && (
                      <div className="p-3 bg-[#163a24] border border-[#2f6f44] text-[#86efac] text-xs font-bold rounded-md flex items-center gap-2">
                        <span>{passwordChangeSuccess}</span>
                      </div>
                    )}

                    {passwordChangeError && (
                      <div className="p-3 bg-[#3d1a16] border border-[#991b1b] text-[#fecaca] text-xs font-bold rounded-md flex items-center gap-2">
                        <span>{passwordChangeError}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-bold text-[#cbb292] uppercase tracking-wider block mb-1">Nova Senha</label>
                        <input 
                          type="password" 
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Mínimo 6 caracteres..."
                          className="w-full bg-[#140d08] border-2 border-[#523722] focus:border-[#f0c46c] px-4 py-2.5 rounded-md text-xs text-[#f6ead3] outline-none transition-all"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-[#cbb292] uppercase tracking-wider block mb-1">Confirmar Nova Senha</label>
                        <input 
                          type="password" 
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Repita a nova senha..."
                          className="w-full bg-[#140d08] border-2 border-[#523722] focus:border-[#f0c46c] px-4 py-2.5 rounded-md text-xs text-[#f6ead3] outline-none transition-all"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isChangingPassword}
                      className="px-6 py-3 bg-[var(--accent-color)] hover:brightness-110 text-[#fff6e3] font-black text-xs uppercase tracking-wider rounded-md border-2 border-[#f0c46c] shadow-[0_3px_0_#090503] active:translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      <Lock size={15} />
                      <span>{isChangingPassword ? 'Atualizando Senha...' : 'Atualizar Senha'}</span>
                    </button>
                  </form>
                </div>
              </div>

              {/* Seção da Galeria Pessoal do Artista */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-black text-[#f6ead3] flex items-center gap-2.5">
                    <Palette size={22} className="text-[#f5c258]" /> Desenhos Salvos no Perfil
                  </h3>
                  <span className="text-xs font-semibold text-[#cbb292] hidden sm:inline">
                    Toque em qualquer projeto para abrir no editor!
                  </span>
                </div>

                {savedProjects.length === 0 ? (
                  <div className="py-16 text-center pixel-panel rounded-lg flex flex-col items-center justify-center gap-3">
                    <Palette size={40} className="text-[#9c8262]" />
                    <p className="text-sm font-bold text-[#d8c29d]">Sua galeria pessoal está vazia.</p>
                    <button 
                      onClick={() => { sound.playClick(); setActiveTab('home'); }} 
                      className="px-5 py-2.5 bg-[var(--accent-color)] text-[#fff6e3] text-xs font-bold rounded-md border-2 border-[#f0c46c] uppercase tracking-wider active:scale-95 transition-all"
                    >
                      Criar Novo Desenho
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {savedProjects.map((p) => (
                      <div 
                        key={p.id}
                        onClick={() => openProjectWithTransition(p)}
                        className="pixel-panel hover:border-[#f0c46c] rounded-lg transition-all duration-200 hover:-translate-y-1 cursor-pointer group flex flex-col overflow-hidden relative"
                      >
                        <div className="aspect-square checkerboard-bg flex items-center justify-center p-3 relative overflow-hidden border-b-2 border-[#523722]">
                          {p.thumbnail ? (
                            <img src={p.thumbnail} alt={p.name} className="w-full h-full object-contain image-pixelated group-hover:scale-105 transition-transform duration-200" />
                          ) : (
                            <Palette size={36} className="text-[#9c8262]" />
                          )}
                          <div className="absolute top-2 left-2 bg-[#140d08]/90 text-[9px] font-bold text-[#f5c258] px-2 py-0.5 rounded border border-[#6e4826] tracking-wider uppercase">
                            {p.width}×{p.height}px
                          </div>
                        </div>
                        <div className="p-3 flex items-center justify-between bg-[#1b120c]">
                          <div className="min-w-0 flex-1">
                            <h4 className="font-bold truncate text-xs text-[#f6ead3]">{p.name}</h4>
                            <span className="text-[9px] font-bold text-[#f5c258] tracking-wider uppercase">Abrir Projeto</span>
                          </div>
                          <Play size={16} className="text-[#cbb292] group-hover:text-[#f5c258] transition-all shrink-0" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navegação Inferior Removida */}

      {/* Modais fora das abas */}
      <AnimatePresence>
        {zoomedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/92 flex flex-col items-center justify-center p-4 backdrop-blur-md"
            onClick={() => setZoomedImage(null)}
          >
            <button
              onClick={() => setZoomedImage(null)}
              className="absolute top-4 right-4 p-2.5 bg-[#241811] hover:bg-[#5c201b] text-[#f6ead3] rounded-md border-2 border-[#8b5a2b] shadow-lg transition-all"
              title="Fechar Foto"
            >
              <X size={20} />
            </button>
            <motion.img
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              src={zoomedImage}
              alt="Visualização"
              className="max-w-[92vw] max-h-[84vh] object-contain shadow-2xl rounded-lg border-2 border-[#6e4826]"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
        
        {showSettings && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/80 overflow-y-auto" onClick={() => setShowSettings(false)}>
             <div className="pixel-floating-panel w-full max-w-4xl p-6 sm:p-8 rounded-lg relative my-auto flex flex-col gap-6" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center pb-4 border-b-2 border-[#523722]">
                  <h3 className="font-pixel text-lg sm:text-xl text-[#f6ead3] flex items-center gap-3"><Settings className="text-[#f5c258]" /> Configurações</h3>
                  <button onClick={() => setShowSettings(false)} className="p-2 bg-[#1b120c] hover:bg-[#5c201b] text-[#d8c29d] hover:text-[#fff6e3] border border-[#523722] rounded-md transition-colors"><X size={20} /></button>
                </div>
                
                <div className="flex flex-col gap-7">
                  {/* Themes - TODOS LIBERADOS GRATIS */}
                  <div>
                    <h4 className="font-bold text-base sm:text-lg text-[#f6ead3] mb-3 flex items-center gap-2">
                      <Palette className="text-[#f5c258]" size={18} /> Temas do Aplicativo (Todos Liberados Grátis)
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 max-h-[42vh] overflow-y-auto pr-1 custom-scrollbar">
                      {themes.map((theme) => {
                        const isActive = currentThemeId === theme.id;
                        return (
                          <button
                            key={theme.id}
                            onClick={() => changeTheme(theme.id)}
                            className={`relative flex flex-col items-center gap-2 p-3 rounded-md border-2 transition-all duration-150 ${
                              isActive
                                ? 'border-[#f0c46c] bg-[#362417] shadow-[0_3px_0_#090503]'
                                : 'border-[#523722] bg-[#1b120c] hover:border-[#8b5a2b]'
                            }`}
                          >
                            <div className="w-12 h-12 rounded overflow-hidden flex relative border-2 border-[#120a06]" style={{ backgroundColor: theme.colors.bgApp }}>
                              <div className="w-1/2 h-full" style={{ backgroundColor: theme.colors.bgSurface }} />
                              <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-5 h-5 rounded border-2" style={{ backgroundColor: theme.colors.accentColor, borderColor: theme.colors.bgElement }} />
                              </div>
                            </div>
                            <span className={`text-xs font-bold text-center ${isActive ? 'text-[#f5c258]' : 'text-[#e8d5b7]'}`}>{theme.name}</span>
                            {isActive && (
                              <span className="absolute top-1.5 right-1.5 bg-[#c9721c] text-[#140d08] rounded p-0.5 border border-[#f0c46c]">
                                <Check size={11} strokeWidth={3} />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="h-0.5 bg-[#523722]" />

                  {/* Audio */}
                  <div>
                    <h4 className="font-bold text-base sm:text-lg text-[#f6ead3] mb-3">
                      Áudio e Músicas
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-4 bg-[#1b120c] rounded-md border-2 border-[#523722] flex items-center justify-between">
                        <div>
                          <span className="block font-bold text-sm text-[#f6ead3]">Efeitos Sonoros</span>
                          <span className="text-xs text-[#9c8262] font-semibold">Cliques e sons ao desenhar</span>
                        </div>
                        <button onClick={toggleSfx} className={`w-12 h-6 rounded p-1 border border-[#120a06] transition-colors ${sfxEnabled ? 'bg-[var(--accent-color)]' : 'bg-[#38271c]'}`}>
                          <div className={`w-4 h-3.5 rounded-[2px] bg-[#f6ead3] border border-[#120a06] transition-transform ${sfxEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
                        </button>
                      </div>
                      <div className="p-4 bg-[#1b120c] rounded-md border-2 border-[#523722] flex items-center justify-between">
                        <div>
                          <span className="block font-bold text-sm text-[#f6ead3]">Músicas de Fundo</span>
                          <span className="text-xs text-[#9c8262] font-semibold">3 faixas Café Swing completas</span>
                        </div>
                        <button onClick={toggleBgm} className={`w-12 h-6 rounded p-1 border border-[#120a06] transition-colors ${bgmEnabled ? 'bg-[var(--accent-color)]' : 'bg-[#38271c]'}`}>
                          <div className={`w-4 h-3.5 rounded-[2px] bg-[#f6ead3] border border-[#120a06] transition-transform ${bgmEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="h-0.5 bg-[#523722]" />

                  {/* Tutorials & Help */}
                  <div>
                    <h4 className="font-bold text-base sm:text-lg text-[#f6ead3] mb-3 flex items-center gap-2">
                      <BookOpen className="text-[#f5c258]" size={18} /> Tutoriais e Ajuda
                    </h4>
                    <button onClick={() => { setShowSettings(false); setIsTutorialOpen(true); }} className="w-full p-4 bg-[#1b120c] hover:bg-[#2a1c13] rounded-md border-2 border-[#523722] flex items-center justify-between transition-colors text-left group">
                      <div>
                        <span className="block font-bold text-sm text-[#f6ead3] group-hover:text-[#f5c258] transition-colors">Assistir Tutorial Novamente</span>
                        <span className="text-xs text-[#9c8262] font-semibold">Reveja o guia inicial passo a passo</span>
                      </div>
                      <PlayCircle size={24} className="text-[#f5c258]" />
                    </button>
                  </div>

                  <div className="h-0.5 bg-[#523722]" />

                  {/* Privacidade, Termos e Exclusão de Conta (Obrigatório Google Play) */}
                  <div className="flex flex-col gap-3">
                    <h4 className="font-bold text-base sm:text-lg text-[#f6ead3] flex items-center gap-2">
                      <Shield className="text-[#f5c258]" size={18} /> Privacidade, Termos &amp; Conta
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <a
                        href={CONFIG.PRIVACY_POLICY_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3.5 bg-[#1b120c] hover:bg-[#2a1c13] rounded-md border-2 border-[#523722] hover:border-[#f0c46c] flex items-center justify-between transition-colors"
                      >
                        <div>
                          <span className="block font-bold text-sm text-[#f6ead3]">Política de Privacidade</span>
                          <span className="text-[11px] text-[#9c8262] font-semibold">Termos de uso e dados do app</span>
                        </div>
                        <ExternalLink size={16} className="text-[#f5c258] shrink-0" />
                      </a>
                      <button
                        type="button"
                        onClick={handleDeleteAccount}
                        className="p-3.5 bg-[#291312] hover:bg-[#4a1a18] rounded-md border-2 border-[#7f1d1d] flex items-center justify-between transition-colors text-left"
                      >
                        <div>
                          <span className="block font-bold text-sm text-[#fca5a5]">Excluir Minha Conta e Dados</span>
                          <span className="text-[11px] text-[#d69e9e] font-semibold">Remove perfil e projetos salvos</span>
                        </div>
                        <Trash2 size={16} className="text-[#fca5a5] shrink-0" />
                      </button>
                    </div>
                  </div>
                </div>
             </div>
          </div>
        )}

        {renamingProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="fixed inset-0 z-[220] flex items-center justify-center p-4 bg-black/80"
            onClick={() => setRenamingProject(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.14 }}
              className="pixel-floating-panel w-full max-w-sm p-6 rounded-lg space-y-4"
              onClick={e => e.stopPropagation()}
            >
              <h3 className="font-pixel text-sm text-[#f6ead3] flex items-center gap-2">
                <Pencil size={16} className="text-[#f5c258]" />
                Renomear Projeto
              </h3>
              <input
                type="text"
                autoFocus
                value={renamingProject.name}
                onChange={(e) => setRenamingProject({ ...renamingProject, name: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitRenameProject();
                  if (e.key === 'Escape') setRenamingProject(null);
                }}
                className="w-full px-3.5 py-2.5 rounded-md bg-[#1b120c] border-2 border-[#523722] text-sm font-bold text-[#f6ead3] focus:border-[#f0c46c] outline-none"
                placeholder="Nome do projeto"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => setRenamingProject(null)}
                  className="px-4 py-2 rounded-md bg-[#1b120c] hover:bg-[#38271c] border border-[#523722] text-xs font-bold text-[#cbb292]"
                >
                  Cancelar
                </button>
                <button
                  onClick={commitRenameProject}
                  className="px-4 py-2 rounded-md bg-[var(--accent-color)] border border-[#f0c46c] hover:brightness-110 text-xs font-black text-[#fff6e3]"
                >
                  Salvar Nome
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Modal Centralizado de Opções/Configurações do Projeto (corrige menu cortado da folha!) */}
        {openMenuId && (() => {
          const p = savedProjects.find(proj => proj.id === openMenuId);
          if (!p) return null;
          return (
            <motion.div
              key="project-config-modal"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14 }}
              className="fixed inset-0 z-[210] flex items-center justify-center p-4 bg-black/80"
              onClick={() => setOpenMenuId(null)}
            >
              <motion.div
                initial={{ scale: 0.94, opacity: 0, y: 12 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.94, opacity: 0, y: 12 }}
                className="pixel-floating-panel w-full max-w-md rounded-lg overflow-hidden flex flex-col max-h-[90vh]"
                onClick={e => e.stopPropagation()}
              >
                {/* Header com preview do projeto */}
                <div className="px-5 py-3.5 border-b-2 border-[#523722] bg-[#362417] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded border-2 border-[#8b5a2b] checkerboard-bg flex items-center justify-center overflow-hidden shrink-0">
                      {p.thumbnail ? (
                        <img src={p.thumbnail} alt={p.name} className="w-full h-full object-contain image-pixelated" />
                      ) : (
                        <Palette size={18} className="text-[#f5c258]" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[9px] font-bold uppercase text-[#f5c258] tracking-widest">
                        Configurações da Folha
                      </span>
                      <h3 className="text-sm font-black text-[#f6ead3] truncate">
                        {p.name} ({p.width}×{p.height})
                      </h3>
                    </div>
                  </div>
                  <button
                    onClick={() => setOpenMenuId(null)}
                    className="p-2 bg-[#1b120c] hover:bg-[#5c201b] text-[#d8c29d] hover:text-[#fff6e3] border border-[#523722] rounded transition-colors shrink-0"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="p-5 space-y-4 overflow-y-auto custom-scrollbar">
                  {/* Abrir Direto */}
                  <button
                    onClick={() => {
                      setOpenMenuId(null);
                      openProjectWithTransition(p);
                    }}
                    className="w-full py-3 bg-[var(--accent-color)] hover:brightness-110 text-[#fff6e3] border-2 border-[#f0c46c] rounded-md font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_3px_0_#090503]"
                  >
                    <Play size={15} className="fill-current" /> Abrir Desenho no Editor
                  </button>

                  {/* Exportar PNG */}
                  <div className="p-3 bg-[#1b120c] rounded-md border-2 border-[#523722] space-y-2">
                    <div className="text-[11px] font-bold text-[#f5c258] uppercase tracking-wider flex items-center gap-1.5">
                      <FileImage size={13} /> Exportar PNG Transparente
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <button onClick={() => { downloadProject(p, 'png'); setOpenMenuId(null); }} className="py-2 text-xs font-bold bg-[#241811] hover:bg-[var(--accent-color)] text-[#f6ead3] rounded border border-[#523722] flex items-center justify-center gap-1"><Download size={12} /> Original</button>
                      <button onClick={() => { downloadProject(p, 'png', 1); setOpenMenuId(null); }} className="py-2 text-xs font-bold bg-[#241811] hover:bg-[var(--accent-color)] text-[#f6ead3] rounded border border-[#523722] flex items-center justify-center gap-1"><Download size={12} /> 1080p</button>
                      <button onClick={() => { downloadProject(p, 'png', 4); setOpenMenuId(null); }} className="py-2 text-xs font-bold bg-[#241811] hover:bg-[var(--accent-color)] text-[#f6ead3] rounded border border-[#523722] flex items-center justify-center gap-1"><Download size={12} /> 4K</button>
                    </div>
                  </div>

                  {/* Exportar JPG */}
                  <div className="p-3 bg-[#1b120c] rounded-md border-2 border-[#523722] space-y-2">
                    <div className="text-[11px] font-bold text-[#f5c258] uppercase tracking-wider flex items-center gap-1.5">
                      <ImageIcon size={13} /> Exportar JPG
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <button onClick={() => { downloadProject(p, 'jpeg'); setOpenMenuId(null); }} className="py-2 text-xs font-bold bg-[#241811] hover:bg-[var(--accent-color)] text-[#f6ead3] rounded border border-[#523722] flex items-center justify-center gap-1"><Download size={12} /> Original</button>
                      <button onClick={() => { downloadProject(p, 'jpeg', 1); setOpenMenuId(null); }} className="py-2 text-xs font-bold bg-[#241811] hover:bg-[var(--accent-color)] text-[#f6ead3] rounded border border-[#523722] flex items-center justify-center gap-1"><Download size={12} /> 1080p</button>
                      <button onClick={() => { downloadProject(p, 'jpeg', 4); setOpenMenuId(null); }} className="py-2 text-xs font-bold bg-[#241811] hover:bg-[var(--accent-color)] text-[#f6ead3] rounded border border-[#523722] flex items-center justify-center gap-1"><Download size={12} /> 4K</button>
                    </div>
                  </div>

                  {/* GIF Animado (se aplicável) */}
                  {p.frames && p.frames.length > 1 && (
                    <div className="p-3 bg-[#1b120c] rounded-md border-2 border-[#523722] space-y-2">
                      <div className="text-[11px] font-bold text-[#86efac] uppercase tracking-wider flex items-center gap-1.5">
                        <Film size={13} /> Exportar GIF Animado
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <button onClick={() => { downloadGif(p); setOpenMenuId(null); }} disabled={exportingId === p.id} className="py-2 text-xs font-bold bg-[#241811] hover:bg-[#163a24] text-[#f6ead3] rounded border border-[#523722] flex items-center justify-center gap-1 disabled:opacity-50"><Film size={12} /> Original</button>
                        <button onClick={() => { downloadGif(p, 1); setOpenMenuId(null); }} disabled={exportingId === p.id} className="py-2 text-xs font-bold bg-[#241811] hover:bg-[#163a24] text-[#f6ead3] rounded border border-[#523722] flex items-center justify-center gap-1 disabled:opacity-50"><Film size={12} /> 1080p</button>
                        <button onClick={() => { downloadGif(p, 4); setOpenMenuId(null); }} disabled={exportingId === p.id} className="py-2 text-xs font-bold bg-[#241811] hover:bg-[#163a24] text-[#f6ead3] rounded border border-[#523722] flex items-center justify-center gap-1 disabled:opacity-50"><Film size={12} /> 4K</button>
                      </div>
                    </div>
                  )}

                  {/* Compartilhar */}
                  <div className="p-3 bg-[#1b120c] rounded-md border-2 border-[#523722] space-y-2">
                    <div className="text-[11px] font-bold text-[#cbb292] uppercase tracking-wider flex items-center gap-1.5">
                      <Share2 size={13} /> Compartilhar Arte
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button onClick={() => { shareProject(p, 'png'); setOpenMenuId(null); }} className="py-2 text-xs font-bold bg-[#241811] hover:bg-[#362417] text-[#f6ead3] rounded border border-[#523722] flex items-center justify-center gap-1.5"><FileImage size={13} /> Enviar PNG</button>
                      <button onClick={() => { shareProject(p, 'jpeg'); setOpenMenuId(null); }} className="py-2 text-xs font-bold bg-[#241811] hover:bg-[#362417] text-[#f6ead3] rounded border border-[#523722] flex items-center justify-center gap-1.5"><ImageIcon size={13} /> Enviar JPG</button>
                    </div>
                  </div>

                  {/* Ações do Projeto */}
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <button onClick={() => { duplicateProject(p.id); setOpenMenuId(null); }} className="py-2.5 text-xs font-bold text-[#f6ead3] bg-[#241811] hover:bg-[#362417] rounded-md border-2 border-[#523722] flex flex-col items-center justify-center gap-1"><Copy size={14} /><span>Duplicar</span></button>
                    <button onClick={() => { const id = p.id; setOpenMenuId(null); renameProject(id); }} className="py-2.5 text-xs font-bold text-[#f5c258] bg-[#241811] hover:bg-[#362417] rounded-md border-2 border-[#523722] flex flex-col items-center justify-center gap-1"><Pencil size={14} /><span>Renomear</span></button>
                    <button onClick={() => { deleteProject(p.id); setOpenMenuId(null); }} className="py-2.5 text-xs font-bold text-[#fca5a5] bg-[#361614] hover:bg-[#5c201b] rounded-md border-2 border-[#7f1d1d] flex flex-col items-center justify-center gap-1"><Trash2 size={14} /><span>Excluir</span></button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      <DrawingTipsModal
        isOpen={showTutorials}
        onClose={() => setShowTutorials(false)}
        onStartInteractiveTour={() => setIsTutorialOpen(true)}
      />

      <OnboardingTutorial 
        isOpen={isTutorialOpen} 
        onClose={() => setIsTutorialOpen(false)} 
        mode="menu" 
      />

      {/* Avatar Picker Modal - TODOS OS AVATARES LIBERADOS FREE */}
      <AnimatePresence>
        {showAvatarPicker && (
          <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowAvatarPicker(false)} className="absolute inset-0 bg-black/85" />
            <motion.div 
              initial={{ scale: 0.94, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 16 }}
              className="relative w-full max-w-lg pixel-floating-panel rounded-lg overflow-hidden flex flex-col max-h-[85vh]"
            >
              <div className="px-6 py-4 border-b-2 border-[#523722] flex items-center justify-between bg-[#362417]">
                <div>
                  <h3 className="font-pixel text-base text-[#f6ead3] uppercase tracking-tight">Escolha seu Avatar</h3>
                  <p className="text-[11px] font-bold text-[#f5c258] uppercase tracking-widest mt-0.5">Todos os Avatares & GIFs Liberados</p>
                </div>
                <button onClick={() => setShowAvatarPicker(false)} className="p-2 flex items-center justify-center bg-[#1b120c] hover:bg-[#5c201b] text-[#d8c29d] hover:text-[#fff6e3] border border-[#523722] rounded-md transition-all">
                  <X size={18} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                {/* Upload Custom Photo from Device */}
                <div className="mb-6">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      avatarFileInputRef.current?.click();
                    }}
                    className="w-full p-3.5 bg-[#2a1c13] hover:bg-[#382519] text-[#f6ead3] rounded-md border-2 border-[#8b5a2b] hover:border-[#f0c46c] shadow-[0_3px_0_#090503] transition-all flex items-center justify-center gap-3 font-bold text-xs uppercase tracking-wider cursor-pointer"
                  >
                    <ImageIcon size={18} className="text-[#f5c258]" />
                    <span>Enviar Foto da Galeria / PC</span>
                  </button>
                </div>

                {/* Standard Avatars */}
                <div className="mb-8">
                  <h3 className="text-xs font-black text-[#cbb292] uppercase tracking-widest mb-4 flex items-center gap-2">
                    <User size={14} /> Avatares Clássicos
                  </h3>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {avatars.map((url, i) => (
                      <motion.button 
                        key={i} 
                        whileHover={{ scale: 1.05 }} 
                        whileTap={{ scale: 0.95 }} 
                        onClick={async () => {
                          setProfileImage(url);
                          setShowAvatarPicker(false);
                          sound.playClick();
                          localStorage.setItem('pixel_profile_image', url);
                          authService.updateProfile({ avatar_url: url }).catch(() => {});
                        }}
                        className={`relative aspect-square rounded-md overflow-hidden border-2 transition-all ${
                          profileImage === url ? 'border-[#f0c46c] ring-2 ring-[#f5c258]' : 'border-[#523722] opacity-80 hover:opacity-100'
                        }`}
                      >
                        <img src={url} className="w-full h-full object-cover" />
                        {profileImage === url && <div className="absolute inset-0 bg-black/25 flex items-center justify-center"><Check className="text-[#140d08] bg-[#f5c258] rounded p-1" size={18} /></div>}
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Animated Avatars (Free!) */}
                <div className="mb-4">
                  <h3 className="text-xs font-black text-[#f5c258] uppercase tracking-widest mb-4 flex items-center gap-2">
                    <Sparkles size={14} /> Avatares Animados (Grátis)
                  </h3>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {proAvatars.map((url, i) => (
                      <motion.button 
                        key={i} 
                        whileHover={{ scale: 1.05 }} 
                        whileTap={{ scale: 0.95 }} 
                        onClick={async () => { 
                          setProfileImage(url); 
                          setShowAvatarPicker(false);
                          sound.playClick(); 
                          localStorage.setItem('pixel_profile_image', url);
                          authService.updateProfile({ avatar_url: url }).catch(() => {});
                        }}
                        className={`relative aspect-square rounded-md overflow-hidden border-2 transition-all ${
                          profileImage === url ? 'border-[#f0c46c] ring-2 ring-[#f5c258]' : 'border-[#523722] hover:opacity-100'
                        }`}
                      >
                        <img src={url} className="w-full h-full object-cover" />
                        {profileImage === url && <div className="absolute inset-0 bg-black/25 flex items-center justify-center"><Check className="text-[#140d08] bg-[#f5c258] rounded p-1" size={18} /></div>}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-4 border-t-2 border-[#523722] bg-[#140d08] flex items-center justify-center">
                <p className="text-[10px] font-bold text-[#cbb292] uppercase text-center">Essas fotos aparecem no seu perfil de artista.</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Global File Inputs for Avatar Photo & Photo-to-Project Import */}
      <input
        type="file"
        ref={avatarFileInputRef}
        className="hidden"
        accept="image/*"
        onChange={handleCustomAvatarUpload}
      />
      <input
        type="file"
        ref={importPhotoProjectInputRef}
        className="hidden"
        accept="image/*"
        onChange={handleImportPhotoAsProject}
      />

      {/* Modal Lixeira de Projetos Deletados */}
      <AnimatePresence>
        {showProjectTrash && (
          <div
            className="fixed inset-0 z-[230] flex items-center justify-center p-4 bg-black/80"
            onClick={() => setShowProjectTrash(false)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 14 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 14 }}
              className="pixel-floating-panel w-full max-w-lg max-h-[82vh] rounded-lg p-5 flex flex-col gap-4 text-[#f6ead3]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b-2 border-[#523722] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded bg-[#361614] border border-[#8c3b32] text-[#fca5a5]">
                    <Trash2 size={18} />
                  </div>
                  <div>
                    <h3 className="font-pixel text-xs sm:text-sm text-[#f6ead3] uppercase">
                      Lixeira de Projetos ({trashedProjects.length})
                    </h3>
                    <p className="text-[10px] text-[#9c8262] font-bold">
                      Restaure projetos apagados ou limpe a lixeira
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowProjectTrash(false)}
                  className="p-1.5 bg-[#1b120c] hover:bg-[#38271c] border border-[#523722] rounded text-[#d8c29d] hover:text-[#fff6e3]"
                >
                  <X size={18} />
                </button>
              </div>

              {trashedProjects.length === 0 ? (
                <div className="py-12 text-center text-[#9c8262] flex flex-col items-center gap-2">
                  <Trash2 size={40} className="opacity-25" />
                  <p className="text-sm font-bold text-[#d8c29d]">Nenhum projeto na lixeira</p>
                  <p className="text-[11px]">Projetos excluídos aparecerão aqui para restauração.</p>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 custom-scrollbar">
                  {trashedProjects.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-md bg-[#1b120c] border-2 border-[#523722]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded bg-white/10 border border-[#523722] overflow-hidden shrink-0 flex items-center justify-center">
                          {p.thumbnail ? (
                            <img src={p.thumbnail} alt={p.name} className="w-full h-full object-contain image-pixelated" />
                          ) : (
                            <Palette size={20} className="text-[#9c8262]" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-black text-[#f6ead3] truncate">{p.name}</div>
                          <div className="text-[10px] text-[#9c8262] font-bold">
                            {p.width}×{p.height}px • Apagado às {new Date(p.deletedAt).toLocaleTimeString()}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => restoreTrashedProject(p.id)}
                          className="px-2.5 py-1.5 rounded bg-[var(--accent-color)] hover:brightness-110 text-[#fff6e3] text-[10px] font-black uppercase border border-[#f0c46c] shadow-[0_2px_0_#090503]"
                        >
                          Restaurar
                        </button>
                        <button
                          onClick={() => removeTrashedForever(p.id)}
                          title="Excluir permanentemente"
                          className="p-1.5 rounded bg-[#291312] hover:bg-[#5c201b] text-[#fca5a5] border border-[#7f1d1d]"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {trashedProjects.length > 0 && (
                <div className="pt-3 border-t-2 border-[#523722]">
                  <button
                    onClick={emptyProjectTrash}
                    className="w-full py-2.5 rounded-md bg-[#361614] hover:bg-[#5c201b] text-[#fca5a5] border-2 border-[#7f1d1d] font-black text-xs uppercase flex items-center justify-center gap-2 transition-colors"
                  >
                    <Trash2 size={15} /> Limpar Lixeira de Projetos
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Novo Sistema Completo de Pintura por Números (400 desenhos Pixela) */}
      <PixelaModal
        isOpen={showPaintingsModal}
        onClose={() => {
          setShowPaintingsModal(false);
          setSelectedPaintingId(null);
        }}
        initialDrawingId={selectedPaintingId}
      />

      {/* Estúdio Interativo Pixel Art Voxel 3D */}
      <VoxelStudioModal
        isOpen={showVoxelStudio}
        onClose={() => setShowVoxelStudio(false)}
        initialPreset={voxelPreset}
      />
    </div>
  );
}
