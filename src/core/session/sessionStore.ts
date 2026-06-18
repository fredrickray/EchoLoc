import { create } from 'zustand';

import type { UserDto } from '@/core/api/models';
import { storageKeys } from '@/core/constants/storageKeys';
import { secureStorage } from '@/core/storage/secureStorage';

type SessionState = {
  accessToken: string | null;
  user: UserDto | null;
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  setAuth: (accessToken: string, refreshToken: string, user: UserDto) => Promise<void>;
  setTokens: (accessToken: string, refreshToken?: string) => Promise<void>;
  setUser: (user: UserDto) => void;
  clearSession: () => Promise<void>;
  isAuthenticated: () => boolean;
};

export const useSessionStore = create<SessionState>((set, get) => ({
  accessToken: null,
  user: null,
  isHydrated: false,
  hydrate: async () => {
    const accessToken = await secureStorage.get(storageKeys.accessToken);
    set({ accessToken, isHydrated: true });
  },
  setAuth: async (accessToken, refreshToken, user) => {
    await secureStorage.set(storageKeys.accessToken, accessToken);
    await secureStorage.set(storageKeys.refreshToken, refreshToken);
    set({ accessToken, user });
  },
  setTokens: async (accessToken, refreshToken) => {
    await secureStorage.set(storageKeys.accessToken, accessToken);
    if (refreshToken) {
      await secureStorage.set(storageKeys.refreshToken, refreshToken);
    }
    set({ accessToken });
  },
  setUser: (user) => set({ user }),
  clearSession: async () => {
    await secureStorage.remove(storageKeys.accessToken);
    await secureStorage.remove(storageKeys.refreshToken);
    set({ accessToken: null, user: null });
  },
  isAuthenticated: () => Boolean(get().accessToken),
}));
