import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/core/theme';
import type { GroupMember } from '@/core/types/member';
import { Avatar } from '@/shared/components/ui/Avatar';
import { Text } from '@/shared/components/ui/Text';

type Props = {
  member: GroupMember;
};

export function MemberRow({ member }: Props) {
  const isActive = member.status === 'active';

  return (
    <View style={styles.row}>
      <Avatar
        initials={member.initials}
        backgroundColor={member.avatarBg}
        color={member.avatarColor}
      />
      <View style={styles.info}>
        <Text variant="bodyMedium">{member.name}</Text>
        <Text variant="caption" color="muted" style={styles.status}>
          {isActive && member.locationLabel
            ? `${member.locationLabel} · ${member.lastSeen}`
            : `Last seen ${member.lastSeen}`}
        </Text>
      </View>
      <View style={[styles.badge, isActive ? styles.badgeActive : styles.badgeInactive]}>
        {isActive ? <View style={styles.badgeDot} /> : null}
        <Text
          variant="caption"
          style={[styles.badgeText, isActive ? styles.badgeTextActive : styles.badgeTextInactive]}
        >
          {isActive ? member.timeRemaining : 'Offline'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  info: {
    flex: 1,
  },
  status: {
    marginTop: 2,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 24,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  badgeActive: {
    backgroundColor: colors.successBg,
  },
  badgeInactive: {
    backgroundColor: colors.muted,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.green,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  badgeTextActive: {
    color: colors.successText,
  },
  badgeTextInactive: {
    color: colors.textMuted,
  },
});
