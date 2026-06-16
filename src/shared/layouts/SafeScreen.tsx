import { type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useContentPadding } from '@/core/hooks/useContentPadding';
import { colors } from '@/core/theme';

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  edges?: Array<'top' | 'bottom' | 'left' | 'right'>;
  /** Apply responsive horizontal gutters (default: true). */
  padded?: boolean;
  /** Center content and cap width on large phones / tablets (default: false). */
  centered?: boolean;
};

export function SafeScreen({
  children,
  style,
  contentStyle,
  edges = ['top', 'bottom'],
  padded = true,
  centered = false,
}: Props) {
  const insets = useSafeAreaInsets();
  const { paddingLeft, paddingRight, maxContentWidth } = useContentPadding();

  const safePadding = {
    paddingTop: edges.includes('top') ? insets.top : 0,
    paddingBottom: edges.includes('bottom') ? insets.bottom : 0,
    paddingLeft: edges.includes('left') ? insets.left : 0,
    paddingRight: edges.includes('right') ? insets.right : 0,
  };

  const horizontalPadding = padded
    ? { paddingLeft, paddingRight }
    : undefined;

  return (
    <View style={[styles.screen, safePadding, style]}>
      <View
        style={[
          styles.content,
          horizontalPadding,
          centered && { maxWidth: maxContentWidth, alignSelf: 'center', width: '100%' },
          contentStyle,
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
  },
});
