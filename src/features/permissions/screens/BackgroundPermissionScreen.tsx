import { ScrollView, StyleSheet, View } from 'react-native';
import * as Location from 'expo-location';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { usePermissionStore } from '@/core/permissions/permissionStore';
import { colors, radii, spacing } from '@/core/theme';
import type { RootStackParamList } from '@/navigation/types';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { Text } from '@/shared/components/ui/Text';
import { TopNav } from '@/shared/components/ui/TopNav';
import { SafeScreen } from '@/shared/layouts/SafeScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'BackgroundPermission'>;

export function BackgroundPermissionScreen({ navigation }: Props) {
  const setStatus = usePermissionStore((s) => s.setStatus);

  const continueToMap = () => navigation.replace('Map');

  const requestBackground = async () => {
    const { status } = await Location.requestBackgroundPermissionsAsync();
    if (status === 'granted') {
      setStatus('background_granted');
    }
    continueToMap();
  };

  return (
    <SafeScreen style={styles.screen} edges={['top', 'bottom']}>
      <TopNav
        title="Background access"
        leftLabel="← Back"
        onLeftPress={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card>
          <Text variant="section" style={styles.cardTitle}>
            &quot;Always&quot; vs &quot;While Using&quot;
          </Text>
          <Text variant="body" color="secondary" style={styles.paragraph}>
            <Text variant="bodyMedium">While Using the App</Text> — location is
            shared only when EchoLoc is open and you have an active session.
          </Text>
          <Text variant="body" color="secondary" style={styles.paragraph}>
            <Text variant="bodyMedium">Always / Background</Text> — allows brief
            updates if you switch apps during an active share. EchoLoc never
            tracks you without a visible timer and live indicator.
          </Text>
        </Card>
        <Card style={styles.card}>
          <Text variant="bodyMedium" style={styles.recommend}>
            Recommended: While Using the App
          </Text>
          <Text variant="caption" color="muted">
            Most users choose foreground-only. You can change this anytime in
            Settings.
          </Text>
        </Card>
      </ScrollView>
      <View style={styles.footer}>
        <Button label="Keep While Using Only" variant="secondary" onPress={continueToMap} />
        <Button label="Allow Background Updates" onPress={requestBackground} />
        <Button label="Skip for now" variant="ghost" onPress={continueToMap} />
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.surface },
  scroll: { paddingBottom: spacing.lg },
  cardTitle: { marginBottom: spacing.md },
  paragraph: { marginBottom: spacing.md, lineHeight: 22 },
  card: { marginTop: spacing.md },
  recommend: { marginBottom: spacing.xs, color: colors.teal },
  footer: { padding: spacing.md, paddingBottom: spacing.xxl, gap: spacing.sm },
});
