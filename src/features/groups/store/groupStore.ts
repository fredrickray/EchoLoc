import { create } from 'zustand';

import { usersApi } from '@/core/api/endpoints/users.api';
import { mapMemberDto } from '@/core/api/mappers';
import type { GroupMember } from '@/core/types/member';
import {
  DEFAULT_GROUP_EMOJI,
  DEFAULT_GROUP_NAME,
  GROUP_EMOJIS,
} from '@/features/map/data/mockData';

type GroupState = {
  name: string;
  emoji: string;
  members: GroupMember[];
  visibilityMembers: GroupMember[];
  searchQuery: string;
  searchResults: GroupMember[];
  isSearching: boolean;
  resetDraft: () => void;
  setName: (name: string) => void;
  setEmoji: (emoji: string) => void;
  setSearchQuery: (query: string) => void;
  searchUsers: (query: string) => Promise<void>;
  removeMember: (id: string) => void;
  addMemberFromSearch: () => void;
  setVisibilityMembers: (members: GroupMember[]) => void;
  toggleMemberVisibility: (id: string) => void;
};

export const useGroupStore = create<GroupState>((set, get) => ({
  name: DEFAULT_GROUP_NAME,
  emoji: DEFAULT_GROUP_EMOJI,
  members: [],
  visibilityMembers: [],
  searchQuery: '',
  searchResults: [],
  isSearching: false,

  resetDraft: () =>
    set({
      name: DEFAULT_GROUP_NAME,
      emoji: DEFAULT_GROUP_EMOJI,
      members: [],
      searchQuery: '',
      searchResults: [],
    }),

  setName: (name) => set({ name }),
  setEmoji: (emoji) => {
    if ((GROUP_EMOJIS as readonly string[]).includes(emoji)) {
      set({ emoji });
    }
  },
  setSearchQuery: (searchQuery) => set({ searchQuery }),

  searchUsers: async (query) => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      set({ searchResults: [] });
      return;
    }

    set({ isSearching: true });
    try {
      const { users } = await usersApi.search(trimmed);
      set({
        searchResults: users.map((user) => mapMemberDto(user)),
        isSearching: false,
      });
    } catch {
      set({ searchResults: [], isSearching: false });
    }
  },

  removeMember: (id) =>
    set((state) => ({ members: state.members.filter((m) => m.id !== id) })),

  addMemberFromSearch: () => {
    const { searchQuery, members, searchResults } = get();
    const query = searchQuery.trim().toLowerCase().replace('@', '');
    if (!query) return;

    const match =
      searchResults.find(
        (m) =>
          m.handle.replace('@', '').includes(query) ||
          m.name.toLowerCase().includes(query),
      ) ?? searchResults[0];

    if (!match || members.some((m) => m.id === match.id)) {
      return;
    }

    set({ members: [...members, match], searchQuery: '', searchResults: [] });
  },

  setVisibilityMembers: (visibilityMembers) => set({ visibilityMembers }),

  toggleMemberVisibility: (id) =>
    set((state) => ({
      visibilityMembers: state.visibilityMembers.map((m) =>
        m.id === id ? { ...m, canSeeMe: !m.canSeeMe } : m,
      ),
    })),
}));
