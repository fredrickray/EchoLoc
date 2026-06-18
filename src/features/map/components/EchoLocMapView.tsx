import MapView, {
  Marker,
  PROVIDER_GOOGLE,
  type Region,
} from 'react-native-maps';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { env } from '@/core/config/env';
import { colors } from '@/core/theme';
import type { GroupMember } from '@/core/types/member';

type Props = {
  members: GroupMember[];
  userCoords?: { latitude: number; longitude: number } | null;
  onMemberPress?: (member: GroupMember) => void;
  initialRegion?: Region;
};

const DEFAULT_REGION: Region = {
  latitude: 37.7749,
  longitude: -122.4194,
  latitudeDelta: 0.02,
  longitudeDelta: 0.02,
};

export function EchoLocMapView({
  members,
  userCoords,
  onMemberPress,
  initialRegion = DEFAULT_REGION,
}: Props) {
  const hasGoogleKey = Boolean(env.googleMapsApiKey);
  const region: Region = userCoords
    ? {
        ...initialRegion,
        latitude: userCoords.latitude,
        longitude: userCoords.longitude,
      }
    : initialRegion;

  return (
    <View style={styles.wrap}>
      <MapView
        style={StyleSheet.absoluteFill}
        provider={
          Platform.OS === 'android' && hasGoogleKey ? PROVIDER_GOOGLE : undefined
        }
        initialRegion={region}
        showsUserLocation
        showsMyLocationButton={false}
        mapType="standard"
      >
        {members.map((member) => {
          const lat =
            member.latitude ??
            region.latitude + (member.mapPosition.top - 350) * 0.00002;
          const lng =
            member.longitude ??
            region.longitude + (member.mapPosition.left - 185) * 0.00002;
          return (
            <Marker
              key={member.id}
              coordinate={{ latitude: lat, longitude: lng }}
              onPress={() => onMemberPress?.(member)}
            >
              <View style={[styles.pin, { borderColor: '#fff' }]}>
                <View
                  style={[
                    styles.pinInner,
                    { backgroundColor: member.avatarBg },
                  ]}
                >
                  <Text style={[styles.initials, { color: member.avatarColor }]}>
                    {member.initials}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor:
                        member.status === 'active' ? colors.green : colors.textMuted,
                    },
                  ]}
                />
              </View>
            </Marker>
          );
        })}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.mapBg,
  },
  pin: {
    alignItems: 'center',
  },
  pinInner: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 3,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontSize: 14,
    fontWeight: '700',
  },
  statusDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#fff',
  },
});
