export type MemberStatus = 'active' | 'inactive';

export type GroupMember = {
  id: string;
  name: string;
  handle: string;
  initials: string;
  avatarBg: string;
  avatarColor: string;
  avatarUrl?: string | null;
  status: MemberStatus;
  locationLabel?: string;
  lastSeen?: string;
  timeRemaining?: string;
  latitude?: number;
  longitude?: number;
  mapPosition: { top: number; left: number };
  canSeeMe: boolean;
};
