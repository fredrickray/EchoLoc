import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { useCallback, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { colors, radii, shadows, spacing } from '@/core/theme';
import { UnreadBadge } from '@/features/chat/components/UnreadBadge';
import { useChatStore } from '@/features/chat/store/chatStore';
import { useGroupsListStore } from '@/features/groups/store/groupsListStore';
import { MemberRow } from '@/features/map/components/MemberRow';
import type { RootStackParamList } from '@/navigation/types';
import type { GroupMember } from '@/core/types/member';
import { EmptyState } from '@/shared/components/feedback/EmptyState';
import { ChatBubbleIcon } from '@/shared/components/icons/ChatBubbleIcon';
import { Emoji } from '@/shared/components/ui/Emoji';
import { Text } from '@/shared/components/ui/Text';

type Tab = 'group' | 'groups' | 'activity';

type Nav = NativeStackNavigationProp<RootStackParamList>;

type Props = {
  onMemberPress?: (member: GroupMember) => void;
};

/** Collapsed ~32%, mid ~55%, expanded ~88% */
const SNAP_COLLAPSED = 0;

export function MapBottomSheet({ onMemberPress }: Props) {
  const navigation = useNavigation<Nav>();
  const sheetRef = useRef<BottomSheet>(null);
  const [activeTab, setActiveTab] = useState<Tab>('group');

  const groups = useGroupsListStore((s) => s.groups);
  const activityFeed = useGroupsListStore((s) => s.activityFeed);
  const selectedGroupId = useGroupsListStore((s) => s.selectedGroupId);
  const setSelectedGroupId = useGroupsListStore((s) => s.setSelectedGroupId);
  const membersByGroup = useGroupsListStore((s) => s.membersByGroup);
  const unreadByGroup = useChatStore((s) => s.unreadByGroup);

  const snapPoints = useMemo(() => ['32%', '55%', '88%'], []);
  const selectedGroup = groups.find((g) => g.id === selectedGroupId) ?? null;
  const groupTabLabel = selectedGroup?.name ?? 'Group';
  const groupMembers = selectedGroupId
    ? (membersByGroup[selectedGroupId] ?? [])
    : [];
  const activeMembers = groupMembers.filter((m) => m.status === 'active');

  const selectGroup = useCallback(
    (groupId: string) => {
      setSelectedGroupId(groupId);
      setActiveTab('group');
    },
    [setSelectedGroupId],
  );

  const renderContent = useCallback(() => {
    if (activeTab === 'groups') {
      if (groups.length === 0) {
        return (
          <EmptyState
            emoji="👥"
            title="No groups yet"
            description="Create a group or join with an invite code to start coordinating."
            actionLabel="Create group"
            onAction={() => navigation.navigate('CreateGroup')}
          />
        );
      }
      return groups.map((g) => (
        <View key={g.id} style={styles.groupRow}>
          <Pressable
            style={styles.groupRowMain}
            onPress={() => selectGroup(g.id)}
            onLongPress={() =>
              navigation.navigate('GroupDetail', { groupId: g.id })
            }
          >
            <Emoji style={styles.groupEmoji}>{g.emoji}</Emoji>
            <View style={styles.groupMeta}>
              <Text variant="bodyMedium">{g.name}</Text>
              <Text variant="caption" color="muted">
                {g.memberCount} members · {g.activeCount} live
              </Text>
            </View>
          </Pressable>
          <Pressable
            style={styles.chatButton}
            onPress={() => navigation.navigate('GroupChat', { groupId: g.id })}
            hitSlop={8}
          >
            <ChatBubbleIcon size={20} />
            <UnreadBadge count={unreadByGroup[g.id] ?? 0} />
          </Pressable>
        </View>
      ));
    }

    if (activeTab === 'activity') {
      if (activityFeed.length === 0) {
        return (
          <EmptyState
            emoji="📋"
            title="No activity yet"
            description="When members join or start sharing, updates will appear here."
          />
        );
      }
      return activityFeed.map((item) => (
        <View key={item.id} style={styles.activityRow}>
          <Text variant="bodyMedium">{item.message}</Text>
          <Text variant="caption" color="muted">
            {item.timestamp}
          </Text>
        </View>
      ));
    }

    if (!selectedGroup) {
      return (
        <EmptyState
          emoji="👥"
          title="No group selected"
          description="Pick a group from the Groups tab to see who's sharing."
          actionLabel="View groups"
          onAction={() => setActiveTab('groups')}
        />
      );
    }

    if (activeMembers.length === 0) {
      return (
        <EmptyState
          emoji="📍"
          title="No one is sharing"
          description="When group members start a session, they'll appear here on the map."
          actionLabel="Start sharing"
          onAction={() => navigation.navigate('SharingControls')}
        />
      );
    }

    return groupMembers.map((member) => (
      <Pressable key={member.id} onPress={() => onMemberPress?.(member)}>
        <MemberRow member={member} />
      </Pressable>
    ));
  }, [
    activeTab,
    groups,
    activityFeed,
    selectedGroup,
    activeMembers.length,
    groupMembers,
    navigation,
    onMemberPress,
    unreadByGroup,
    selectGroup,
  ]);

  return (
    <BottomSheet
      ref={sheetRef}
      index={SNAP_COLLAPSED}
      snapPoints={snapPoints}
      backgroundStyle={styles.sheet}
      handleIndicatorStyle={styles.handle}
      style={shadows.sheet}
    >
      <View style={styles.sheetHeader}>
        <Pressable onPress={() => navigation.navigate('CreateGroup')}>
          <Text variant="caption" color="teal" style={styles.headerLink}>
            Create group
          </Text>
        </Pressable>
        <Pressable onPress={() => navigation.navigate('JoinGroup')}>
          <Text variant="caption" color="teal" style={styles.headerLink}>
            Join with code
          </Text>
        </Pressable>
      </View>
      <View style={styles.tabs}>
        {(
          [
            { id: 'group' as const, label: groupTabLabel },
            { id: 'groups' as const, label: 'Groups' },
            { id: 'activity' as const, label: 'Activity' },
          ] as const
        ).map((tab) => (
          <Pressable
            key={tab.id}
            onPress={() => setActiveTab(tab.id)}
            style={[styles.tab, activeTab === tab.id && styles.tabActive]}
          >
            <Text
              variant="bodyMedium"
              color={activeTab === tab.id ? 'teal' : 'muted'}
              style={styles.tabLabel}
              numberOfLines={1}
            >
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </View>
      <BottomSheetScrollView contentContainerStyle={styles.body}>
        {renderContent()}
      </BottomSheetScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
  },
  handle: { backgroundColor: colors.border, width: 36 },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
  },
  headerLink: { fontWeight: '600' },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  tab: {
    flex: 1,
    paddingBottom: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    alignItems: 'center',
  },
  tabActive: { borderBottomColor: colors.teal },
  tabLabel: { fontSize: 14 },
  body: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    paddingTop: spacing.sm,
  },
  groupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  groupRowMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  chatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 12,
    paddingLeft: 12,
  },
  groupEmoji: { fontSize: 28 },
  groupMeta: { flex: 1 },
  activityRow: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 4,
  },
});
