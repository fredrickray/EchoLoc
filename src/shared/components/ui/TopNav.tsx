import { Pressable, StyleSheet, View } from 'react-native';

import { spacing } from '@/core/theme';

import { Emoji } from './Emoji';
import { Text } from './Text';

type Props = {
  title: string;
  titleEmoji?: string;
  leftLabel?: string;
  rightLabel?: string;
  onLeftPress?: () => void;
  onRightPress?: () => void;
  rightDisabled?: boolean;
};

export function TopNav({
  title,
  titleEmoji,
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
      <View style={styles.titleWrap}>
        {titleEmoji ? (
          <Emoji style={styles.titleEmoji}>{titleEmoji}</Emoji>
        ) : null}
        <Text variant="subtitle" numberOfLines={1}>
          {title}
        </Text>
      </View>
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
  titleWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  titleEmoji: {
    fontSize: 20,
  },
  right: {
    textAlign: 'right',
  },
});
