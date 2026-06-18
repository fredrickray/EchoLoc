import { isAppError } from '@/core/errors/AppError';

export function getErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (isAppError(error)) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
}
