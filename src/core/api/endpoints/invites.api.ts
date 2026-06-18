import { apiRequest } from '@/core/api/client';
import type { GroupDto, PendingInviteDto } from '@/core/api/models';

export const invitesApi = {
  pending() {
    return apiRequest<{ invites: PendingInviteDto[] }>('/invites/pending');
  },

  get(inviteId: string) {
    return apiRequest<PendingInviteDto>(`/invites/${inviteId}`);
  },

  accept(inviteId: string) {
    return apiRequest<GroupDto>(`/invites/${inviteId}/accept`, { method: 'POST' });
  },

  decline(inviteId: string) {
    return apiRequest<void>(`/invites/${inviteId}/decline`, { method: 'POST' });
  },
};
