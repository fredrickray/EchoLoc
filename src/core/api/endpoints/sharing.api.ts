import { apiRequest } from '@/core/api/client';
import type { SharingSessionDto } from '@/core/api/models';
import type { DurationId } from '@/features/map/data/mockData';

export const sharingApi = {
  active() {
    return apiRequest<{ session: SharingSessionDto | null }>(
      '/sharing/sessions/active',
    );
  },

  start(body: { groupId: string; durationId: DurationId }) {
    return apiRequest<SharingSessionDto>('/sharing/sessions', {
      method: 'POST',
      body,
    });
  },

  updateDuration(sessionId: string, durationId: DurationId) {
    return apiRequest<SharingSessionDto>(`/sharing/sessions/${sessionId}`, {
      method: 'PATCH',
      body: { durationId },
    });
  },

  stop(sessionId: string) {
    return apiRequest<void>(`/sharing/sessions/${sessionId}/stop`, {
      method: 'POST',
    });
  },

  stopAll() {
    return apiRequest<void>('/sharing/sessions/stop-all', { method: 'POST' });
  },

  updateLocation(
    sessionId: string,
    body: { latitude: number; longitude: number; label?: string },
  ) {
    return apiRequest<void>(`/sharing/sessions/${sessionId}/location`, {
      method: 'POST',
      body,
    });
  },

  updateVisibility(sessionId: string, memberId: string, canSeeMe: boolean) {
    return apiRequest<void>(`/sharing/sessions/${sessionId}/visibility`, {
      method: 'PUT',
      body: { memberId, canSeeMe },
    });
  },
};
