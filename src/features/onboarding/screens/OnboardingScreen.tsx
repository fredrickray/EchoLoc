import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { colors, spacing } from '@/core/theme';
import { ONBOARDING_SLIDES } from '@/features/onboarding/data/slides';
import { OnboardingIllustration } from '@/features/onboarding/components/OnboardingIllustration';
import type { RootStackParamList } from '@/navigation/types';
import { Button } from '@/shared/components/ui/Button';
import { DotIndicator } from '@/shared/components/ui/DotIndicator';
import { Text } from '@/shared/components/ui/Text';
import { SafeScreen } from '@/shared/layouts/SafeScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

export function OnboardingScreen({ navigation }: Props) {
  const [index, setIndex] = useState(0);
  const slide = ONBOARDING_SLIDES[index]!;
  const isLast = index === ONBOARDING_SLIDES.length - 1;

  const goNext = () => {
    if (isLast) {
      navigation.replace('SignIn');
      return;
    }
    setIndex((prev) => prev + 1);
  };

  return (
    <SafeScreen style={styles.screen} edges={['top', 'bottom']}>
      <View style={styles.content}>
        <OnboardingIllustration type={slide.illustration} />
        <Text variant="heading" style={styles.title}>
          {slide.title}
        </Text>
        <Text variant="body" color="secondary" style={styles.body}>
          {slide.body}
        </Text>
      </View>
      <View style={styles.footer}>
        <DotIndicator count={ONBOARDING_SLIDES.length} activeIndex={index} />
        <Button label={isLast ? 'Continue' : 'Next'} onPress={goNext} />
        <Pressable onPress={() => navigation.replace('SignIn')}>
          <Text variant="bodyMedium" color="secondary" style={styles.skip}>
            Skip intro
          </Text>
        </Pressable>
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  title: {
    textAlign: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  body: {
    textAlign: 'center',
  },
  footer: {
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  skip: {
    textAlign: 'center',
  },
});
