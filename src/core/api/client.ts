import { Platform } from 'react-native';

import { env } from '@/core/config/env';
import { AppError } from '@/core/errors/AppError';
import { logger } from '@/core/utils/logger';

import type { ApiErrorBody, ApiRequestOptions, HttpMethod } from './types';

type RequestInterceptor = (
  url: string,
  init: RequestInit,
) => Promise<RequestInit> | RequestInit;

const requestInterceptors: RequestInterceptor[] = [];

let refreshHandler: (() => Promise<boolean>) | null = null;
let unauthorizedHandler: (() => Promise<void>) | null = null;

export const apiClient = {
  addRequestInterceptor: (interceptor: RequestInterceptor) => {
    requestInterceptors.push(interceptor);
  },
  setRefreshHandler: (handler: () => Promise<boolean>) => {
    refreshHandler = handler;
  },
  setUnauthorizedHandler: (handler: () => Promise<void>) => {
    unauthorizedHandler = handler;
  },
};

const buildUrl = (path: string): string => {
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  const base = env.apiBaseUrl.replace(/\/$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalizedPath}`;
};

const parseErrorBody = async (response: Response): Promise<ApiErrorBody> => {
  try {
    return (await response.json()) as ApiErrorBody;
  } catch {
    return {};
  }
};

const applyRequestInterceptors = async (
  url: string,
  init: RequestInit,
): Promise<RequestInit> => {
  let next = init;
  for (const interceptor of requestInterceptors) {
    next = await interceptor(url, next);
  }
  return next;
};

const mapErrorCode = (status: number, body: ApiErrorBody): AppError['code'] => {
  if (status === 401) return 'UNAUTHORIZED';
  if (status === 404) return 'NOT_FOUND';
  if (status === 400 || status === 422) return 'VALIDATION';
  return 'UNKNOWN';
};

const networkErrorMessage = (url: string): string => {
  if (!env.apiBaseUrl.includes('localhost') && !env.apiBaseUrl.includes('127.0.0.1')) {
    return `Cannot reach API at ${url}. Check that Echo_API is running and your firewall allows connections.`;
  }

  const platformHint =
    Platform.OS === 'android'
      ? 'Android emulator: use http://10.0.2.2:3030/api/v1. Physical device: use your computer\'s LAN IP (same host as the Metro QR URL).'
      : 'iOS Simulator can use localhost; a physical iPhone needs your computer\'s LAN IP.';

  return `Cannot reach API at ${url}. ${platformHint}`;
};

const isAuthPath = (path: string): boolean =>
  path.includes('/auth/login') ||
  path.includes('/auth/register') ||
  path.includes('/auth/refresh') ||
  path.includes('/auth/verify-email');

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
  allowRetry = true,
): Promise<T> {
  const method: HttpMethod = options.method ?? 'GET';
  const url = buildUrl(path);

  let init: RequestInit = {
    method,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...options.headers,
    },
    signal: options.signal,
  };

  if (options.body !== undefined && method !== 'GET') {
    init.body = JSON.stringify(options.body);
  }

  init = await applyRequestInterceptors(url, init);

  let response: Response;

  try {
    response = await fetch(url, init);
  } catch (error) {
    logger.error('Network request failed', { path, url, error });
    throw new AppError(networkErrorMessage(url), {
      code: 'NETWORK',
      cause: error,
    });
  }

  if (response.status === 401 && allowRetry && refreshHandler && !isAuthPath(path)) {
    const refreshed = await refreshHandler();
    if (refreshed) {
      return apiRequest<T>(path, options, false);
    }
    if (unauthorizedHandler) {
      await unauthorizedHandler();
    }
  }

  if (!response.ok) {
    const body = await parseErrorBody(response);
    const message = body.message ?? `Request failed with status ${response.status}`;

    throw new AppError(message, {
      code: mapErrorCode(response.status, body),
      status: response.status,
      cause: body,
    });
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
