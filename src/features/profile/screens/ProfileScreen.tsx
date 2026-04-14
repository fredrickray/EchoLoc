import { type ReactNode } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Svg, { Circle, Line, Path, Polygon, Rect } from 'react-native-svg';

import { getErrorMessage } from '@/core/api/getErrorMessage';
import { authApi } from '@/core/api/endpoints/auth.api';
import { storageKeys } from '@/core/constants/storageKeys';
import { realtimeClient } from '@/core/realtime/realtimeClient';
import { useSessionStore } from '@/core/session/sessionStore';
import { secureStorage } from '@/core/storage/secureStorage';
import { colors, radii, spacing } from '@/core/theme';
import { useProfileStore } from '@/features/profile/store/profileStore';
import { useSharingStore } from '@/features/sharing/store/sharingStore';
import type { RootStackParamList } from '@/navigation/types';
import { Button } from '@/shared/components/ui/Button';
import { Text } from '@/shared/components/ui/Text';
import { Toggle } from '@/shared/components/ui/Toggle';
import { TopNav } from '@/shared/components/ui/TopNav';
import { SafeScreen } from '@/shared/layouts/SafeScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

type SettingsRowProps = {
  icon: ReactNode;
  label: string;
  value?: string;
  badge?: string;
  onPress?: () => void;
  toggle?: { value: boolean; onChange: (v: boolean) => void };
};

function SettingsRow({ icon, label, value, badge, onPress, toggle }: SettingsRowProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!!toggle}
      style={({ pressed }) => [styles.settingsRow, pressed && styles.settingsRowPressed]}
    >
      <View style={styles.settingsLeft}>
        <View style={styles.settingsIcon}>{icon}</View>
        <Text variant="body">{label}</Text>
      </View>
      {toggle ? (
        <Toggle value={toggle.value} onValueChange={toggle.onChange} />
      ) : (
        <View style={styles.settingsRight}>
          {badge ? (
            <View style={styles.badge}>
              <Text variant="caption" style={styles.badgeText}>
                {badge}
              </Text>
            </View>
          ) : null}
          {value ? (
            <Text variant="body" color="muted">
              {value}
            </Text>
          ) : null}
          {!toggle ? (
            <Text variant="caption" color="muted">
              ›
            </Text>
          ) : null}
        </View>
      )}
    </Pressable>
  );
}

