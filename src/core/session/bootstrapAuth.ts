import { apiClient } from '@/core/api/client';
import { storageKeys } from '@/core/constants/storageKeys';
import { secureStorage } from '@/core/storage/secureStorage';

export const bootstrapAuth = (): void => {
  apiClient.addRequestInterceptor(async (_url, init) => {
    const token = await secureStorage.get(storageKeys.accessToken);
    if (!token) {
      return init;
    }

    const headers = new Headers(init.headers);
    headers.set('Authorization', `Bearer ${token}`);

    return { ...init, headers };
  });
};
