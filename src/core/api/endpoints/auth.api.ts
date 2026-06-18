import { apiRequest } from '@/core/api/client';
import type {
  AuthResponseDto,
  MessageResponseDto,
  UserDto,
} from '@/core/api/models';

export const authApi = {
  register(body: { name: string; email: string; password: string }) {
    return apiRequest<MessageResponseDto>('/auth/register', {
      method: 'POST',
      body,
    });
  },

  verifyEmail(body: { email: string; code: string }) {
    return apiRequest<AuthResponseDto>('/auth/verify-email', {
      method: 'POST',
      body,
    });
  },

  resendVerification(email: string) {
    return apiRequest<MessageResponseDto>('/auth/resend-verification', {
      method: 'POST',
      body: { email },
    });
  },

  login(body: { email: string; password: string }) {
    return apiRequest<AuthResponseDto>('/auth/login', {
      method: 'POST',
      body,
    });
  },

  refresh(refreshToken: string) {
    return apiRequest<Pick<AuthResponseDto, 'accessToken' | 'refreshToken' | 'expiresIn'>>(
      '/auth/refresh',
      { method: 'POST', body: { refreshToken } },
    );
  },

  logout(refreshToken?: string) {
    return apiRequest<MessageResponseDto>('/auth/logout', {
      method: 'POST',
      body: { refreshToken },
    });
  },

  forgotPassword(email: string) {
    return apiRequest<MessageResponseDto>('/auth/forgot-password', {
      method: 'POST',
      body: { email },
    });
  },

  me() {
    return apiRequest<UserDto>('/auth/me');
  },

  google(body: { idToken: string }) {
    return apiRequest<AuthResponseDto>('/auth/google', {
      method: 'POST',
      body,
    });
  },

  apple(body: { identityToken: string; name?: string }) {
    return apiRequest<AuthResponseDto>('/auth/apple', {
      method: 'POST',
      body,
    });
  },
};
