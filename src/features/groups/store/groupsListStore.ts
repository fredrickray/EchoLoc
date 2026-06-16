import { create } from 'zustand';

import type { ActivityItem, Group } from '@/core/types/group';
import { INVITE_CODE } from '@/features/map/data/mockData';

type GroupsListState = {
  groups: Group[];
  activityFeed: ActivityItem[];
  addGroup: (group: Group) => void;
  removeGroup: (id: string) => void;
  updateGroup: (id: string, patch: Partial<Group>) => void;
  joinByCode: (code: string) => Group | null;
  addActivity: (item: ActivityItem) => void;
};

const INITIAL_GROUPS: Group[] = [
  {
    id: 'weekend-crew',
    name: 'Weekend Crew',
    emoji: '🏖️',
    memberCount: 4,
    activeCount: 2,
    inviteCode: INVITE_CODE,
  },
  {
    id: 'campus',
    name: 'Campus Meetup',
    emoji: '📍',
    memberCount: 6,
    activeCount: 0,
    inviteCode: 'ECH-1102',
  },
];

const INITIAL_ACTIVITY: ActivityItem[] = [
  { id: '1', message: 'Sara started sharing with Weekend Crew', timestamp: '2m ago' },
  { id: '2', message: 'Mike joined Weekend Crew', timestamp: '15m ago' },
];

export const useGroupsListStore = create<GroupsListState>((set, get) => ({
  groups: INITIAL_GROUPS,
  activityFeed: INITIAL_ACTIVITY,
  addGroup: (group) => set((s) => ({ groups: [...s.groups, group] })),
  removeGroup: (id) =>
    set((s) => ({ groups: s.groups.filter((g) => g.id !== id) })),
  updateGroup: (id, patch) =>
    set((s) => ({
      groups: s.groups.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    })),
  joinByCode: (code) => {
    const normalized = code.trim().toUpperCase();
    const existing = get().groups.find(
      (g) => g.inviteCode.toUpperCase() === normalized,
    );
    if (existing) return existing;

    if (normalized === 'ECH-9999' || normalized === INVITE_CODE) {
      return get().groups[0] ?? null;
    }
    const newGroup: Group = {
      id: `joined-${Date.now()}`,
      name: 'Friends Hangout',
      emoji: '🎉',
      memberCount: 3,
      activeCount: 1,
      inviteCode: normalized,
    };
    set((s) => ({ groups: [...s.groups, newGroup] }));
    return newGroup;
  },
  addActivity: (item) =>
    set((s) => ({ activityFeed: [item, ...s.activityFeed] })),
}));
