import { describe, it, expect, vi, afterEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import {
  detectBrowserLanguage,
  formatLocalizedDate,
  formatLocalizedDistance,
  formatLocalizedTime,
  formatPlural,
  formatRelativeTime,
  formatTodayWithTime,
  getBcp47Locale,
  getCachedTranslations,
  interpolate,
  isLocaleLoaded,
  loadLocale,
  resolveTranslationKey,
} from "@/lib/i18n";
import { ES_TRANSLATIONS } from "@/lib/i18n/locales/es";
import { I18nProvider, useI18n } from "@/context/domains/I18nContext";

describe("i18nEngine — Loader dinámico, Formatters Intl y I18nProvider", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("Lazy Locale Loader", () => {
    it("es está precargado desde el arranque; en y pt cargan dinámicamente y quedan cacheados", async () => {
      expect(isLocaleLoaded("es")).toBe(true);

      const [en1, en2] = await Promise.all([loadLocale("en"), loadLocale("en")]);
      expect(en1).toBe(en2);
      expect(isLocaleLoaded("en")).toBe(true);
      expect(getCachedTranslations("en").nav.grid).toBe("Nearby");

      const pt = await loadLocale("pt");
      expect(isLocaleLoaded("pt")).toBe(true);
      expect(pt.bodyState.open).toBe("Visível no radar");
    });
  });

  describe("Interpolación, resolución por clave e Intl nativo", () => {
    it("interpolate reemplaza placeholders {key} y {{key}} preservando desconocidos", () => {
      expect(interpolate("Avisale a {name} ({{count}})", { name: "Nox", count: 3 })).toBe(
        "Avisale a Nox (3)"
      );
      expect(interpolate("Hola {missing}", { name: "Nox" })).toBe("Hola {missing}");
    });

    it("resolveTranslationKey resuelve rutas tipadas e interpola parámetros", () => {
      expect(resolveTranslationKey(ES_TRANSLATIONS, "nav.grid")).toBe("Radar");
      expect(
        resolveTranslationKey(ES_TRANSLATIONS, "catalogs.roleActions.tooltipTemplate", {
          name: "Leo",
        })
      ).toBe("Avisale a Leo que te hotea");
    });

    it("formatPlural aplica Intl.PluralRules por idioma", () => {
      const formsEs = { one: "{count} perfil cerca", other: "{count} perfiles cerca" };
      expect(formatPlural("es", 1, formsEs)).toBe("1 perfil cerca");
      expect(formatPlural("es", 4, formsEs)).toBe("4 perfiles cerca");

      const formsEn = { one: "{count} profile nearby", other: "{count} profiles nearby" };
      expect(formatPlural("en", 1, formsEn)).toBe("1 profile nearby");
      expect(formatPlural("en", 2, formsEn)).toBe("2 profiles nearby");
    });

    it("formatea hora, fecha, tiempo relativo y distancia localizada usando Intl", () => {
      const sampleDate = new Date(2026, 8, 22, 14, 5, 0);
      expect(getBcp47Locale("es")).toBe("es-AR");
      expect(getBcp47Locale("en")).toBe("en-US");
      expect(getBcp47Locale("pt")).toBe("pt-BR");

      expect(formatLocalizedTime(sampleDate, "es")).toMatch(/14:05/);
      expect(formatLocalizedTime(sampleDate, "en")).toMatch(/2:05\s?PM/i);
      expect(formatLocalizedDate(sampleDate, "es")).toContain("2026");

      expect(formatRelativeTime(0, "day", "es").toLowerCase()).toContain("hoy");
      expect(formatRelativeTime(0, "day", "en").toLowerCase()).toContain("today");
      expect(formatRelativeTime(0, "day", "pt").toLowerCase()).toContain("hoje");

      expect(formatTodayWithTime(sampleDate, "es")).toMatch(/^Hoy\s+14:05/);
      expect(formatTodayWithTime(sampleDate, "pt")).toMatch(/^Hoje\s+14:05/);
      expect(formatTodayWithTime(sampleDate, "en")).toMatch(/^Today\s+/);

      expect(formatLocalizedDistance(1500, "metric", "es")).toBe("1,5 km");
      expect(formatLocalizedDistance(1500, "metric", "en")).toBe("1.5 km");
    });

    it("detectBrowserLanguage detecta pt / en / es con fallback seguro", () => {
      vi.spyOn(navigator, "languages", "get").mockReturnValue(["pt-BR", "en-US"]);
      expect(detectBrowserLanguage()).toBe("pt");

      vi.spyOn(navigator, "languages", "get").mockReturnValue(["en-GB"]);
      expect(detectBrowserLanguage()).toBe("en");

      vi.spyOn(navigator, "languages", "get").mockReturnValue(["fr-FR"]);
      expect(detectBrowserLanguage()).toBe("es");
    });
  });

  describe("I18nProvider & useI18n()", () => {
    const Harness: React.FC = () => {
      const { language, locale, t, tKey, setLanguage, isLocaleLoading } = useI18n();
      return (
        <div>
          <span data-testid="lang">{language}</span>
          <span data-testid="locale">{locale}</span>
          <span data-testid="loading">{String(isLocaleLoading)}</span>
          <span data-testid="nav-grid">{t.nav.grid}</span>
          <span data-testid="tkey-tooltip">
            {tKey("catalogs.roleActions.tooltipTemplate", { name: "Mateo" })}
          </span>
          <button onClick={() => setLanguage("en")} data-testid="btn-en">
            EN
          </button>
          <button onClick={() => setLanguage("pt")} data-testid="btn-pt">
            PT
          </button>
        </div>
      );
    };

    it("cambia de idioma reactivamente, actualiza html lang, t y tKey", async () => {
      render(
        <I18nProvider initialLanguage="es">
          <Harness />
        </I18nProvider>
      );

      expect(screen.getByTestId("lang").textContent).toBe("es");
      expect(screen.getByTestId("locale").textContent).toBe("es-AR");
      expect(screen.getByTestId("nav-grid").textContent).toBe("Radar");
      expect(screen.getByTestId("tkey-tooltip").textContent).toBe(
        "Avisale a Mateo que te hotea"
      );
      expect(document.documentElement.lang).toBe("es-AR");

      fireEvent.click(screen.getByTestId("btn-en"));
      await waitFor(() => {
        expect(screen.getByTestId("nav-grid").textContent).toBe("Nearby");
      });
      expect(screen.getByTestId("locale").textContent).toBe("en-US");
      expect(document.documentElement.lang).toBe("en-US");
      expect(screen.getByTestId("tkey-tooltip").textContent).toBe(
        "Send nudge to Mateo"
      );

      fireEvent.click(screen.getByTestId("btn-pt"));
      await waitFor(() => {
        expect(screen.getByTestId("tkey-tooltip").textContent).toBe(
          "Mande um toque para Mateo"
        );
      });
      expect(screen.getByTestId("locale").textContent).toBe("pt-BR");
      expect(document.documentElement.lang).toBe("pt-BR");
    });
  });
});
