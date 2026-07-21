import { useEffect } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { getErrorMessage } from '@/core/api/getErrorMessage';
import { sharingApi } from '@/core/api/endpoints/sharing.api';
import { colors, radii, spacing } from '@/core/theme';
import { DURATION_OPTIONS } from '@/features/map/data/mockData';
import { useGroupsListStore } from '@/features/groups/store/groupsListStore';
import { TimerRing } from '@/features/sharing/components/TimerRing';
import { useGroupStore } from '@/features/groups/store/groupStore';
import { useSharingStore } from '@/features/sharing/store/sharingStore';
import type { RootStackParamList } from '@/navigation/types';
import { Avatar } from '@/shared/components/ui/Avatar';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { Text } from '@/shared/components/ui/Text';
import { Toggle } from '@/shared/components/ui/Toggle';
import { TopNav } from '@/shared/components/ui/TopNav';
import { SafeScreen } from '@/shared/layouts/SafeScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'SharingControls'>;

export function SharingControlsScreen({ navigation }: Props) {
  const groupName = useSharingStore((s) => s.groupName);
  const groupId = useSharingStore((s) => s.groupId);
  const sessionId = useSharingStore((s) => s.sessionId);
  const durationId = useSharingStore((s) => s.durationId);
  const isSharing = useSharingStore((s) => s.isSharing);
  const timerHoursLeft = useSharingStore((s) => s.timerHoursLeft);
  const timerLabel = useSharingStore((s) => s.timerLabel);
  const expiresAtLabel = useSharingStore((s) => s.expiresAtLabel);
  const ringProgress = useSharingStore((s) => s.ringProgress);
  const setDuration = useSharingStore((s) => s.setDuration);
  const startSharing = useSharingStore((s) => s.startSharing);
  const stopSharing = useSharingStore((s) => s.stopSharing);
  const tickTimer = useSharingStore((s) => s.tickTimer);

  const fetchMembers = useGroupsListStore((s) => s.fetchMembers);
  const groups = useGroupsListStore((s) => s.groups);
  const selectedGroupId = useGroupsListStore((s) => s.selectedGroupId);
  const members = useGroupStore((s) => s.visibilityMembers);
  const setVisibilityMembers = useGroupStore((s) => s.setVisibilityMembers);
  const toggleMemberVisibility = useGroupStore((s) => s.toggleMemberVisibility);

  // When already sharing, the target group comes from the active session;
  // otherwise fall back to the currently selected group so a fresh session can
  // actually be started.
  const targetGroupId = isSharing ? groupId : (groupId ?? selectedGroupId);
  const targetGroup = groups.find((g) => g.id === targetGroupId);
  const targetGroupName = isSharing
    ? groupName
    : (targetGroup?.name ?? groupName);

  useEffect(() => {
    const interval = setInterval(() => tickTimer(), 1000);
    return () => clearInterval(interval);
  }, [tickTimer]);

  useEffect(() => {
    if (!targetGroupId) return;
    void fetchMembers(targetGroupId).then((loaded) => {
      setVisibilityMembers(loaded);
    });
  }, [targetGroupId, fetchMembers, setVisibilityMembers]);

  const handleStop = async () => {
    try {
      await stopSharing();
      navigation.navigate('Map');
    } catch (error) {
      Alert.alert('Could not stop sharing', getErrorMessage(error));
    }
  };

  const handleDone = async () => {
    try {
      if (!isSharing) {
        if (!targetGroupId) {
          Alert.alert(
            'Select a group',
            'Choose a group to share your location with first.',
          );
          return;
        }
        await startSharing(targetGroupId, targetGroupName, durationId);
      }
      navigation.navigate('Map');
    } catch (error) {
      Alert.alert('Could not start sharing', getErrorMessage(error));
    }
  };

  const handleDuration = async (id: typeof durationId) => {
    try {
      await setDuration(id);
    } catch (error) {
      Alert.alert('Could not update duration', getErrorMessage(error));
    }
  };

  const handleVisibilityToggle = async (memberId: string) => {
    const member = members.find((m) => m.id === memberId);
    if (!member) return;

    const next = !member.canSeeMe;
    toggleMemberVisibility(memberId);

    if (!sessionId) return;

    try {
      await sharingApi.updateVisibility(sessionId, memberId, next);
    } catch (error) {
      toggleMemberVisibility(memberId);
      Alert.alert('Could not update visibility', getErrorMessage(error));
    }
  };

  return (
    <SafeScreen style={styles.screen} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TopNav
          title="Sharing Controls"
          leftLabel="← Map"
          rightLabel="Done"
          onLeftPress={() => navigation.goBack()}
          onRightPress={handleDone}
        />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Card style={styles.timerCard}>
          <View style={styles.liveRow}>
            <View style={styles.liveDot} />
            <Text variant="label" color="secondary">
              {isSharing
                ? `Sharing live with ${groupName}`
                : targetGroupName
                  ? `Ready to share with ${targetGroupName}`
                  : 'Select a group to share'}
            </Text>
          </View>
          <TimerRing
            progress={ringProgress}
            time={timerHoursLeft}
            label={timerLabel}
          />
          <Text variant="caption" color="muted" style={styles.expires}>
            {expiresAtLabel}
          </Text>
        </Card>

        <Card style={styles.section}>
          <Text variant="bodyMedium" style={styles.sectionTitle}>
            Extend sharing duration
          </Text>
          <View style={styles.durationGrid}>
            {[0, 1].map((row) => (
              <View key={row} style={styles.durationRow}>
                {DURATION_OPTIONS.slice(row * 3, row * 3 + 3).map((option) => {
                  const selected = durationId === option.id;
                  return (
                    <Pressable
                      key={option.id}
                      onPress={() => handleDuration(option.id)}
                      style={[styles.durBtn, selected && styles.durBtnSelected]}
                    >
                      <Text
                        variant="bodyMedium"
                        color={selected ? 'teal' : 'secondary'}
                        style={styles.durLabel}
                      >
                        {option.label}
                      </Text>
                      <Text
                        variant="caption"
                        color={selected ? 'teal' : 'muted'}
                        numberOfLines={1}
                        style={styles.durSubtitle}
                      >
                        {option.subtitle}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>
        </Card>

        <Card style={styles.section}>
          <Text variant="bodyMedium" style={styles.sectionTitle}>
            Visible to
          </Text>
          <Text variant="caption" color="muted" style={styles.sectionSub}>
            Control who can see your location
          </Text>
          {members.map((member, index) => (
            <View
              key={member.id}
              style={[styles.visRow, index === members.length - 1 && styles.visRowLast]}
            >
              <View style={styles.visInfo}>
                <Avatar
                  initials={member.initials}
                  backgroundColor={member.avatarBg}
                  color={member.avatarColor}
                  size={36}
                />
                <View>
                  <Text variant="bodyMedium">{member.name}</Text>
                  <Text variant="caption" color="muted">
                    {member.canSeeMe ? 'Can see your location' : 'Location hidden'}
                  </Text>
                </View>
              </View>
              <Toggle
                value={member.canSeeMe}
                onValueChange={() => handleVisibilityToggle(member.id)}
              />
            </View>
          ))}
        </Card>

        <Button label="Stop Sharing Now" variant="danger" onPress={handleStop} />
        <Text variant="caption" color="muted" style={styles.notify}>
          Members will be notified when you stop
        </Text>
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  scroll: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  timerCard: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  liveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: spacing.md,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.green,
  },
  expires: {
    textAlign: 'center',
  },
  section: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontWeight: '600',
    marginBottom: spacing.md,
  },
  sectionSub: {
    marginTop: -spacing.sm,
    marginBottom: spacing.md,
  },
  durationGrid: {
    gap: spacing.sm,
  },
  durationRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  durBtn: {
    flex: 1,
    minHeight: 56,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderRadius: radii.sm,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  durBtnSelected: {
    borderColor: colors.teal,
    backgroundColor: colors.tealTint,
  },
  durLabel: {
    fontWeight: '500',
  },
  durSubtitle: {
    textAlign: 'center',
    marginTop: 2,
  },
  visRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  visRowLast: {
    borderBottomWidth: 0,
  },
  visInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  notify: {
    textAlign: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
});
