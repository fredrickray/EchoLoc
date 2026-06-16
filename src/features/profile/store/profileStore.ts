import { create } from 'zustand';

type ProfileState = {
  name: string;
  handle: string;
  initials: string;
  joinedLabel: string;
  pushNotifications: boolean;
  expiryReminders: boolean;
  locationHistory: boolean;
  setPushNotifications: (value: boolean) => void;
  setExpiryReminders: (value: boolean) => void;
};

export const useProfileStore = create<ProfileState>((set) => ({
  name: 'Alex Johnson',
  handle: '@alexj',
  initials: 'AJ',
  joinedLabel: 'Joined March 2024',
  pushNotifications: true,
  expiryReminders: true,
  locationHistory: false,
  setPushNotifications: (pushNotifications) => set({ pushNotifications }),
  setExpiryReminders: (expiryReminders) => set({ expiryReminders }),
}));
