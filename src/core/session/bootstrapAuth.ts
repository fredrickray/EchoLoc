import { authApi } from '@/core/api/endpoints/auth.api';
import { apiClient } from '@/core/api/client';
import { realtimeClient } from '@/core/realtime/realtimeClient';
import { storageKeys } from '@/core/constants/storageKeys';
import { secureStorage } from '@/core/storage/secureStorage';
import { useSessionStore } from '@/core/session/sessionStore';

let refreshInFlight: Promise<boolean> | null = null;

async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = await secureStorage.get(storageKeys.refreshToken);
  if (!refreshToken) {
    return false;
  }

  try {
    const tokens = await authApi.refresh(refreshToken);
    await useSessionStore.getState().setTokens(tokens.accessToken, tokens.refreshToken);
    realtimeClient.updateToken(tokens.accessToken);
    return true;
  } catch {
    return false;
  }
}

export const bootstrapAuth = (): void => {
  apiClient.addRequestInterceptor(async (_url, init) => {
    const token =
      useSessionStore.getState().accessToken ??
      (await secureStorage.get(storageKeys.accessToken));

    if (!token) {
      return init;
    }

    const headers = new Headers(init.headers);
    headers.set('Authorization', `Bearer ${token}`);

    return { ...init, headers };
  });

  apiClient.setRefreshHandler(async () => {
    if (!refreshInFlight) {
      refreshInFlight = refreshAccessToken().finally(() => {
        refreshInFlight = null;
      });
    }
    return refreshInFlight;
  });

  apiClient.setUnauthorizedHandler(async () => {
    await useSessionStore.getState().clearSession();
  });
};
