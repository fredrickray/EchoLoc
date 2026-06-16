import { useRef, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { colors, radii, spacing } from '@/core/theme';
import type { RootStackParamList } from '@/navigation/types';
import { Button } from '@/shared/components/ui/Button';
import { Text } from '@/shared/components/ui/Text';
import { SafeScreen } from '@/shared/layouts/SafeScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'SignUpVerification'>;

export function SignUpVerificationScreen({ navigation, route }: Props) {
  const { email } = route.params;
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const inputs = useRef<Array<TextInput | null>>([]);

  const code = digits.join('');
  const complete = code.length === 6;

  const setDigit = (index: number, value: string) => {
    const char = value.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = char;
    setDigits(next);
    if (char && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  return (
    <SafeScreen style={styles.screen} centered edges={['top', 'bottom']}>
      <View style={styles.content}>
        <Text variant="title">Check your email</Text>
        <Text variant="body" color="secondary" style={styles.sub}>
          We sent a 6-digit code to{'\n'}
          <Text variant="bodyMedium" color="teal">
            {email}
          </Text>
        </Text>

        <View style={styles.codeRow}>
          {digits.map((d, i) => (
            <TextInput
              key={i}
              ref={(r) => {
                inputs.current[i] = r;
              }}
              style={[styles.codeBox, d ? styles.codeBoxFilled : null]}
              value={d}
              onChangeText={(v) => setDigit(i, v)}
              keyboardType="number-pad"
              maxLength={1}
              selectTextOnFocus
            />
          ))}
        </View>

        <Button
          label="Verify & continue"
          onPress={() => navigation.replace('Permission')}
          disabled={!complete}
        />
        <Button
          label="Resend code"
          variant="ghost"
          onPress={() => undefined}
          style={styles.resend}
        />
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.surface },
  content: { flex: 1, justifyContent: 'center', paddingBottom: spacing.xxl },
  sub: { marginTop: spacing.sm, marginBottom: spacing.xl, lineHeight: 24 },
  codeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: spacing.xl,
  },
  codeBox: {
    flex: 1,
    height: 52,
    borderRadius: radii.input,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
  },
  codeBoxFilled: {
    borderColor: colors.teal,
    backgroundColor: colors.tealTint,
  },
  resend: { marginTop: spacing.sm },
});
