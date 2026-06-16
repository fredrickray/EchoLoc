import * as Location from 'expo-location';
import { useEffect, useState } from 'react';

import { usePermissionStore } from '@/core/permissions/permissionStore';

export type LocationError = 'denied' | 'unavailable' | null;

export function useDeviceLocation() {
  const permissionStatus = usePermissionStore((s) => s.status);
  const [coords, setCoords] = useState<Location.LocationObjectCoords | null>(null);
  const [error, setError] = useState<LocationError>(null);

  useEffect(() => {
    if (permissionStatus === 'denied') {
      setError('denied');
      return;
    }
    if (permissionStatus !== 'foreground_granted' && permissionStatus !== 'background_granted') {
      return;
    }

    let subscription: Location.LocationSubscription | null = null;

    const start = async () => {
      try {
        const position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        setCoords(position.coords);
        setError(null);

        subscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Balanced,
            distanceInterval: 25,
          },
          (loc) => {
            setCoords(loc.coords);
            setError(null);
          },
        );
      } catch {
        setError('unavailable');
      }
    };

    void start();
    return () => subscription?.remove();
  }, [permissionStatus]);

  return { coords, error };
}
