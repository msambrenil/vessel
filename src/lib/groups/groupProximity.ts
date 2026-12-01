import {
  GROUP_NEARBY_RADIUS_METERS,
  GROUP_VERY_NEARBY_RADIUS_METERS,
  GroupMemberWithProximity,
  VesselProfile,
} from "@/types/vessel";
import {
  calculateHaversineDistance,
  decodeGeohash,
} from "@/lib/geo/GeospatialEngine";

interface ResolveMembersOptions {
  memberIds: string[];
  adminIds?: string[];
  profilesMap: Map<string, VesselProfile>;
  myCoordinates?: { lat: number; lng: number } | null;
  myProfile?: Partial<VesselProfile> & {
    codename?: string;
    avatarUrl?: string;
    isFogMode?: boolean;
    bodyState?: "open" | "occupied" | "dormant";
    role?: string;
    isStealth?: boolean;
  };
  currentUserUid?: string | null;
}

const BODY_STATE_PRIORITY: Record<string, number> = {
  open: 0,
  occupied: 1,
  dormant: 2,
};

/**
 * Resolves group members with privacy-safe S2/Geohash proximity highlighting.
 * Stealth-mode users never leak distance and are excluded from nearby highlights.
 */
export function resolveGroupMembersWithProximity({
  memberIds,
  adminIds = [],
  profilesMap,
  myCoordinates,
  myProfile,
  currentUserUid,
}: ResolveMembersOptions): GroupMemberWithProximity[] {
  const uniqueIds = Array.from(new Set(memberIds.filter(Boolean)));
  const adminSet = new Set(adminIds);

  const resolved: GroupMemberWithProximity[] = uniqueIds.map((memberId) => {
    const isMe =
      memberId === "me" ||
      (Boolean(currentUserUid) && memberId === currentUserUid);
    const isAdmin = adminSet.has(memberId);

    if (isMe) {
      return {
        id: memberId,
        codename: myProfile?.codename || "Vos",
        avatarUrl: myProfile?.avatarUrl,
        isFogMode: Boolean(myProfile?.isFogMode),
        bodyState: myProfile?.bodyState || "open",
        role: myProfile?.role,
        distanceMeters: undefined,
        isNearby: false,
        isVeryNearby: false,
        isAdmin,
        isMe: true,
        isStealthHidden: Boolean(myProfile?.isStealth),
      };
    }

    const profile = profilesMap.get(memberId);
    const isStealthHidden = Boolean(profile?.isStealth);

    let distanceMeters: number | undefined;

    if (profile && !isStealthHidden) {
      if (
        typeof profile.distanceMeters === "number" &&
        Number.isFinite(profile.distanceMeters) &&
        profile.distanceMeters >= 0
      ) {
        distanceMeters = Math.round(profile.distanceMeters);
      } else if (myCoordinates && profile.geohash) {
        const decoded = decodeGeohash(profile.geohash);
        distanceMeters = calculateHaversineDistance(
          myCoordinates.lat,
          myCoordinates.lng,
          decoded.lat,
          decoded.lng
        );
      } else if (
        myCoordinates &&
        profile.coordinates &&
        typeof profile.coordinates.lat === "number" &&
        typeof profile.coordinates.lng === "number"
      ) {
        distanceMeters = calculateHaversineDistance(
          myCoordinates.lat,
          myCoordinates.lng,
          profile.coordinates.lat,
          profile.coordinates.lng
        );
      }
    }

    const isNearby =
      !isStealthHidden &&
      distanceMeters !== undefined &&
      distanceMeters <= GROUP_NEARBY_RADIUS_METERS;

    const isVeryNearby =
      !isStealthHidden &&
      distanceMeters !== undefined &&
      distanceMeters < GROUP_VERY_NEARBY_RADIUS_METERS;

    return {
      id: memberId,
      codename: profile?.codename || `Operador ${memberId.slice(0, 6)}`,
      avatarUrl: profile?.avatarUrl,
      isFogMode: Boolean(profile?.isFogMode),
      bodyState: profile?.bodyState,
      role: profile?.role,
      distanceMeters,
      isNearby,
      isVeryNearby,
      isAdmin,
      isMe: false,
      isStealthHidden,
    };
  });

  return resolved.sort((a, b) => {
    if (a.isNearby !== b.isNearby) return a.isNearby ? -1 : 1;
    if (a.isNearby && b.isNearby) {
      const distA = a.distanceMeters ?? Number.MAX_SAFE_INTEGER;
      const distB = b.distanceMeters ?? Number.MAX_SAFE_INTEGER;
      if (distA !== distB) return distA - distB;
    }

    const stateA = BODY_STATE_PRIORITY[a.bodyState || "dormant"] ?? 3;
    const stateB = BODY_STATE_PRIORITY[b.bodyState || "dormant"] ?? 3;
    if (stateA !== stateB) return stateA - stateB;

    if (a.isAdmin !== b.isAdmin) return a.isAdmin ? -1 : 1;
    if (a.isMe !== b.isMe) return a.isMe ? -1 : 1;

    return a.codename.localeCompare(b.codename);
  });
}
