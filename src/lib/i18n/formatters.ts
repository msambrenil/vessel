import type { SupportedLanguage, UnitSystem } from "@/types/vessel";
import type {
  LocaleTag,
  TranslationKey,
  TranslationParams,
  TranslationType,
} from "./types";

export function getBcp47Locale(lang: SupportedLanguage): LocaleTag {
  if (lang === "pt") return "pt-BR";
  if (lang === "en") return "en-US";
  return "es-AR";
}

export function detectBrowserLanguage(): SupportedLanguage {
  if (typeof navigator === "undefined") return "es";
  const candidates =
    Array.isArray(navigator.languages) && navigator.languages.length > 0
      ? navigator.languages
      : [navigator.language];

  for (const raw of candidates) {
    if (!raw || typeof raw !== "string") continue;
    const normalized = raw.toLowerCase();
    if (normalized.startsWith("pt")) return "pt";
    if (normalized.startsWith("en")) return "en";
    if (normalized.startsWith("es")) return "es";
  }
  return "es";
}

export function interpolate(
  template: string,
  params?: TranslationParams
): string {
  if (!params) return template;
  return template.replace(
    /\{\{?\s*([a-zA-Z0-9_]+)\s*\}?\}/g,
    (match, key: string) =>
      Object.prototype.hasOwnProperty.call(params, key)
        ? String(params[key])
        : match
  );
}

export function resolveTranslationKey(
  dict: TranslationType,
  key: TranslationKey,
  params?: TranslationParams
): string {
  const segments = (key as string).split(".");
  let current: unknown = dict;

  for (const segment of segments) {
    if (current && typeof current === "object" && segment in current) {
      current = (current as Record<string, unknown>)[segment];
    } else {
      return key;
    }
  }

  if (typeof current !== "string") {
    return key;
  }

  return interpolate(current, params);
}

export function formatPlural(
  lang: SupportedLanguage,
  count: number,
  forms: Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }
): string {
  const rule = new Intl.PluralRules(getBcp47Locale(lang)).select(count);
  const template = forms[rule] ?? forms.other;
  return interpolate(template, { count });
}

export function formatDistance(
  meters: number,
  unitSystem: UnitSystem = "metric"
): string {
  if (unitSystem === "imperial") {
    const feet = Math.round(meters * 3.28084);
    if (feet < 1000) {
      return `${feet} ft`;
    }
    const miles = (meters * 0.000621371).toFixed(1);
    return `${miles} mi`;
  }

  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
}

export function formatLocalizedDistance(
  meters: number,
  unitSystem: UnitSystem,
  lang: SupportedLanguage
): string {
  const locale = getBcp47Locale(lang);

  if (unitSystem === "imperial") {
    const feet = Math.round(meters * 3.28084);
    if (feet < 1000) {
      return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(feet)} ft`;
    }
    const miles = meters * 0.000621371;
    return `${new Intl.NumberFormat(locale, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }).format(miles)} mi`;
  }

  if (meters < 1000) {
    return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(Math.round(meters))} m`;
  }
  return `${new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(meters / 1000)} km`;
}

export function formatLocalizedTime(
  date: Date | number,
  lang: SupportedLanguage
): string {
  const d = date instanceof Date ? date : new Date(date);
  return new Intl.DateTimeFormat(getBcp47Locale(lang), {
    hour: "2-digit",
    minute: "2-digit",
    hour12: lang === "en",
  }).format(d);
}

export function formatLocalizedDate(
  date: Date | number,
  lang: SupportedLanguage,
  options?: Intl.DateTimeFormatOptions
): string {
  const d = date instanceof Date ? date : new Date(date);
  return new Intl.DateTimeFormat(
    getBcp47Locale(lang),
    options ?? { day: "2-digit", month: "short", year: "numeric" }
  ).format(d);
}

export function formatRelativeTime(
  value: number,
  unit: Intl.RelativeTimeFormatUnit,
  lang: SupportedLanguage
): string {
  return new Intl.RelativeTimeFormat(getBcp47Locale(lang), {
    numeric: "auto",
  }).format(value, unit);
}

export function formatTodayWithTime(
  date: Date | number,
  lang: SupportedLanguage
): string {
  const todayWord = formatRelativeTime(0, "day", lang);
  const capitalized =
    todayWord.charAt(0).toUpperCase() + todayWord.slice(1);
  return `${capitalized} ${formatLocalizedTime(date, lang)}`;
}
