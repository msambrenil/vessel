import { describe, it, expect } from "vitest";
import {
  TRANSLATIONS,
  getTranslations,
  pickLang,
} from "@/lib/i18n/translations";
import {
  formatDiaryDateDisplay,
  formatLocaleTime24h,
} from "@/lib/calendar/dateLocale";

function collectLeafKeyPaths(obj: Record<string, unknown>, prefix = ""): string[] {
  const keys: string[] = [];
  for (const key of Object.keys(obj).sort()) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    const val = obj[key];
    if (val && typeof val === "object" && !Array.isArray(val)) {
      keys.push(...collectLeafKeyPaths(val as Record<string, unknown>, fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  return keys;
}

describe("Portuguese (pt-BR) i18n Support", () => {
  it("mantiene paridad exacta de claves entre TRANSLATIONS.es y TRANSLATIONS.pt", () => {
    const esKeys = collectLeafKeyPaths(
      TRANSLATIONS.es as unknown as Record<string, unknown>
    );
    const ptKeys = collectLeafKeyPaths(
      TRANSLATIONS.pt as unknown as Record<string, unknown>
    );
    expect(ptKeys).toEqual(esKeys);
  });

  it("getTranslations('pt') devuelve TRANSLATIONS.pt y pickLang selecciona portugués", () => {
    expect(getTranslations("pt")).toBe(TRANSLATIONS.pt);
    expect(pickLang("pt", "Español", "English", "Português")).toBe("Português");
    expect(pickLang("es", "Español", "English", "Português")).toBe("Español");
    expect(pickLang("en", "Español", "English", "Português")).toBe("English");
  });

  it("dateLocale formatea fechas y horas de forma limpia para 'pt'", () => {
    const formattedDate = formatDiaryDateDisplay("2026-11-30", "pt");
    expect(formattedDate).toBeTruthy();
    expect(formattedDate.length).toBeGreaterThan(2);

    expect(formatLocaleTime24h("21:45", "pt")).toBe("21:45");
  });
});
