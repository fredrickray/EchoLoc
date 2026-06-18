import { apiRequest } from '@/core/api/client';
import type {
  ActivityItemDto,
  GroupDto,
  GroupMemberDto,
  InviteCodeDto,
  MemberLocationDto,
} from '@/core/api/models';

export const groupsApi = {
  list() {
    return apiRequest<{ groups: GroupDto[] }>('/groups');
  },

  create(body: { name: string; emoji: string; memberIds?: string[] }) {
    return apiRequest<GroupDto>('/groups', { method: 'POST', body });
  },

  get(groupId: string) {
    return apiRequest<GroupDto>(`/groups/${groupId}`);
  },

  update(groupId: string, body: { name?: string; emoji?: string }) {
    return apiRequest<GroupDto>(`/groups/${groupId}`, { method: 'PATCH', body });
  },

  remove(groupId: string) {
    return apiRequest<void>(`/groups/${groupId}`, { method: 'DELETE' });
  },

  leave(groupId: string) {
    return apiRequest<void>(`/groups/${groupId}/leave`, { method: 'POST' });
  },

  members(groupId: string) {
    return apiRequest<{ members: GroupMemberDto[] }>(`/groups/${groupId}/members`);
  },

  addMember(groupId: string, userId: string) {
    return apiRequest<GroupMemberDto>(`/groups/${groupId}/members`, {
      method: 'POST',
      body: { userId },
    });
  },

  removeMember(groupId: string, memberId: string) {
    return apiRequest<void>(`/groups/${groupId}/members/${memberId}`, {
      method: 'DELETE',
    });
  },

  activity(groupId: string) {
    return apiRequest<{ items: ActivityItemDto[] }>(`/groups/${groupId}/activity`);
  },

  createInvite(groupId: string) {
    return apiRequest<InviteCodeDto>(`/groups/${groupId}/invites`, { method: 'POST' });
  },

  join(code: string) {
    return apiRequest<GroupDto>('/groups/join', { method: 'POST', body: { code } });
  },

  locations(groupId: string) {
    return apiRequest<{ locations: MemberLocationDto[] }>(
      `/groups/${groupId}/locations`,
    );
  },
};
