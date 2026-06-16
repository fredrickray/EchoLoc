import {
  Text as RNText,
  type StyleProp,
  type TextProps as RNTextProps,
  type TextStyle,
} from 'react-native';

import { colors, typography } from '@/core/theme';

type Variant = keyof typeof typography;
type TextColor =
  | 'default'
  | 'secondary'
  | 'muted'
  | 'teal'
  | 'danger'
  | 'success'
  | 'inverse';

type Props = RNTextProps & {
  variant?: Variant;
  color?: TextColor;
  style?: StyleProp<TextStyle>;
};

const colorMap: Record<TextColor, string> = {
  default: colors.text,
  secondary: colors.textSecondary,
  muted: colors.textMuted,
  teal: colors.teal,
  danger: colors.danger,
  success: colors.successText,
  inverse: colors.surface,
};

export function Text({
  variant = 'body',
  color = 'default',
  style,
  ...props
}: Props) {
  return (
    <RNText
      {...props}
      style={[typography[variant], { color: colorMap[color] }, style]}
    />
  );
}
