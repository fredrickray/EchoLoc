import type { GroupMember } from '@/core/types/member';

export const DEFAULT_GROUP_NAME = 'Weekend Crew';
export const DEFAULT_GROUP_EMOJI = '🏖️';
export const INVITE_CODE = 'ECH-4829';

export const MOCK_MEMBERS: GroupMember[] = [
  {
    id: 'sara',
    name: 'Sara Lin',
    handle: '@saralin',
    initials: 'SL',
    avatarBg: '#FFE4E4',
    avatarColor: '#E11D48',
    status: 'active',
    locationLabel: 'Near Market St',
    lastSeen: '2 min ago',
    timeRemaining: '45m left',
    mapPosition: { top: 300, left: 155 },
    canSeeMe: true,
  },
  {
    id: 'mike',
    name: 'Mike K.',
    handle: '@mikek92',
    initials: 'MK',
    avatarBg: '#E0F2FE',
    avatarColor: '#0369A1',
    status: 'active',
    locationLabel: 'Near Union Square',
    lastSeen: '5 min ago',
    timeRemaining: '1h 12m',
    mapPosition: { top: 220, left: 250 },
    canSeeMe: true,
  },
  {
    id: 'priya',
    name: 'Priya R.',
    handle: '@priyar',
    initials: 'PR',
    avatarBg: '#F0FDF4',
    avatarColor: '#15803D',
    status: 'inactive',
    lastSeen: '14 min ago',
    mapPosition: { top: 380, left: 90 },
    canSeeMe: false,
  },
];

export const DURATION_OPTIONS = [
  { id: '15m', label: '15m', subtitle: 'Quick share', minutes: 15 },
  { id: '30m', label: '30m', subtitle: 'Half hour', minutes: 30 },
  { id: '1h', label: '1h', subtitle: 'Standard', minutes: 60 },
  { id: '2h', label: '2h', subtitle: 'Extended', minutes: 120 },
  { id: '4h', label: '4h', subtitle: 'Long session', minutes: 240 },
  { id: '8h', label: '8h', subtitle: 'Max duration', minutes: 480 },
] as const;

export type DurationId = (typeof DURATION_OPTIONS)[number]['id'];

export const GROUP_EMOJIS = [
  '🏖️',
  '🎉',
  '🎵',
  '⚽',
  '🍕',
  '🏕️',
  '🚀',
  '🎭',
  '📍',
  '🌇',
] as const;
