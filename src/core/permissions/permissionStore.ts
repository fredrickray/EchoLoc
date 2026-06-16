import { create } from 'zustand';

export type LocationPermissionStatus =
  | 'undetermined'
  | 'foreground_granted'
  | 'background_granted'
  | 'denied';

type PermissionState = {
  status: LocationPermissionStatus;
  setStatus: (status: LocationPermissionStatus) => void;
};

export const usePermissionStore = create<PermissionState>((set) => ({
  status: 'undetermined',
  setStatus: (status) => set({ status }),
}));
