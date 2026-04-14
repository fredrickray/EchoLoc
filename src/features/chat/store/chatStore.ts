import { create } from 'zustand';

import { chatApi } from '@/core/api/endpoints/chat.api';
import type { ChatMessageDto } from '@/core/api/models';
import { realtimeClient } from '@/core/realtime/realtimeClient';
import type { ChatReadEvent, ChatTypingEvent } from '@/core/realtime/types';
import { useSessionStore } from '@/core/session/sessionStore';

export type ChatMessage = ChatMessageDto & {
  pending?: boolean;
  failed?: boolean;
};

type ReadState = Record<string, string | null>;

type ChatState = {
  messagesByGroup: Record<string, ChatMessage[]>;
  readStateByGroup: Record<string, ReadState>;
  unreadByGroup: Record<string, number>;
  typingByGroup: Record<string, string[]>;
  cursorByGroup: Record<string, string | null>;
  loadingByGroup: Record<string, boolean>;
  activeGroupId: string | null;

  setActiveGroup: (groupId: string | null) => void;
  loadHistory: (groupId: string) => Promise<void>;
  loadOlder: (groupId: string) => Promise<void>;
  sendText: (groupId: string, body: string) => Promise<void>;
  sendLocation: (
    groupId: string,
    latitude: number,
    longitude: number,
    label?: string,
  ) => Promise<void>;
  retryMessage: (groupId: string, tempId: string) => Promise<void>;
  receiveMessage: (message: ChatMessageDto) => void;
  applyTyping: (event: ChatTypingEvent) => void;
  applyReadReceipt: (event: ChatReadEvent) => void;
  markRead: (groupId: string) => Promise<void>;
  fetchUnreadCounts: () => Promise<void>;
  totalUnread: () => number;
};

const sortByCreatedAt = (messages: ChatMessage[]): ChatMessage[] =>
  [...messages].sort(
    (a, b) =>
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );

