import type { ChatMessageDto, SharingSessionDto } from '@/core/api/models';

export type MemberLocationEvent = {
  groupId: string;
  memberId: string;
  location: {
    memberId: string;
    latitude: number;
    longitude: number;
    locationLabel?: string;
    updatedAt: string;
  };
};

export type SharingStartedEvent = {
  groupId: string;
  session: SharingSessionDto;
};

export type SharingStoppedEvent = {
  groupId: string;
  sessionIds: string[];
};

export type ChatTypingEvent = {
  groupId: string;
  userId: string;
  isTyping: boolean;
};

export type ChatReadEvent = {
  groupId: string;
  userId: string;
  lastReadAt: string;
};

export type RealtimeHandlers = {
  memberLocation?: (event: MemberLocationEvent) => void;
  sharingStarted?: (event: SharingStartedEvent) => void;
  sharingStopped?: (event: SharingStoppedEvent) => void;
  chatMessage?: (event: ChatMessageDto) => void;
  chatTyping?: (event: ChatTypingEvent) => void;
  chatRead?: (event: ChatReadEvent) => void;
};
