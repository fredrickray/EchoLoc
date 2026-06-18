import { useEffect } from 'react';

import { useGroupsListStore } from '@/features/groups/store/groupsListStore';
import { useInviteStore } from '@/features/invites/store/inviteStore';
import { useProfileStore } from '@/features/profile/store/profileStore';
import { useSharingStore } from '@/features/sharing/store/sharingStore';
import { useSessionStore } from '@/core/session/sessionStore';

export function useAppDataSync() {
  const accessToken = useSessionStore((s) => s.accessToken);
  const fetchGroups = useGroupsListStore((s) => s.fetchGroups);
  const selectedGroupId = useGroupsListStore((s) => s.selectedGroupId);
  const fetchMembers = useGroupsListStore((s) => s.fetchMembers);
  const fetchActivity = useGroupsListStore((s) => s.fetchActivity);
  const syncActiveSession = useSharingStore((s) => s.syncActiveSession);
  const sharingGroupId = useSharingStore((s) => s.groupId);
  const fetchPending = useInviteStore((s) => s.fetchPending);
  const fetchProfile = useProfileStore((s) => s.fetchProfile);

  useEffect(() => {
    if (!accessToken) return;

    void (async () => {
      await Promise.all([
        fetchGroups(),
        syncActiveSession(),
        fetchPending(),
        fetchProfile(),
      ]);
    })();
  }, [
    accessToken,
    fetchGroups,
    syncActiveSession,
    fetchPending,
    fetchProfile,
  ]);

  useEffect(() => {
    const groupId = sharingGroupId ?? selectedGroupId;
    if (!accessToken || !groupId) return;

    void fetchMembers(groupId);
    void fetchActivity(groupId);
  }, [accessToken, selectedGroupId, sharingGroupId, fetchMembers, fetchActivity]);
}
