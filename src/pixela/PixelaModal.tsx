import React, { useCallback, useEffect, useState } from 'react';
import { getAll } from './lib/catalog';
import { configAudio, sfx } from './lib/audio';
import { useStore } from './lib/store';
import Home from './components/Home';
import Paint from './components/Paint';
import { Gallery, ProfileModal, SettingsModal } from './components/Panels';
import { Logo, Toasts } from './components/ui';

type View = { name: 'home' } | { name: 'paint'; id: string; n: number } | { name: 'gallery' };

interface PixelaModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialDrawingId?: string | null;
}

export const PixelaModal: React.FC<PixelaModalProps> = ({
  isOpen,
  onClose,
  initialDrawingId = null,
}) => {
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<View>({ name: 'home' });
  const [panel, setPanel] = useState<'' | 'profile' | 'settings'>('');
  const settings = useStore((s) => s.settings);

  useEffect(() => {
    if (!isOpen) return;
    const t = setTimeout(() => {
      getAll();
      setReady(true);
    }, 20);
    return () => clearTimeout(t);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    if (initialDrawingId) {
      setView({ name: 'paint', id: initialDrawingId, n: Date.now() });
    } else {
      setView({ name: 'home' });
    }
    setPanel('');
  }, [isOpen, initialDrawingId]);

  useEffect(() => {
    configAudio(settings.volume, settings.sfx, settings.vibrate);
  }, [settings.volume, settings.sfx, settings.vibrate]);

  const go = useCallback((v: View) => {
    setView(v);
  }, []);

  const home = useCallback(() => {
    setView({ name: 'home' });
  }, []);

  if (!isOpen) return null;

  const isDark = settings.theme === 'dark';
  const open = (id: string) => {
    sfx.click();
    go({ name: 'paint', id, n: Date.now() });
  };

  return (
    <div
      className={`fixed inset-0 z-[2000] pixela-root ${isDark ? 'pixela-dark' : ''} overflow-y-auto`}
      style={{ overscrollBehavior: 'contain' }}
    >
      {!ready ? (
        <div className="fixed inset-0 grid place-items-center bg-bg">
          <div className="flex flex-col items-center gap-5 anim-pop">
            <div className="scale-150"><Logo /></div>
            <div className="text-sm text-mute mt-4">Carregando desenhos cinematográficos em pixel art…</div>
            <div className="w-40 h-1.5 rounded-full bg-panel2 overflow-hidden">
              <div className="h-full w-1/2 bg-accent rounded-full animate-pulse" />
            </div>
          </div>
        </div>
      ) : (
        <>
          {view.name === 'home' && (
            <Home
              onOpen={open}
              onGallery={() => go({ name: 'gallery' })}
              onProfile={() => setPanel('profile')}
              onSettings={() => setPanel('settings')}
              onClose={onClose}
            />
          )}
          {view.name === 'gallery' && <Gallery onBack={home} onOpen={open} />}
          {view.name === 'paint' && (
            <Paint
              key={view.id + view.n}
              id={view.id}
              onExit={home}
              onOpen={open}
              onGallery={() => go({ name: 'gallery' })}
              onReload={() => setView({ name: 'paint', id: view.id, n: Date.now() })}
            />
          )}
          {panel === 'profile' && <ProfileModal onClose={() => setPanel('')} />}
          {panel === 'settings' && <SettingsModal onClose={() => setPanel('')} />}
          <Toasts />
        </>
      )}
    </div>
  );
};
