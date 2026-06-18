import { create } from 'zustand';

import { sharingApi } from '@/core/api/endpoints/sharing.api';
import type { SharingSessionDto } from '@/core/api/models';
import type { DurationId } from '@/features/map/data/mockData';
import { DURATION_OPTIONS } from '@/features/map/data/mockData';

type SharingState = {
  isSharing: boolean;
  sessionId: string | null;
  groupId: string | null;
  groupName: string;
  durationId: DurationId;
  endsAt: Date;
  chipTimerLabel: string;
  timerHoursLeft: string;
  timerLabel: string;
  expiresAtLabel: string;
  ringProgress: number;
  minutesRemaining: number;
  showExpiryWarning: boolean;
  syncActiveSession: () => Promise<void>;
  setDuration: (id: DurationId) => Promise<void>;
  startSharing: (
    groupId: string,
    groupName: string,
    durationId?: DurationId,
  ) => Promise<void>;
  stopSharing: () => Promise<void>;
  pushLocation: (latitude: number, longitude: number, label?: string) => Promise<void>;
  tickTimer: () => void;
  dismissExpiryWarning: () => void;
};

const formatChipTimer = (ms: number): string => {
  const totalMinutes = Math.max(0, Math.floor(ms / 60_000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
};

const formatTimerDisplay = (ms: number): { hours: string; label: string } => {
  const totalMinutes = Math.max(0, Math.floor(ms / 60_000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) {
    return {
      hours: `${hours}:${minutes.toString().padStart(2, '0')}`,
      label: 'hours left',
    };
  }
  return { hours: `${minutes}`, label: 'minutes left' };
};

const deriveTimerState = (endsAt: Date, durationId: DurationId) => {
  const now = Date.now();
  const remaining = Math.max(0, endsAt.getTime() - now);
  const option =
    DURATION_OPTIONS.find((d) => d.id === durationId) ?? DURATION_OPTIONS[2];
  const total = option.minutes * 60_000;
  const { hours, label } = formatTimerDisplay(remaining);
  const minutesRemaining = Math.max(0, Math.ceil(remaining / 60_000));

  return {
    chipTimerLabel: formatChipTimer(remaining),
    timerHoursLeft: hours,
    timerLabel: label,
    expiresAtLabel: `Expires at ${endsAt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`,
    ringProgress: total > 0 ? remaining / total : 0,
    minutesRemaining,
    showExpiryWarning: remaining > 0 && remaining <= 5 * 60_000,
  };
};

let expiryWarningDismissed = false;

const applySession = (session: SharingSessionDto) => {
  const endsAt = new Date(session.endsAt);
  const durationId = session.durationId as DurationId;
  expiryWarningDismissed = false;

  return {
    isSharing: session.isActive,
    sessionId: session.id,
    groupId: session.groupId,
    groupName: session.groupName,
    durationId,
    endsAt,
    ...deriveTimerState(endsAt, durationId),
    showExpiryWarning: false,
  };
};

const idleState = () => ({
  isSharing: false,
  sessionId: null,
  groupId: null,
  groupName: '',
  durationId: '1h' as DurationId,
  endsAt: new Date(),
  chipTimerLabel: '0m',
  timerHoursLeft: '0',
  timerLabel: 'minutes left',
  expiresAtLabel: '',
  ringProgress: 0,
  minutesRemaining: 0,
  showExpiryWarning: false,
});

export const useSharingStore = create<SharingState>((set, get) => ({
  ...idleState(),

  dismissExpiryWarning: () => {
    expiryWarningDismissed = true;
    set({ showExpiryWarning: false });
  },

  syncActiveSession: async () => {
    const { session } = await sharingApi.active();
    if (session?.isActive) {
      set(applySession(session));
      return;
    }
    set(idleState());
  },

  setDuration: async (id) => {
    const { sessionId } = get();
    if (!sessionId) {
      const endsAt = new Date(
        Date.now() +
          (DURATION_OPTIONS.find((d) => d.id === id)?.minutes ?? 60) * 60_000,
      );
      set({ durationId: id, endsAt, ...deriveTimerState(endsAt, id) });
      return;
    }

    const session = await sharingApi.updateDuration(sessionId, id);
    set(applySession(session));
  },

  startSharing: async (groupId, groupName, durationId = '1h') => {
    const session = await sharingApi.start({ groupId, durationId });
    expiryWarningDismissed = false;
    set(applySession({ ...session, groupName: session.groupName || groupName }));
  },

  stopSharing: async () => {
    const { sessionId } = get();
    if (sessionId) {
      await sharingApi.stop(sessionId);
    } else {
      await sharingApi.stopAll();
    }
    set(idleState());
  },

  pushLocation: async (latitude, longitude, label) => {
    const { sessionId, isSharing } = get();
    if (!sessionId || !isSharing) return;
    await sharingApi.updateLocation(sessionId, { latitude, longitude, label });
  },

  tickTimer: () => {
    const { endsAt, durationId, isSharing } = get();
    const next = deriveTimerState(endsAt, durationId);
    if (isSharing && next.minutesRemaining === 0) {
      set({ ...idleState(), ...next, isSharing: false, showExpiryWarning: false });
      return;
    }
    set({
      ...next,
      showExpiryWarning:
        !expiryWarningDismissed && isSharing && next.showExpiryWarning,
    });
  },
}));
