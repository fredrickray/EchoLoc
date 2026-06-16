import * as SecureStore from 'expo-secure-store';

import { logger } from '@/core/utils/logger';

export const secureStorage = {
  get: async (key: string): Promise<string | null> => {
    try {
      return await SecureStore.getItemAsync(key);
    } catch (error) {
      logger.error('SecureStore read failed', { key, error });
      return null;
    }
  },
  set: async (key: string, value: string): Promise<void> => {
    await SecureStore.setItemAsync(key, value);
  },
  remove: async (key: string): Promise<void> => {
    await SecureStore.deleteItemAsync(key);
  },
};
