import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { useDeviceLocation } from '@/core/hooks/useDeviceLocation';
import { realtimeClient } from '@/core/realtime/realtimeClient';
import { useSessionStore } from '@/core/session/sessionStore';
import { colors, radii, spacing } from '@/core/theme';
import { MessageBubble } from '@/features/chat/components/MessageBubble';
import { useChatStore, type ChatMessage } from '@/features/chat/store/chatStore';
import { useGroupsListStore } from '@/features/groups/store/groupsListStore';
import type { RootStackParamList } from '@/navigation/types';
import { LocationPinIcon } from '@/shared/components/icons/LocationPinIcon';
import { Text } from '@/shared/components/ui/Text';
import { TopNav } from '@/shared/components/ui/TopNav';
import { SafeScreen } from '@/shared/layouts/SafeScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'GroupChat'>;

export function GroupChatScreen({ navigation, route }: Props) {
  const { groupId } = route.params;
  const myId = useSessionStore((s) => s.user?.id);
  const group = useGroupsListStore((s) => s.groups.find((g) => g.id === groupId));

  const messages = useChatStore((s) => s.messagesByGroup[groupId]);
  const readState = useChatStore((s) => s.readStateByGroup[groupId]);
  const typingUserIds = useChatStore((s) => s.typingByGroup[groupId]);
  const loading = useChatStore((s) => s.loadingByGroup[groupId]);
  const setActiveGroup = useChatStore((s) => s.setActiveGroup);
  const loadHistory = useChatStore((s) => s.loadHistory);
  const loadOlder = useChatStore((s) => s.loadOlder);
  const sendText = useChatStore((s) => s.sendText);
  const sendLocation = useChatStore((s) => s.sendLocation);
  const retryMessage = useChatStore((s) => s.retryMessage);

  const { coords } = useDeviceLocation();
  const [draft, setDraft] = useState('');
  const typingSentAt = useRef(0);
  const typingStopTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setActiveGroup(groupId);
    void loadHistory(groupId);
    return () => setActiveGroup(null);
  }, [groupId, setActiveGroup, loadHistory]);

  const lastReadByOthers = useMemo(() => {
    if (!readState) return 0;
    let latest = 0;
    for (const [userId, lastReadAt] of Object.entries(readState)) {
      if (userId === myId || !lastReadAt) continue;
      latest = Math.max(latest, new Date(lastReadAt).getTime());
    }
    return latest;
  }, [readState, myId]);

  const myLastMessageId = useMemo(() => {
    if (!messages) return null;
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      const candidate = messages[i];
      if (!candidate) continue;
      if (candidate.sender?.id === myId && !candidate.pending) {
        return candidate.id;
      }
    }
    return null;
  }, [messages, myId]);

  const ordered = useMemo(
    () => (messages ? [...messages].reverse() : []),
    [messages],
  );

  const handleChangeText = useCallback(
    (text: string) => {
      setDraft(text);
      const now = Date.now();
      if (now - typingSentAt.current > 2000) {
        typingSentAt.current = now;
        realtimeClient.sendTyping(groupId, true);
      }
      if (typingStopTimer.current) clearTimeout(typingStopTimer.current);
      typingStopTimer.current = setTimeout(() => {
        realtimeClient.sendTyping(groupId, false);
        typingSentAt.current = 0;
      }, 2500);
    },
    [groupId],
  );

  const handleSend = useCallback(() => {
    const body = draft.trim();
    if (!body) return;
    setDraft('');
    if (typingStopTimer.current) clearTimeout(typingStopTimer.current);
    realtimeClient.sendTyping(groupId, false);
    typingSentAt.current = 0;
    void sendText(groupId, body);
  }, [draft, groupId, sendText]);

  const handleShareLocation = useCallback(() => {
    if (!coords) return;
    void sendLocation(
      groupId,
      coords.latitude,
      coords.longitude,
      'My current location',
    );
  }, [coords, groupId, sendLocation]);

  const renderItem = useCallback(
    ({ item, index }: { item: ChatMessage; index: number }) => {
      const isMine = item.sender?.id === myId;
      const olderNeighbor = ordered[index + 1];
      const showSender =
        !isMine &&
        item.type !== 'system' &&
        olderNeighbor?.sender?.id !== item.sender?.id;
      const showReadReceipt =
        isMine &&
        item.id === myLastMessageId &&
        lastReadByOthers >= new Date(item.createdAt).getTime();

      return (
        <MessageBubble
          message={item}
          isMine={isMine}
          showSender={showSender}
          showReadReceipt={showReadReceipt}
          onRetry={() => void retryMessage(groupId, item.id)}
          onPressLocation={() => navigation.navigate('Map')}
        />
      );
    },
    [
      myId,
      ordered,
      myLastMessageId,
      lastReadByOthers,
      retryMessage,
      groupId,
      navigation,
    ],
  );

  const typingLabel = useMemo(() => {
    if (!typingUserIds || typingUserIds.length === 0) return null;
    if (typingUserIds.length === 1) return 'Someone is typing…';
    return `${typingUserIds.length} people are typing…`;
  }, [typingUserIds]);

  return (
    <SafeScreen style={styles.screen} edges={['top', 'bottom']}>
      <TopNav
        title={group?.name ?? 'Chat'}
        titleEmoji={group?.emoji}
        leftLabel="← Back"
        onLeftPress={() => navigation.goBack()}
        rightLabel="Details"
        onRightPress={() => navigation.navigate('GroupDetail', { groupId })}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        {ordered.length === 0 && !loading ? (
          <View style={styles.empty}>
            <Text variant="body" color="muted" style={styles.emptyText}>
              No messages yet. Say hello to your group.
            </Text>
          </View>
        ) : (
          <FlatList
            data={ordered}
            inverted
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
            onEndReached={() => void loadOlder(groupId)}
            onEndReachedThreshold={0.3}
            keyboardShouldPersistTaps="handled"
          />
        )}

        {typingLabel ? (
          <Text variant="caption" color="muted" style={styles.typing}>
            {typingLabel}
          </Text>
        ) : null}

        <View style={styles.composer}>
          <Pressable
            onPress={handleShareLocation}
            disabled={!coords}
            style={[styles.locationButton, !coords && styles.disabled]}
            hitSlop={6}
          >
            <LocationPinIcon size={18} color={colors.teal} />
          </Pressable>
          <TextInput
            style={styles.input}
            value={draft}
            onChangeText={handleChangeText}
            placeholder="Message"
            placeholderTextColor={colors.textMuted}
            multiline
          />
          <Pressable
            onPress={handleSend}
            disabled={!draft.trim()}
            style={[styles.sendButton, !draft.trim() && styles.disabled]}
          >
            <Text variant="bodyMedium" color="inverse">
              Send
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.background },
  flex: { flex: 1 },
  listContent: { paddingVertical: spacing.md },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { textAlign: 'center', paddingHorizontal: spacing.xl },
  typing: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 4,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  locationButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 120,
    paddingHorizontal: spacing.md,
    paddingTop: Platform.OS === 'ios' ? 10 : 6,
    paddingBottom: Platform.OS === 'ios' ? 10 : 6,
    backgroundColor: colors.muted,
    borderRadius: radii.input,
    color: colors.text,
    fontSize: 15,
  },
  sendButton: {
    height: 40,
    paddingHorizontal: spacing.md,
    borderRadius: radii.button,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.4 },
});
