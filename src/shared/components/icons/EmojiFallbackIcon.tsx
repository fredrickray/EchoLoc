import Svg, { Circle, Path } from 'react-native-svg';

import { colors } from '@/core/theme';

type Props = {
  size?: number;
};

/** Offline-safe placeholder when emoji images cannot load on the simulator. */
export function EmojiFallbackIcon({ size = 28 }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <Circle cx="14" cy="14" r="14" fill={colors.muted} />
      <Circle cx="10" cy="11" r="1.5" fill={colors.textMuted} />
      <Circle cx="18" cy="11" r="1.5" fill={colors.textMuted} />
      <Path
        d="M10 17c1.2 1.5 2.5 2 4 2s2.8-.5 4-2"
        stroke={colors.textMuted}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </Svg>
  );
}
