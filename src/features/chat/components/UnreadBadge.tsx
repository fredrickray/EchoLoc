import { StyleSheet, View } from 'react-native';

import { colors } from '@/core/theme';
import { Text } from '@/shared/components/ui/Text';

type Props = {
  count: number;
  max?: number;
};

export function UnreadBadge({ count, max = 99 }: Props) {
  if (count <= 0) return null;

  return (
    <View style={styles.badge}>
      <Text variant="caption" style={styles.text}>
        {count > max ? `${max}+` : count}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    borderRadius: 10,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 11,
    lineHeight: 14,
  },
});
