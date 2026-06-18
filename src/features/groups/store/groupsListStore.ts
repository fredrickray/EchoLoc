import { create } from 'zustand';

import type { MemberLocationDto } from '@/core/api/models';
import { groupsApi } from '@/core/api/endpoints/groups.api';
import { mapMemberDto } from '@/core/api/mappers';
import type { ActivityItem, Group } from '@/core/types/group';
import type { GroupMember } from '@/core/types/member';

type GroupsListState = {
  groups: Group[];
  activityFeed: ActivityItem[];
  selectedGroupId: string | null;
  membersByGroup: Record<string, GroupMember[]>;
  isLoading: boolean;
  fetchGroups: () => Promise<void>;
  fetchMembers: (groupId: string) => Promise<GroupMember[]>;
  fetchActivity: (groupId: string) => Promise<void>;
  setSelectedGroupId: (groupId: string | null) => void;
  addGroup: (group: Group) => void;
  removeGroup: (id: string) => void;
  updateGroup: (id: string, patch: Partial<Group>) => void;
  joinByCode: (code: string) => Promise<Group>;
  createGroup: (input: {
    name: string;
    emoji: string;
    memberIds?: string[];
  }) => Promise<Group>;
  updateGroupRemote: (
    id: string,
    patch: { name?: string; emoji?: string },
  ) => Promise<Group>;
  deleteGroupRemote: (id: string) => Promise<void>;
  leaveGroupRemote: (id: string) => Promise<void>;
  regenerateInvite: (groupId: string) => Promise<string>;
  updateMemberLocation: (
    groupId: string,
    memberId: string,
    location: MemberLocationDto,
  ) => void;
};

export const useGroupsListStore = create<GroupsListState>((set, get) => ({
  groups: [],
  activityFeed: [],
  selectedGroupId: null,
  membersByGroup: {},
  isLoading: false,

  fetchGroups: async () => {
    set({ isLoading: true });
    try {
      const { groups } = await groupsApi.list();
      const selectedGroupId = get().selectedGroupId ?? groups[0]?.id ?? null;
      set({ groups, selectedGroupId, isLoading: false });
    } catch {
      set({ isLoading: false });
      throw new Error('Failed to load groups');
    }
  },

  fetchMembers: async (groupId) => {
    const { members } = await groupsApi.members(groupId);
    const { locations } = await groupsApi.locations(groupId);
    const locationByMember = new Map(
      locations.map((loc) => [loc.memberId, loc]),
    );

    const mapped = members.map((member) => {
      const loc = locationByMember.get(member.id);
      return mapMemberDto(member, loc
        ? { latitude: loc.latitude, longitude: loc.longitude }
        : undefined);
    });

    set((state) => ({
      membersByGroup: { ...state.membersByGroup, [groupId]: mapped },
    }));

    return mapped;
  },

  fetchActivity: async (groupId) => {
    const { items } = await groupsApi.activity(groupId);
    set({ activityFeed: items });
  },

  setSelectedGroupId: (selectedGroupId) => set({ selectedGroupId }),

  addGroup: (group) => set((s) => ({ groups: [...s.groups, group] })),

  removeGroup: (id) =>
    set((s) => ({
      groups: s.groups.filter((g) => g.id !== id),
      selectedGroupId: s.selectedGroupId === id ? null : s.selectedGroupId,
    })),

  updateGroup: (id, patch) =>
    set((s) => ({
      groups: s.groups.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    })),

  joinByCode: async (code) => {
    const group = await groupsApi.join(code);
    set((s) => {
      const exists = s.groups.some((g) => g.id === group.id);
      return {
        groups: exists ? s.groups : [...s.groups, group],
        selectedGroupId: group.id,
      };
    });
    return group;
  },

  createGroup: async (input) => {
    const group = await groupsApi.create(input);
    set((s) => ({
      groups: [...s.groups, group],
      selectedGroupId: group.id,
    }));
    return group;
  },

  updateGroupRemote: async (id, patch) => {
    const group = await groupsApi.update(id, patch);
    get().updateGroup(id, group);
    return group;
  },

  deleteGroupRemote: async (id) => {
    await groupsApi.remove(id);
    get().removeGroup(id);
  },

  leaveGroupRemote: async (id) => {
    await groupsApi.leave(id);
    get().removeGroup(id);
  },

  regenerateInvite: async (groupId) => {
    const invite = await groupsApi.createInvite(groupId);
    get().updateGroup(groupId, { inviteCode: invite.code });
    return invite.code;
  },

  updateMemberLocation: (groupId, memberId, location) =>
    set((state) => {
      const members = state.membersByGroup[groupId];
      if (!members) return state;

      return {
        membersByGroup: {
          ...state.membersByGroup,
          [groupId]: members.map((member) =>
            member.id === memberId
              ? {
                  ...member,
                  latitude: location.latitude,
                  longitude: location.longitude,
                  locationLabel: location.locationLabel ?? member.locationLabel,
                  status: 'active' as const,
                }
              : member,
          ),
        },
      };
    }),
}));
