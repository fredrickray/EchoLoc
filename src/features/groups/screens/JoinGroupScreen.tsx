import { useState } from 'react';
import { Alert, StyleSheet, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { getErrorMessage } from '@/core/api/getErrorMessage';
import { colors, radii, spacing } from '@/core/theme';
import { useGroupsListStore } from '@/features/groups/store/groupsListStore';
import type { RootStackParamList } from '@/navigation/types';
import { Button } from '@/shared/components/ui/Button';
import { Text } from '@/shared/components/ui/Text';
import { TopNav } from '@/shared/components/ui/TopNav';
import { SafeScreen } from '@/shared/layouts/SafeScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'JoinGroup'>;

export function JoinGroupScreen({ navigation }: Props) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const joinByCode = useGroupsListStore((s) => s.joinByCode);

  const handleJoin = async () => {
    const normalized = code.trim().toUpperCase();
    if (normalized.length < 6) {
      Alert.alert('Invalid code', 'Enter a valid invite code (e.g. ECH-4829).');
      return;
    }

    setLoading(true);
    try {
      const group = await joinByCode(normalized);
      navigation.replace('GroupDetail', { groupId: group.id });
    } catch (error) {
      Alert.alert('Could not join', getErrorMessage(error, 'Invalid or expired invite code.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeScreen style={styles.screen} centered edges={['top', 'bottom']}>
      <TopNav
        title="Join a group"
        leftLabel="Cancel"
        onLeftPress={() => navigation.goBack()}
      />
      <View style={styles.content}>
        <Text variant="body" color="secondary" style={styles.sub}>
          Enter the invite code shared by your group host.
        </Text>
        <TextInput
          style={styles.input}
          value={code}
          onChangeText={(t) => setCode(t.toUpperCase())}
          placeholder="ECH-4829"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="characters"
          maxLength={12}
        />
        <Text variant="caption" color="muted" style={styles.hint}>
          Codes expire after 24 hours for your privacy.
        </Text>
        <Button label="Join group" onPress={handleJoin} loading={loading} />
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.surface },
  content: { flex: 1, paddingTop: spacing.lg },
  sub: { marginBottom: spacing.lg },
  input: {
    height: 56,
    borderRadius: radii.input,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: 4,
    color: colors.teal,
    marginBottom: spacing.sm,
  },
  hint: { textAlign: 'center', marginBottom: spacing.xl },
});
