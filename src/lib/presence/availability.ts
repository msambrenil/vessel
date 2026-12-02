import type { SignalTimeframe, SupportedLanguage, UserSignal, VesselProfile } from "@/types/vessel";
import { pickLang } from "@/lib/i18n/localize";

export type UnifiedPresenceState = "now" | "today" | "quiet";

type PresenceProfileSlice = Partial<Pick<VesselProfile, "onTheClock" | "bodyState">>;
type PresenceSignalSlice = Pick<UserSignal, "isActive" | "timeframe" | "expiresAt"> | null;

function parseExpiryMs(expiresAt?: string | number | null): number | null {
  if (expiresAt === undefined || expiresAt === null) return null;
  if (typeof expiresAt === "number") return Number.isFinite(expiresAt) ? expiresAt : null;
  const ts = new Date(expiresAt).getTime();
  return Number.isNaN(ts) ? null : ts;
}

function isUnexpired(expiresAt?: string | number | null): boolean {
  const ts = parseExpiryMs(expiresAt);
  return ts === null || ts > Date.now();
}

/**
 * Unifica `onTheClock` + `Signal` ("now_30m") en una única fuente de verdad
 * para saber si un perfil está disponible para encontrarse en este momento.
 */
export function isProfileAvailableNow(
  profile: PresenceProfileSlice,
  activeSignal?: PresenceSignalSlice
): boolean {
  if (
    activeSignal?.isActive &&
    activeSignal.timeframe === "now_30m" &&
    isUnexpired(activeSignal.expiresAt)
  ) {
    return true;
  }

  if (profile.onTheClock?.isActive && isUnexpired(profile.onTheClock.expiresAt)) {
    return true;
  }

  return false;
}

/**
 * Determina si el perfil tiene presencia activa en el radar vivo (ya sea "Ahora" o "Hoy").
 */
export function isProfileLiveInTide(
  profile: PresenceProfileSlice,
  activeSignal?: PresenceSignalSlice
): boolean {
  if (isProfileAvailableNow(profile, activeSignal)) {
    return true;
  }
  return Boolean(activeSignal?.isActive && isUnexpired(activeSignal.expiresAt));
}

/**
 * Calcula los minutos restantes de disponibilidad inmediata desde la señal activa
 * o desde el estado legacy `onTheClock`.
 */
export function getAvailableNowRemainingMinutes(
  profile: PresenceProfileSlice,
  activeSignal?: PresenceSignalSlice
): number | null {
  if (
    activeSignal?.isActive &&
    activeSignal.timeframe === "now_30m" &&
    isUnexpired(activeSignal.expiresAt)
  ) {
    const expiryMs = parseExpiryMs(activeSignal.expiresAt);
    if (expiryMs !== null) {
      return Math.max(1, Math.floor((expiryMs - Date.now()) / 60000));
    }
    return 30;
  }

  if (profile.onTheClock?.isActive && isUnexpired(profile.onTheClock.expiresAt)) {
    const expiryMs = parseExpiryMs(profile.onTheClock.expiresAt);
    if (expiryMs !== null) {
      const diff = Math.floor((expiryMs - Date.now()) / 60000);
      return diff > 0 ? diff : profile.onTheClock.durationMinutes || 60;
    }
    return profile.onTheClock.durationMinutes || 60;
  }

  return null;
}

/**
 * Resume la disponibilidad de un perfil en 3 estados comprensibles:
 * - "now": disponible ahora mismo (Listo ya / señal 30m)
 * - "today": abierto hoy (bodyState "open" o señal abierta)
 * - "quiet": modo tranqui u ocupado
 */
export function getUnifiedPresence(
  profile: PresenceProfileSlice,
  activeSignal?: PresenceSignalSlice
): UnifiedPresenceState {
  if (isProfileAvailableNow(profile, activeSignal)) {
    return "now";
  }
  if (
    profile.bodyState === "open" ||
    (activeSignal?.isActive && isUnexpired(activeSignal.expiresAt))
  ) {
    return "today";
  }
  return "quiet";
}

/**
 * Etiqueta humana y amigable para señales activas no inmediatas en tarjetas del radar,
 * alineada 1-a-1 con los plazos de SignalCreatorSheet ("En un rato", "Esta noche", etc.).
 */
export function getActiveSignalPillLabel(
  timeframe?: SignalTimeframe | null,
  language: SupportedLanguage = "es"
): string {
  switch (timeframe) {
    case "later_2h":
      return pickLang(language, "En un rato", "Soon", "Logo mais");
    case "tonight":
      return pickLang(language, "Esta noche", "Tonight", "Hoje à noite");
    case "weekend":
      return pickLang(language, "Este finde", "Weekend", "No finde");
    default:
      return pickLang(language, "Hoy", "Today", "Hoje");
  }
}
