import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserRole } from '@edu-racing/shared';

export interface SessionUser {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  workspaceId: string | null;
  coins: number;
  xp: number;
  unlockedAchievements: string[];
}

interface AuthState {
  token: string | null;
  user: SessionUser | null;
  setSession: (token: string, user: SessionUser) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setSession: (token, user) => set({ token, user }),
      clearSession: () => set({ token: null, user: null })
    }),
    { name: 'erc-auth-session-v1' }
  )
);

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = useAuthStore.getState().token;
  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const res = await fetch(path, { ...init, headers });
  const json = (await res.json()) as { ok: boolean; data?: T; error?: { code: string; message: string } };
  if (!res.ok || !json.ok) {
    throw new Error(json.error?.message ?? `Request failed (${res.status})`);
  }
  return json.data as T;
}
