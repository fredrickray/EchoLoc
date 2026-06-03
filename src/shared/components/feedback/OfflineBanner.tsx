import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useConnectivity } from '@/core/hooks/useConnectivity';
import { colors, spacing } from '@/core/theme';
import { Text } from '@/shared/components/ui/Text';

/**
 * Global top strip shown while the device has no internet —
 * similar to InDrive / Uber-style connectivity indicators.
 */
export function OfflineBanner() {
  const insets = useSafeAreaInsets();
  const { isConnected } = useConnectivity();
  const visible = !isConnected;

  const translateY = useRef(new Animated.Value(visible ? 0 : -80)).current;
  const opacity = useRef(new Animated.Value(visible ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: visible ? 0 : -80,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: visible ? 1 : 0,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start();
  }, [visible, translateY, opacity]);

  return (
    <Animated.View
      pointerEvents={visible ? 'auto' : 'none'}
      style={[
        styles.wrap,
        {
          paddingTop: insets.top,
          opacity,
          transform: [{ translateY }],
        },
      ]}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      accessibilityLabel="No internet connection"
    >
      {visible ? <StatusBar style="light" /> : null}
      <View style={styles.bar}>
        <View style={styles.dot} />
        <Text variant="label" color="inverse" style={styles.text}>
          No internet connection
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    backgroundColor: colors.text,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: 10,
    paddingHorizontal: spacing.md,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: colors.danger,
  },
  text: {
    fontWeight: '600',
  },
});
