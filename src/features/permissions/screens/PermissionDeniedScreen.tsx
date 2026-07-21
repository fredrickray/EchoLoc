import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { openAppSettings } from '@/core/utils/openSettings';
import { colors, spacing } from '@/core/theme';
import type { RootStackParamList } from '@/navigation/types';
import { LocationPinIcon } from '@/shared/components/icons/LocationPinIcon';
import { Button } from '@/shared/components/ui/Button';
import { Text } from '@/shared/components/ui/Text';
import { SafeScreen } from '@/shared/layouts/SafeScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'PermissionDenied'>;

export function PermissionDeniedScreen({ navigation }: Props) {
  return (
    <SafeScreen style={styles.screen} centered edges={['top', 'bottom']}>
      <View style={styles.content}>
        <LocationPinIcon size={48} color={colors.teal} />
        <Text variant="title" style={styles.title}>
          Location access blocked
        </Text>
        <Text variant="body" color="secondary" style={styles.sub}>
          EchoLoc needs location permission to share your position with groups.
          Without it, live sharing won&apos;t work.
        </Text>
        <View style={styles.steps}>
          <Text variant="caption" color="secondary">
            1. Open device Settings{'\n'}
            2. Find EchoLoc → Location{'\n'}
            3. Choose &quot;While Using the App&quot;
          </Text>
        </View>
        <Button label="Open Settings" onPress={openAppSettings} />
        <Button
          label="Continue without sharing"
          variant="ghost"
          onPress={() => navigation.replace('Map')}
        />
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.surface },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  title: { textAlign: 'center', marginBottom: spacing.sm },
  sub: { textAlign: 'center', marginBottom: spacing.lg, lineHeight: 24 },
  steps: {
    backgroundColor: colors.muted,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.xl,
    width: '100%',
  },
});
