/**
 * Reglas de Negocio y Cuotas del Plan Free vs Unlimited (REGLAS_DE_NEGOCIO.md)
 * Define cuotas, alcance táctico, ventanas temporales y precios oficiales.
 */
export const FREE_TIER_LIMITS = {
  maxPublicAlbums: 1,
  maxPrivateAlbums: 1,
  maxPhotosPerAlbum: 10,
  maxBioLength: 280,
  canUseVideo: false,
  maxFreeRadarDistanceMeters: 10000,
  maxFreeProfilesInMatrix: 50,
  isGridQuotaEnforced: true,
  freeProFilterPreviewCount: 2,
  maxFreeSavedReplies: 5,
  maxUnlimitedSavedReplies: 20,
  maxFreeFavorites: 10,
  maxSavedFilterPresets: 8,
  weeklyIncludedFlashBoosts: 1,
  weeklyFlashCooldownDays: 7,
  unsendWindowMinutes: 15,
  partyPassDurationHours: 24,
  weekendPassDurationHours: 72,
  signalFlashDurationMinutes: 30,
} as const;

export type FreeTierLimits = typeof FREE_TIER_LIMITS;

export const SUBSCRIPTION_PRICING = {
  monthlyUsd: 9.99,
  annualUsd: 59.99,
  annualMonthlyEquivalentUsd: 4.99,
  partyPassUsd: 1.99,
  weekendPassUsd: 2.99,
  flashBoostUsd: 0.99,
  currency: "USD",
} as const;

const DAY_MS = 24 * 60 * 60 * 1000;

export function isWeeklyFlashAvailable(
  lastClaimedIso: string | null | undefined,
  nowMs: number = Date.now()
): boolean {
  if (!lastClaimedIso) return true;
  const parsed = Date.parse(lastClaimedIso);
  if (Number.isNaN(parsed)) return true;
  const cooldownMs = FREE_TIER_LIMITS.weeklyFlashCooldownDays * DAY_MS;
  return nowMs - parsed >= cooldownMs;
}

export function getWeeklyFlashDaysRemaining(
  lastClaimedIso: string | null | undefined,
  nowMs: number = Date.now()
): number {
  if (!lastClaimedIso) return 0;
  const parsed = Date.parse(lastClaimedIso);
  if (Number.isNaN(parsed)) return 0;
  const cooldownMs = FREE_TIER_LIMITS.weeklyFlashCooldownDays * DAY_MS;
  const remainingMs = cooldownMs - (nowMs - parsed);
  if (remainingMs <= 0) return 0;
  return Math.ceil(remainingMs / DAY_MS);
}

export function isAlbumGrantActive(
  album: {
    sharedWithProfileIds?: string[];
    sharedGrants?: Record<string, { expiresAt: string | null }>;
  },
  profileId: string,
  nowMs: number = Date.now()
): boolean {
  const grant = album.sharedGrants?.[profileId];
  if (grant) {
    if (!grant.expiresAt) return true;
    const expMs = Date.parse(grant.expiresAt);
    return Number.isNaN(expMs) ? true : expMs > nowMs;
  }
  return Boolean(album.sharedWithProfileIds?.includes(profileId));
}

export function canUnsendMessage(
  createdAtIso: string | undefined,
  isUnlimited: boolean,
  nowMs: number = Date.now()
): boolean {
  if (!isUnlimited) return false;
  if (!createdAtIso) return true;
  const createdMs = Date.parse(createdAtIso);
  if (Number.isNaN(createdMs)) return true;
  const windowMs = FREE_TIER_LIMITS.unsendWindowMinutes * 60 * 1000;
  return nowMs - createdMs >= -60000 && nowMs - createdMs <= windowMs;
}

export function isTemporaryPassActive(
  pass: { isActive?: boolean; expiresAt?: string | null } | null | undefined,
  nowMs: number = Date.now()
): boolean {
  if (!pass?.isActive || !pass.expiresAt) return false;
  const expiresMs = Date.parse(pass.expiresAt);
  if (Number.isNaN(expiresMs)) return false;
  return expiresMs > nowMs;
}
