import { apiRequest } from '@/core/api/client';
import type { GroupMemberDto } from '@/core/api/models';

export const usersApi = {
  search(query: string) {
    const params = new URLSearchParams({ q: query });
    return apiRequest<{ users: GroupMemberDto[] }>(`/users/search?${params}`);
  },
};
