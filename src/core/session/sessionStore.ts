import { create } from 'zustand';

import { storageKeys } from '@/core/constants/storageKeys';
import { secureStorage } from '@/core/storage/secureStorage';

type SessionState = {
  accessToken: string | null;
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  setTokens: (accessToken: string, refreshToken?: string) => Promise<void>;
  clearSession: () => Promise<void>;
};

export const useSessionStore = create<SessionState>((set) => ({
  accessToken: null,
  isHydrated: false,
  hydrate: async () => {
    const accessToken = await secureStorage.get(storageKeys.accessToken);
    set({ accessToken, isHydrated: true });
  },
  setTokens: async (accessToken, refreshToken) => {
    await secureStorage.set(storageKeys.accessToken, accessToken);
    if (refreshToken) {
      await secureStorage.set(storageKeys.refreshToken, refreshToken);
    }
    set({ accessToken });
  },
  clearSession: async () => {
    await secureStorage.remove(storageKeys.accessToken);
    await secureStorage.remove(storageKeys.refreshToken);
    set({ accessToken: null });
  },
}));
