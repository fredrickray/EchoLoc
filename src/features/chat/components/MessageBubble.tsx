import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '@/core/theme';
import type { ChatMessage } from '@/features/chat/store/chatStore';
import { LocationPinIcon } from '@/shared/components/icons/LocationPinIcon';
import { Avatar } from '@/shared/components/ui/Avatar';
import { Text } from '@/shared/components/ui/Text';

type Props = {
  message: ChatMessage;
  isMine: boolean;
  showSender: boolean;
  showReadReceipt: boolean;
  onRetry?: () => void;
  onPressLocation?: () => void;
};

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function MessageBubble({
  message,
  isMine,
  showSender,
  showReadReceipt,
  onRetry,
  onPressLocation,
}: Props) {
  if (message.type === 'system') {
    return (
      <View style={styles.systemRow}>
        <Text variant="caption" color="muted" style={styles.systemText}>
          {message.body}
        </Text>
      </View>
    );
  }

  const isLocation = message.type === 'location';

  return (
    <View style={[styles.row, isMine ? styles.rowMine : styles.rowOther]}>
      {!isMine && message.sender ? (
        <Avatar
          initials={message.sender.initials}
          backgroundColor={message.sender.avatarBg}
          color={message.sender.avatarColor}
          size={28}
          style={styles.avatar}
        />
      ) : null}

      <View style={styles.bubbleWrap}>
        {showSender && !isMine && message.sender ? (
          <Text variant="label" color="muted" style={styles.senderName}>
            {message.sender.name}
          </Text>
        ) : null}

        <Pressable
          disabled={!isLocation}
          onPress={onPressLocation}
          style={[
            styles.bubble,
            isMine ? styles.bubbleMine : styles.bubbleOther,
            message.failed && styles.bubbleFailed,
          ]}
        >
          {isLocation ? (
            <View style={styles.locationRow}>
              <LocationPinIcon
                size={16}
                color={isMine ? '#FFFFFF' : colors.teal}
              />
              <Text
                variant="bodyMedium"
                color={isMine ? 'inverse' : 'default'}
              >
                {message.locationLabel ?? 'Shared a location'}
              </Text>
            </View>
          ) : (
            <Text variant="body" color={isMine ? 'inverse' : 'default'}>
              {message.body}
            </Text>
          )}
        </Pressable>

        <View style={[styles.meta, isMine ? styles.metaMine : undefined]}>
          {message.pending ? (
            <Text variant="caption" color="muted">
              Sending…
            </Text>
          ) : message.failed ? (
            <Pressable onPress={onRetry} hitSlop={6}>
              <Text variant="caption" color="danger">
                Failed · Tap to retry
              </Text>
            </Pressable>
          ) : (
            <Text variant="caption" color="muted">
              {formatTime(message.createdAt)}
              {isMine && showReadReceipt ? ' · Read' : ''}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginVertical: 4,
    paddingHorizontal: spacing.md,
    gap: 6,
  },
  rowMine: { justifyContent: 'flex-end' },
  rowOther: { justifyContent: 'flex-start' },
  avatar: { marginBottom: 16 },
  bubbleWrap: { maxWidth: '78%' },
  senderName: { marginBottom: 2, marginLeft: spacing.sm },
  bubble: {
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderRadius: radii.md,
  },
  bubbleMine: {
    backgroundColor: colors.teal,
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: 4,
  },
  bubbleFailed: {
    opacity: 0.7,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  meta: {
    marginTop: 2,
    marginHorizontal: spacing.sm,
  },
  metaMine: { alignItems: 'flex-end' },
  systemRow: {
    alignItems: 'center',
    marginVertical: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  systemText: { textAlign: 'center' },
});
