"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { AppSettings, SupportedLanguage } from "@/types/vessel";
import {
  detectBrowserLanguage,
  formatLocalizedDate,
  formatLocalizedTime,
  formatPlural as formatPluralHelper,
  formatRelativeTime as formatRelativeTimeHelper,
  formatTodayWithTime as formatTodayWithTimeHelper,
  getBcp47Locale,
  getCachedTranslations,
  isLocaleLoaded,
  loadLocale,
  resolveTranslationKey,
  type LocaleTag,
  type TranslationKey,
  type TranslationParams,
  type TranslationType,
} from "@/lib/i18n";
import { loadFromStorage, STORAGE_KEYS } from "@/lib/storage/localStorageSync";

export interface I18nContextType {
  language: SupportedLanguage;
  locale: LocaleTag;
  t: TranslationType;
  isLocaleLoading: boolean;
  setLanguage: (lang: SupportedLanguage) => void;
  tKey: (key: TranslationKey, params?: TranslationParams) => string;
  formatTime: (date: Date | number) => string;
  formatDate: (
    date: Date | number,
    options?: Intl.DateTimeFormatOptions
  ) => string;
  formatRelativeTime: (
    value: number,
    unit: Intl.RelativeTimeFormatUnit
  ) => string;
  formatPlural: (
    count: number,
    forms: Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }
  ) => string;
  formatTodayWithTime: (date: Date | number) => string;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

interface I18nProviderProps {
  children: React.ReactNode;
  initialLanguage?: SupportedLanguage;
}

export const I18nProvider: React.FC<I18nProviderProps> = ({
  children,
  initialLanguage,
}) => {
  const [language, setLanguageState] = useState<SupportedLanguage>(
    initialLanguage ?? "es"
  );
  const [dict, setDict] = useState<TranslationType>(() =>
    getCachedTranslations(initialLanguage ?? "es")
  );
  const [isLocaleLoading, setIsLocaleLoading] = useState<boolean>(false);

  // Hydrate initial language on mount (saved preference -> browser language -> "es")
  useEffect(() => {
    if (initialLanguage) return;
    const saved = loadFromStorage<Partial<AppSettings> | null>(
      STORAGE_KEYS.SETTINGS,
      null
    );
    const detected = saved?.language || detectBrowserLanguage();
    if (detected !== "es") {
      setLanguageState(detected);
    }
  }, [initialLanguage]);

  // Lazy-load non-default locale dictionaries and keep <html lang> synchronized
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = getBcp47Locale(language);
    }

    if (isLocaleLoaded(language)) {
      setDict(getCachedTranslations(language));
      setIsLocaleLoading(false);
      return;
    }

    let cancelled = false;
    setIsLocaleLoading(true);

    void loadLocale(language)
      .then((loaded) => {
        if (cancelled) return;
        setDict(loaded);
        setIsLocaleLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setDict(getCachedTranslations("es"));
        setIsLocaleLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [language]);

  const setLanguage = useCallback((lang: SupportedLanguage) => {
    setLanguageState(lang);
  }, []);

  const locale = useMemo(() => getBcp47Locale(language), [language]);

  const tKey = useCallback(
    (key: TranslationKey, params?: TranslationParams) =>
      resolveTranslationKey(dict, key, params),
    [dict]
  );

  const formatTime = useCallback(
    (date: Date | number) => formatLocalizedTime(date, language),
    [language]
  );

  const formatDate = useCallback(
    (date: Date | number, options?: Intl.DateTimeFormatOptions) =>
      formatLocalizedDate(date, language, options),
    [language]
  );

  const formatRelativeTime = useCallback(
    (value: number, unit: Intl.RelativeTimeFormatUnit) =>
      formatRelativeTimeHelper(value, unit, language),
    [language]
  );

  const formatPlural = useCallback(
    (
      count: number,
      forms: Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }
    ) => formatPluralHelper(language, count, forms),
    [language]
  );

  const formatTodayWithTime = useCallback(
    (date: Date | number) => formatTodayWithTimeHelper(date, language),
    [language]
  );

  const value = useMemo<I18nContextType>(
    () => ({
      language,
      locale,
      t: dict,
      isLocaleLoading,
      setLanguage,
      tKey,
      formatTime,
      formatDate,
      formatRelativeTime,
      formatPlural,
      formatTodayWithTime,
    }),
    [
      language,
      locale,
      dict,
      isLocaleLoading,
      setLanguage,
      tKey,
      formatTime,
      formatDate,
      formatRelativeTime,
      formatPlural,
      formatTodayWithTime,
    ]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = (): I18nContextType => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return context;
};

export const useOptionalI18n = (): I18nContextType | null => {
  return useContext(I18nContext) ?? null;
};
