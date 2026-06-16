import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { colors, spacing } from '@/core/theme';
import type { RootStackParamList } from '@/navigation/types';
import { LogoIcon } from '@/shared/components/brand/LogoIcon';
import { Button } from '@/shared/components/ui/Button';
import { Text } from '@/shared/components/ui/Text';
import { TextField } from '@/shared/components/ui/TextField';
import { SafeScreen } from '@/shared/layouts/SafeScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'SignIn'>;

export function SignInScreen({ navigation }: Props) {
  const [email, setEmail] = useState('alex@example.com');
  const [password, setPassword] = useState('password');
  const [loading, setLoading] = useState(false);

  const handleSignIn = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      navigation.replace('Permission');
    }, 600);
  };

  return (
    <SafeScreen style={styles.screen} centered edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.logoSmall}>
            <LogoIcon size={22} />
          </View>
          <Text variant="title">Welcome back</Text>
          <Text variant="body" color="secondary" style={styles.sub}>
            Sign in to your EchoLoc account
          </Text>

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
          />

        <Pressable
          style={styles.forgot}
          onPress={() => navigation.navigate('ForgotPassword')}
        >
          <Text variant="bodyMedium" color="teal">
            Forgot password?
          </Text>
        </Pressable>

          <Button label="Sign in" onPress={handleSignIn} loading={loading} />

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text variant="label" color="muted">
              or continue with
            </Text>
            <View style={styles.dividerLine} />
          </View>

          <Button
            label="Continue with Google"
            variant="social"
            onPress={handleSignIn}
            style={styles.social}
          />
          <Button
            label="Continue with Apple"
            variant="social"
            onPress={handleSignIn}
          />
        </ScrollView>

        <Pressable
          style={styles.footer}
          onPress={() => navigation.navigate('SignUp')}
        >
          <Text variant="caption" color="secondary" style={styles.footerText}>
            Don&apos;t have an account?{' '}
            <Text variant="caption" color="teal" style={styles.link}>
              Sign up
            </Text>
          </Text>
        </Pressable>
      </KeyboardAvoidingView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
  },
  flex: {
    flex: 1,
    width: '100%',
  },
  scroll: {
    flexGrow: 1,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  logoSmall: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  sub: {
    marginBottom: spacing.xl,
    marginTop: 6,
  },
  forgot: {
    alignSelf: 'flex-end',
    marginBottom: spacing.lg,
    marginTop: -spacing.sm,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginVertical: spacing.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  social: {
    marginBottom: spacing.sm,
  },
  footer: {
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    alignItems: 'center',
    width: '100%',
  },
  footerText: {
    textAlign: 'center',
  },
  link: {
    fontWeight: '600',
  },
});
