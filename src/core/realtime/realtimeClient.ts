import { io, type Socket } from 'socket.io-client';

import type { ChatMessageDto } from '@/core/api/models';
import { env } from '@/core/config/env';
import type {
  ChatReadEvent,
  ChatTypingEvent,
  MemberLocationEvent,
  RealtimeHandlers,
  SharingStartedEvent,
  SharingStoppedEvent,
} from '@/core/realtime/types';

function getSocketOrigin(): string {
  const url = new URL(env.apiBaseUrl);
  return `${url.protocol}//${url.host}`;
}

class RealtimeClient {
  private socket: Socket | null = null;
  private token: string | null = null;
  private joinedGroups = new Set<string>();
  private handlers: RealtimeHandlers = {};

  setHandlers(handlers: RealtimeHandlers): void {
    this.handlers = handlers;
  }

  connect(accessToken: string): void {
    if (this.token === accessToken && this.socket?.connected) {
      return;
    }

    if (this.socket) {
      this.disconnect(false);
    }

    this.token = accessToken;
    this.socket = io(`${getSocketOrigin()}/realtime`, {
      auth: { token: accessToken },
      transports: ['websocket'],
      autoConnect: true,
    });

    this.socket.on('connect', () => {
      for (const groupId of this.joinedGroups) {
        this.socket?.emit('joinGroup', { groupId });
      }
    });

    this.socket.on('memberLocation', (event: MemberLocationEvent) => {
      this.handlers.memberLocation?.(event);
    });

    this.socket.on('sharingStarted', (event: SharingStartedEvent) => {
      this.handlers.sharingStarted?.(event);
    });

    this.socket.on('sharingStopped', (event: SharingStoppedEvent) => {
      this.handlers.sharingStopped?.(event);
    });

    this.socket.on('chatMessage', (event: ChatMessageDto) => {
      this.handlers.chatMessage?.(event);
    });

    this.socket.on('chatTyping', (event: ChatTypingEvent) => {
      this.handlers.chatTyping?.(event);
    });

    this.socket.on('chatRead', (event: ChatReadEvent) => {
      this.handlers.chatRead?.(event);
    });
  }

  updateToken(accessToken: string): void {
    if (!this.socket || this.token === accessToken) {
      return;
    }

    const joined = [...this.joinedGroups];
    this.disconnect(false);
    this.joinedGroups = new Set(joined);
    this.connect(accessToken);
  }

  disconnect(clearGroups = true): void {
    this.socket?.removeAllListeners();
    this.socket?.disconnect();
    this.socket = null;
    this.token = null;
    if (clearGroups) {
      this.joinedGroups.clear();
    }
  }

  joinGroup(groupId: string): void {
    this.joinedGroups.add(groupId);
    if (this.socket?.connected) {
      this.socket.emit('joinGroup', { groupId });
    }
  }

  leaveGroup(groupId: string): void {
    this.joinedGroups.delete(groupId);
    if (this.socket?.connected) {
      this.socket.emit('leaveGroup', { groupId });
    }
  }

  sendTyping(groupId: string, isTyping: boolean): void {
    this.socket?.emit('typing', { groupId, isTyping });
  }

  markRead(groupId: string): void {
    this.socket?.emit('markRead', { groupId });
  }
}

export const realtimeClient = new RealtimeClient();
