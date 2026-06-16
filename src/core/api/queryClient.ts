import { QueryClient } from '@tanstack/react-query';

import { isAppError } from '@/core/errors/AppError';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        if (isAppError(error) && error.code === 'UNAUTHORIZED') {
          return false;
        }
        return failureCount < 2;
      },
      staleTime: 30_000,
      gcTime: 5 * 60_000,
    },
    mutations: {
      retry: false,
    },
  },
});
