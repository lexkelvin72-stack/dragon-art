import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Instagram } from 'lucide-react';
import { themes, applyTheme } from '../theme';
import { ErrorBoundary } from '../ErrorBoundary';
import { ProjectConfig } from '../types';
import { sound } from '../sound';
import { CONFIG } from '../config';

import StartMenu from '../StartMenu';
import Editor from '../Editor';
import { LandingPage } from './LandingPage';

import { App as CapApp } from '@capacitor/app';
import { StatusBar as CapStatusBar } from '@capacitor/status-bar';
import { polyfill } from 'mobile-drag-drop';
import { scrollBehaviourDragImageTranslateOverride } from 'mobile-drag-drop/scroll-behaviour';

try {
  polyfill({
    dragImageTranslateOverride: scrollBehaviourDragImageTranslateOverride
  });
} catch (e) {}
import "mobile-drag-drop/default.css";

export default function App() {
  const [config, setConfig] = useState<ProjectConfig | null>(null);
  const isPro = true; // Tudo liberado gratuitamente (100% Free)
  const [viewMode, setViewMode] = useState<'landing' | 'app'>(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('mode=landing')) {
      return 'landing';
    }
    return 'app';
  });
  const [userName, setUserName] = useState(() => localStorage.getItem('pixel_profile_name') || 'Artista Pixel');
  const [showSplash, setShowSplash] = useState(true);
  const [introStep, setIntroStep] = useState<'brand' | 'creator' | 'fadeout'>('brand');
  const [showExitDialog, setShowExitDialog] = useState(false);

  const editorSavePromptRef = React.useRef<(() => void) | null>(null);

  useEffect(() => {
    const hideStatusBar = async () => {
      try {
        if (CapStatusBar) {
          await CapStatusBar.setOverlaysWebView({ overlay: true });
          await CapStatusBar.hide();
        }
      } catch (_) {}
    };
    setTimeout(hideStatusBar, 150);
  }, []);

  useEffect(() => {
    const setupBackButton = async () => {
      try {
        if (CapApp) {
          CapApp.addListener('backButton', () => {
            if (editorSavePromptRef.current) {
              editorSavePromptRef.current();
            } else if (!showSplash) {
              setShowExitDialog(true);
            }
          });
        }
      } catch (_) {}
    };
    setupBackButton();
  }, [showSplash]);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('pixel_theme');
      if (savedTheme) {
        const themeConfig = themes.find(t => t.id === savedTheme);
        if (themeConfig) applyTheme(themeConfig);
      } else {
        const defaultTheme = themes.find(t => t.id === 'clean-dark');
        if (defaultTheme) applyTheme(defaultTheme);
      }
    } catch (e) {}

    if (!showSplash) return;

    // Sequência profissional: 1) Nome + Nova Logo -> 2) Criador + @dragonart_pixel -> 3) Fade-out para tela de cadastro
    const stepTimer = setTimeout(() => {
      setIntroStep('creator');
    }, 1500);

    const fadeTimer = setTimeout(() => {
      setIntroStep('fadeout');
    }, 3150);

    const finishTimer = setTimeout(() => {
      try {
        sessionStorage.setItem('dragonart_splash_seen', '1');
      } catch {}
      setShowSplash(false);
    }, 3650);

    return () => {
      clearTimeout(stepTimer);
      clearTimeout(fadeTimer);
      clearTimeout(finishTimer);
    };
  }, [showSplash]);

  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const trackIndexRef = React.useRef(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const playlist = [
      "/music/cozy-cafe-swing.mp3",
      "/music/warm-cafe-swing.mp3",
      "/music/warm-cafe-swing-2.mp3"
    ];

    const BGM_VOLUME = 0.28;
    audio.loop = false;
    audio.preload = 'auto';
    audio.volume = BGM_VOLUME;
    audio.src = playlist[trackIndexRef.current];

    const playNextTrack = () => {
      trackIndexRef.current = (trackIndexRef.current + 1) % playlist.length;
      audio.src = playlist[trackIndexRef.current];
      audio.currentTime = 0;
      audio.volume = BGM_VOLUME;
      if (sound.isBgmEnabled()) {
        audio.play().catch(() => {});
      }
    };

    const handleEnded = () => {
      playNextTrack();
    };

    const handleError = () => {
      playNextTrack();
    };

    const handleTimeUpdate = () => {
      // Apenas suaviza os últimos 1.2s da música completa para emendar na próxima sem cortar antes
      if (audio.duration && Number.isFinite(audio.duration) && audio.duration > 5) {
        const timeLeft = audio.duration - audio.currentTime;
        if (timeLeft <= 1.2 && timeLeft > 0) {
          audio.volume = Math.max(0.02, (timeLeft / 1.2) * BGM_VOLUME);
        } else {
          audio.volume = BGM_VOLUME;
        }
      }
    };

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);
    audio.addEventListener('timeupdate', handleTimeUpdate);

    sound.setBgm(audio);

    const tryStartAudio = () => {
      sound.init();
      if (sound.isBgmEnabled() && audio.paused) {
        audio.volume = BGM_VOLUME;
        audio.play().catch(() => {});
      }
    };

    audio.play().catch(() => {});

    const handleInteraction = () => {
      tryStartAudio();
      if (!audio.paused || !sound.isBgmEnabled()) {
        document.removeEventListener('pointerdown', handleInteraction);
        document.removeEventListener('keydown', handleInteraction);
      }
    };
    document.addEventListener('pointerdown', handleInteraction);
    document.addEventListener('keydown', handleInteraction);

    return () => {
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      document.removeEventListener('pointerdown', handleInteraction);
      document.removeEventListener('keydown', handleInteraction);
    };
  }, []);

  const handleStartProject = (newConfig: ProjectConfig, _userIsPro: boolean, name: string) => {
    setUserName(name);
    setConfig(newConfig);
  };

  const handleExitApp = useCallback(() => {
    if (CapApp) CapApp.exitApp();
    else window.close();
  }, []);

  const skipIntro = () => {
    if (introStep === 'fadeout') return;
    setIntroStep('fadeout');
    setTimeout(() => {
      try {
        sessionStorage.setItem('dragonart_splash_seen', '1');
      } catch {}
      setShowSplash(false);
    }, 320);
  };

  return (
    <>
      <audio ref={audioRef} src="/music/cozy-cafe-swing.mp3" preload="auto" />

      {viewMode === 'landing' ? (
        <LandingPage
          onEnterApp={() => setViewMode('app')}
          isPro={true}
        />
      ) : !config ? (
        <StartMenu onStart={handleStartProject} />
      ) : (
        <ErrorBoundary>
          <Editor
            config={config}
            isPro={isPro}
            userName={userName}
            onBack={() => {
              setConfig(null);
            }}
            onRegisterBackHandler={(h: () => void) => { editorSavePromptRef.current = h; }}
            onUnregisterBackHandler={() => { editorSavePromptRef.current = null; }}
          />
        </ErrorBoundary>
      )}

      {/* Entrada Profissional Cinematográfica -> Fade-Out direto para a tela de Cadastro/Login */}
      <AnimatePresence>
        {showSplash && (
          <motion.div
            key="splash"
            initial={{ opacity: 1 }}
            animate={{ opacity: introStep === 'fadeout' ? 0 : 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: 'easeInOut' }}
            onClick={skipIntro}
            className="fixed inset-0 min-h-screen flex flex-col items-center justify-center bg-[#0e0805] text-[#f6ead3] overflow-hidden z-[99999] cursor-pointer select-none px-6"
          >
            {/* Moldura rústica sutil de pixel art no fundo */}
            <div
              className="absolute inset-4 sm:inset-8 border-2 border-[#523722]/70 rounded-lg pointer-events-none"
              style={{ boxShadow: 'inset 0 0 0 1px #1b120c' }}
            />

            <AnimatePresence mode="wait">
              {introStep === 'brand' && (
                <motion.div
                  key="intro-brand"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.03, y: -6 }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                  className="flex flex-col items-center gap-5 text-center"
                >
                  <div className="p-3 bg-[#1b120c] rounded-lg border-4 border-[#8b5a2b] shadow-[0_8px_0_#090503]">
                    <img
                      src="/logo.png"
                      alt="DragonArt Logo"
                      className="w-32 h-32 sm:w-40 sm:h-40 object-contain image-pixelated rounded"
                    />
                  </div>

                  <div className="flex flex-col items-center gap-2">
                    <h1
                      className="font-pixel text-2xl sm:text-4xl font-black tracking-[0.18em] text-[#f6ead3] uppercase"
                      style={{ textShadow: '0 4px 0 #090503' }}
                    >
                      DRAGON<span className="text-[#f5c258]">ART</span>
                    </h1>
                    <div className="px-3 py-1 bg-[#281c14] border-2 border-[#6e4826] rounded text-[10px] sm:text-xs font-bold uppercase tracking-[0.22em] text-[#d8c29d]">
                      Estúdio Profissional de Pixel Art
                    </div>
                  </div>
                </motion.div>
              )}

              {(introStep === 'creator' || introStep === 'fadeout') && (
                <motion.div
                  key="intro-creator"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className="flex flex-col items-center gap-4 text-center"
                >
                  <div className="p-2 bg-[#1b120c] rounded-lg border-2 border-[#8b5a2b] shadow-[0_4px_0_#090503]">
                    <img
                      src="/logo.png"
                      alt="DragonArt"
                      className="w-16 h-16 sm:w-20 sm:h-20 object-contain image-pixelated rounded"
                    />
                  </div>

                  <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.35em] text-[#9c8262]">
                    CRIADOR OFICIAL
                  </span>

                  <a
                    href={CONFIG.INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center gap-3 px-6 py-3.5 bg-[#241811] border-2 border-[#c9721c] rounded-lg shadow-[inset_0_1px_0_#f0c46c,0_5px_0_#090503] hover:brightness-110 transition-all"
                  >
                    <div className="p-2 bg-[#421f29] border border-[#8c4358] rounded text-[#f2a0b5]">
                      <Instagram size={22} />
                    </div>
                    <div className="text-left">
                      <span className="block text-[10px] font-bold uppercase tracking-widest text-[#d8c29d]">
                        Instagram
                      </span>
                      <span className="font-pixel text-sm sm:text-lg text-[#f5c258] tracking-wider">
                        @dragonart_pixel
                      </span>
                    </div>
                  </a>

                  <p className="text-[11px] font-semibold text-[#9c8262] tracking-wider uppercase mt-1">
                    Carregando oficina criativa...
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Barra de progresso rústica inferior + dica para pular */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2.5 w-60">
              <div className="w-full h-2.5 bg-[#1b120c] border-2 border-[#523722] rounded-sm overflow-hidden p-0.5">
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 3.1, ease: 'linear' }}
                  className="h-full bg-[#c9721c]"
                />
              </div>
              <span className="text-[9px] font-bold uppercase tracking-widest text-[#9c8262]">
                Toque para pular ➔
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showExitDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-black/80 z-[9999] flex items-center justify-center p-4"
            onClick={() => setShowExitDialog(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="pixel-floating-panel rounded-lg p-6 max-w-sm w-full"
              onClick={e => e.stopPropagation()}
            >
              <h2 className="font-pixel text-sm text-[#f6ead3] text-center mb-4 uppercase">Sair do Dragon Art?</h2>
              <div className="flex flex-col gap-2.5">
                <button onClick={handleExitApp} className="w-full py-2.5 px-4 bg-[#7f1d1d] hover:bg-[#991b1b] text-[#ffe4e6] border-2 border-[#120a06] font-bold rounded-md transition-colors">
                  Sair do Aplicativo
                </button>
                <button onClick={() => setShowExitDialog(false)} className="w-full py-2.5 px-4 bg-[#241811] hover:bg-[#38271c] text-[#f6ead3] border-2 border-[#523722] font-bold rounded-md transition-colors">
                  Continuar Criando
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
