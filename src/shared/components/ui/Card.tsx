import { StyleSheet, View, type ViewProps } from 'react-native';

import { colors, radii, spacing } from '@/core/theme';

type Props = ViewProps & {
  padded?: boolean;
};

export function Card({ children, style, padded = true, ...props }: Props) {
  return (
    <View style={[styles.card, padded && styles.padded, style]} {...props}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  padded: {
    padding: spacing.lg,
  },
});
