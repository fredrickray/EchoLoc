import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { getErrorMessage } from '@/core/api/getErrorMessage';
import { colors, radii, spacing } from '@/core/theme';
import { GROUP_EMOJIS } from '@/features/map/data/mockData';
import { useGroupStore } from '@/features/groups/store/groupStore';
import { useGroupsListStore } from '@/features/groups/store/groupsListStore';
import { useSharingStore } from '@/features/sharing/store/sharingStore';
import type { RootStackParamList } from '@/navigation/types';
import { Avatar } from '@/shared/components/ui/Avatar';
import { Emoji } from '@/shared/components/ui/Emoji';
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
  const searchResults = useGroupStore((s) => s.searchResults);
  const setName = useGroupStore((s) => s.setName);
  const setEmoji = useGroupStore((s) => s.setEmoji);
  const setSearchQuery = useGroupStore((s) => s.setSearchQuery);
  const searchUsers = useGroupStore((s) => s.searchUsers);
  const removeMember = useGroupStore((s) => s.removeMember);
  const addMemberFromSearch = useGroupStore((s) => s.addMemberFromSearch);
  const resetDraft = useGroupStore((s) => s.resetDraft);
  const createGroup = useGroupsListStore((s) => s.createGroup);
  const startSharing = useSharingStore((s) => s.startSharing);

  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [inviteCode, setInviteCode] = useState('');

  useEffect(() => {
    resetDraft();
  }, [resetDraft]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void searchUsers(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, searchUsers]);

  const handleCreate = async () => {
    const groupName = name.trim() || 'New Group';
    setLoading(true);
    try {
      const group = await createGroup({
        name: groupName,
        emoji,
        memberIds: members.map((m) => m.id),
      });
      setInviteCode(group.inviteCode);
      await startSharing(group.id, group.name);
      navigation.navigate('InviteSent', {
        code: group.inviteCode,
        groupName: group.name,
      });
    } catch (error) {
      Alert.alert('Could not create group', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleCopyInvite = async () => {
    if (!inviteCode) return;
    await Clipboard.setStringAsync(inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddMember = () => {
    if (!searchQuery.trim()) return;
    const before = members.length;
    addMemberFromSearch();
    const after = useGroupStore.getState().members.length;
    if (after === before) {
      Alert.alert('No match', 'Search by name or @handle (min 2 characters).');
    }
  };

  const suggestedMember = searchResults[0];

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
        <View style={styles.emojiRow}>
          {GROUP_EMOJIS.map((e) => (
            <Pressable
              key={e}
              onPress={() => setEmoji(e)}
              style={[styles.emojiBtn, emoji === e && styles.emojiBtnActive]}
            >
              <Emoji style={styles.emojiText}>{e}</Emoji>
            </Pressable>
          ))}
        </View>

        <TextField label="Group name" value={name} onChangeText={setName} />

        <Text variant="section" style={styles.sectionTop}>
          Add members
        </Text>
        <TextField
          label="Search by name or @handle"
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
        />
        {suggestedMember ? (
          <Pressable style={styles.suggestion} onPress={handleAddMember}>
            <Avatar
              initials={suggestedMember.initials}
              backgroundColor={suggestedMember.avatarBg}
              color={suggestedMember.avatarColor}
              size={32}
            />
            <View>
              <Text variant="bodyMedium">{suggestedMember.name}</Text>
              <Text variant="caption" color="muted">
                {suggestedMember.handle}
              </Text>
            </View>
          </Pressable>
        ) : null}
        <Pressable style={styles.addBtn} onPress={handleAddMember}>
          <Text variant="bodyMedium" color="teal">
            Add member
          </Text>
        </Pressable>

        {members.map((m) => (
          <View key={m.id} style={styles.memberRow}>
            <Avatar
              initials={m.initials}
              backgroundColor={m.avatarBg}
              color={m.avatarColor}
              size={36}
            />
            <View style={styles.memberMeta}>
              <Text variant="bodyMedium">{m.name}</Text>
              <Text variant="caption" color="muted">
                {m.handle}
              </Text>
            </View>
            <Pressable onPress={() => removeMember(m.id)}>
              <Text variant="caption" color="danger">
                Remove
              </Text>
            </Pressable>
          </View>
        ))}

        {inviteCode ? (
          <Pressable style={styles.inviteBox} onPress={handleCopyInvite}>
            <Text variant="caption" color="muted">
              Invite code
            </Text>
            <Text variant="title" color="teal">
              {inviteCode}
            </Text>
            <Text variant="caption" color="teal">
              {copied ? 'Copied!' : 'Tap to copy'}
            </Text>
          </Pressable>
        ) : null}
      </ScrollView>

      {loading ? (
        <View style={styles.loadingOverlay}>
          <Text variant="body" color="secondary">
            Creating group…
          </Text>
        </View>
      ) : null}
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.background },
  header: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xxl },
  sub: { marginBottom: spacing.md },
  emojiRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  emojiBtn: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emojiBtnActive: {
    borderColor: colors.teal,
    backgroundColor: colors.tealTint,
  },
  emojiText: { fontSize: 22 },
  sectionTop: { marginTop: spacing.lg },
  suggestion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    marginTop: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
  },
  addBtn: { alignSelf: 'flex-start', marginVertical: spacing.sm },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  memberMeta: { flex: 1 },
  inviteBox: {
    marginTop: spacing.xl,
    padding: spacing.lg,
    backgroundColor: colors.tealTint,
    borderRadius: radii.md,
    alignItems: 'center',
    gap: spacing.xs,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
