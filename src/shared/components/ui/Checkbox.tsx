import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radii } from '@/core/theme';
import { Text } from './Text';

type Props = {
  checked: boolean;
  onToggle: () => void;
  label: string;
  hint?: string;
};

export function Checkbox({ checked, onToggle, label, hint }: Props) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={onToggle}
      style={styles.row}
    >
      <View style={[styles.box, checked && styles.boxChecked]}>
        {checked ? <Text style={styles.check}>✓</Text> : null}
      </View>
      <View style={styles.text}>
        <Text variant="caption" color="secondary">
          {label}
        </Text>
        {hint ? (
          <Text variant="caption" color="muted" style={styles.hint}>
            {hint}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 16,
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  boxChecked: {
    backgroundColor: colors.teal,
    borderColor: colors.teal,
  },
  check: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: '700',
  },
  text: {
    flex: 1,
  },
  hint: {
    marginTop: 4,
  },
});
