import { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Marker } from 'react-native-maps';

import { colors } from '@/core/theme';
import { PersonHeadIcon } from '@/shared/components/icons/PersonHeadIcon';
import { Text } from '@/shared/components/ui/Text';

type Props = {
  coordinate: { latitude: number; longitude: number };
  name: string;
  avatarUrl?: string | null;
  isActive?: boolean;
  isSelf?: boolean;
  onPress?: () => void;
};

const PIN_SIZE = 48;
const INNER_SIZE = 36;
const TAIL_HEIGHT = 12;
const PIN_COLOR = '#16243A';

function firstNameOf(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return 'Unknown';
  return trimmed.split(/\s+/)[0] ?? trimmed;
}

export function MapAvatarMarker({
  coordinate,
  name,
  avatarUrl,
  isActive = true,
  isSelf = false,
  onPress,
}: Props) {
  const label = isSelf ? 'You' : firstNameOf(name);
  const pinColor = isSelf ? colors.teal : PIN_COLOR;

  // react-native-maps on Android needs tracksViewChanges to repaint custom
  // marker content, but leaving it on permanently hurts performance. Keep it on
  // briefly after content changes (and while an image loads), then turn it off.
  const [tracksViewChanges, setTracksViewChanges] = useState(true);

  useEffect(() => {
    setTracksViewChanges(true);
    const timer = setTimeout(() => setTracksViewChanges(false), 1000);
    return () => clearTimeout(timer);
  }, [avatarUrl, label, isActive, pinColor]);

  return (
    <Marker
      coordinate={coordinate}
      onPress={onPress}
      tracksViewChanges={tracksViewChanges}
      anchor={{ x: 0.5, y: 1 }}
    >
      <View style={styles.wrap}>
        <View style={styles.pin}>
          <View style={[styles.head, { backgroundColor: pinColor }]}>
            <View style={styles.inner}>
              {avatarUrl ? (
                <Image
                  source={{ uri: avatarUrl }}
                  style={styles.image}
                  onLoadEnd={() => setTracksViewChanges(false)}
                />
              ) : (
                <PersonHeadIcon size={INNER_SIZE} color={PIN_COLOR} />
              )}
            </View>
          </View>
          <View style={[styles.tail, { borderTopColor: pinColor }]} />
          {isActive ? <View style={styles.activeDot} /> : null}
        </View>

        <View style={styles.labelWrap}>
          <Text style={styles.label} numberOfLines={1}>
            {label}
          </Text>
        </View>
      </View>
    </Marker>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
  },
  pin: {
    alignItems: 'center',
  },
  head: {
    width: PIN_SIZE,
    height: PIN_SIZE,
    borderRadius: PIN_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: {
    width: INNER_SIZE,
    height: INNER_SIZE,
    borderRadius: INNER_SIZE / 2,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  tail: {
    marginTop: -2,
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: TAIL_HEIGHT,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  activeDot: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.green,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  labelWrap: {
    marginTop: 2,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
    backgroundColor: 'rgba(17, 24, 39, 0.78)',
    maxWidth: 100,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
});
