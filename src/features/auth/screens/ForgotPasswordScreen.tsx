import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { getErrorMessage } from '@/core/api/getErrorMessage';
import { authApi } from '@/core/api/endpoints/auth.api';
import { colors, spacing } from '@/core/theme';
import type { RootStackParamList } from '@/navigation/types';
import { Button } from '@/shared/components/ui/Button';
import { Text } from '@/shared/components/ui/Text';
import { TextField } from '@/shared/components/ui/TextField';
import { TopNav } from '@/shared/components/ui/TopNav';
import { SafeScreen } from '@/shared/layouts/SafeScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'ForgotPassword'>;

export function ForgotPasswordScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!email.trim()) return;

    setLoading(true);
    try {
      const response = await authApi.forgotPassword(email.trim());
      Alert.alert('Check your email', response.message, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert('Request failed', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeScreen style={styles.screen} centered edges={['top', 'bottom']}>
      <TopNav
        title="Reset password"
        leftLabel="← Back"
        onLeftPress={() => navigation.goBack()}
      />
      <View style={styles.content}>
        <Text variant="body" color="secondary" style={styles.sub}>
          Enter the email linked to your account. We&apos;ll send a reset link.
        </Text>
        <TextField
          label="Email address"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <Button label="Send reset link" onPress={handleSend} loading={loading} />
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.surface },
  content: { flex: 1, paddingTop: spacing.lg },
  sub: { marginBottom: spacing.xl },
});
