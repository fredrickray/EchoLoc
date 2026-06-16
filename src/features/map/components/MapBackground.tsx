import Svg, { Rect } from 'react-native-svg';
import { StyleSheet, useWindowDimensions } from 'react-native';

import { colors } from '@/core/theme';

export function MapBackground() {
  const { width, height } = useWindowDimensions();

  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
      <Rect width={width} height={height} fill={colors.mapBg} />
      <Rect x={0} y={height * 0.8} width={width} height={height * 0.2} fill={colors.mapWater} />
      {[0.14, 0.2, 0.27, 0.34, 0.42, 0.5, 0.57, 0.64].map((y) => (
        <Rect
          key={`h-${y}`}
          x={0}
          y={height * y}
          width={width}
          height={y % 0.14 < 0.01 ? 8 : 5}
          fill="#FFFFFF"
          opacity={y % 0.14 < 0.01 ? 0.9 : 0.7}
        />
      ))}
      {[0.15, 0.33, 0.51, 0.69, 0.85].map((x) => (
        <Rect
          key={`v-${x}`}
          x={width * x}
          y={0}
          width={x > 0.8 ? 6 : 5}
          height={height}
          fill="#FFFFFF"
          opacity={x % 0.34 < 0.01 ? 0.9 : 0.7}
        />
      ))}
      <Rect x={width * 0.1} y={height * 0.14} width={80} height={60} rx={4} fill={colors.mapPark} />
      <Rect x={width * 0.5} y={height * 0.35} width={70} height={50} rx={4} fill={colors.mapPark} />
      {Array.from({ length: 24 }).map((_, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        return (
          <Rect
            key={i}
            x={width * (0.18 + col * 0.2)}
            y={height * (0.18 + row * 0.1)}
            width={55}
            height={45}
            rx={2}
            fill={colors.mapBuilding}
          />
        );
      })}
    </Svg>
  );
}
