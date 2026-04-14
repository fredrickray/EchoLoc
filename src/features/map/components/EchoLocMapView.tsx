import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import MapView, { PROVIDER_GOOGLE, type Region } from 'react-native-maps';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';

import { env } from '@/core/config/env';
import { colors } from '@/core/theme';
import type { GroupMember } from '@/core/types/member';
import { MapAvatarMarker } from '@/features/map/components/MapAvatarMarker';
import { Text } from '@/shared/components/ui/Text';

export type MapSelf = {
  name: string;
  avatarUrl?: string | null;
};

export type EchoLocMapHandle = {
  recenter: () => void;
};

type Props = {
  members: GroupMember[];
  userCoords?: { latitude: number; longitude: number } | null;
  self?: MapSelf | null;
  pending?: boolean;
  onMemberPress?: (member: GroupMember) => void;
  initialRegion?: Region;
};

const DEFAULT_REGION: Region = {
  latitude: 37.7749,
  longitude: -122.4194,
  latitudeDelta: 0.02,
  longitudeDelta: 0.02,
};

export const EchoLocMapView = forwardRef<EchoLocMapHandle, Props>(
  function EchoLocMapView(
    {
      members,
      userCoords,
      self,
      pending = false,
      onMemberPress,
      initialRegion = DEFAULT_REGION,
    },
    ref,
  ) {
  const hasGoogleKey = Boolean(env.googleMapsApiKey);
  const mapRef = useRef<MapView>(null);
  const hasCenteredRef = useRef(false);

  useImperativeHandle(
    ref,
    () => ({
      recenter: () => {
        if (!userCoords) return;
        mapRef.current?.animateToRegion(
          {
            latitude: userCoords.latitude,
            longitude: userCoords.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          },
          500,
        );
      },
    }),
    [userCoords],
  );

  const region: Region = userCoords
    ? {
        ...initialRegion,
        latitude: userCoords.latitude,
        longitude: userCoords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }
    : initialRegion;

  useEffect(() => {
    if (!userCoords || hasCenteredRef.current) return;
    hasCenteredRef.current = true;
    mapRef.current?.animateToRegion(
      {
        latitude: userCoords.latitude,
        longitude: userCoords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      },
      600,
    );
  }, [userCoords]);

  // Avoid flashing the default region (San Francisco) before the first GPS fix:
  // hold a loading state until we either have coordinates or know we can't get them.
  if (pending && !userCoords) {
    return (
      <View style={[styles.wrap, styles.loading]}>
        <ActivityIndicator color={colors.teal} />
        <Text variant="caption" color="muted" style={styles.loadingText}>
          Finding your location…
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        provider={
          Platform.OS === 'android' && hasGoogleKey ? PROVIDER_GOOGLE : undefined
        }
        initialRegion={region}
        showsUserLocation={false}
        showsMyLocationButton={false}
        mapType="standard"
      >
        {userCoords && self ? (
          <MapAvatarMarker
            coordinate={userCoords}
            name={self.name}
            avatarUrl={self.avatarUrl}
            isActive
            isSelf
          />
        ) : null}

        {members.map((member) => {
          const lat =
            member.latitude ??
            region.latitude + (member.mapPosition.top - 350) * 0.00002;
          const lng =
            member.longitude ??
            region.longitude + (member.mapPosition.left - 185) * 0.00002;
          return (
            <MapAvatarMarker
              key={member.id}
              coordinate={{ latitude: lat, longitude: lng }}
              name={member.name}
              avatarUrl={member.avatarUrl}
              isActive={member.status === 'active'}
              onPress={() => onMemberPress?.(member)}
            />
          );
        })}
      </MapView>
    </View>
  );
  },
);

const styles = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.mapBg,
  },
  loading: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 8,
  },
});
