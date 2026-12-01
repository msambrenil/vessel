"use client";

import type { SupportedLanguage } from "@/types/vessel";
import { ES_TRANSLATIONS } from "./locales/es";
import { EN_TRANSLATIONS } from "./locales/en";
import { PT_TRANSLATIONS } from "./locales/pt";
import { registerLoadedLocale } from "./loader";
import { formatDistance } from "./formatters";
import type { TranslationType } from "./types";

export { pickLang } from "./localize";
export { formatDistance };
export type { TranslationType };

registerLoadedLocale("en", EN_TRANSLATIONS);
registerLoadedLocale("pt", PT_TRANSLATIONS);

export const TRANSLATIONS: Record<SupportedLanguage, TranslationType> = {
  es: ES_TRANSLATIONS,
  en: EN_TRANSLATIONS,
  pt: PT_TRANSLATIONS,
};

export function getTranslations(lang: SupportedLanguage): TranslationType {
  return TRANSLATIONS[lang] || TRANSLATIONS.es;
}
