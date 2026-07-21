import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { getErrorMessage } from '@/core/api/getErrorMessage';
import { colors, radii, spacing } from '@/core/theme';
import { useGroupsListStore } from '@/features/groups/store/groupsListStore';
import { useInviteStore } from '@/features/invites/store/inviteStore';
import type { RootStackParamList } from '@/navigation/types';
import { Avatar } from '@/shared/components/ui/Avatar';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { Emoji } from '@/shared/components/ui/Emoji';
import { Text } from '@/shared/components/ui/Text';
import { TextField } from '@/shared/components/ui/TextField';
import { TopNav } from '@/shared/components/ui/TopNav';
import { SafeScreen } from '@/shared/layouts/SafeScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'GroupDetail'>;

export function GroupDetailScreen({ navigation, route }: Props) {
  const { groupId } = route.params;
  const group = useGroupsListStore((s) => s.groups.find((g) => g.id === groupId));
  const membersByGroup = useGroupsListStore((s) => s.membersByGroup);
  const fetchMembers = useGroupsListStore((s) => s.fetchMembers);
  const updateGroupRemote = useGroupsListStore((s) => s.updateGroupRemote);
  const deleteGroupRemote = useGroupsListStore((s) => s.deleteGroupRemote);
  const leaveGroupRemote = useGroupsListStore((s) => s.leaveGroupRemote);
  const setLastSentInvite = useInviteStore((s) => s.setLastSentInvite);

  const [name, setName] = useState(group?.name ?? '');
  const [emoji, setEmoji] = useState(group?.emoji ?? '📍');
  const [saving, setSaving] = useState(false);

  const members = membersByGroup[groupId] ?? [];

  useEffect(() => {
    if (group) {
      setName(group.name);
      setEmoji(group.emoji);
    }
    void fetchMembers(groupId);
  }, [group, groupId, fetchMembers]);

  if (!group) {
    return (
      <SafeScreen centered>
        <Text variant="body">Group not found</Text>
        <Button label="Go back" onPress={() => navigation.goBack()} />
      </SafeScreen>
    );
  }

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateGroupRemote(groupId, {
        name: name.trim() || group.name,
        emoji,
      });
      navigation.goBack();
    } catch (error) {
      Alert.alert('Could not save', getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleShareInvite = () => {
    setLastSentInvite({ code: group.inviteCode, groupName: group.name });
    navigation.navigate('InviteSent', {
      code: group.inviteCode,
      groupName: group.name,
    });
  };

  const handleLeave = () => {
    Alert.alert('Leave group?', `You will leave ${group.name}.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Leave',
        style: 'destructive',
        onPress: async () => {
          try {
            await leaveGroupRemote(groupId);
            navigation.navigate('Map');
          } catch (error) {
            Alert.alert('Could not leave group', getErrorMessage(error));
          }
        },
      },
    ]);
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete group?',
      'This removes the group for everyone. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteGroupRemote(groupId);
              navigation.navigate('Map');
            } catch (error) {
              Alert.alert('Could not delete group', getErrorMessage(error));
            }
          },
        },
      ],
    );
  };

  return (
    <SafeScreen style={styles.screen} edges={['top', 'bottom']}>
      <TopNav
        title="Group details"
        leftLabel="← Back"
        onLeftPress={() => navigation.goBack()}
        rightLabel={saving ? 'Saving…' : 'Save'}
        onRightPress={handleSave}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.hero}>
          <Emoji style={styles.emoji}>{emoji}</Emoji>
          <Text variant="section">{name}</Text>
          <Text variant="caption" color="muted">
            {group.memberCount} members · {group.activeCount} sharing now
          </Text>
        </View>

        <TextField label="Group name" value={name} onChangeText={setName} />
        <TextField label="Icon (emoji)" value={emoji} onChangeText={setEmoji} />

        <Card style={styles.card}>
          <Text variant="bodyMedium" style={styles.cardTitle}>
            Members
          </Text>
          {members.map((m) => (
            <View key={m.id} style={styles.memberRow}>
              <Avatar
                initials={m.initials}
                backgroundColor={m.avatarBg}
                color={m.avatarColor}
                size={36}
                showActiveDot
                isActive={m.status === 'active'}
              />
              <View style={styles.memberMeta}>
                <Text variant="bodyMedium">{m.name}</Text>
                <Text variant="caption" color="muted">
                  {m.status === 'active'
                    ? 'Sharing live'
                    : m.lastSeen
                      ? `Last seen ${m.lastSeen}`
                      : 'Offline'}
                </Text>
              </View>
            </View>
          ))}
        </Card>

        <Button
          label="Open group chat"
          onPress={() => navigation.navigate('GroupChat', { groupId })}
        />
        <Button
          label="Share invite code"
          variant="secondary"
          onPress={handleShareInvite}
        />
        <Button label="Leave group" variant="secondary" onPress={handleLeave} />
        <Button label="Delete group" variant="danger" onPress={handleDelete} />
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.background },
  scroll: { paddingBottom: spacing.xxl },
  hero: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    marginBottom: spacing.md,
  },
  emoji: { fontSize: 48, marginBottom: spacing.sm },
  card: { marginBottom: spacing.lg },
  cardTitle: { fontWeight: '600', marginBottom: spacing.md },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  memberMeta: { flex: 1 },
});
