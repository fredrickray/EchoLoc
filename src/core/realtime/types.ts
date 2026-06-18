import type { SharingSessionDto } from '@/core/api/models';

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

export type RealtimeHandlers = {
  memberLocation?: (event: MemberLocationEvent) => void;
  sharingStarted?: (event: SharingStartedEvent) => void;
  sharingStopped?: (event: SharingStoppedEvent) => void;
};
