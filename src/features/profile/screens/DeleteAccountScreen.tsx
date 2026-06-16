import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { colors, spacing } from '@/core/theme';
import type { RootStackParamList } from '@/navigation/types';
import { Button } from '@/shared/components/ui/Button';
import { Checkbox } from '@/shared/components/ui/Checkbox';
import { Text } from '@/shared/components/ui/Text';
import { TopNav } from '@/shared/components/ui/TopNav';
import { SafeScreen } from '@/shared/layouts/SafeScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'DeleteAccount'>;

const CONSEQUENCES = [
  'All groups you created will be deleted',
  'Your active sharing sessions will stop immediately',
  'Invite codes you generated will expire',
  'This action cannot be undone',
];

export function DeleteAccountScreen({ navigation }: Props) {
  const [confirmed, setConfirmed] = useState(false);

  const handleDelete = () => {
    if (!confirmed) return;
    Alert.alert(
      'Account scheduled for deletion',
      'Your account will be removed within 30 days. Sign in before then to cancel.',
      [{ text: 'OK', onPress: () => navigation.navigate('SignIn') }],
    );
  };

  return (
    <SafeScreen style={styles.screen} edges={['top', 'bottom']}>
      <TopNav
        title="Delete account"
        leftLabel="Cancel"
        onLeftPress={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text variant="body" color="secondary" style={styles.intro}>
          Deleting your account is permanent. Please review what will happen:
        </Text>
        {CONSEQUENCES.map((item) => (
          <View key={item} style={styles.bulletRow}>
            <Text variant="body" color="danger">
              •
            </Text>
            <Text variant="body" color="secondary" style={styles.bullet}>
              {item}
            </Text>
          </View>
        ))}
        <Checkbox
          checked={confirmed}
          onToggle={() => setConfirmed((v) => !v)}
          label="I understand these consequences and want to delete my account"
        />
        <Button
          label="Delete my account"
          variant="danger"
          disabled={!confirmed}
          onPress={handleDelete}
        />
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.surface },
  scroll: { paddingBottom: spacing.xxl },
  intro: { marginBottom: spacing.lg },
  bulletRow: { flexDirection: 'row', gap: 8, marginBottom: spacing.sm },
  bullet: { flex: 1 },
});
