import { create } from 'zustand';

import type { UserDto } from '@/core/api/models';
import { authApi } from '@/core/api/endpoints/auth.api';
import { useSessionStore } from '@/core/session/sessionStore';

type ProfileState = {
  name: string;
  handle: string;
  initials: string;
  joinedLabel: string;
  pushNotifications: boolean;
  expiryReminders: boolean;
  locationHistory: boolean;
  loadFromUser: (user: UserDto) => void;
  fetchProfile: () => Promise<void>;
  setPushNotifications: (value: boolean) => void;
  setExpiryReminders: (value: boolean) => void;
};

const formatJoinedLabel = (createdAt: string): string => {
  const date = new Date(createdAt);
  return `Joined ${date.toLocaleString(undefined, { month: 'long', year: 'numeric' })}`;
};

export const useProfileStore = create<ProfileState>((set) => ({
  name: '',
  handle: '',
  initials: '',
  joinedLabel: '',
  pushNotifications: true,
  expiryReminders: true,
  locationHistory: false,

  loadFromUser: (user) =>
    set({
      name: user.name,
      handle: `@${user.handle}`,
      initials: user.initials,
      joinedLabel: formatJoinedLabel(user.createdAt),
    }),

  fetchProfile: async () => {
    const user = await authApi.me();
    useSessionStore.getState().setUser(user);
    useProfileStore.getState().loadFromUser(user);
  },

  setPushNotifications: (pushNotifications) => set({ pushNotifications }),
  setExpiryReminders: (expiryReminders) => set({ expiryReminders }),
}));
