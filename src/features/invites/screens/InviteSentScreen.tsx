import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { colors, spacing } from '@/core/theme';
import type { RootStackParamList } from '@/navigation/types';
import { CheckIcon } from '@/shared/components/icons/CheckIcon';
import { Button } from '@/shared/components/ui/Button';
import { Text } from '@/shared/components/ui/Text';
import { SafeScreen } from '@/shared/layouts/SafeScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'InviteSent'>;

export function InviteSentScreen({ navigation, route }: Props) {
  const { code, groupName } = route.params;
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await Clipboard.setStringAsync(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    await Share.share({
      message: `Join my EchoLoc group "${groupName}" with code: ${code}`,
    });
  };

  return (
    <SafeScreen style={styles.screen} centered edges={['top', 'bottom']}>
      <View style={styles.content}>
        <CheckIcon size={48} color={colors.green} strokeWidth={3} />
        <Text variant="title">Invite ready</Text>
        <Text variant="body" color="secondary" style={styles.sub}>
          Share this code with {groupName}
        </Text>
        <Text variant="title" color="teal" style={styles.code}>
          {code}
        </Text>
        <Text variant="caption" color="muted">
          {copied ? 'Copied to clipboard!' : 'Expires in 24 hours'}
        </Text>
        <Button label="Copy code" onPress={handleCopy} style={styles.btn} />
        <Button label="Share link" variant="secondary" onPress={handleShare} />
        <Button
          label="Done"
          variant="ghost"
          onPress={() => navigation.navigate('Map')}
        />
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.surface },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  sub: { marginVertical: spacing.md, textAlign: 'center' },
  code: { letterSpacing: 4, marginBottom: spacing.sm },
  btn: { marginTop: spacing.xl, width: '100%' },
});
