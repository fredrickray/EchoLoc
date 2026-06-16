import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { colors, radii, spacing } from '@/core/theme';
import { GROUP_EMOJIS, INVITE_CODE } from '@/features/map/data/mockData';
import { useGroupStore } from '@/features/groups/store/groupStore';
import { useSharingStore } from '@/features/sharing/store/sharingStore';
import type { RootStackParamList } from '@/navigation/types';
import { Avatar } from '@/shared/components/ui/Avatar';
import { Text } from '@/shared/components/ui/Text';
import { TextField } from '@/shared/components/ui/TextField';
import { TopNav } from '@/shared/components/ui/TopNav';
import { SafeScreen } from '@/shared/layouts/SafeScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'CreateGroup'>;

export function CreateGroupScreen({ navigation }: Props) {
  const name = useGroupStore((s) => s.name);
  const emoji = useGroupStore((s) => s.emoji);
  const members = useGroupStore((s) => s.members);
  const searchQuery = useGroupStore((s) => s.searchQuery);
  const setName = useGroupStore((s) => s.setName);
  const setEmoji = useGroupStore((s) => s.setEmoji);
  const setSearchQuery = useGroupStore((s) => s.setSearchQuery);
  const removeMember = useGroupStore((s) => s.removeMember);
  const addMemberFromSearch = useGroupStore((s) => s.addMemberFromSearch);
  const startSharing = useSharingStore((s) => s.startSharing);

  const [copied, setCopied] = useState(false);

  const handleCreate = () => {
    const groupName = name.trim() || 'New Group';
    startSharing(groupName);
    navigation.navigate('InviteSent', {
      code: INVITE_CODE,
      groupName,
    });
  };

  const handleCopyInvite = async () => {
    await Clipboard.setStringAsync(INVITE_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddMember = () => {
    if (!searchQuery.trim()) return;
    const before = members.length;
    addMemberFromSearch();
    const after = useGroupStore.getState().members.length;
    if (after === before) {
      Alert.alert('No match', 'Try @jordanl or @taylorm');
    }
  };

  return (
    <SafeScreen style={styles.screen} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TopNav
          title="New Group"
          leftLabel="Cancel"
          rightLabel="Create"
          onLeftPress={() => navigation.goBack()}
          onRightPress={handleCreate}
        />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text variant="section">Choose a group icon</Text>
        <Text variant="body" color="secondary" style={styles.sub}>
          Pick an emoji to represent this group
        </Text>
        <View style={styles.emojiGrid}>
          {GROUP_EMOJIS.map((item) => (
            <Pressable
              key={item}
              onPress={() => setEmoji(item)}
              style={[styles.emojiOpt, emoji === item && styles.emojiSelected]}
            >
              <Text style={styles.emoji}>{item}</Text>
            </Pressable>
          ))}
        </View>

        <TextField
          label="Group name"
          value={name}
          onChangeText={setName}
          placeholder="Weekend Crew"
        />

        <Text variant="section" style={styles.membersTitle}>
          Add members
        </Text>
        <Text variant="body" color="secondary" style={styles.sub}>
          Search by username or share an invite link
        </Text>
        <TextField
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search @username..."
          onSubmitEditing={handleAddMember}
          returnKeyType="search"
        />
        <Pressable onPress={handleAddMember} style={styles.addHint}>
          <Text variant="caption" color="teal">
            Tap to add from search
          </Text>
        </Pressable>

        <View style={styles.memberList}>
          {members.map((member) => (
            <View key={member.id} style={styles.addedMember}>
              <Avatar
                initials={member.initials}
                backgroundColor={member.avatarBg}
                color={member.avatarColor}
                size={36}
              />
              <View style={styles.memberMeta}>
                <Text variant="bodyMedium" style={styles.memberName}>
                  {member.name}
                </Text>
                <Text variant="caption" color="muted">
                  {member.handle}
                </Text>
              </View>
              <Pressable
                onPress={() => removeMember(member.id)}
                style={styles.removeBtn}
              >
                <Text variant="subtitle" color="muted">
                  ×
                </Text>
              </Pressable>
            </View>
          ))}
        </View>

        <Pressable onPress={handleCopyInvite} style={styles.inviteBox}>
          <Text variant="label" color="secondary" style={styles.inviteLabel}>
            Or share an invite link
          </Text>
          <Text variant="title" color="teal" style={styles.inviteCode}>
            {INVITE_CODE}
          </Text>
          <Text variant="caption" color="muted">
            {copied ? 'Copied!' : 'Tap to copy · Expires in 24 hours'}
          </Text>
        </Pressable>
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
  sub: {
    marginBottom: spacing.lg,
    marginTop: 4,
  },
  emojiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: spacing.lg,
  },
  emojiOpt: {
    width: '18%',
    aspectRatio: 1,
    borderRadius: 12,
    backgroundColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  emojiSelected: {
    borderColor: colors.teal,
    backgroundColor: colors.tealTint,
  },
  emoji: {
    fontSize: 24,
  },
  membersTitle: {
    marginTop: spacing.sm,
  },
  addHint: {
    marginTop: -spacing.sm,
    marginBottom: spacing.md,
  },
  memberList: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  addedMember: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  memberMeta: {
    flex: 1,
  },
  memberName: {
    fontSize: 14,
  },
  removeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inviteBox: {
    backgroundColor: colors.muted,
    borderRadius: radii.sm,
    padding: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  inviteLabel: {
    marginBottom: spacing.sm,
  },
  inviteCode: {
    letterSpacing: 4,
    marginBottom: spacing.sm,
  },
});
