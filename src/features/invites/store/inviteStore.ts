import { create } from 'zustand';

import { invitesApi } from '@/core/api/endpoints/invites.api';
import type { Group } from '@/core/types/group';
import type { PendingInvite } from '@/core/types/group';

type InviteState = {
  pendingInvite: PendingInvite | null;
  pendingInvites: PendingInvite[];
  lastSentInvite: { code: string; groupName: string } | null;
  fetchPending: () => Promise<void>;
  loadInvite: (inviteId: string) => Promise<void>;
  acceptInvite: (inviteId: string) => Promise<Group>;
  declineInvite: (inviteId: string) => Promise<void>;
  setPendingInvite: (invite: PendingInvite | null) => void;
  setLastSentInvite: (payload: { code: string; groupName: string }) => void;
};

export const useInviteStore = create<InviteState>((set) => ({
  pendingInvite: null,
  pendingInvites: [],
  lastSentInvite: null,

  fetchPending: async () => {
    const { invites } = await invitesApi.pending();
    set({
      pendingInvites: invites,
      pendingInvite: invites[0] ?? null,
    });
  },

  loadInvite: async (inviteId) => {
    const invite = await invitesApi.get(inviteId);
    set({ pendingInvite: invite });
  },

  acceptInvite: async (inviteId) => {
    const group = await invitesApi.accept(inviteId);
    set((state) => ({
      pendingInvite: null,
      pendingInvites: state.pendingInvites.filter((i) => i.id !== inviteId),
    }));
    return group;
  },

  declineInvite: async (inviteId) => {
    await invitesApi.decline(inviteId);
    set((state) => ({
      pendingInvite: null,
      pendingInvites: state.pendingInvites.filter((i) => i.id !== inviteId),
    }));
  },

  setPendingInvite: (pendingInvite) => set({ pendingInvite }),
  setLastSentInvite: (lastSentInvite) => set({ lastSentInvite }),
}));
