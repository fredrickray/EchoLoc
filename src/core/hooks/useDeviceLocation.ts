import * as Location from 'expo-location';
import { useEffect, useState } from 'react';

import { usePermissionStore } from '@/core/permissions/permissionStore';

export type LocationError = 'denied' | 'unavailable' | null;

export function useDeviceLocation() {
  const [coords, setCoords] = useState<Location.LocationObjectCoords | null>(null);
  const [error, setError] = useState<LocationError>(null);

  useEffect(() => {
    let isMounted = true;
    let subscription: Location.LocationSubscription | null = null;

    const syncStatus = (granted: boolean) => {
      const store = usePermissionStore.getState();
      if (!granted) {
        store.setStatus('denied');
        return;
      }
      if (store.status !== 'background_granted') {
        store.setStatus('foreground_granted');
      }
    };

    const start = async () => {
      try {
        let permission = await Location.getForegroundPermissionsAsync();
        if (permission.status !== 'granted' && permission.canAskAgain) {
          permission = await Location.requestForegroundPermissionsAsync();
        }

        if (permission.status !== 'granted') {
          if (!isMounted) return;
          syncStatus(false);
          setError('denied');
          return;
        }

        syncStatus(true);

        const position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (!isMounted) return;
        setCoords(position.coords);
        setError(null);

        subscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Balanced,
            distanceInterval: 25,
          },
          (loc) => {
            if (!isMounted) return;
            setCoords(loc.coords);
            setError(null);
          },
        );
      } catch {
        if (isMounted) setError('unavailable');
      }
    };

    void start();
    return () => {
      isMounted = false;
      subscription?.remove();
    };
  }, []);

  return { coords, error };
}
