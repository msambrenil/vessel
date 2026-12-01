/**
 * Reglas de Negocio y Cuotas del Plan Free vs Unlimited (REGLAS_DE_NEGOCIO.md)
 * Define las cuotas estrictas de almacenamiento de medios, biografías y privacidad.
 */
export const FREE_TIER_LIMITS = {
  maxPublicAlbums: 1,
  maxPrivateAlbums: 1,
  maxPhotosPerAlbum: 10,
  maxBioLength: 280,
  canUseVideo: false,
  maxFreeRadarDistanceMeters: 10000,
  maxFreeProfilesInMatrix: 99,
  isGridQuotaEnforced: false,
  partyPassDurationHours: 24,
  weekendPassDurationHours: 72,
  signalFlashDurationMinutes: 30,
} as const;

export type FreeTierLimits = typeof FREE_TIER_LIMITS;

export const SUBSCRIPTION_PRICING = {
  monthlyUsd: 14.99,
  currency: "USD",
} as const;
