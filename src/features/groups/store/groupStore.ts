import { create } from 'zustand';

import type { GroupMember } from '@/core/types/member';
import {
  DEFAULT_GROUP_EMOJI,
  DEFAULT_GROUP_NAME,
  GROUP_EMOJIS,
  MOCK_MEMBERS,
} from '@/features/map/data/mockData';

type GroupState = {
  name: string;
  emoji: string;
  members: GroupMember[];
  visibilityMembers: GroupMember[];
  searchQuery: string;
  setName: (name: string) => void;
  setEmoji: (emoji: string) => void;
  setSearchQuery: (query: string) => void;
  removeMember: (id: string) => void;
  addMemberFromSearch: () => void;
  toggleMemberVisibility: (id: string) => void;
};

const searchableMembers: GroupMember[] = [
  {
    id: 'jordan',
    name: 'Jordan Lee',
    handle: '@jordanl',
    initials: 'JL',
    avatarBg: '#FEF3C7',
    avatarColor: '#B45309',
    status: 'inactive',
    mapPosition: { top: 0, left: 0 },
    canSeeMe: false,
  },
  {
    id: 'taylor',
    name: 'Taylor M.',
    handle: '@taylorm',
    initials: 'TM',
    avatarBg: '#EDE9FE',
    avatarColor: '#6D28D9',
    status: 'inactive',
    mapPosition: { top: 0, left: 0 },
    canSeeMe: false,
  },
];

export const useGroupStore = create<GroupState>((set, get) => ({
  name: DEFAULT_GROUP_NAME,
  emoji: DEFAULT_GROUP_EMOJI,
  members: MOCK_MEMBERS.filter((m) => m.id !== 'priya').slice(0, 2),
  visibilityMembers: MOCK_MEMBERS,
  searchQuery: '',
  setName: (name) => set({ name }),
  setEmoji: (emoji) => {
    if ((GROUP_EMOJIS as readonly string[]).includes(emoji)) {
      set({ emoji });
    }
  },
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  removeMember: (id) =>
    set((state) => ({ members: state.members.filter((m) => m.id !== id) })),
  addMemberFromSearch: () => {
    const { searchQuery, members } = get();
    const query = searchQuery.trim().toLowerCase().replace('@', '');
    if (!query) return;

    const match = searchableMembers.find(
      (m) =>
        m.handle.replace('@', '').includes(query) ||
        m.name.toLowerCase().includes(query),
    );
    if (!match || members.some((m) => m.id === match.id)) {
      return;
    }

    set({ members: [...members, match], searchQuery: '' });
  },
  toggleMemberVisibility: (id) =>
    set((state) => ({
      visibilityMembers: state.visibilityMembers.map((m) =>
        m.id === id ? { ...m, canSeeMe: !m.canSeeMe } : m,
      ),
    })),
}));
