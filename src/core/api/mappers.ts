import type { GroupMemberDto } from '@/core/api/models';
import type { GroupMember } from '@/core/types/member';

const DEFAULT_MAP_POSITION = { top: 350, left: 185 };

export function mapMemberDto(
  dto: GroupMemberDto,
  location?: { latitude: number; longitude: number },
): GroupMember {
  return {
    id: dto.id,
    name: dto.name,
    handle: dto.handle,
    initials: dto.initials,
    avatarBg: dto.avatarBg,
    avatarColor: dto.avatarColor,
    avatarUrl: dto.avatarUrl ?? null,
    status: dto.status,
    locationLabel: dto.locationLabel,
    lastSeen: dto.lastSeen,
    timeRemaining: dto.timeRemaining,
    canSeeMe: dto.canSeeMe,
    mapPosition: DEFAULT_MAP_POSITION,
    latitude: location?.latitude,
    longitude: location?.longitude,
  };
}
