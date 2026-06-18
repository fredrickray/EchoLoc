import { useEffect } from 'react';
import type { LocationObjectCoords } from 'expo-location';

import { useSharingStore } from '@/features/sharing/store/sharingStore';

const PUSH_INTERVAL_MS = 15_000;

export function useLocationSync(coords: LocationObjectCoords | null) {
  const isSharing = useSharingStore((s) => s.isSharing);
  const pushLocation = useSharingStore((s) => s.pushLocation);

  useEffect(() => {
    if (!isSharing || !coords) return;

    const push = () => {
      void pushLocation(coords.latitude, coords.longitude);
    };

    push();
    const interval = setInterval(push, PUSH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [isSharing, coords, pushLocation]);
}
