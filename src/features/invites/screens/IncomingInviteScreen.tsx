import { useEffect, useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert, StyleSheet, View } from 'react-native';

import { getErrorMessage } from '@/core/api/getErrorMessage';
import { colors, spacing } from '@/core/theme';
import { useGroupsListStore } from '@/features/groups/store/groupsListStore';
import { useInviteStore } from '@/features/invites/store/inviteStore';
import type { RootStackParamList } from '@/navigation/types';
import { Avatar } from '@/shared/components/ui/Avatar';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { Emoji } from '@/shared/components/ui/Emoji';
import { Text } from '@/shared/components/ui/Text';
import { SafeScreen } from '@/shared/layouts/SafeScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'IncomingInvite'>;

export function IncomingInviteScreen({ navigation, route }: Props) {
  const invite = useInviteStore((s) => s.pendingInvite);
  const acceptInvite = useInviteStore((s) => s.acceptInvite);
  const declineInvite = useInviteStore((s) => s.declineInvite);
  const loadInvite = useInviteStore((s) => s.loadInvite);
  const addGroup = useGroupsListStore((s) => s.addGroup);
  const [loading, setLoading] = useState(false);

  const inviteId = route.params?.inviteId;

  useEffect(() => {
    if (inviteId) {
      void loadInvite(inviteId);
    }
  }, [inviteId, loadInvite]);

  if (!invite) {
    return (
      <SafeScreen centered>
        <Text variant="body">No pending invites</Text>
        <Button label="Close" onPress={() => navigation.goBack()} />
      </SafeScreen>
    );
  }

  const accept = async () => {
    setLoading(true);
    try {
      const group = await acceptInvite(invite.id);
      addGroup(group);
      navigation.replace('GroupDetail', { groupId: group.id });
    } catch (error) {
      Alert.alert('Could not accept invite', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const decline = async () => {
    try {
      await declineInvite(invite.id);
      navigation.goBack();
    } catch (error) {
      Alert.alert('Could not decline invite', getErrorMessage(error));
    }
  };

  return (
    <SafeScreen style={styles.screen} centered edges={['top', 'bottom']}>
      <View style={styles.content}>
        <Emoji style={styles.emoji}>{invite.emoji}</Emoji>
        <Text variant="title">Group invite</Text>
        <Card style={styles.card}>
          <View style={styles.row}>
            <Avatar initials="SL" backgroundColor="#FFE4E4" color="#E11D48" />
            <View>
              <Text variant="bodyMedium">{invite.inviterName}</Text>
              <Text variant="caption" color="muted">
                {invite.inviterHandle}
              </Text>
            </View>
          </View>
          <Text variant="body" color="secondary" style={styles.inviteText}>
            invited you to join{' '}
            <Text variant="bodyMedium">{invite.groupName}</Text>
          </Text>
        </Card>
        <Button label="Accept invite" onPress={accept} loading={loading} />
        <Button label="Decline" variant="ghost" onPress={decline} />
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.surface },
  content: { flex: 1, justifyContent: 'center', paddingBottom: spacing.xxl },
  emoji: { fontSize: 56, textAlign: 'center', marginBottom: spacing.md },
  card: { width: '100%', marginVertical: spacing.lg },
  row: { flexDirection: 'row', gap: 12, marginBottom: spacing.md },
  inviteText: { lineHeight: 22 },
});
