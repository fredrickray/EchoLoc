import NetInfo from '@react-native-community/netinfo';
import { useEffect, useState } from 'react';

function resolveConnected(
  isConnected: boolean | null,
  isInternetReachable: boolean | null,
): boolean {
  // Treat unknown reachability as online to avoid a false offline flash on launch.
  if (isConnected === false) return false;
  if (isInternetReachable === false) return false;
  return true;
}

export function useConnectivity() {
  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    let mounted = true;

    void NetInfo.fetch().then((state) => {
      if (!mounted) return;
      setIsConnected(
        resolveConnected(state.isConnected, state.isInternetReachable),
      );
    });

    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(
        resolveConnected(state.isConnected, state.isInternetReachable),
      );
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  return { isConnected };
}
