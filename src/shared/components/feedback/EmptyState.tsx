import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/core/theme';
import { Button } from '@/shared/components/ui/Button';
import { Emoji } from '@/shared/components/ui/Emoji';
import { Text } from '@/shared/components/ui/Text';

type Props = {
  emoji: string;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({
  emoji,
  title,
  description,
  actionLabel,
  onAction,
}: Props) {
  return (
    <View style={styles.wrap}>
      <Emoji style={styles.emoji}>{emoji}</Emoji>
      <Text variant="bodyMedium" style={styles.title}>
        {title}
      </Text>
      <Text variant="caption" color="muted" style={styles.description}>
        {description}
      </Text>
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} style={styles.btn} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  emoji: {
    fontSize: 40,
    marginBottom: spacing.sm,
  },
  title: {
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  description: {
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  btn: {
    marginTop: spacing.sm,
    minWidth: 200,
  },
});
