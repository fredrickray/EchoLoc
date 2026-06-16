import { Pressable, StyleSheet, View } from 'react-native';

import { openAppSettings } from '@/core/utils/openSettings';
import { colors, radii, spacing } from '@/core/theme';
import { Text } from '@/shared/components/ui/Text';

type Props = {
  type: 'offline' | 'location_denied' | 'location_unavailable';
  onDismiss?: () => void;
};

const MESSAGES = {
  offline: {
    title: 'No internet connection',
    body: 'Live locations may be delayed until you reconnect.',
  },
  location_denied: {
    title: 'Location unavailable',
    body: 'Enable location in Settings to share with your group.',
  },
  location_unavailable: {
    title: 'GPS signal weak',
    body: 'Move to an open area or try again in a moment.',
  },
};

export function DegradedStateBanner({ type, onDismiss }: Props) {
  const msg = MESSAGES[type];

  return (
    <View style={styles.wrap}>
      <View style={styles.content}>
        <Text variant="label" style={styles.title}>
          {msg.title}
        </Text>
        <Text variant="caption" color="muted">
          {msg.body}
        </Text>
      </View>
      {type === 'location_denied' ? (
        <Pressable onPress={openAppSettings}>
          <Text variant="caption" color="teal" style={styles.action}>
            Settings
          </Text>
        </Pressable>
      ) : null}
      {onDismiss ? (
        <Pressable onPress={onDismiss} hitSlop={8}>
          <Text variant="caption" color="muted">
            ✕
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.dangerBg,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    borderRadius: radii.sm,
    padding: spacing.sm,
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  content: { flex: 1 },
  title: { fontWeight: '600', marginBottom: 2 },
  action: { fontWeight: '600' },
});
