import { SupportedLanguage } from "@/types/vessel";
import { pickLang } from "@/lib/i18n/localize";
import { getBcp47Locale, getCachedTranslations } from "@/lib/i18n";

/**
 * VESSEL — Utilidades de Localización Temporal y Zona Horaria Local (UTC-3 / ART)
 * Erradica el bug de desfase horario de `toISOString().split("T")[0]` que adelantaba
 * la fecha al día siguiente después de las 21:00 hs en Argentina.
 * Cero dependencias externas npm: utiliza API nativa Date e Intl.DateTimeFormat.
 */

export function getLocalTodayIso(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getLocalDaysOffsetIso(
  daysOffset: number,
  baseDate: Date = new Date()
): string {
  const copy = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate()
  );
  copy.setDate(copy.getDate() + daysOffset);
  return getLocalTodayIso(copy);
}

export function parseLocalIsoDate(isoDateStr: string): Date | null {
  if (!isoDateStr || typeof isoDateStr !== "string") return null;
  const parts = isoDateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => isNaN(n))) return null;
  const [year, month, day] = parts;
  const d = new Date(year, month - 1, day, 0, 0, 0, 0);
  return isNaN(d.getTime()) ? null : d;
}

export function formatDiaryDateDisplay(
  isoDateStr: string,
  language: SupportedLanguage = "es"
): string {
  const dateObj = parseLocalIsoDate(isoDateStr);
  if (!dateObj) return isoDateStr;

  try {
    const formatted = new Intl.DateTimeFormat(getBcp47Locale(language), {
      weekday: "short",
      day: "numeric",
      month: "short",
    }).format(dateObj);

    const clean = formatted.replace(/\./g, "");
    return clean.charAt(0).toUpperCase() + clean.slice(1);
  } catch {
    return isoDateStr;
  }
}

export function getDaysUntilDate(
  targetIsoDateStr: string,
  baseDate: Date = new Date()
): number {
  const target = parseLocalIsoDate(targetIsoDateStr);
  if (!target) return 0;
  const today = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate(),
    0,
    0,
    0,
    0
  );
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function formatLocaleTime24h(
  rawTimestamp?: string | number,
  language: SupportedLanguage = "es"
): string | null {
  if (!rawTimestamp) return null;

  const is24hLocale = language === "es" || language === "pt";

  if (typeof rawTimestamp === "string") {
    const trimmed = rawTimestamp.trim();
    if (!trimmed) return null;

    if (
      trimmed.toLowerCase() === "ahora" ||
      trimmed.toLowerCase() === "agora" ||
      trimmed.toLowerCase() === "now"
    ) {
      return pickLang(language, "Ahora", "Now", "Agora");
    }

    const timeMatch = trimmed.match(/^(\d{1,2}):(\d{2})(?:\s*([AaPp][Mm]))?$/);
    if (timeMatch) {
      let hours = parseInt(timeMatch[1], 10);
      const minutes = timeMatch[2];
      const meridiem = timeMatch[3]?.toUpperCase();

      if (meridiem === "PM" && hours < 12) hours += 12;
      if (meridiem === "AM" && hours === 12) hours = 0;

      if (hours >= 0 && hours < 24) {
        if (is24hLocale) {
          return `${String(hours).padStart(2, "0")}:${minutes}`;
        }
        const suffix = hours >= 12 ? "PM" : "AM";
        const h12 = hours % 12 || 12;
        return `${String(h12).padStart(2, "0")}:${minutes} ${suffix}`;
      }
    }
  }

  const d = new Date(rawTimestamp);
  if (isNaN(d.getTime())) return null;

  try {
    return d.toLocaleTimeString(getBcp47Locale(language), {
      hour: "2-digit",
      minute: "2-digit",
      hour12: !is24hLocale,
    });
  } catch {
    return null;
  }
}

