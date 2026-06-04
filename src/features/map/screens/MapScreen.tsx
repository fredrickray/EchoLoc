import { useEffect, useRef, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line } from 'react-native-svg';

import { useAppDataSync } from '@/core/hooks/useAppDataSync';
import { useRealtimeSync } from '@/core/hooks/useRealtimeSync';
import { useDeviceLocation } from '@/core/hooks/useDeviceLocation';
import { useLocationSync } from '@/core/hooks/useLocationSync';
import { usePermissionStore } from '@/core/permissions/permissionStore';
import { useSessionStore } from '@/core/session/sessionStore';
import { colors, radii, shadows, spacing } from '@/core/theme';
import type { GroupMember } from '@/core/types/member';
import {
  EchoLocMapView,
  type EchoLocMapHandle,
  type MapSelf,
} from '@/features/map/components/EchoLocMapView';
import { useProfileStore } from '@/features/profile/store/profileStore';
import { MapBottomSheet } from '@/features/map/components/MapBottomSheet';
import { MapProfileButton } from '@/features/map/components/MapProfileButton';
import { MemberPeekSheet } from '@/features/map/components/MemberPeekSheet';
import { SharingChip } from '@/features/map/components/SharingChip';
import { useGroupsListStore } from '@/features/groups/store/groupsListStore';
import { useSharingStore } from '@/features/sharing/store/sharingStore';
import type { RootStackParamList } from '@/navigation/types';
import { ActiveSessionBanner } from '@/shared/components/feedback/ActiveSessionBanner';
import { DegradedStateBanner } from '@/shared/components/feedback/DegradedStateBanner';
import { ExpiryWarningBanner } from '@/shared/components/feedback/ExpiryWarningBanner';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Map'>;

function profileInitials(name: string, fromUser?: string): string {
  if (fromUser) return fromUser;
  const trimmed = name.trim();
  if (!trimmed) return 'ME';
  const parts = trimmed.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ''}${parts[1]![0] ?? ''}`.toUpperCase();
  }
  return trimmed.slice(0, 2).toUpperCase();
}

export function MapScreen() {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const { coords, error: locationError } = useDeviceLocation();
  const permissionStatus = usePermissionStore((s) => s.status);

  const selectedGroupId = useGroupsListStore((s) => s.selectedGroupId);
  const membersByGroup = useGroupsListStore((s) => s.membersByGroup);
  const mapMembers = selectedGroupId
    ? (membersByGroup[selectedGroupId] ?? [])
    : [];

  const user = useSessionStore((s) => s.user);
  const profileName = useProfileStore((s) => s.name);
  const profileInitialsFromStore = useProfileStore((s) => s.initials);

  const isSharing = useSharingStore((s) => s.isSharing);
  const showExpiryWarning = useSharingStore((s) => s.showExpiryWarning);
  const minutesRemaining = useSharingStore((s) => s.minutesRemaining);
  const dismissExpiryWarning = useSharingStore((s) => s.dismissExpiryWarning);
  const tickTimer = useSharingStore((s) => s.tickTimer);

  const [peekMember, setPeekMember] = useState<GroupMember | null>(null);
  const wasSharingRef = useRef(isSharing);
  const mapHandleRef = useRef<EchoLocMapHandle>(null);

  useAppDataSync();
  useRealtimeSync();
  useLocationSync(coords);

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

  const self: MapSelf = {
    name: profileName || user?.name || 'You',
    avatarUrl: user?.avatarUrl ?? null,
  };

  const isLocating = !userCoords && !locationError;

  const degradedType =
    permissionStatus === 'denied' || locationError === 'denied'
      ? 'location_denied'
      : locationError === 'unavailable'
        ? 'location_unavailable'
        : null;

  return (
    <View style={styles.container}>
      <EchoLocMapView
        ref={mapHandleRef}
        members={mapMembers}
        userCoords={userCoords}
        self={self}
        pending={isLocating}
        onMemberPress={setPeekMember}
      />

      <MapProfileButton
        initials={profileInitials(
          profileName || user?.name || '',
          profileInitialsFromStore || user?.initials,
        )}
        backgroundColor={user?.avatarBg ?? colors.muted}
        color={user?.avatarColor ?? colors.teal}
        top={insets.top + spacing.sm}
        onPress={() => navigation.navigate('Profile')}
      />

      {degradedType ? <DegradedStateBanner type={degradedType} /> : null}
      {isSharing ? <SharingChip /> : null}
      {isSharing ? <ActiveSessionBanner /> : null}
      {showExpiryWarning ? (
        <ExpiryWarningBanner
          visible
          minutesLeft={minutesRemaining}
          onExtend={() => navigation.navigate('SharingControls')}
          onDismiss={dismissExpiryWarning}
        />
      ) : null}

      <MapBottomSheet onMemberPress={setPeekMember} />

      <MemberPeekSheet
        member={peekMember}
        onClose={() => setPeekMember(null)}
      />

      <Pressable
        style={[styles.fab, shadows.fab, { bottom: insets.bottom + 184 }]}
        onPress={() => mapHandleRef.current?.recenter()}
        hitSlop={8}
      >
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="3.5" fill={colors.teal} />
          <Circle cx="12" cy="12" r="7" stroke={colors.teal} strokeWidth={2} />
          <Line x1="12" y1="1" x2="12" y2="4" stroke={colors.teal} strokeWidth={2} />
          <Line x1="12" y1="20" x2="12" y2="23" stroke={colors.teal} strokeWidth={2} />
          <Line x1="1" y1="12" x2="4" y2="12" stroke={colors.teal} strokeWidth={2} />
          <Line x1="20" y1="12" x2="23" y2="12" stroke={colors.teal} strokeWidth={2} />
        </Svg>
      </Pressable>

      <Pressable
        style={[styles.fab, shadows.fab, { bottom: insets.bottom + 120 }]}
        onPress={() => navigation.navigate('SharingControls')}
      >
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="3" fill={colors.teal} />
          <Line x1="12" y1="2" x2="12" y2="6" stroke={colors.teal} strokeWidth={2} />
          <Line x1="12" y1="18" x2="12" y2="22" stroke={colors.teal} strokeWidth={2} />
          <Line x1="2" y1="12" x2="6" y2="12" stroke={colors.teal} strokeWidth={2} />
          <Line x1="18" y1="12" x2="22" y2="12" stroke={colors.teal} strokeWidth={2} />
        </Svg>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
