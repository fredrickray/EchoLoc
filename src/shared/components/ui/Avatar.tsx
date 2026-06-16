import { StyleSheet, View, type ViewStyle } from 'react-native';

import { Text } from './Text';

type Props = {
  initials: string;
  backgroundColor: string;
  color: string;
  size?: number;
  style?: ViewStyle;
  showActiveDot?: boolean;
  isActive?: boolean;
};

export function Avatar({
  initials,
  backgroundColor,
  color,
  size = 40,
  style,
  showActiveDot = false,
  isActive = false,
}: Props) {
  return (
    <View style={[{ width: size, height: size }, style]}>
      <View
        style={[
          styles.avatar,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor,
          },
        ]}
      >
        <Text
          style={[
            styles.initials,
            { color, fontSize: size * 0.35 },
          ]}
        >
          {initials}
        </Text>
      </View>
      {showActiveDot ? (
        <View
          style={[
            styles.dot,
            { backgroundColor: isActive ? '#22C55E' : '#94A3B8' },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  initials: {
    fontWeight: '700',
  },
  dot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
});
