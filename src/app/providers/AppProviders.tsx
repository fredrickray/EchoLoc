import { QueryClientProvider } from '@tanstack/react-query';
import { useEffect, type ReactNode } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { queryClient } from '@/core/api/queryClient';
import { ErrorBoundary } from '@/core/errors/ErrorBoundary';
import { bootstrapAuth } from '@/core/session/bootstrapAuth';
import { useSessionStore } from '@/core/session/sessionStore';
import { AppBootstrap } from '@/shared/components/feedback/AppBootstrap';
import { OfflineBanner } from '@/shared/components/feedback/OfflineBanner';

type Props = {
  children: ReactNode;
};

bootstrapAuth();

export function AppProviders({ children }: Props) {
  const hydrate = useSessionStore((state) => state.hydrate);
  const isHydrated = useSessionStore((state) => state.isHydrated);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  if (!isHydrated) {
    return <AppBootstrap />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ErrorBoundary>
        <SafeAreaProvider>
          <QueryClientProvider client={queryClient}>
            <StatusBar style="dark" />
            {children}
            <OfflineBanner />
          </QueryClientProvider>
        </SafeAreaProvider>
      </ErrorBoundary>
    </GestureHandlerRootView>
  );
}
