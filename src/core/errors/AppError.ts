export type AppErrorCode =
  | 'NETWORK'
  | 'UNAUTHORIZED'
  | 'VALIDATION'
  | 'NOT_FOUND'
  | 'UNKNOWN';

export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly status?: number;
  readonly cause?: unknown;

  constructor(
    message: string,
    options: {
      code?: AppErrorCode;
      status?: number;
      cause?: unknown;
    } = {},
  ) {
    super(message);
    this.name = 'AppError';
    this.code = options.code ?? 'UNKNOWN';
    this.status = options.status;
    this.cause = options.cause;
  }
}

export const isAppError = (error: unknown): error is AppError =>
  error instanceof AppError;
