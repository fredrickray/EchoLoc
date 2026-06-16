import { create } from 'zustand';

import type { PendingInvite } from '@/core/types/group';

type InviteState = {
  pendingInvite: PendingInvite | null;
  lastSentInvite: { code: string; groupName: string } | null;
  setPendingInvite: (invite: PendingInvite | null) => void;
  setLastSentInvite: (payload: { code: string; groupName: string }) => void;
};

export const useInviteStore = create<InviteState>((set) => ({
  pendingInvite: {
    id: 'inv-1',
    groupName: 'Weekend Crew',
    emoji: '🏖️',
    inviterName: 'Sara Lin',
    inviterHandle: '@saralin',
  },
  lastSentInvite: null,
  setPendingInvite: (pendingInvite) => set({ pendingInvite }),
  setLastSentInvite: (lastSentInvite) => set({ lastSentInvite }),
}));
