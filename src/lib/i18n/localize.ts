import type { SupportedLanguage } from "@/types/vessel";

/**
 * Picks a localized value across VESSEL's 3 supported client languages:
 * Spanish (Rioplatense `es`), English (`en`), and Brazilian Portuguese (`pt`).
 */
export function pickLang<T>(
  language: SupportedLanguage | string | undefined,
  es: T,
  en: T,
  pt: T
): T {
  if (language === "pt") return pt;
  if (language === "en") return en;
  return es;
}
