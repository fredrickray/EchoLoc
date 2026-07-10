import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { authApi } from '@/core/api/endpoints/auth.api';
import { AppError } from '@/core/errors/AppError';
import { colors, radii, spacing } from '@/core/theme';
import { useSessionStore } from '@/core/session/sessionStore';
import type { RootStackParamList } from '@/navigation/types';
import { LogoIcon } from '@/shared/components/brand/LogoIcon';
import { Text } from '@/shared/components/ui/Text';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const SESSION_CHECK_TIMEOUT_MS = 6000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new AppError('Session check timed out', { code: 'NETWORK' })), ms),
    ),
  ]);
}

export function SplashScreen({ navigation }: Props) {
  const accessToken = useSessionStore((s) => s.accessToken);
  const setUser = useSessionStore((s) => s.setUser);
  const clearSession = useSessionStore((s) => s.clearSession);

  useEffect(() => {
    let cancelled = false;

    const decideRoute = async () => {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      if (cancelled) return;

      if (!accessToken) {
        navigation.replace('Onboarding');
        return;
      }

      try {
        const user = await withTimeout(authApi.me(), SESSION_CHECK_TIMEOUT_MS);
        if (cancelled) return;
        setUser(user);
        navigation.replace('Map');
      } catch (error) {
        if (cancelled) return;
        if (error instanceof AppError && error.code === 'UNAUTHORIZED') {
          await clearSession();
          navigation.replace('Onboarding');
          return;
        }
        navigation.replace('Map');
      }
    };

    void decideRoute();
    return () => {
      cancelled = true;
    };
  }, [navigation, accessToken, setUser, clearSession]);

  return (
    <View style={styles.container}>
      <View style={styles.logoBox}>
        <LogoIcon size={40} />
      </View>
      <Text variant="display">EchoLoc</Text>
      <View style={styles.tagRow}>
        <View style={styles.dot} />
        <Text variant="body" color="muted">
          Share your location. On your terms.
        </Text>
        <View style={styles.dot} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
  },
  logoBox: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radii.chip / 2,
    backgroundColor: colors.green,
  },
});
