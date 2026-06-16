import { Pressable, StyleSheet } from 'react-native';

import { shadows } from '@/core/theme';
import type { GroupMember } from '@/core/types/member';
import { Avatar } from '@/shared/components/ui/Avatar';

type Props = {
  member: GroupMember;
  onPress?: () => void;
};

export function MemberPin({ member, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.pin,
        { top: member.mapPosition.top, left: member.mapPosition.left },
        shadows.fab,
      ]}
    >
      <Avatar
        initials={member.initials}
        backgroundColor={member.avatarBg}
        color={member.avatarColor}
        size={44}
        showActiveDot
        isActive={member.status === 'active'}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pin: {
    position: 'absolute',
    zIndex: 10,
  },
});
