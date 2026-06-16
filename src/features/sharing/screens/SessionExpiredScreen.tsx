import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/core/theme';
import { MOCK_MEMBERS } from '@/features/map/data/mockData';
import { useSharingStore } from '@/features/sharing/store/sharingStore';
import type { RootStackParamList } from '@/navigation/types';
import { Avatar } from '@/shared/components/ui/Avatar';
import { Button } from '@/shared/components/ui/Button';
import { Text } from '@/shared/components/ui/Text';
import { SafeScreen } from '@/shared/layouts/SafeScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'SessionExpired'>;

export function SessionExpiredScreen({ navigation }: Props) {
  const groupName = useSharingStore((s) => s.groupName);
  const startSharing = useSharingStore((s) => s.startSharing);

  return (
    <SafeScreen style={styles.screen} centered edges={['top', 'bottom']}>
      <View style={styles.content}>
        <Text style={styles.emoji}>⏱</Text>
        <Text variant="title">Session ended</Text>
        <Text variant="body" color="secondary" style={styles.sub}>
          Your location is no longer visible to {groupName}.
        </Text>
        <Text variant="label" color="muted" style={styles.recapTitle}>
          Who was in this session
        </Text>
        {MOCK_MEMBERS.map((m) => (
          <View key={m.id} style={styles.memberRow}>
            <Avatar
              initials={m.initials}
              backgroundColor={m.avatarBg}
              color={m.avatarColor}
              size={32}
            />
            <Text variant="bodyMedium">{m.name}</Text>
          </View>
        ))}
        <Button
          label="Share again for 1 hour"
          onPress={() => {
            startSharing(groupName, '1h');
            navigation.replace('Map');
          }}
          style={styles.btn}
        />
        <Button
          label="Back to map"
          variant="ghost"
          onPress={() => navigation.replace('Map')}
        />
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.surface },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: spacing.xxl,
    width: '100%',
  },
  emoji: { fontSize: 48, textAlign: 'center', marginBottom: spacing.md },
  sub: { textAlign: 'center', marginBottom: spacing.lg },
  recapTitle: { marginBottom: spacing.sm },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  btn: { marginTop: spacing.xl },
});
