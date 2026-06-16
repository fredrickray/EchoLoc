import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/core/theme';
import { useGroupsListStore } from '@/features/groups/store/groupsListStore';
import { useInviteStore } from '@/features/invites/store/inviteStore';
import type { RootStackParamList } from '@/navigation/types';
import { Avatar } from '@/shared/components/ui/Avatar';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { Text } from '@/shared/components/ui/Text';
import { SafeScreen } from '@/shared/layouts/SafeScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'IncomingInvite'>;

export function IncomingInviteScreen({ navigation }: Props) {
  const invite = useInviteStore((s) => s.pendingInvite);
  const setPendingInvite = useInviteStore((s) => s.setPendingInvite);
  const joinByCode = useGroupsListStore((s) => s.joinByCode);

  if (!invite) {
    return (
      <SafeScreen centered>
        <Text variant="body">No pending invites</Text>
        <Button label="Close" onPress={() => navigation.goBack()} />
      </SafeScreen>
    );
  }

  const accept = () => {
    const group = joinByCode('ECH-4829');
    setPendingInvite(null);
    if (group) {
      navigation.replace('GroupDetail', { groupId: group.id });
    } else {
      navigation.replace('Map');
    }
  };

  return (
    <SafeScreen style={styles.screen} centered edges={['top', 'bottom']}>
      <View style={styles.content}>
        <Text style={styles.emoji}>{invite.emoji}</Text>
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
        <Button label="Accept invite" onPress={accept} />
        <Button
          label="Decline"
          variant="ghost"
          onPress={() => {
            setPendingInvite(null);
            navigation.goBack();
          }}
        />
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
