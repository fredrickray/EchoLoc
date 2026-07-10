import { apiRequest } from '@/core/api/client';
import type {
  ChatHistoryDto,
  ChatMessageDto,
  ChatReadReceiptDto,
  ChatUnreadCountDto,
} from '@/core/api/models';

type SendMessageBody = {
  body: string;
  type?: 'text' | 'location';
  latitude?: number;
  longitude?: number;
  locationLabel?: string;
};

export const chatApi = {
  history(groupId: string, params: { cursor?: string; limit?: number } = {}) {
    const search = new URLSearchParams();
    if (params.cursor) search.set('cursor', params.cursor);
    if (params.limit) search.set('limit', String(params.limit));
    const query = search.toString();
    return apiRequest<ChatHistoryDto>(
      `/groups/${groupId}/messages${query ? `?${query}` : ''}`,
    );
  },

  send(groupId: string, body: SendMessageBody) {
    return apiRequest<ChatMessageDto>(`/groups/${groupId}/messages`, {
      method: 'POST',
      body,
    });
  },

  markRead(groupId: string) {
    return apiRequest<ChatReadReceiptDto>(`/groups/${groupId}/messages/read`, {
      method: 'POST',
    });
  },

  unread() {
    return apiRequest<{ counts: ChatUnreadCountDto[] }>('/chat/unread');
  },
};
