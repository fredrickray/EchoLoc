import { env } from '@/core/config/env';
import { AppError } from '@/core/errors/AppError';
import { logger } from '@/core/utils/logger';

import type { ApiErrorBody, ApiRequestOptions, HttpMethod } from './types';

type RequestInterceptor = (
  url: string,
  init: RequestInit,
) => Promise<RequestInit> | RequestInit;

type ResponseInterceptor = (response: Response) => Promise<Response> | Response;

const requestInterceptors: RequestInterceptor[] = [];
const responseInterceptors: ResponseInterceptor[] = [];

export const apiClient = {
  addRequestInterceptor: (interceptor: RequestInterceptor) => {
    requestInterceptors.push(interceptor);
  },
  addResponseInterceptor: (interceptor: ResponseInterceptor) => {
    responseInterceptors.push(interceptor);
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

const applyResponseInterceptors = async (
  response: Response,
): Promise<Response> => {
  let next = response;
  for (const interceptor of responseInterceptors) {
    next = await interceptor(next);
  }
  return next;
};

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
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
    response = await applyResponseInterceptors(response);
  } catch (error) {
    logger.error('Network request failed', { path, error });
    throw new AppError('Network request failed', {
      code: 'NETWORK',
      cause: error,
    });
  }

  if (!response.ok) {
    const body = await parseErrorBody(response);
    const message = body.message ?? `Request failed with status ${response.status}`;

    throw new AppError(message, {
      code: response.status === 401 ? 'UNAUTHORIZED' : 'UNKNOWN',
      status: response.status,
      cause: body,
    });
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
