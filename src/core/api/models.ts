import type { DurationId } from '@/features/map/data/mockData';

export type UserDto = {
  id: string;
  email: string;
  name: string;
  handle: string;
  initials: string;
  avatarBg: string;
  avatarColor: string;
  emailVerified: boolean;
  createdAt: string;
};

export type AuthResponseDto = {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: UserDto;
};

export type MessageResponseDto = {
  message: string;
};

export type GroupDto = {
  id: string;
  name: string;
  emoji: string;
  memberCount: number;
  activeCount: number;
  inviteCode: string;
};

export type GroupMemberDto = {
  id: string;
  name: string;
  handle: string;
  initials: string;
  avatarBg: string;
  avatarColor: string;
  status: 'active' | 'inactive';
  locationLabel?: string;
  lastSeen?: string;
  timeRemaining?: string;
  canSeeMe: boolean;
};

export type ActivityItemDto = {
  id: string;
  message: string;
  timestamp: string;
};

export type PendingInviteDto = {
  id: string;
  groupName: string;
  emoji: string;
  inviterName: string;
  inviterHandle: string;
};

export type InviteCodeDto = {
  code: string;
  expiresAt: string;
};

export type SharingSessionDto = {
  id: string;
  groupId: string;
  groupName: string;
  durationId: DurationId;
  startedAt: string;
  endsAt: string;
  isActive: boolean;
};

export type MemberLocationDto = {
  memberId: string;
  latitude: number;
  longitude: number;
  locationLabel?: string;
  updatedAt: string;
};