const makeTempId = (): string =>
  `temp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const typingTimers = new Map<string, ReturnType<typeof setTimeout>>();

export const useChatStore = create<ChatState>((set, get) => ({
  messagesByGroup: {},
  readStateByGroup: {},
  unreadByGroup: {},
  typingByGroup: {},
  cursorByGroup: {},
  loadingByGroup: {},
  activeGroupId: null,

  setActiveGroup: (groupId) => {
    set({ activeGroupId: groupId });
    if (groupId) {
      void get().markRead(groupId);
    }
  },

  loadHistory: async (groupId) => {
    set((state) => ({
      loadingByGroup: { ...state.loadingByGroup, [groupId]: true },
    }));
    try {
      const { messages, readState, nextCursor } =
        await chatApi.history(groupId);
      const readMap: ReadState = {};
      for (const entry of readState) {
        readMap[entry.userId] = entry.lastReadAt;
      }
      set((state) => ({
        messagesByGroup: {
          ...state.messagesByGroup,
          [groupId]: sortByCreatedAt(messages),
        },
        readStateByGroup: { ...state.readStateByGroup, [groupId]: readMap },
        cursorByGroup: { ...state.cursorByGroup, [groupId]: nextCursor },
        loadingByGroup: { ...state.loadingByGroup, [groupId]: false },
      }));
    } catch {
      set((state) => ({
        loadingByGroup: { ...state.loadingByGroup, [groupId]: false },
      }));
    }
  },

  loadOlder: async (groupId) => {
    const cursor = get().cursorByGroup[groupId];
    if (!cursor || get().loadingByGroup[groupId]) return;

    set((state) => ({
      loadingByGroup: { ...state.loadingByGroup, [groupId]: true },
    }));
    try {
      const { messages, nextCursor } = await chatApi.history(groupId, {
        cursor,
      });
      set((state) => {
        const existing = state.messagesByGroup[groupId] ?? [];
        const merged = sortByCreatedAt([...messages, ...existing]);
        return {
          messagesByGroup: { ...state.messagesByGroup, [groupId]: merged },
          cursorByGroup: { ...state.cursorByGroup, [groupId]: nextCursor },
          loadingByGroup: { ...state.loadingByGroup, [groupId]: false },
        };
      });
    } catch {
      set((state) => ({
        loadingByGroup: { ...state.loadingByGroup, [groupId]: false },
      }));
    }
  },

  sendText: async (groupId, body) => {
    const trimmed = body.trim();
    if (!trimmed) return;
    await sendOptimistic(groupId, { body: trimmed, type: 'text' }, set, get);
  },

  sendLocation: async (groupId, latitude, longitude, label) => {
    await sendOptimistic(
      groupId,
      {
        body: label ?? 'Shared a location',
        type: 'location',
        latitude,
        longitude,
        locationLabel: label,
      },
      set,
      get,
    );
  },

  retryMessage: async (groupId, tempId) => {
    const message = (get().messagesByGroup[groupId] ?? []).find(
      (m) => m.id === tempId,
    );
    if (!message) return;

    removeMessage(groupId, tempId, set);
    await sendOptimistic(
      groupId,
      {
        body: message.body,
        type: message.type === 'location' ? 'location' : 'text',
        latitude: message.latitude,
        longitude: message.longitude,
        locationLabel: message.locationLabel,
      },
      set,
      get,
    );
  },

  receiveMessage: (message) => {
    const myId = useSessionStore.getState().user?.id;
    set((state) => {
      const existing = state.messagesByGroup[message.groupId] ?? [];
      if (existing.some((m) => m.id === message.id)) {
        return state;
      }

      let withoutTemp = existing;
      if (message.sender?.id && message.sender.id === myId) {
        withoutTemp = existing.filter(
          (m) =>
            !(m.pending && m.body === message.body && m.type === message.type),
        );
      }

      const next = sortByCreatedAt([...withoutTemp, message]);
      const isActive = state.activeGroupId === message.groupId;
      const isMine = message.sender?.id === myId;
      const unread =
        isActive || isMine
          ? (state.unreadByGroup[message.groupId] ?? 0)
          : (state.unreadByGroup[message.groupId] ?? 0) + 1;

      return {
        messagesByGroup: { ...state.messagesByGroup, [message.groupId]: next },
        unreadByGroup: { ...state.unreadByGroup, [message.groupId]: unread },
      };
    });

    if (get().activeGroupId === message.groupId && message.sender?.id !== myId) {
      void get().markRead(message.groupId);
    }
  },

  applyTyping: (event) => {
    const myId = useSessionStore.getState().user?.id;
    if (event.userId === myId) return;

    const key = `${event.groupId}:${event.userId}`;
    const existingTimer = typingTimers.get(key);
    if (existingTimer) clearTimeout(existingTimer);

    set((state) => {
      const current = state.typingByGroup[event.groupId] ?? [];
      const present = current.includes(event.userId);
      let next = current;
      if (event.isTyping && !present) {
        next = [...current, event.userId];
      } else if (!event.isTyping && present) {
        next = current.filter((id) => id !== event.userId);
      }
      return {
        typingByGroup: { ...state.typingByGroup, [event.groupId]: next },
      };
    });

    if (event.isTyping) {
      typingTimers.set(
        key,
        setTimeout(() => {
          typingTimers.delete(key);
          set((state) => ({
            typingByGroup: {
              ...state.typingByGroup,
              [event.groupId]: (
                state.typingByGroup[event.groupId] ?? []
              ).filter((id) => id !== event.userId),
            },
          }));
        }, 5000),
      );
    }
  },

  applyReadReceipt: (event) => {
    set((state) => ({
      readStateByGroup: {
        ...state.readStateByGroup,
        [event.groupId]: {
          ...(state.readStateByGroup[event.groupId] ?? {}),
          [event.userId]: event.lastReadAt,
        },
      },
    }));
  },

  markRead: async (groupId) => {
    set((state) => ({
      unreadByGroup: { ...state.unreadByGroup, [groupId]: 0 },
    }));
    realtimeClient.markRead(groupId);
    try {
      await chatApi.markRead(groupId);
    } catch {
      // best-effort; the socket emit already updated peers
    }
  },

  fetchUnreadCounts: async () => {
    try {
      const { counts } = await chatApi.unread();
      set((state) => {
        const next = { ...state.unreadByGroup };
        for (const entry of counts) {
          next[entry.groupId] = entry.unread;
        }
        return { unreadByGroup: next };
      });
    } catch {
      // ignore
    }
  },

  totalUnread: () =>
    Object.values(get().unreadByGroup).reduce((sum, n) => sum + n, 0),
}));

type SendPayload = {
  body: string;
  type: 'text' | 'location';
  latitude?: number;
  longitude?: number;
  locationLabel?: string;
};

async function sendOptimistic(
  groupId: string,
  payload: SendPayload,
  set: (fn: (state: ChatState) => Partial<ChatState>) => void,
  get: () => ChatState,
): Promise<void> {
  const user = useSessionStore.getState().user;
  const tempId = makeTempId();
  const optimistic: ChatMessage = {
    id: tempId,
    groupId,
    type: payload.type,
    body: payload.body,
    latitude: payload.latitude,
    longitude: payload.longitude,
    locationLabel: payload.locationLabel,
    createdAt: new Date().toISOString(),
    sender: user
      ? {
          id: user.id,
          name: user.name,
          handle: `@${user.handle}`,
          initials: user.initials,
          avatarBg: user.avatarBg,
          avatarColor: user.avatarColor,
        }
      : null,
    pending: true,
  };

  set((state) => ({
    messagesByGroup: {
      ...state.messagesByGroup,
      [groupId]: sortByCreatedAt([
        ...(state.messagesByGroup[groupId] ?? []),
        optimistic,
      ]),
    },
  }));

  try {
    const saved = await chatApi.send(groupId, payload);
    set((state) => {
      const list = state.messagesByGroup[groupId] ?? [];
      const deduped = list.filter(
        (m) => m.id !== tempId && m.id !== saved.id,
      );
      return {
        messagesByGroup: {
          ...state.messagesByGroup,
          [groupId]: sortByCreatedAt([...deduped, saved]),
        },
      };
    });
  } catch {
    set((state) => {
      const list = state.messagesByGroup[groupId] ?? [];
      return {
        messagesByGroup: {
          ...state.messagesByGroup,
          [groupId]: list.map((m) =>
            m.id === tempId ? { ...m, pending: false, failed: true } : m,
          ),
        },
      };
    });
  }
}

function removeMessage(
  groupId: string,
  messageId: string,
  set: (fn: (state: ChatState) => Partial<ChatState>) => void,
): void {
  set((state) => ({
    messagesByGroup: {
      ...state.messagesByGroup,
      [groupId]: (state.messagesByGroup[groupId] ?? []).filter(
        (m) => m.id !== messageId,
      ),
    },
  }));
}
