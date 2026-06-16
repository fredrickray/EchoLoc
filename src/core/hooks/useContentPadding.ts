import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spacing } from '@/core/theme';

const MAX_CONTENT_WIDTH = 480;

/**
 * Responsive horizontal insets: safe-area aware, scales by phone width,
 * and caps readable line length on large devices.
 */
export function useContentPadding() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const gutter =
    width < 360 ? spacing.md : width >= 414 ? 28 : spacing.lg;

  const paddingLeft = Math.max(gutter, insets.left);
  const paddingRight = Math.max(gutter, insets.right);
  const contentWidth = Math.min(width - paddingLeft - paddingRight, MAX_CONTENT_WIDTH);

  return {
    paddingLeft,
    paddingRight,
    paddingHorizontal: Math.max(gutter, Math.max(insets.left, insets.right)),
    contentWidth,
    maxContentWidth: MAX_CONTENT_WIDTH,
  };
}