export function ProfileScreen({ navigation }: Props) {
  const profile = useProfileStore();
  const isSharing = useSharingStore((s) => s.isSharing);
  const groupName = useSharingStore((s) => s.groupName);
  const stopSharing = useSharingStore((s) => s.stopSharing);
  const clearSession = useSessionStore((s) => s.clearSession);

  const handleLogout = () => {
    Alert.alert('Log out?', 'You will need to sign in again to use EchoLoc.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            try {
              const refreshToken = await secureStorage.get(
                storageKeys.refreshToken,
              );
              await authApi
                .logout(refreshToken ?? undefined)
                .catch(() => undefined);
            } finally {
              realtimeClient.disconnect();
              await clearSession();
              navigation.reset({ index: 0, routes: [{ name: 'SignIn' }] });
            }
          })();
        },
      },
    ]);
  };

  const handleStopAll = () => {
    Alert.alert('Stop all sharing?', 'You will no longer be visible to any group.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Stop',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            try {
              await stopSharing();
              navigation.navigate('Map');
            } catch (error) {
              Alert.alert('Could not stop sharing', getErrorMessage(error));
            }
          })();
        },
      },
    ]);
  };

  return (
    <SafeScreen style={styles.screen} edges={['top', 'bottom']}>
      <TopNav
        title="Profile"
        leftLabel="← Map"
        onLeftPress={() => navigation.goBack()}
      />
      <View style={styles.hero}>
        <View style={styles.profileAv}>
          <Text variant="title" color="teal">
            {profile.initials}
          </Text>
        </View>
        <Text variant="section">{profile.name}</Text>
        <Text variant="body" color="muted">
          {profile.handle} · {profile.joinedLabel}
        </Text>
        {isSharing ? (
          <View style={styles.sharingPill}>
            <View style={styles.sharingDot} />
            <Text variant="label">Sharing with {groupName}</Text>
          </View>
        ) : null}
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text variant="overline" color="muted" style={styles.sectionLabel}>
          Privacy
        </Text>
        <View style={styles.card}>
          <SettingsRow
            icon={
              <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                <Polygon points="12,2 20,6 20,14 12,22 4,14 4,6" stroke={colors.teal} strokeWidth={2} />
              </Svg>
            }
            label="Active sharing sessions"
            badge={isSharing ? '1 active' : '0 active'}
            onPress={() => navigation.navigate('SharingControls')}
          />
          <View style={styles.divider} />
          <SettingsRow
            icon={
              <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                <Path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke={colors.danger} strokeWidth={2} />
                <Circle cx="12" cy="9" r="2.5" stroke={colors.danger} strokeWidth={2} />
              </Svg>
            }
            label="Location history"
            value="Off"
          />
          <View style={styles.divider} />
          <SettingsRow
            icon={
              <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                <Circle cx="12" cy="8" r="4" stroke={colors.textSecondary} strokeWidth={2} />
                <Path d="M6 20v-2a4 4 0 014-4h4a4 4 0 014 4v2" stroke={colors.textSecondary} strokeWidth={2} />
              </Svg>
            }
            label="Who can invite me"
            value="Contacts only"
          />
        </View>

        <Text variant="overline" color="muted" style={styles.sectionLabel}>
          Notifications
        </Text>
        <View style={styles.card}>
          <SettingsRow
            icon={
              <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                <Path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" stroke={colors.textSecondary} strokeWidth={2} />
                <Path d="M13.73 21a2 2 0 01-3.46 0" stroke={colors.textSecondary} strokeWidth={2} />
              </Svg>
            }
            label="Push notifications"
            toggle={{
              value: profile.pushNotifications,
              onChange: profile.setPushNotifications,
            }}
          />
          <View style={styles.divider} />
          <SettingsRow
            icon={
              <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                <Circle cx="12" cy="12" r="10" stroke={colors.textSecondary} strokeWidth={2} />
                <Path d="M12 6v6l4 2" stroke={colors.textSecondary} strokeWidth={2} strokeLinecap="round" />
              </Svg>
            }
            label="Expiry reminders"
            toggle={{
              value: profile.expiryReminders,
              onChange: profile.setExpiryReminders,
            }}
          />
        </View>

        <Text variant="overline" color="muted" style={styles.sectionLabel}>
          Account
        </Text>
        <View style={styles.card}>
          <SettingsRow
            icon={
              <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                <Circle cx="12" cy="8" r="4" stroke={colors.textSecondary} strokeWidth={2} />
                <Path d="M6 20v-2a4 4 0 014-4h4a4 4 0 014 4v2" stroke={colors.textSecondary} strokeWidth={2} />
              </Svg>
            }
            label="Edit profile"
          />
          <View style={styles.divider} />
          <SettingsRow
            icon={
              <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                <Rect x="3" y="11" width="18" height="11" rx="2" stroke={colors.textSecondary} strokeWidth={2} />
                <Path d="M7 11V7a5 5 0 0110 0v4" stroke={colors.textSecondary} strokeWidth={2} />
              </Svg>
            }
            label="Change password"
          />
          <View style={styles.divider} />
          <SettingsRow
            icon={
              <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                <Line x1="4" y1="4" x2="20" y2="20" stroke={colors.danger} strokeWidth={2} />
                <Line x1="20" y1="4" x2="4" y2="20" stroke={colors.danger} strokeWidth={2} />
              </Svg>
            }
            label="Delete account"
            onPress={() => navigation.navigate('DeleteAccount')}
          />
        </View>

        <Button label="⊗ Stop All Sharing" variant="danger" onPress={handleStopAll} />
        <Button label="Log out" variant="secondary" onPress={handleLogout} />
        <Text variant="caption" color="muted" style={styles.footer}>
          EchoLoc v1.0 · Privacy Policy · Terms
        </Text>
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
  },
  hero: {
    backgroundColor: colors.surface,
    alignItems: 'center',
    paddingVertical: spacing.lg,
    gap: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  profileAv: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sharingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.muted,
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 14,
    marginTop: spacing.sm,
  },
  sharingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.green,
  },
  scroll: {
    paddingBottom: spacing.xxl,
  },
  sectionLabel: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    marginHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
  },
  settingsRowPressed: {
    backgroundColor: colors.muted,
  },
  settingsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1,
  },
  settingsIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    height: 20,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: colors.successBg,
    justifyContent: 'center',
  },
  badgeText: {
    color: colors.successText,
    fontWeight: '600',
    fontSize: 11,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: spacing.md,
  },
  footer: {
    textAlign: 'center',
    marginTop: spacing.md,
    paddingHorizontal: spacing.lg,
  },
});
