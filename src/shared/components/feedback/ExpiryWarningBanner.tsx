import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '@/core/theme';
import { Text } from '@/shared/components/ui/Text';

type Props = {
  visible: boolean;
  minutesLeft: number;
  onExtend: () => void;
  onDismiss: () => void;
};

export function ExpiryWarningBanner({
  visible,
  minutesLeft,
  onExtend,
  onDismiss,
}: Props) {
  if (!visible) return null;

  return (
    <View style={styles.wrap}>
      <View style={styles.content}>
        <Text variant="label" style={styles.title}>
          Sharing ends in {minutesLeft} min
        </Text>
        <Text variant="caption" color="muted">
          Extend your session or it will stop automatically.
        </Text>
      </View>
      <Pressable onPress={onExtend} style={styles.extend}>
        <Text variant="caption" color="teal" style={styles.extendText}>
          Extend
        </Text>
      </Pressable>
      <Pressable onPress={onDismiss} hitSlop={8}>
        <Text variant="caption" color="muted">
          ✕
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: 320,
    zIndex: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: radii.md,
    padding: spacing.md,
  },
  content: {
    flex: 1,
  },
  title: {
    fontWeight: '600',
    marginBottom: 2,
  },
  extend: {
    paddingHorizontal: spacing.sm,
  },
  extendText: {
    fontWeight: '600',
  },
});
