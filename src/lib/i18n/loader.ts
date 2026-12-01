import type { SupportedLanguage } from "@/types/vessel";
import { ES_TRANSLATIONS } from "./locales/es";
import type { TranslationType } from "./types";

const localeCache: Partial<Record<SupportedLanguage, TranslationType>> = {
  es: ES_TRANSLATIONS,
};

const inFlight = new Map<SupportedLanguage, Promise<TranslationType>>();

export function isLocaleLoaded(lang: SupportedLanguage): boolean {
  return Boolean(localeCache[lang]);
}

export function getCachedTranslations(lang: SupportedLanguage): TranslationType {
  return localeCache[lang] ?? ES_TRANSLATIONS;
}

export function registerLoadedLocale(
  lang: SupportedLanguage,
  dict: TranslationType
): void {
  localeCache[lang] = dict;
}

export function loadLocale(lang: SupportedLanguage): Promise<TranslationType> {
  const cached = localeCache[lang];
  if (cached) {
    return Promise.resolve(cached);
  }

  const pending = inFlight.get(lang);
  if (pending) {
    return pending;
  }

  const promise: Promise<TranslationType> = (async () => {
    try {
      if (lang === "en") {
        const mod = await import("./locales/en");
        localeCache.en = mod.EN_TRANSLATIONS;
        return mod.EN_TRANSLATIONS;
      }
      if (lang === "pt") {
        const mod = await import("./locales/pt");
        localeCache.pt = mod.PT_TRANSLATIONS;
        return mod.PT_TRANSLATIONS;
      }
      return ES_TRANSLATIONS;
    } finally {
      inFlight.delete(lang);
    }
  })();

  inFlight.set(lang, promise);
  return promise;
}

export function preloadLocale(lang: SupportedLanguage): void {
  if (!isLocaleLoaded(lang)) {
    void loadLocale(lang).catch(() => {
      // Non-fatal speculative preload
    });
  }
}
