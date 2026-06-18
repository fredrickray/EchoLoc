import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { getErrorMessage } from '@/core/api/getErrorMessage';
import { authApi } from '@/core/api/endpoints/auth.api';
import { colors, spacing } from '@/core/theme';
import type { RootStackParamList } from '@/navigation/types';
import { LogoIcon } from '@/shared/components/brand/LogoIcon';
import { Button } from '@/shared/components/ui/Button';
import { Checkbox } from '@/shared/components/ui/Checkbox';
import { Text } from '@/shared/components/ui/Text';
import { TextField } from '@/shared/components/ui/TextField';
import { SafeScreen } from '@/shared/layouts/SafeScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'SignUp'>;

export function SignUpScreen({ navigation }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);

  const canSubmit =
    name.trim().length > 0 &&
    email.trim().length > 0 &&
    password.length >= 8 &&
    acceptedTerms;

  const handleSignUp = async () => {
    if (!canSubmit) return;

    setLoading(true);
    try {
      await authApi.register({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      navigation.navigate('SignUpVerification', { email: email.trim() });
    } catch (error) {
      Alert.alert('Sign up failed', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeScreen style={styles.screen} centered edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <LogoIcon size={22} />
          <Text variant="title" style={styles.title}>
            Create account
          </Text>
          <Text variant="body" color="secondary" style={styles.sub}>
            Join EchoLoc for temporary, privacy-first location sharing
          </Text>

          <TextField label="Full name" value={name} onChangeText={setName} />
          <TextField
            label="Email address"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <TextField
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="At least 8 characters"
          />

          <Checkbox
            checked={acceptedTerms}
            onToggle={() => setAcceptedTerms((v) => !v)}
            label="I agree to the Terms of Service and Privacy Policy"
            hint="EchoLoc never sells your location data."
          />

          <Button
            label="Create account"
            onPress={handleSignUp}
            loading={loading}
            disabled={!canSubmit}
          />
        </ScrollView>

        <Pressable
          style={styles.footer}
          onPress={() => navigation.navigate('SignIn')}
        >
          <Text variant="caption" color="secondary" style={styles.footerText}>
            Already have an account?{' '}
            <Text variant="caption" color="teal" style={styles.link}>
              Sign in
            </Text>
          </Text>
        </Pressable>
      </KeyboardAvoidingView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.surface },
  flex: { flex: 1, width: '100%' },
  scroll: { flexGrow: 1, paddingTop: spacing.md, paddingBottom: spacing.lg },
  title: { marginTop: spacing.lg, marginBottom: 6 },
  sub: { marginBottom: spacing.xl },
  footer: { paddingVertical: spacing.md, alignItems: 'center' },
  footerText: { textAlign: 'center' },
  link: { fontWeight: '600' },
});
