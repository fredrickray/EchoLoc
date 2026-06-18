import { StyleSheet } from 'react-native';

import { useOAuthSignIn } from '@/features/auth/hooks/useOAuthSignIn';
import { spacing } from '@/core/theme';
import { Button } from '@/shared/components/ui/Button';

type Props = {
  onSuccess: () => void;
};

export function OAuthButtons({ onSuccess }: Props) {
  const { signInWithGoogle, signInWithApple, loading } = useOAuthSignIn(onSuccess);

  return (
    <>
      <Button
        label="Continue with Google"
        variant="social"
        onPress={() => void signInWithGoogle()}
        loading={loading === 'google'}
        disabled={loading !== null && loading !== 'google'}
        style={styles.social}
      />
      <Button
        label="Continue with Apple"
        variant="social"
        onPress={() => void signInWithApple()}
        loading={loading === 'apple'}
        disabled={loading !== null && loading !== 'apple'}
      />
    </>
  );
}

const styles = StyleSheet.create({
  social: {
    marginBottom: spacing.sm,
  },
});
