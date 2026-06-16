import { create } from 'zustand';

import type { DurationId } from '@/features/map/data/mockData';
import { DURATION_OPTIONS } from '@/features/map/data/mockData';

type SharingState = {
  isSharing: boolean;
  groupName: string;
  durationId: DurationId;
  endsAt: Date;
  chipTimerLabel: string;
  timerHoursLeft: string;
  timerLabel: string;
  expiresAtLabel: string;
  ringProgress: number;
  setDuration: (id: DurationId) => void;
  startSharing: (groupName: string, durationId?: DurationId) => void;
  stopSharing: () => void;
  tickTimer: () => void;
  minutesRemaining: number;
  showExpiryWarning: boolean;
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
    return { hours: `${hours}:${minutes.toString().padStart(2, '0')}`, label: 'hours left' };
  }
  return { hours: `${minutes}`, label: 'minutes left' };
};

const computeEndsAt = (durationId: DurationId): Date => {
  const option = DURATION_OPTIONS.find((d) => d.id === durationId) ?? DURATION_OPTIONS[2];
  return new Date(Date.now() + option.minutes * 60_000);
};

const initialEndsAt = computeEndsAt('1h');

const deriveTimerState = (endsAt: Date, durationId: DurationId) => {
  const now = Date.now();
  const remaining = Math.max(0, endsAt.getTime() - now);
  const option = DURATION_OPTIONS.find((d) => d.id === durationId) ?? DURATION_OPTIONS[2];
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
    showExpiryWarning:
      remaining > 0 && remaining <= 5 * 60_000 && remaining > 0,
  };
};

let expiryWarningDismissed = false;

export const useSharingStore = create<SharingState>((set, get) => ({
  isSharing: true,
  groupName: 'Weekend Crew',
  durationId: '1h',
  endsAt: initialEndsAt,
  ...deriveTimerState(initialEndsAt, '1h'),
  showExpiryWarning: false,
  dismissExpiryWarning: () => {
    expiryWarningDismissed = true;
    set({ showExpiryWarning: false });
  },
  setDuration: (id) => {
    const endsAt = computeEndsAt(id);
    set({ durationId: id, endsAt, ...deriveTimerState(endsAt, id) });
  },
  startSharing: (groupName, durationId = '1h') => {
    expiryWarningDismissed = false;
    const endsAt = computeEndsAt(durationId);
    set({
      isSharing: true,
      groupName,
      durationId,
      endsAt,
      ...deriveTimerState(endsAt, durationId),
    });
  },
  stopSharing: () => set({ isSharing: false }),
  tickTimer: () => {
    const { endsAt, durationId, isSharing } = get();
    const next = deriveTimerState(endsAt, durationId);
    if (isSharing && next.minutesRemaining === 0) {
      set({ isSharing: false, ...next, showExpiryWarning: false });
      return;
    }
    set({
      ...next,
      showExpiryWarning:
        !expiryWarningDismissed && isSharing && next.showExpiryWarning,
    });
  },
}));
