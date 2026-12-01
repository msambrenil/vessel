import { describe, it, expect } from "vitest";
import {
  TRANSLATIONS,
  getTranslations,
  formatDistance,
} from "@/lib/i18n/translations";
import {
  getKinkLocalizedLabel,
  getYoSoyLocalizedLabel,
} from "@/lib/kinks/kinkAdminService";
import {
  getRoleDisplayLabel,
  getRoleActionMeta,
  ALL_ROLE_TYPES,
} from "@/data/roleActionCatalog";
import { SupportedLanguage } from "@/types/vessel";

function flattenStrings(
  obj: Record<string, any>,
  prefix = ""
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const key of Object.keys(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    const val = obj[key];
    if (val && typeof val === "object" && !Array.isArray(val)) {
      Object.assign(out, flattenStrings(val, path));
    } else if (typeof val === "string") {
      out[path] = val;
    }
  }
  return out;
}

function extractPlaceholders(value: string): string[] {
  const matches = value.match(/\{\{?\s*([a-zA-Z0-9_]+)\s*\}?\}/g) ?? [];
  return Array.from(
    new Set(matches.map((m) => m.replace(/[{}\s]/g, "")))
  ).sort();
}

describe("i18n — Internacionalización, Paridad de Diccionarios y Formato", () => {
  describe("Paridad de Claves y Placeholders entre Diccionarios (es vs en vs pt)", () => {
    const esFlat = flattenStrings(TRANSLATIONS.es);
    const enFlat = flattenStrings(TRANSLATIONS.en);
    const ptFlat = flattenStrings(TRANSLATIONS.pt);

    const esKeys = Object.keys(esFlat);
    const enKeys = Object.keys(enFlat);
    const ptKeys = Object.keys(ptFlat);

    it("el diccionario en inglés debe contener exactamente las mismas claves que español", () => {
      const missingInEn = esKeys.filter((key) => !(key in enFlat));
      const extraInEn = enKeys.filter((key) => !(key in esFlat));
      expect(missingInEn, `Faltantes en en: ${missingInEn.join(", ")}`).toEqual([]);
      expect(extraInEn, `Sobrantes en en: ${extraInEn.join(", ")}`).toEqual([]);
    });

    it("el diccionario en portugués debe contener exactamente las mismas claves que español", () => {
      const missingInPt = esKeys.filter((key) => !(key in ptFlat));
      const extraInPt = ptKeys.filter((key) => !(key in esFlat));
      expect(missingInPt, `Faltantes en pt: ${missingInPt.join(", ")}`).toEqual([]);
      expect(extraInPt, `Sobrantes en pt: ${extraInPt.join(", ")}`).toEqual([]);
    });

    it("ninguna clave de traducción en es, en o pt debe tener un string vacío", () => {
      for (const [locale, map] of Object.entries({
        es: esFlat,
        en: enFlat,
        pt: ptFlat,
      })) {
        for (const [key, val] of Object.entries(map)) {
          expect(
            val.trim().length,
            `La clave ${locale}.${key} tiene un valor de texto vacío`
          ).toBeGreaterThan(0);
        }
      }
    });

    it("todas las claves deben conservar exactamente los mismos placeholders ({param}) en es, en y pt", () => {
      const mismatches: string[] = [];
      for (const key of esKeys) {
        const esTokens = extractPlaceholders(esFlat[key] ?? "");
        const enTokens = extractPlaceholders(enFlat[key] ?? "");
        const ptTokens = extractPlaceholders(ptFlat[key] ?? "");
        if (
          JSON.stringify(esTokens) !== JSON.stringify(enTokens) ||
          JSON.stringify(esTokens) !== JSON.stringify(ptTokens)
        ) {
          mismatches.push(
            `${key} (es=${esTokens.join(",")}; en=${enTokens.join(",")}; pt=${ptTokens.join(",")})`
          );
        }
      }
      expect(mismatches).toEqual([]);
    });
  });

  describe("getTranslations — Selección de Idioma Reactiva", () => {
    it("debe retornar el diccionario en español cuando lang es 'es'", () => {
      const t = getTranslations("es");
      expect(t.nav.grid).toBe("Radar");
      expect(t.bodyState.open).toBe("Visible en radar");
    });

    it("debe retornar el diccionario en inglés cuando lang es 'en'", () => {
      const t = getTranslations("en");
      expect(t.nav.grid).toBe("Nearby");
      expect(t.bodyState.open).toBe("Visible on radar");
    });

    it("debe retornar el diccionario en portugués cuando lang es 'pt'", () => {
      const t = getTranslations("pt");
      expect(t.nav.grid).toBe("Radar");
      expect(t.bodyState.open).toBe("Visível no radar");
    });

    it("debe hacer fallback al español si se pasa un idioma desconocido", () => {
      const t = getTranslations("fr" as unknown as SupportedLanguage);
      expect(t.bodyState.open).toBe("Visible en radar");
    });
  });

  describe("formatDistance — Formateo Métrico e Imperial", () => {
    describe("Sistema Métrico (metric)", () => {
      it("debe formatear en metros cuando la distancia es menor a 1000m", () => {
        expect(formatDistance(0, "metric")).toBe("0 m");
        expect(formatDistance(45, "metric")).toBe("45 m");
        expect(formatDistance(999, "metric")).toBe("999 m");
      });

      it("debe formatear en kilómetros con 1 decimal cuando la distancia es >= 1000m", () => {
        expect(formatDistance(1000, "metric")).toBe("1.0 km");
        expect(formatDistance(2450, "metric")).toBe("2.5 km");
        expect(formatDistance(10200, "metric")).toBe("10.2 km");
      });

      it("debe usar sistema métrico como valor por defecto si no se especifica", () => {
        expect(formatDistance(500)).toBe("500 m");
        expect(formatDistance(1500)).toBe("1.5 km");
      });
    });

    describe("Sistema Imperial (imperial)", () => {
      it("debe formatear en pies (ft) cuando los pies son menores a 1000 ft", () => {
        expect(formatDistance(50, "imperial")).toBe("164 ft");
        expect(formatDistance(200, "imperial")).toBe("656 ft");
      });

      it("debe formatear en millas (mi) con 1 decimal cuando los pies son >= 1000 ft", () => {
        expect(formatDistance(1609.34, "imperial")).toBe("1.0 mi");
        expect(formatDistance(5000, "imperial")).toBe("3.1 mi");
      });
    });
  });

  describe("Localización de Morbos (Kinks), Arquetipos (Yo Soy) y Roles", () => {
    const tEs = getTranslations("es");
    const tEn = getTranslations("en");
    const tPt = getTranslations("pt");

    it("debe localizar morbos en español rioplatense gay 2026 sin hardcodeos", () => {
      expect(getKinkLocalizedLabel("raw-carnal", tEs)).toBe("Sin Filtros");
      expect(getKinkLocalizedLabel("immediate-host", tEs)).toBe("Pone Casa Ya");
      expect(getKinkLocalizedLabel("leather", tEs)).toBe("Cuero y Arnés");
      expect(getKinkLocalizedLabel("harness", tEs)).toBe("Arnés de Pecho");
      expect(getKinkLocalizedLabel("darkroom", tEs)).toBe("Sala Oscura");
    });

    it("debe localizar morbos en inglés cuando el idioma es en", () => {
      expect(getKinkLocalizedLabel("raw-carnal", tEn)).toBe("Raw / Unfiltered");
      expect(getKinkLocalizedLabel("immediate-host", tEn)).toBe("Hosting Right Now");
      expect(getKinkLocalizedLabel("leather", tEn)).toBe("Heavy Leather");
      expect(getKinkLocalizedLabel("harness", tEn)).toBe("Chest Harness");
    });

    it("debe localizar arquetipos identitarios Yo Soy en ambos idiomas", () => {
      expect(getYoSoyLocalizedLabel("LEATHER / ARNÉS", tEs)).toBe("Cuero y Arnés");
      expect(getYoSoyLocalizedLabel("LEATHER / ARNÉS", tEn)).toBe("Leather / Harness");

      expect(getYoSoyLocalizedLabel("MUSCULOSO / GYM", tEs)).toBe("Musculoso");
      expect(getYoSoyLocalizedLabel("NUTRIA / PELUDO", tEs)).toBe("Nutria y Peludo");
      expect(getYoSoyLocalizedLabel("TWINK / JOVEN", tEs)).toBe("Joven");
      expect(getYoSoyLocalizedLabel("DISCRETO / PERFIL BAJO", tEs)).toBe("Discreto");
    });

    it("debe devolver fallback cuando el morbo o arquetipo no tiene mapeo", () => {
      expect(getKinkLocalizedLabel("desconocido_xyz", tEs, "Fallback Name")).toBe("Fallback Name");
      expect(getYoSoyLocalizedLabel(undefined, tEs)).toBe("");
    });

    it("debe localizar roles corporales en español rioplatense sin anglicismos", () => {
      expect(getRoleDisplayLabel("Top", "es", tEs)).toBe("Activo");
      expect(getRoleDisplayLabel("Bottom", "es", tEs)).toBe("Pasivo");
      expect(getRoleDisplayLabel("Versatile", "es", tEs)).toBe("Versátil");
      expect(getRoleDisplayLabel("Vers Top", "es", tEs)).toBe("Versátil Activo");
      expect(getRoleDisplayLabel("Vers Bottom", "es", tEs)).toBe("Versátil Pasivo");
      expect(getRoleDisplayLabel("Side", "es", tEs)).toBe("Sin penetración");
      expect(getRoleDisplayLabel("Dominant", "es", tEs)).toBe("Dominante");
      expect(getRoleDisplayLabel("Submissive", "es", tEs)).toBe("Sumiso");
      expect(getRoleDisplayLabel("Oral Focus", "es", tEs)).toBe("Enfoque oral");
    });

    it("debe localizar roles corporales en inglés y portugués", () => {
      expect(getRoleDisplayLabel("Top", "en", tEn)).toBe("Top");
      expect(getRoleDisplayLabel("Bottom", "en", tEn)).toBe("Bottom");
      expect(getRoleDisplayLabel("Vers Top", "en", tEn)).toBe("Vers Top");
      expect(getRoleDisplayLabel("Oral Focus", "en", tEn)).toBe("Oral Focus");

      expect(getRoleDisplayLabel("Top", "pt", tPt)).toBe("Ativo");
      expect(getRoleDisplayLabel("Bottom", "pt", tPt)).toBe("Passivo");
      expect(getRoleDisplayLabel("Oral Focus", "pt", tPt)).toBe("Foco em oral");
    });

    it("getRoleActionMeta resuelve tooltip interpolado y etiquetas desde el diccionario en es, en y pt", () => {
      const esMeta = getRoleActionMeta("Top", "es", "Nox", tEs);
      const enMeta = getRoleActionMeta("Top", "en", "Nox", tEn);
      const ptMeta = getRoleActionMeta("Top", "pt", "Nox", tPt);

      expect(esMeta.tooltipTemplate).toContain("Nox");
      expect(enMeta.tooltipTemplate).toBe("Send nudge to Nox");
      expect(enMeta.sentLabel).toBe("Nudge sent 🍆");
      expect(ptMeta.tooltipTemplate).toBe("Mande um toque para Nox");
      expect(ptMeta.actionLabel).toBe("Curti 🔥");
    });

    it("todos los ALL_ROLE_TYPES deben tener traducción válida y no vacía en es, en y pt", () => {
      for (const role of ALL_ROLE_TYPES) {
        expect(getRoleDisplayLabel(role, "es", tEs).length).toBeGreaterThan(0);
        expect(getRoleDisplayLabel(role, "en", tEn).length).toBeGreaterThan(0);
        expect(getRoleDisplayLabel(role, "pt", tPt).length).toBeGreaterThan(0);
      }
    });

    it("debe contener menuLabel y menuSubtitle para preFlight / Puntos Claros", () => {
      expect(tEs.tacticalSuite.preFlight.menuLabel).toBe("Puntos Claros");
      expect(tEn.tacticalSuite.preFlight.menuLabel).toBe("Pre-Flight");
      expect(tPt.tacticalSuite.preFlight.menuLabel).toBe("Pontos Claros");
    });
  });
});
