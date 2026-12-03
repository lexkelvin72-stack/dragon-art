import type { AnimationAudioClip } from '../types';

const IDB_NAME = 'dragonart_audio_assets';
const IDB_STORE = 'clips';

function openAudioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB não suportado'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveCustomAudioFile(file: File): Promise<{ idbUrl: string; duration: number }> {
  const id = `custom_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const buffer = await file.arrayBuffer();
  const mime = file.type || 'audio/mpeg';
  const blob = new Blob([buffer], { type: mime });
  const tempUrl = URL.createObjectURL(blob);

  let duration = 0;
  try {
    duration = await new Promise<number>((res) => {
      const a = new Audio();
      a.preload = 'metadata';
      a.onloadedmetadata = () => res(Number.isFinite(a.duration) ? Number(a.duration.toFixed(2)) : 0);
      a.onerror = () => res(0);
      a.src = tempUrl;
    });
  } finally {
    URL.revokeObjectURL(tempUrl);
  }

  try {
    const db = await openAudioDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put({ id, name: file.name, mime, buffer });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return { idbUrl: `idb://${id}`, duration };
  } catch {
    // Fallback to Data URL if IndexedDB unavailable
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
    return { idbUrl: dataUrl, duration };
  }
}

export async function loadCustomAudioUrl(url: string): Promise<string | null> {
  if (!url.startsWith('idb://')) return url;
  const id = url.slice(6);
  try {
    const db = await openAudioDb();
    const record: any = await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(id);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    if (!record || !record.buffer) return null;
    const blob = new Blob([record.buffer], { type: record.mime || 'audio/mpeg' });
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

class AnimationAudioEngine {
  private ctx: AudioContext | null = null;
  private bufferCache = new Map<string, AudioBuffer>();
  private loadingBuffers = new Map<string, Promise<AudioBuffer | null>>();
  private resolvedUrls = new Map<string, string>();
  private activeMusicNodes = new Map<string, { audio: HTMLAudioElement; clipId: string }>();
  private previewAudio: { source?: AudioBufferSourceNode; htmlAudio?: HTMLAudioElement } | null = null;
  private masterMuted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
  }

  public setMasterMuted(muted: boolean) {
    this.masterMuted = muted;
    if (muted) {
      this.stopAllMusic();
      this.stopPreview();
    }
  }

  public isMasterMuted(): boolean {
    return this.masterMuted;
  }

  private async resolvePlayableUrl(url: string): Promise<string | null> {
    if (!url.startsWith('idb://')) return url;
    const cached = this.resolvedUrls.get(url);
    if (cached) return cached;
    const loaded = await loadCustomAudioUrl(url);
    if (loaded) this.resolvedUrls.set(url, loaded);
    return loaded;
  }

  public async preloadClip(url: string): Promise<AudioBuffer | null> {
    if (this.bufferCache.has(url)) return this.bufferCache.get(url)!;
    if (this.loadingBuffers.has(url)) return this.loadingBuffers.get(url)!;

    const task = (async () => {
      try {
        const ctx = this.ensureContext();
        if (!ctx) return null;
        const realUrl = await this.resolvePlayableUrl(url);
        if (!realUrl) return null;
        const res = await fetch(realUrl);
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arr);
        this.bufferCache.set(url, decoded);
        return decoded;
      } catch {
        return null;
      } finally {
        this.loadingBuffers.delete(url);
      }
    })();

    this.loadingBuffers.set(url, task);
    return task;
  }

  public async preloadAll(clips: AnimationAudioClip[]) {
    const uniqueUrls = Array.from(new Set(clips.filter((c) => c.kind === 'sfx').map((c) => c.url)));
    await Promise.all(uniqueUrls.slice(0, 24).map((u) => this.preloadClip(u)));
  }

  public stopPreview() {
    if (!this.previewAudio) return;
    try {
      this.previewAudio.source?.stop();
    } catch {}
    if (this.previewAudio.htmlAudio) {
      this.previewAudio.htmlAudio.pause();
      this.previewAudio.htmlAudio.currentTime = 0;
    }
    this.previewAudio = null;
  }

  public async playPreview(url: string, volume = 0.85) {
    this.stopPreview();
    if (this.masterMuted) return;
    const buf = await this.preloadClip(url);
    const ctx = this.ensureContext();
    if (buf && ctx) {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const gain = ctx.createGain();
      gain.gain.value = Math.max(0, Math.min(1, volume));
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start(0);
      this.previewAudio = { source: src };
      src.onended = () => {
        if (this.previewAudio?.source === src) this.previewAudio = null;
      };
      return;
    }

    const realUrl = await this.resolvePlayableUrl(url);
    if (!realUrl) return;
    const audio = new Audio(realUrl);
    audio.volume = Math.max(0, Math.min(1, volume));
    this.previewAudio = { htmlAudio: audio };
    audio.play().catch(() => {});
  }

  public async triggerSfx(url: string, volume = 0.85) {
    if (this.masterMuted) return;
    const ctx = this.ensureContext();
    const cached = this.bufferCache.get(url);
    if (cached && ctx) {
      const src = ctx.createBufferSource();
      src.buffer = cached;
      const gain = ctx.createGain();
      gain.gain.value = Math.max(0, Math.min(1, volume));
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start(0);
      return;
    }

    const loaded = await this.preloadClip(url);
    if (loaded && ctx) {
      const src = ctx.createBufferSource();
      src.buffer = loaded;
      const gain = ctx.createGain();
      gain.gain.value = Math.max(0, Math.min(1, volume));
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start(0);
      return;
    }

    const realUrl = await this.resolvePlayableUrl(url);
    if (!realUrl) return;
    const audio = new Audio(realUrl);
    audio.volume = Math.max(0, Math.min(1, volume));
    audio.play().catch(() => {});
  }

  public async syncMusicPlayback(
    isPlaying: boolean,
    currentFrame: number,
    fps: number,
    clips: AnimationAudioClip[]
  ) {
    if (!isPlaying || this.masterMuted) {
      this.stopAllMusic();
      return;
    }

    const musicClips = clips.filter((c) => c.kind === 'music' && !c.muted);
    const activeIds = new Set(musicClips.map((c) => c.id));

    // Stop removed/muted tracks
    for (const [id, item] of this.activeMusicNodes.entries()) {
      if (!activeIds.has(id)) {
        item.audio.pause();
        item.audio.currentTime = 0;
        this.activeMusicNodes.delete(id);
      }
    }

    // Start/update active music tracks
    for (const clip of musicClips) {
      const shouldBeActive = currentFrame >= clip.frameIndex;
      const existing = this.activeMusicNodes.get(clip.id);
      if (!shouldBeActive) {
        if (existing) {
          existing.audio.pause();
          existing.audio.currentTime = 0;
          this.activeMusicNodes.delete(clip.id);
        }
        continue;
      }

      if (existing) {
        existing.audio.volume = Math.max(0, Math.min(1, clip.volume));
        existing.audio.loop = clip.loop !== false;
        if (existing.audio.paused) {
          existing.audio.play().catch(() => {});
        }
        continue;
      }

      const realUrl = await this.resolvePlayableUrl(clip.url);
      if (!realUrl) continue;
      // Double-check state in case playback stopped while resolving
      if (!isPlaying || this.masterMuted) return;

      const audio = new Audio(realUrl);
      audio.volume = Math.max(0, Math.min(1, clip.volume));
      audio.loop = clip.loop !== false;
      const offsetSec = Math.max(0, (currentFrame - clip.frameIndex) / Math.max(1, fps));
      audio.addEventListener(
        'loadedmetadata',
        () => {
          if (audio.duration && Number.isFinite(audio.duration) && offsetSec > 0.05) {
            audio.currentTime = offsetSec % audio.duration;
          }
        },
        { once: true }
      );
      this.activeMusicNodes.set(clip.id, { audio, clipId: clip.id });
      audio.play().catch(() => {});
    }
  }

  public stopAllMusic() {
    for (const item of this.activeMusicNodes.values()) {
      item.audio.pause();
      item.audio.currentTime = 0;
    }
    this.activeMusicNodes.clear();
  }
}

export const animationAudio = new AnimationAudioEngine();
