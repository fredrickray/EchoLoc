import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { colors, radii, shadows, spacing } from '@/core/theme';
import { useSharingStore } from '@/features/sharing/store/sharingStore';
import { Text } from '@/shared/components/ui/Text';

export function SharingChip() {
  const isSharing = useSharingStore((s) => s.isSharing);
  const groupName = useSharingStore((s) => s.groupName);
  const chipTimerLabel = useSharingStore((s) => s.chipTimerLabel);
  const tickTimer = useSharingStore((s) => s.tickTimer);

  const opacity = useSharedValue(1);

  useEffect(() => {
    if (!isSharing) return;
    const interval = setInterval(() => tickTimer(), 30_000);
    return () => clearInterval(interval);
  }, [isSharing, tickTimer]);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(withTiming(0.4, { duration: 1000 }), withTiming(1, { duration: 1000 })),
      -1,
      false,
    );
  }, [opacity]);

  const dotStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  if (!isSharing) return null;

  return (
    <View style={styles.wrap}>
      <View style={[styles.chip, shadows.card]}>
        <Animated.View style={[styles.dot, dotStyle]} />
        <Text variant="label" style={styles.text}>
          Sharing with
        </Text>
        <Text variant="label" style={styles.group}>
          {groupName}
        </Text>
        <View style={styles.divider} />
        <Text variant="label" color="teal" style={styles.timer}>
          {chipTimerLabel}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 58,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 34,
    paddingHorizontal: 14,
    borderRadius: radii.chip,
    backgroundColor: colors.surface,
    gap: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.green,
  },
  text: {
    fontWeight: '500',
  },
  group: {
    fontWeight: '600',
  },
  divider: {
    width: 1,
    height: 14,
    backgroundColor: colors.border,
    marginHorizontal: 2,
  },
  timer: {
    fontWeight: '600',
  },
});
