import { Pressable, StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/core/theme';

import { Text } from './Text';

type Props = {
  title: string;
  leftLabel?: string;
  rightLabel?: string;
  onLeftPress?: () => void;
  onRightPress?: () => void;
  rightDisabled?: boolean;
};

export function TopNav({
  title,
  leftLabel,
  rightLabel,
  onLeftPress,
  onRightPress,
  rightDisabled = false,
}: Props) {
  return (
    <View style={styles.row}>
      <Pressable onPress={onLeftPress} style={styles.side} hitSlop={8}>
        {leftLabel ? (
          <Text variant="bodyMedium" color="teal">
            {leftLabel}
          </Text>
        ) : null}
      </Pressable>
      <Text variant="subtitle">{title}</Text>
      <Pressable
        onPress={onRightPress}
        disabled={rightDisabled || !onRightPress}
        style={styles.side}
        hitSlop={8}
      >
        {rightLabel ? (
          <Text
            variant="bodyMedium"
            color={rightDisabled ? 'muted' : 'teal'}
            style={styles.right}
          >
            {rightLabel}
          </Text>
        ) : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    minHeight: 44,
  },
  side: {
    minWidth: 72,
  },
  right: {
    textAlign: 'right',
  },
});
