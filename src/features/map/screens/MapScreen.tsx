import { useEffect, useRef, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line } from 'react-native-svg';

import { useConnectivity } from '@/core/hooks/useConnectivity';
import { useDeviceLocation } from '@/core/hooks/useDeviceLocation';
import { usePermissionStore } from '@/core/permissions/permissionStore';
import { colors, radii, shadows, spacing } from '@/core/theme';
import type { GroupMember } from '@/core/types/member';
import { EchoLocMapView } from '@/features/map/components/EchoLocMapView';
import { MOCK_MEMBERS } from '@/features/map/data/mockData';
import { MapBottomSheet } from '@/features/map/components/MapBottomSheet';
import { MemberPeekSheet } from '@/features/map/components/MemberPeekSheet';
import { SharingChip } from '@/features/map/components/SharingChip';
import { useSharingStore } from '@/features/sharing/store/sharingStore';
import type { RootStackParamList } from '@/navigation/types';
import { ActiveSessionBanner } from '@/shared/components/feedback/ActiveSessionBanner';
import { DegradedStateBanner } from '@/shared/components/feedback/DegradedStateBanner';
import { ExpiryWarningBanner } from '@/shared/components/feedback/ExpiryWarningBanner';
import { Text } from '@/shared/components/ui/Text';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Map'>;

export function MapScreen() {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const { isConnected } = useConnectivity();
  const { coords, error: locationError } = useDeviceLocation();
  const permissionStatus = usePermissionStore((s) => s.status);

  const isSharing = useSharingStore((s) => s.isSharing);
  const showExpiryWarning = useSharingStore((s) => s.showExpiryWarning);
  const minutesRemaining = useSharingStore((s) => s.minutesRemaining);
  const dismissExpiryWarning = useSharingStore((s) => s.dismissExpiryWarning);
  const tickTimer = useSharingStore((s) => s.tickTimer);

  const [peekMember, setPeekMember] = useState<GroupMember | null>(null);
  const wasSharingRef = useRef(isSharing);

  useEffect(() => {
    const interval = setInterval(() => tickTimer(), 1000);
    return () => clearInterval(interval);
  }, [tickTimer]);

  useEffect(() => {
    if (wasSharingRef.current && !isSharing) {
      navigation.navigate('SessionExpired');
    }
    wasSharingRef.current = isSharing;
  }, [isSharing, navigation]);

  const userCoords = coords
    ? { latitude: coords.latitude, longitude: coords.longitude }
    : null;

  const degradedType =
    !isConnected
      ? 'offline'
      : permissionStatus === 'denied' || locationError === 'denied'
        ? 'location_denied'
        : locationError === 'unavailable'
          ? 'location_unavailable'
          : null;

  return (
    <View style={styles.container}>
      <EchoLocMapView
        members={MOCK_MEMBERS}
        userCoords={userCoords}
        onMemberPress={setPeekMember}
      />

      <View style={[styles.statusBar, { paddingTop: insets.top + 44 }]}>
        <Pressable onPress={() => navigation.navigate('Profile')}>
          <Text variant="caption" color="secondary">
            Profile
          </Text>
        </Pressable>
        <Pressable onPress={() => navigation.navigate('IncomingInvite', {})}>
          <Text variant="caption" color="teal">
            Invites
          </Text>
        </Pressable>
      </View>

      <ActiveSessionBanner
        onPress={() => navigation.navigate('SharingControls')}
      />

      {degradedType ? (
        <View style={[styles.degraded, { top: insets.top + 100 }]}>
          <DegradedStateBanner type={degradedType} />
        </View>
      ) : null}

      <SharingChip />

      <ExpiryWarningBanner
        visible={showExpiryWarning && isSharing}
        minutesLeft={minutesRemaining}
        onExtend={() => navigation.navigate('SharingControls')}
        onDismiss={dismissExpiryWarning}
      />

      <View style={styles.controls}>
        <Pressable
          style={[styles.ctrlBtn, shadows.card]}
          onPress={() => navigation.navigate('CreateGroup')}
        >
          <Text variant="subtitle" color="teal">
            +
          </Text>
        </Pressable>
        <Pressable style={[styles.ctrlBtn, shadows.card]}>
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
            <Line x1="12" y1="2" x2="12" y2="6" stroke={colors.teal} strokeWidth={2} strokeLinecap="round" />
            <Line x1="12" y1="18" x2="12" y2="22" stroke={colors.teal} strokeWidth={2} strokeLinecap="round" />
            <Line x1="2" y1="12" x2="6" y2="12" stroke={colors.teal} strokeWidth={2} strokeLinecap="round" />
            <Line x1="18" y1="12" x2="22" y2="12" stroke={colors.teal} strokeWidth={2} strokeLinecap="round" />
            <Circle cx="12" cy="12" r="4" stroke={colors.teal} strokeWidth={2} />
          </Svg>
        </Pressable>
      </View>

      {isSharing ? (
        <Pressable
          style={[styles.stopFab, shadows.fab]}
          onPress={() => navigation.navigate('SharingControls')}
        >
          <Text variant="bodyMedium" style={styles.stopLabel}>
            Stop Sharing
          </Text>
        </Pressable>
      ) : (
        <Pressable
          style={[styles.startFab, shadows.fab]}
          onPress={() => navigation.navigate('SharingControls')}
        >
          <Text variant="bodyMedium" style={styles.stopLabel}>
            Start Sharing
          </Text>
        </Pressable>
      )}

      <MapBottomSheet onMemberPress={setPeekMember} />
      <MemberPeekSheet member={peekMember} onClose={() => setPeekMember(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.mapBg },
  statusBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  degraded: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 12,
  },
  controls: {
    position: 'absolute',
    right: 16,
    top: 120,
    gap: 10,
    zIndex: 10,
  },
  ctrlBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopFab: {
    position: 'absolute',
    bottom: 290,
    alignSelf: 'center',
    zIndex: 11,
    height: 48,
    paddingHorizontal: 24,
    backgroundColor: colors.danger,
    borderRadius: radii.pill,
    justifyContent: 'center',
  },
  startFab: {
    position: 'absolute',
    bottom: 290,
    alignSelf: 'center',
    zIndex: 11,
    height: 48,
    paddingHorizontal: 24,
    backgroundColor: colors.teal,
    borderRadius: radii.pill,
    justifyContent: 'center',
  },
  stopLabel: { fontWeight: '600', color: '#fff' },
});
