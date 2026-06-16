export type Group = {
  id: string;
  name: string;
  emoji: string;
  memberCount: number;
  activeCount: number;
  inviteCode: string;
};

export type ActivityItem = {
  id: string;
  message: string;
  timestamp: string;
};

export type PendingInvite = {
  id: string;
  groupName: string;
  emoji: string;
  inviterName: string;
  inviterHandle: string;
};
