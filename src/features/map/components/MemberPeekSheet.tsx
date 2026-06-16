import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '@/core/theme';
import type { GroupMember } from '@/core/types/member';
import { Avatar } from '@/shared/components/ui/Avatar';
import { Button } from '@/shared/components/ui/Button';
import { Text } from '@/shared/components/ui/Text';

type Props = {
  member: GroupMember | null;
  onClose: () => void;
};

export function MemberPeekSheet({ member, onClose }: Props) {
  const ref = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['35%'], []);

  useEffect(() => {
    if (member) {
      ref.current?.expand();
    } else {
      ref.current?.close();
    }
  }, [member]);

  if (!member) return null;

  const isActive = member.status === 'active';

  return (
    <BottomSheet
      ref={ref}
      index={-1}
      snapPoints={snapPoints}
      enablePanDownToClose
      onClose={onClose}
      backgroundStyle={styles.sheet}
    >
      <BottomSheetView style={styles.body}>
        <Avatar
          initials={member.initials}
          backgroundColor={member.avatarBg}
          color={member.avatarColor}
          size={64}
          showActiveDot
          isActive={isActive}
        />
        <Text variant="section" style={styles.name}>
          {member.name}
        </Text>
        <Text variant="caption" color="muted">
          {member.handle}
        </Text>
        <View style={styles.statusPill}>
          <View
            style={[
              styles.dot,
              { backgroundColor: isActive ? colors.green : colors.textMuted },
            ]}
          />
          <Text variant="label">
            {isActive
              ? `Sharing · ${member.timeRemaining ?? 'live'}`
              : `Last seen ${member.lastSeen}`}
          </Text>
        </View>
        {member.locationLabel ? (
          <Text variant="caption" color="secondary" style={styles.location}>
            {member.locationLabel}
          </Text>
        ) : null}
        <Button label="Close" variant="ghost" onPress={onClose} />
      </BottomSheetView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheet: {
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
  },
  body: {
    alignItems: 'center',
    padding: spacing.lg,
    gap: spacing.xs,
  },
  name: { marginTop: spacing.md },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.muted,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: spacing.sm,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  location: { marginBottom: spacing.sm },
});
