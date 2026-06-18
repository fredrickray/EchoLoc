import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { colors, radii, spacing } from '@/core/theme';
import { useSessionStore } from '@/core/session/sessionStore';
import type { RootStackParamList } from '@/navigation/types';
import { LogoIcon } from '@/shared/components/brand/LogoIcon';
import { Text } from '@/shared/components/ui/Text';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

export function SplashScreen({ navigation }: Props) {
  const accessToken = useSessionStore((s) => s.accessToken);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (accessToken) {
        navigation.replace('Map');
        return;
      }
      navigation.replace('Onboarding');
    }, 1200);
    return () => clearTimeout(timer);
  }, [navigation, accessToken]);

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
