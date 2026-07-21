import { Pressable, StyleSheet } from 'react-native';

import { colors, shadows, spacing } from '@/core/theme';
import { Avatar } from '@/shared/components/ui/Avatar';

type Props = {
  initials: string;
  backgroundColor: string;
  color: string;
  top: number;
  onPress: () => void;
};

/** Floating profile entry point — matches map FAB styling for contrast over the map. */
export function MapProfileButton({
  initials,
  backgroundColor,
  color,
  top,
  onPress,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.button, shadows.fab, { top }]}
      accessibilityRole="button"
      accessibilityLabel="Open profile"
      hitSlop={8}
    >
      <Avatar
        initials={initials}
        backgroundColor={backgroundColor}
        color={color}
        size={36}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    right: spacing.lg,
    zIndex: 10,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
});