export function formatChatInboxDate(
  rawTimestamp?: string | number,
  language: SupportedLanguage = "es"
): string | null {
  if (!rawTimestamp) return null;

  if (typeof rawTimestamp === "number") {
    const d = new Date(rawTimestamp);
    if (!isNaN(d.getTime())) {
      const now = new Date();
      const todayKey = getLocalTodayIso(now);
      const yesterdayKey = getLocalDaysOffsetIso(-1, now);
      const targetKey = getLocalTodayIso(d);
      if (targetKey === todayKey) return formatLocaleTime24h(d.getTime(), language);
      if (targetKey === yesterdayKey) {
        return pickLang(language, "Ayer", "Yesterday", "Ontem");
      }
      try {
        return new Intl.DateTimeFormat(getBcp47Locale(language), {
          day: "numeric",
          month: "short",
        })
          .format(d)
          .replace(/\./g, "");
      } catch {
        return targetKey;
      }
    }
  }

  if (typeof rawTimestamp === "string") {
    const trimmed = rawTimestamp.trim();
    if (!trimmed) return null;
    // Si ya es solo hora HH:mm o palabra corta ("Ahora"), mantener comportamiento actual
    if (!/^\d{1,2}:\d{2}(?:\s*[AaPp][Mm])?$/.test(trimmed)) {
      const d = new Date(trimmed);
      if (!isNaN(d.getTime())) {
        return formatChatInboxDate(d.getTime(), language);
      }
    }
  }

  return formatLocaleTime24h(rawTimestamp, language);
}

export function formatLocalizedPreFlightSummary(
  params: {
    tempo?: string;
    protection?: string;
    dynamics?: string[];
    accessNotes?: string;
  },
  language: SupportedLanguage = "es"
): string {
  const { catalogs } = getCachedTranslations(language);
  const tempoMap = catalogs.encounterTempo as Record<string, string>;
  const protectionMap = catalogs.encounterProtection as Record<string, string>;
  const dynamicsMap = catalogs.encounterDynamics as Record<string, string>;

  const parts: string[] = [];
  if (params.accessNotes?.trim()) {
    parts.push(`${catalogs.encounterLabels.access}: ${params.accessNotes.trim()}`);
  }
  if (params.tempo) {
    const label = tempoMap[params.tempo] || params.tempo;
    parts.push(`${catalogs.encounterLabels.tempo}: ${label}`);
  }
  if (params.protection) {
    const label = protectionMap[params.protection] || params.protection;
    parts.push(`${catalogs.encounterLabels.care}: ${label}`);
  }
  if (params.dynamics && params.dynamics.length > 0) {
    const labels = params.dynamics.map((d) => dynamicsMap[d] || d);
    parts.push(`${catalogs.encounterLabels.practices}: ${labels.join(", ")}`);
  }

  return parts.join(" • ");
}

export function formatBoundaryProtocolLabel(
  protocol?: string,
  language: SupportedLanguage = "es"
): string {
  if (!protocol) return "";
  const { catalogs } = getCachedTranslations(language);
  const protocolMap = catalogs.boundaryProtocols as Record<string, string>;
  return protocolMap[protocol] || protocol;
}

export function formatRelativePulseTime(
  isoString?: string,
  language: SupportedLanguage = "es"
): string {
  if (!isoString) return pickLang(language, "instantes", "moments", "instantes");
  const then = new Date(isoString).getTime();
  if (isNaN(then)) return pickLang(language, "instantes", "moments", "instantes");

  const diffMin = Math.max(1, Math.floor((Date.now() - then) / (1000 * 60)));

  if (language === "pt") {
    if (diffMin < 2) return "um instante";
    if (diffMin < 60) return `${diffMin} min`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours === 1) return "1 h";
    if (diffHours < 24) return `${diffHours} h`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return "1 dia";
    return `${diffDays} dias`;
  }

  if (language === "es") {
    if (diffMin < 2) return "un instante";
    if (diffMin < 60) return `${diffMin} min`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours === 1) return "1 h";
    if (diffHours < 24) return `${diffHours} h`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return "1 día";
    return `${diffDays} días`;
  }

  if (diffMin < 2) return "a moment";
  if (diffMin < 60) return `${diffMin}m`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours === 1) return "1h";
  if (diffHours < 24) return `${diffHours}h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return "1d";
  return `${diffDays}d`;
}

export { hasHostingCapability } from "@/lib/geo/mobility";
