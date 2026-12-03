import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { ProjectConfig } from '../types';

export interface AuthUser {
  id: string;
  email: string;
  user_metadata: {
    display_name?: string;
    avatar_url?: string | null;
    experience_level?: string;
    badge?: string;
  };
}

export interface AuthSession {
  access_token: string;
  user: AuthUser;
}

const TOKEN_KEY = 'dragonart_auth_token';
const LOCAL_USERS_DB = 'dragonart_idb_v1';

// IndexedDB helper for offline / APK persistence fallback
function openLocalDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(LOCAL_USERS_DB, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('users')) {
        db.createObjectStore('users', { keyPath: 'email' });
      }
      if (!db.objectStoreNames.contains('projects')) {
        db.createObjectStore('projects', { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGetUser(email: string): Promise<any | null> {
  try {
    const db = await openLocalDb();
    return await new Promise((resolve) => {
      const tx = db.transaction('users', 'readonly');
      const req = tx.objectStore('users').get(email.toLowerCase());
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function idbPutUser(user: any): Promise<void> {
  try {
    const db = await openLocalDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction('users', 'readwrite');
      tx.objectStore('users').put({ ...user, email: user.email.toLowerCase() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {}
}

async function hashLocalPassword(password: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const enc = new TextEncoder().encode(password);
    const hash = await crypto.subtle.digest('SHA-256', enc);
    return Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return btoa(unescape(encodeURIComponent(password)));
}

let cachedServerApiStatus: boolean | null = null;

async function isServerApiAvailable(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (cachedServerApiStatus !== null) return cachedServerApiStatus;
  try {
    const res = await fetch('/api/health', { method: 'GET' });
    if (res.ok) {
      const data = await res.json();
      cachedServerApiStatus = Boolean(data?.ok);
      return cachedServerApiStatus;
    }
  } catch {}
  cachedServerApiStatus = false;
  return false;
}

async function apiRequest(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Erro HTTP ${res.status}`);
  }
  return data;
}

function shouldTrySupabase(): boolean {
  if (!isSupabaseConfigured()) return false;
  // Se a URL antiga ainda estiver quebrada, evita timeout desnecessário quando há servidor local
  return true;
}

export const authService = {
  async getSession(): Promise<AuthSession | null> {
    // 1. Tenta banco SQLite do servidor local primeiro
    if (await isServerApiAvailable()) {
      const token = localStorage.getItem(TOKEN_KEY);
      if (token) {
        try {
          const data = await apiRequest('/api/auth/me');
          if (data?.session) return data.session;
        } catch {
          localStorage.removeItem(TOKEN_KEY);
        }
      }
    }

    // 2. Fallback para sessão Supabase se configurado e válido
    if (shouldTrySupabase()) {
      try {
        const { data } = await supabase.auth.getSession();
        if (data?.session?.user) {
          return {
            access_token: data.session.access_token,
            user: {
              id: data.session.user.id,
              email: data.session.user.email || '',
              user_metadata: data.session.user.user_metadata || {},
            },
          };
        }
      } catch {}
    }

    // 3. Fallback local IndexedDB (para APK offline)
    const savedOfflineSession = localStorage.getItem('dragonart_offline_session');
    if (savedOfflineSession) {
      try {
        return JSON.parse(savedOfflineSession);
      } catch {}
    }
    return null;
  },

  async signUp(params: {
    email: string;
    password: string;
    displayName: string;
    avatarUrl?: string | null;
    experienceLevel?: string;
    badge?: string;
  }): Promise<{ session: AuthSession; provider: 'sqlite' | 'supabase' | 'indexeddb' }> {
    const email = params.email.trim().toLowerCase();

    // Se API SQLite do servidor estiver ativa, registra e autentica direto no banco real
    if (await isServerApiAvailable()) {
      const data = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          email,
          password: params.password,
          display_name: params.displayName,
          avatar_url: params.avatarUrl || null,
          experience_level: params.experienceLevel || 'iniciante',
          badge: params.badge || 'leaf',
        }),
      });
      localStorage.setItem(TOKEN_KEY, data.session.access_token);
      localStorage.setItem('pixel_user_email', email);
      return { session: data.session, provider: 'sqlite' };
    }

    // Tenta Supabase caso configurado
    if (shouldTrySupabase()) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: params.password,
          options: {
            data: {
              display_name: params.displayName,
              avatar_url: params.avatarUrl || null,
              experience_level: params.experienceLevel || 'iniciante',
              badge: params.badge || 'leaf',
            },
          },
        });
        if (error) throw error;
        if (data.user) {
          try {
            await supabase.from('profiles').upsert({
              id: data.user.id,
              email,
              display_name: params.displayName,
              avatar_url: params.avatarUrl || null,
              updated_at: new Date().toISOString(),
            });
          } catch {}
          if (data.session) {
            return {
              session: {
                access_token: data.session.access_token,
                user: {
                  id: data.user.id,
                  email,
                  user_metadata: data.user.user_metadata || {},
                },
              },
              provider: 'supabase',
            };
          }
        }
      } catch (err: any) {
        // Se for erro real de validação (ex: usuário já existe), propaga; se for erro de rede, cai para IndexedDB
        if (!String(err?.message || '').toLowerCase().includes('fetch')) {
          throw err;
        }
      }
    }

    // Fallback IndexedDB offline / Capacitor APK
    const existing = await idbGetUser(email);
    if (existing) {
      throw new Error('Este e-mail já está cadastrado neste dispositivo.');
    }
    const passHash = await hashLocalPassword(params.password);
    const id = `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const userRecord = {
      id,
      email,
      passwordHash: passHash,
      display_name: params.displayName,
      avatar_url: params.avatarUrl || null,
      experience_level: params.experienceLevel || 'iniciante',
      badge: params.badge || 'leaf',
      createdAt: Date.now(),
    };
    await idbPutUser(userRecord);
    const session: AuthSession = {
      access_token: `idb_${id}`,
      user: {
        id,
        email,
        user_metadata: {
          display_name: params.displayName,
          avatar_url: params.avatarUrl || null,
          experience_level: params.experienceLevel || 'iniciante',
          badge: params.badge || 'leaf',
        },
      },
    };
    localStorage.setItem('dragonart_offline_session', JSON.stringify(session));
    localStorage.setItem('pixel_user_email', email);
    return { session, provider: 'indexeddb' };
  },

  async signIn(emailRaw: string, password: string): Promise<{ session: AuthSession; provider: 'sqlite' | 'supabase' | 'indexeddb' }> {
    const email = emailRaw.trim().toLowerCase();

    if (await isServerApiAvailable()) {
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem(TOKEN_KEY, data.session.access_token);
      localStorage.setItem('pixel_user_email', email);
      return { session: data.session, provider: 'sqlite' };
    }

    if (shouldTrySupabase()) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (data.session && data.user) {
          localStorage.setItem('pixel_user_email', email);
          return {
            session: {
              access_token: data.session.access_token,
              user: {
                id: data.user.id,
                email: data.user.email || email,
                user_metadata: data.user.user_metadata || {},
              },
            },
            provider: 'supabase',
          };
        }
      } catch (err: any) {
        if (!String(err?.message || '').toLowerCase().includes('fetch')) {
          throw err;
        }
      }
    }

    const userRecord = await idbGetUser(email);
    const passHash = await hashLocalPassword(password);
    if (!userRecord || userRecord.passwordHash !== passHash) {
      throw new Error('E-mail ou senha incorretos.');
    }
    const session: AuthSession = {
      access_token: `idb_${userRecord.id}`,
      user: {
        id: userRecord.id,
        email,
        user_metadata: {
          display_name: userRecord.display_name,
          avatar_url: userRecord.avatar_url || null,
          experience_level: userRecord.experience_level || 'iniciante',
          badge: userRecord.badge || 'leaf',
        },
      },
    };
    localStorage.setItem('dragonart_offline_session', JSON.stringify(session));
    localStorage.setItem('pixel_user_email', email);
    return { session, provider: 'indexeddb' };
  },

  async signOut(): Promise<void> {
    if (await isServerApiAvailable()) {
      try {
        await apiRequest('/api/auth/logout', { method: 'POST' });
      } catch {}
    }
    if (shouldTrySupabase()) {
      try {
        await supabase.auth.signOut();
      } catch {}
    }
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem('dragonart_offline_session');
  },

  async updateProfile(updates: { display_name?: string; avatar_url?: string | null; badge?: string }): Promise<AuthUser | null> {
    if (await isServerApiAvailable() && localStorage.getItem(TOKEN_KEY)) {
      try {
        const data = await apiRequest('/api/auth/profile', {
          method: 'PUT',
          body: JSON.stringify(updates),
        });
        return data.user;
      } catch {}
    }

    const email = localStorage.getItem('pixel_user_email');
    if (email) {
      const existing = await idbGetUser(email);
      if (existing) {
        await idbPutUser({ ...existing, ...updates });
      }
    }
    return null;
  },

  async updatePassword(newPassword: string): Promise<void> {
    if (await isServerApiAvailable() && localStorage.getItem(TOKEN_KEY)) {
      await apiRequest('/api/auth/password', {
        method: 'PUT',
        body: JSON.stringify({ password: newPassword }),
      });
      return;
    }

    if (shouldTrySupabase()) {
      try {
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (!error) return;
      } catch {}
    }

    const email = localStorage.getItem('pixel_user_email');
    if (email) {
      const existing = await idbGetUser(email);
      if (existing) {
        const passHash = await hashLocalPassword(newPassword);
        await idbPutUser({ ...existing, passwordHash: passHash });
      }
    }
  },

  async loadCloudProjects(): Promise<ProjectConfig[]> {
    if (await isServerApiAvailable() && localStorage.getItem(TOKEN_KEY)) {
      try {
        const data = await apiRequest('/api/projects');
        return Array.isArray(data?.projects) ? data.projects : [];
      } catch {}
    }
    return [];
  },

  async saveCloudProject(project: ProjectConfig): Promise<void> {
    if (await isServerApiAvailable() && localStorage.getItem(TOKEN_KEY)) {
      try {
        await apiRequest('/api/projects', {
          method: 'POST',
          body: JSON.stringify({ project }),
        });
      } catch {}
    }
  },

  async deleteCloudProject(projectId: string): Promise<void> {
    if (await isServerApiAvailable() && localStorage.getItem(TOKEN_KEY)) {
      try {
        await apiRequest(`/api/projects/${encodeURIComponent(projectId)}`, {
          method: 'DELETE',
        });
      } catch {}
    }
  },

  async deleteAccount(): Promise<void> {
    const email = (localStorage.getItem('pixel_user_email') || '').toLowerCase();
    if (await isServerApiAvailable() && localStorage.getItem(TOKEN_KEY)) {
      try {
        await apiRequest('/api/auth/account', { method: 'DELETE' });
      } catch {}
    }
    if (email) {
      try {
        const db = await openLocalDb();
        await new Promise<void>((resolve) => {
          const tx = db.transaction(['users', 'projects'], 'readwrite');
          tx.objectStore('users').delete(email);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        });
      } catch {}
    }
    try {
      await supabase.auth.signOut();
    } catch {}
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem('pixel_user_email');
    localStorage.removeItem('pixel_profile_name');
    localStorage.removeItem('pixel_profile_image');
    localStorage.removeItem('pixel_is_pro');
  },
};
