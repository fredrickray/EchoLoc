import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radii, spacing } from '@/core/theme';
import { useSharingStore } from '@/features/sharing/store/sharingStore';
import { Text } from '@/shared/components/ui/Text';

type Props = {
  onPress?: () => void;
};

/** Persistent in-app banner while a sharing session is live. */
export function ActiveSessionBanner({ onPress }: Props) {
  const insets = useSafeAreaInsets();
  const isSharing = useSharingStore((s) => s.isSharing);
  const groupName = useSharingStore((s) => s.groupName);
  const chipTimerLabel = useSharingStore((s) => s.chipTimerLabel);

  if (!isSharing) return null;

  return (
    <Pressable
      onPress={onPress}
      style={[styles.banner, { top: insets.top + 4 }]}
    >
      <View style={styles.dot} />
      <Text variant="label" style={styles.text}>
        Live · {groupName}
      </Text>
      <Text variant="label" color="teal" style={styles.timer}>
        {chipTimerLabel}
      </Text>
      <Text variant="caption" color="muted">
        Tap for controls
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    zIndex: 100,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radii.chip,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.green,
  },
  text: {
    flex: 1,
    fontWeight: '600',
  },
  timer: {
    fontWeight: '600',
  },
});
