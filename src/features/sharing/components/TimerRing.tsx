import Svg, { Circle } from 'react-native-svg';
import { StyleSheet, View } from 'react-native';

import { colors } from '@/core/theme';
import { Text } from '@/shared/components/ui/Text';

type Props = {
  progress: number;
  time: string;
  label: string;
};

const RADIUS = 54;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function TimerRing({ progress, time, label }: Props) {
  const offset = CIRCUMFERENCE * (1 - Math.min(1, Math.max(0, progress)));

  return (
    <View style={styles.wrap}>
      <Svg width={120} height={120} style={styles.svg}>
        <Circle
          cx={60}
          cy={60}
          r={RADIUS}
          stroke={colors.muted}
          strokeWidth={8}
          fill="none"
        />
        <Circle
          cx={60}
          cy={60}
          r={RADIUS}
          stroke={colors.green}
          strokeWidth={8}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
          rotation={-90}
          origin="60, 60"
        />
      </Svg>
      <View style={styles.center}>
        <Text variant="title" style={styles.time}>
          {time}
        </Text>
        <Text variant="caption" color="muted">
          {label}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: 120,
    height: 120,
    alignSelf: 'center',
    marginBottom: 20,
  },
  svg: {
    position: 'absolute',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  time: {
    fontSize: 22,
  },
});
