import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import * as Location from 'expo-location';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Svg, { Circle, Line, Polygon, Rect } from 'react-native-svg';

import { usePermissionStore } from '@/core/permissions/permissionStore';
import { colors, radii, spacing } from '@/core/theme';
import type { RootStackParamList } from '@/navigation/types';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { Text } from '@/shared/components/ui/Text';
import { TopNav } from '@/shared/components/ui/TopNav';
import { SafeScreen } from '@/shared/layouts/SafeScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'Permission'>;

type PermCard = {
  title: string;
  body: string;
  stroke: string;
  icon: 'location' | 'shield' | 'stop';
};

const CARDS: PermCard[] = [
  {
    title: 'Location while using app',
    body: "EchoLoc uses your location only when you're actively sharing with a group. Never in the background without your knowledge.",
    stroke: colors.teal,
    icon: 'location',
  },
  {
    title: 'Your data stays yours',
    body: "Location data is never stored on our servers. It's transmitted live only to members of your active group session.",
    stroke: colors.green,
    icon: 'shield',
  },
  {
    title: 'Stop any time, instantly',
    body: "One tap ends sharing completely. No re-prompts, no delays. You're always in control.",
    stroke: colors.danger,
    icon: 'stop',
  },
];

function PermIcon({ type, stroke }: { type: PermCard['icon']; stroke: string }) {
  if (type === 'location') {
    return (
      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
        <Line x1="12" y1="2" x2="12" y2="22" stroke={stroke} strokeWidth={2} strokeLinecap="round" />
        <Circle cx="12" cy="9" r="2.5" stroke={stroke} strokeWidth={2} />
      </Svg>
    );
  }
  if (type === 'shield') {
    return (
      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
        <Polygon
          points="12,2 20,6 20,14 12,22 4,14 4,6"
          stroke={stroke}
          strokeWidth={2}
          strokeLinejoin="round"
        />
      </Svg>
    );
  }
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={stroke} strokeWidth={2} />
      <Line x1="15" y1="9" x2="9" y2="15" stroke={stroke} strokeWidth={2} strokeLinecap="round" />
      <Line x1="9" y1="9" x2="15" y2="15" stroke={stroke} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

export function PermissionScreen({ navigation }: Props) {
  const [loading, setLoading] = useState(false);
  const setStatus = usePermissionStore((s) => s.setStatus);

  const handleAllow = async () => {
    setLoading(true);
    const { status } = await Location.requestForegroundPermissionsAsync();
    setLoading(false);

    if (status !== 'granted') {
      setStatus('denied');
      navigation.replace('PermissionDenied');
      return;
    }

    setStatus('foreground_granted');
    navigation.replace('BackgroundPermission');
  };

  return (
    <SafeScreen style={styles.screen} edges={['top', 'bottom']}>
      <TopNav
        title="Location Access"
        leftLabel="← Back"
        onLeftPress={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.illo}>
          <Svg width={100} height={130} viewBox="0 0 100 130">
            <Rect x={30} y={8} width={40} height={56} rx={20} fill={colors.muted} />
            <Rect x={38} y={16} width={24} height={40} rx={12} fill={colors.teal} opacity={0.2} />
            <Circle cx={50} cy={36} r={8} fill={colors.teal} />
            <Polygon points="50,52 44,42 56,42" fill={colors.teal} />
            <Circle cx={50} cy={80} r={22} fill={colors.muted} />
            <Circle cx={50} cy={80} r={14} fill={colors.border} />
            <Circle cx={50} cy={80} r={6} fill={colors.teal} />
          </Svg>
        </View>

        {CARDS.map((card) => (
          <Card key={card.title} style={styles.card}>
            <View style={styles.cardRow}>
              <View style={styles.iconBox}>
                <PermIcon type={card.icon} stroke={card.stroke} />
              </View>
              <View style={styles.cardText}>
                <Text variant="bodyMedium" style={styles.cardTitle}>
                  {card.title}
                </Text>
                <Text variant="caption" color="secondary">
                  {card.body}
                </Text>
              </View>
            </View>
          </Card>
        ))}
      </ScrollView>
      <View style={styles.footer}>
        <Button
          label="Allow Location Access"
          onPress={handleAllow}
          loading={loading}
        />
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
  },
  scroll: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  illo: {
    height: 200,
    backgroundColor: colors.muted,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  card: {
    marginBottom: spacing.md,
  },
  cardRow: {
    flexDirection: 'row',
    gap: 14,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardText: {
    flex: 1,
    gap: 4,
  },
  cardTitle: {
    fontWeight: '600',
  },
  footer: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
});
