import { useEffect } from 'react';

import { realtimeClient } from '@/core/realtime/realtimeClient';
import { useSessionStore } from '@/core/session/sessionStore';
import { useChatStore } from '@/features/chat/store/chatStore';
import { useGroupsListStore } from '@/features/groups/store/groupsListStore';
import { useSharingStore } from '@/features/sharing/store/sharingStore';

export function useRealtimeSync(): void {
  const accessToken = useSessionStore((s) => s.accessToken);
  const groups = useGroupsListStore((s) => s.groups);
  const updateMemberLocation = useGroupsListStore((s) => s.updateMemberLocation);
  const fetchMembers = useGroupsListStore((s) => s.fetchMembers);
  const fetchActivity = useGroupsListStore((s) => s.fetchActivity);
  const syncActiveSession = useSharingStore((s) => s.syncActiveSession);
  const receiveMessage = useChatStore((s) => s.receiveMessage);
  const applyTyping = useChatStore((s) => s.applyTyping);
  const applyReadReceipt = useChatStore((s) => s.applyReadReceipt);
  const fetchUnreadCounts = useChatStore((s) => s.fetchUnreadCounts);

  useEffect(() => {
    realtimeClient.setHandlers({
      memberLocation: ({ groupId, memberId, location }) => {
        updateMemberLocation(groupId, memberId, location);
      },
      sharingStarted: ({ groupId }) => {
        void fetchMembers(groupId);
        void fetchActivity(groupId);
        void syncActiveSession();
      },
      sharingStopped: ({ groupId }) => {
        void fetchMembers(groupId);
        void fetchActivity(groupId);
        void syncActiveSession();
      },
      chatMessage: (message) => receiveMessage(message),
      chatTyping: (event) => applyTyping(event),
      chatRead: (event) => applyReadReceipt(event),
    });

    return () => realtimeClient.setHandlers({});
  }, [
    updateMemberLocation,
    fetchMembers,
    fetchActivity,
    syncActiveSession,
    receiveMessage,
    applyTyping,
    applyReadReceipt,
  ]);

  useEffect(() => {
    if (!accessToken) return;
    void fetchUnreadCounts();
  }, [accessToken, groups, fetchUnreadCounts]);

  useEffect(() => {
    if (!accessToken) {
      realtimeClient.disconnect();
      return;
    }

    realtimeClient.connect(accessToken);
    return () => realtimeClient.disconnect();
  }, [accessToken]);

  useEffect(() => {
    if (!accessToken) return;

    const groupIds = groups.map((group) => group.id);
    for (const groupId of groupIds) {
      realtimeClient.joinGroup(groupId);
    }

    return () => {
      for (const groupId of groupIds) {
        realtimeClient.leaveGroup(groupId);
      }
    };
  }, [accessToken, groups]);
}
