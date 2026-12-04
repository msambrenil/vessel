"use client";

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  AppSettings,
  ContextPreset,
  GlassAppearanceMode,
  ResolvedGlassTheme,
  SupportedLanguage,
  UnitSystem,
  UserSubscriptionTier,
  UserAlbum,
  AlbumPhoto,
  AlbumPrivacy,
  WeekendPassState,
  PartyPassState,
  FilterState,
  RadarFilterPreset,
} from "@/types/vessel";
import {
  formatDistance,
  formatTodayWithTime,
  getBcp47Locale,
  getCachedTranslations,
  isLocaleLoaded,
  loadLocale,
  type TranslationType,
} from "@/lib/i18n";
import { useOptionalI18n } from "./I18nContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { safeStartViewTransition } from "@/lib/ui/viewTransitions";
import {
  loadFromStorage,
  saveToStorage,
  removeFromStorage,
  STORAGE_KEYS,
  AppMode,
  getActiveAppMode,
  setActiveAppMode,
  clearModeStorage,
} from "@/lib/storage/localStorageSync";
import { getFromIdb } from "@/lib/storage/indexedDbSync";
import { onAuthChange } from "@/lib/firebase/authService";
import {
  subscribeToUserAlbums,
  saveCloudAlbum,
  deleteCloudAlbum,
  addMediaToCloudAlbum,
} from "@/lib/firebase/albumService";
import { saveFullUserDataToCloud } from "@/lib/firebase/userDataService";
import { requestUserPlanChange } from "@/lib/firebase/entitlementsClient";
import {
  FREE_TIER_LIMITS,
  getWeeklyFlashDaysRemaining,
  isTemporaryPassActive,
  isWeeklyFlashAvailable,
} from "@/lib/business/freeTierLimits";
import {
  DEFAULT_FEATURE_FLAGS,
  DEFAULT_LIVE_QUOTA_SETTINGS,
  getSystemControlState,
  subscribeToSystemControl,
} from "@/lib/version/systemControlService";
import type { GlobalQuotaSettings, SystemFeatureFlags } from "@/types/admin";
export { FREE_TIER_LIMITS };
export type { AppMode };

const INITIAL_MY_ALBUMS: UserAlbum[] = [
  {
    id: "album-pub-01",
    title: "Galería Pública Principal",
    description: "Fotos visibles para todos en el radar y la matriz.",
    privacy: "public",
    coverUrl: undefined,
    createdAt: "Hoy",
    photos: [],
  },
];

const GLASS_APPEARANCE_STORAGE_KEY = "vessel_glass_appearance";

const isValidGlassAppearance = (val: unknown): val is GlassAppearanceMode =>
  val === "light" || val === "dark" || val === "system";

const INITIAL_APP_SETTINGS: AppSettings = {
  language: "es",
  unitSystem: "metric",
  glassAppearance: "system",
  cloudSyncEnabled: true,
  lastCloudSyncAt: "Hoy",
  autoBackupEnabled: true,
  lastBackupAt: "Hoy",
  soundEnabled: true,
  hapticFeedbackEnabled: true,
  highPrecisionGps: true,
  antiTriangulationStrict: false,
  contextPreset: "home",
};

const INITIAL_WEEKEND_PASS: WeekendPassState = {
  isActive: false,
  expiresAt: null,
};

const INITIAL_PARTY_PASS: PartyPassState = {
  isActive: false,
  expiresAt: null,
};

export interface SettingsContextType {
  appMode: AppMode;
  setAppMode: (mode: AppMode) => void;
  resetModeData: () => void;
  cleanupUserSessionData: () => void;
  appSettings: AppSettings;
  updateAppSettings: (updates: Partial<AppSettings>) => void;
  glassAppearance: GlassAppearanceMode;
  resolvedGlassTheme: ResolvedGlassTheme;
  systemPrefersLight: boolean;
  setGlassAppearance: (mode?: GlassAppearanceMode) => void;
  contextPreset: ContextPreset;
  setContextPreset: (preset: ContextPreset) => void;
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  unitSystem: UnitSystem;
  setUnitSystem: (unit: UnitSystem) => void;
  t: TranslationType;
  formatDist: (meters: number) => string;
  isSyncingCloud: boolean;
  syncCloudNow: () => Promise<void>;
  exportBackupData: () => string;
  isAppSettingsModalOpen: boolean;
  setIsAppSettingsModalOpen: (open: boolean) => void;
  openAppSettingsModal: () => void;
  closeAppSettingsModal: () => void;
  userPlan: UserSubscriptionTier;
  setUserPlan: (plan: UserSubscriptionTier) => void;
  userAlbums: UserAlbum[];
  createAlbum: (data: {
    title: string;
    description?: string;
    privacy: AlbumPrivacy;
    coverUrl?: string;
    photos?: AlbumPhoto[];
  }) => { success: boolean; error?: string };
  deleteAlbum: (albumId: string) => void;
  updateAlbum: (albumId: string, updates: Partial<UserAlbum>) => void;
  addPhotoToAlbum: (
    albumId: string,
    photo: {
      id?: string;
      url: string;
      blurredUrl?: string;
      caption?: string;
      mediaType?: "photo" | "video";
      durationSeconds?: number;
      thumbnailUrl?: string;
      isUploading?: boolean;
      uploadProgress?: number;
    }
  ) => void;
  updatePhotoInAlbum: (
    albumId: string,
    photoId: string,
    updates: Partial<AlbumPhoto>
  ) => void;
  removePhotoFromAlbum: (albumId: string, photoId: string) => void;
  setProfileCoverPhoto: (photoUrl: string) => void;
  registerAlbumSharedWith: (albumId: string, profileId: string, durationHours?: number | null) => void;
  unregisterAlbumSharedWith: (albumId: string, profileId: string) => void;
  unshareAlbumGlobally: (albumId: string) => void;
  isUnlimitedModalOpen: boolean;
  openUnlimitedModal: () => void;
  closeUnlimitedModal: () => void;
  weekendPass: WeekendPassState;
  activateWeekendPass: () => void;
  partyPass: PartyPassState;
  activatePartyPass: (eventId?: string) => void;
  isUnlimited: boolean;
  quotaSettings: GlobalQuotaSettings;
  incognitoMode: boolean;
  silentReadMode: boolean;
  toggleIncognitoMode: () => boolean;
  toggleSilentReadMode: () => boolean;
  canClaimWeeklyFlash: boolean;
  weeklyFlashDaysRemaining: number;
  markWeeklyFlashClaimed: () => void;
  savedFilterPresets: RadarFilterPreset[];
  saveFilterPreset: (
    name: string,
    filters: Partial<FilterState>
  ) => { ok: boolean; reason?: "not_unlimited" | "empty" | "limit" };
  deleteFilterPreset: (id: string) => void;
  featureFlags: SystemFeatureFlags;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

interface SettingsProviderProps {
  children: React.ReactNode;
  onAvatarUpdated?: (url: string) => void;
  getBackupPayload?: () => Record<string, unknown>;
}

export const SettingsProvider: React.FC<SettingsProviderProps> = ({
  children,
  onAvatarUpdated,
  getBackupPayload,
}) => {
  const appMode: AppMode = "real";
  const [appSettings, setAppSettings] = useState<AppSettings>(INITIAL_APP_SETTINGS);
  // Deterministic initial state so SSR and initial client render match (avoiding hydration mismatch);
  // the mount useEffect below immediately syncs window.matchMedia & localStorage without flickering
  // because the inline <script> in layout.tsx already set the pre-hydration theme attribute.
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(false);
  const [isThemeHydrated, setIsThemeHydrated] = useState<boolean>(false);
  const i18n = useOptionalI18n();
  const [fallbackLanguage, setFallbackLanguage] = useState<SupportedLanguage>("es");
  const [fallbackDict, setFallbackDict] = useState<TranslationType>(() =>
    getCachedTranslations("es")
  );
  const language = i18n ? i18n.language : fallbackLanguage;
  const i18nSetLanguageRef = useRef(i18n?.setLanguage);
  i18nSetLanguageRef.current = i18n?.setLanguage;

  const applyResolvedLanguage = useCallback((nextLang: SupportedLanguage) => {
    if (i18nSetLanguageRef.current) {
      i18nSetLanguageRef.current(nextLang);
    } else {
      setFallbackLanguage(nextLang);
    }
  }, []);

  const [unitSystem, setUnitSystemState] = useState<UnitSystem>("metric");
  const [isAppSettingsModalOpen, setIsAppSettingsModalOpen] = useState(false);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);

  const [userPlan, setUserPlanState] = useState<UserSubscriptionTier>("free");
  const [userAlbums, setUserAlbums] = useState<UserAlbum[]>(INITIAL_MY_ALBUMS);
  const [isUnlimitedModalOpen, setIsUnlimitedModalOpen] = useState(false);
  const [weekendPass, setWeekendPass] = useState<WeekendPassState>(INITIAL_WEEKEND_PASS);
  const [partyPass, setPartyPass] = useState<PartyPassState>(INITIAL_PARTY_PASS);
  const [passClockTick, setPassClockTick] = useState<number>(() => Date.now());
  const [featureFlags, setFeatureFlags] = useState<SystemFeatureFlags>(DEFAULT_FEATURE_FLAGS);
  const [quotaSettings, setQuotaSettings] = useState<GlobalQuotaSettings>(
    DEFAULT_LIVE_QUOTA_SETTINGS
  );

  const [currentUserUid, setCurrentUserUid] = useState<string>("unauthenticated");
  const uidRef = useRef<string>("unauthenticated");
  uidRef.current = currentUserUid;

  // Suscripción reactiva en tiempo real a Feature Flags y Cuotas Globales administrables
  useEffect(() => {
    let active = true;
    getSystemControlState("real").then((state) => {
      if (!active || !state) return;
      if (state.featureFlags) setFeatureFlags(state.featureFlags);
      if (state.quotaSettings) setQuotaSettings(state.quotaSettings);
    });
    const unsubscribe = subscribeToSystemControl((state) => {
      if (!active || !state) return;
      if (state.featureFlags) setFeatureFlags(state.featureFlags);
      if (state.quotaSettings) setQuotaSettings(state.quotaSettings);
    }, "real");
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Escuchar ciclo de autenticación para sincronización en la nube
  useEffect(() => {
    const unsub = onAuthChange((user) => {
      const uid = user ? user.uid : "unauthenticated";
      setCurrentUserUid(uid);
      uidRef.current = uid;
      if (!user) {
        const defaultAlbums = INITIAL_MY_ALBUMS;
        setUserAlbums(defaultAlbums);
        setUserPlanState("free");
      }
    });
    return () => unsub();
  }, []);

  // Suscripción en tiempo real a álbumes de Firestore
  useEffect(() => {
    if (!currentUserUid || currentUserUid === "unauthenticated" || currentUserUid === "local-user") return;

    const unsubscribe = subscribeToUserAlbums(currentUserUid, (cloudAlbums) => {
      if (cloudAlbums && cloudAlbums.length > 0) {
        setUserAlbums(cloudAlbums);
        saveToStorage(STORAGE_KEYS.ALBUMS, cloudAlbums);
      } else {
        const defaultAlbums = INITIAL_MY_ALBUMS;
        setUserAlbums(defaultAlbums);
        saveToStorage(STORAGE_KEYS.ALBUMS, defaultAlbums);
      }
    });

    return () => unsubscribe();
  }, [currentUserUid]);

  // Hidratar appSettings y userPlan desde el documento de Firestore del usuario logueado
  useEffect(() => {
    const handleCloudHydrated = (e: Event) => {
      const detail = (e as CustomEvent<{ uid: string; cloudData: Record<string, unknown> }>).detail;
      if (!detail || !detail.cloudData) return;
      const { cloudData } = detail;

      if (cloudData.appSettings) {
        const currentLocal = loadFromStorage<AppSettings>(STORAGE_KEYS.SETTINGS, INITIAL_APP_SETTINGS);
        const incomingAppearance = (cloudData.appSettings as Partial<AppSettings>).glassAppearance;
        const resolvedAppearance =
          incomingAppearance ||
          currentLocal.glassAppearance ||
          INITIAL_APP_SETTINGS.glassAppearance;

        const mergedSettings: AppSettings = {
          ...INITIAL_APP_SETTINGS,
          ...cloudData.appSettings,
          glassAppearance: resolvedAppearance,
        };
        setAppSettings(mergedSettings);
        if (mergedSettings.language) applyResolvedLanguage(mergedSettings.language);
        if (mergedSettings.unitSystem) setUnitSystemState(mergedSettings.unitSystem);
        saveToStorage(STORAGE_KEYS.SETTINGS, mergedSettings);
      }

      if (cloudData.userPlan) {
        setUserPlanState(cloudData.userPlan as UserSubscriptionTier);
        saveToStorage(STORAGE_KEYS.PLAN, cloudData.userPlan as UserSubscriptionTier);
      } else {
        setUserPlanState("free");
      }
    };

    const handleUserSwitched = () => {
      const defaultAlbums = INITIAL_MY_ALBUMS;
      setUserAlbums(defaultAlbums);
      setUserPlanState("free");
    };

    const handlePlanUpdated = (e: Event) => {
      const detail = (e as CustomEvent<{ userId: string; tier: UserSubscriptionTier }>).detail;
      if (!detail) return;
      if (!currentUserUid || currentUserUid === detail.userId) {
        setUserPlanState(detail.tier);
        saveToStorage(STORAGE_KEYS.PLAN, detail.tier);
      }
    };

    window.addEventListener("vessel:cloud-user-hydrated", handleCloudHydrated);
    window.addEventListener("vessel:user-switched", handleUserSwitched);
    window.addEventListener("vessel:user-plan-updated", handlePlanUpdated);
    return () => {
      window.removeEventListener("vessel:cloud-user-hydrated", handleCloudHydrated);
      window.removeEventListener("vessel:user-switched", handleUserSwitched);
      window.removeEventListener("vessel:user-plan-updated", handlePlanUpdated);
    };
  }, [currentUserUid, applyResolvedLanguage]);

  // Hidratación segura local-first
  useEffect(() => {
    const localSettings = loadFromStorage<AppSettings>(STORAGE_KEYS.SETTINGS, INITIAL_APP_SETTINGS);
    let storedMode: GlassAppearanceMode | null = null;
    if (typeof window !== "undefined") {
      try {
        const rawMode = window.localStorage.getItem(GLASS_APPEARANCE_STORAGE_KEY);
        if (isValidGlassAppearance(rawMode)) {
          storedMode = rawMode;
        }
      } catch {
        // Ignore storage read errors
      }
    }

    if (localSettings) {
      const resolvedAppearance =
        storedMode ??
        (isValidGlassAppearance(localSettings.glassAppearance)
          ? localSettings.glassAppearance
          : INITIAL_APP_SETTINGS.glassAppearance);
      setAppSettings({
        ...INITIAL_APP_SETTINGS,
        ...localSettings,
        glassAppearance: resolvedAppearance,
      });
      if (localSettings.language) applyResolvedLanguage(localSettings.language);
      if (localSettings.unitSystem) setUnitSystemState(localSettings.unitSystem);
    } else if (storedMode) {
      setAppSettings((prev) => ({ ...prev, glassAppearance: storedMode }));
    }

    const localPlan = loadFromStorage<UserSubscriptionTier>(STORAGE_KEYS.PLAN, "free");
    if (localPlan !== "free") setUserPlanState(localPlan);

    const defaultAlbums = INITIAL_MY_ALBUMS;
    const rawAlbums = loadFromStorage<UserAlbum[]>(STORAGE_KEYS.ALBUMS, defaultAlbums);
    const albumsToUse = (!rawAlbums || rawAlbums.length === 0) ? defaultAlbums : rawAlbums;
    const cleanAlbums = albumsToUse.map((a) => ({
      ...a,
      photos: (a.photos || []).map((p) => ({
        ...p,
        isUploading: false,
        uploadProgress: undefined,
      })),
    }));
    setUserAlbums(cleanAlbums);

    const localWeekendPass = loadFromStorage<WeekendPassState>(STORAGE_KEYS.WEEKEND_PASS, INITIAL_WEEKEND_PASS);
    if (isTemporaryPassActive(localWeekendPass)) {
      setWeekendPass(localWeekendPass);
    } else if (localWeekendPass?.isActive) {
      saveToStorage(STORAGE_KEYS.WEEKEND_PASS, INITIAL_WEEKEND_PASS);
    }

    const localPartyPass = loadFromStorage<PartyPassState>(STORAGE_KEYS.PARTY_PASS, INITIAL_PARTY_PASS);
    if (isTemporaryPassActive(localPartyPass)) {
      setPartyPass(localPartyPass);
    } else if (localPartyPass?.isActive) {
      saveToStorage(STORAGE_KEYS.PARTY_PASS, INITIAL_PARTY_PASS);
    }

    const handleDemoSync = () => {
      const refreshedAlbums = loadFromStorage<UserAlbum[]>(STORAGE_KEYS.ALBUMS, INITIAL_MY_ALBUMS);
      setUserAlbums(!refreshedAlbums || refreshedAlbums.length === 0 ? INITIAL_MY_ALBUMS : refreshedAlbums);
    };
    window.addEventListener("vessel:demo-sync", handleDemoSync);
    return () => {
      window.removeEventListener("vessel:demo-sync", handleDemoSync);
    };
  }, [applyResolvedLanguage]);

  // Refrescar expiración real de pases temporales cuando la app vuelve al primer plano
  useEffect(() => {
    if (typeof document === "undefined") return;
    const checkExpiry = () => {
      if (document.visibilityState === "visible") {
        setPassClockTick(Date.now());
      }
    };
    document.addEventListener("visibilitychange", checkExpiry);
    return () => document.removeEventListener("visibilitychange", checkExpiry);
  }, []);

  useEffect(() => {
    if (weekendPass.isActive && !isTemporaryPassActive(weekendPass, passClockTick)) {
      setWeekendPass(INITIAL_WEEKEND_PASS);
      saveToStorage(STORAGE_KEYS.WEEKEND_PASS, INITIAL_WEEKEND_PASS);
    }
    if (partyPass.isActive && !isTemporaryPassActive(partyPass, passClockTick)) {
      setPartyPass(INITIAL_PARTY_PASS);
      saveToStorage(STORAGE_KEYS.PARTY_PASS, INITIAL_PARTY_PASS);
    }
  }, [weekendPass, partyPass, passClockTick]);

  const setAppMode = useCallback((_newMode: AppMode) => {
    // No-op: La aplicación opera siempre en modo unificado.
  }, []);

  const resetModeData = useCallback(() => {
    clearModeStorage();
    audioEngine.playStateSwitch("dormant");
    if (typeof window !== "undefined") {
      window.location.reload();
    }
  }, []);

  const cleanupUserSessionData = useCallback(() => {
    const defaultAlbums = INITIAL_MY_ALBUMS;
    setUserAlbums(defaultAlbums);
    setUserPlanState("free");
    removeFromStorage(STORAGE_KEYS.ALBUMS);
    removeFromStorage(STORAGE_KEYS.PLAN);
  }, []);

  // Fallback i18n when SettingsProvider is rendered standalone without I18nProvider
  useEffect(() => {
    if (i18n) return;
    if (typeof document !== "undefined") {
      document.documentElement.lang = getBcp47Locale(fallbackLanguage);
    }
    if (isLocaleLoaded(fallbackLanguage)) {
      setFallbackDict(getCachedTranslations(fallbackLanguage));
      return;
    }
    let cancelled = false;
    void loadLocale(fallbackLanguage).then((loaded) => {
      if (!cancelled) setFallbackDict(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [i18n, fallbackLanguage]);

  // Sincronizar reactivamente el motor acústico y háptico con las preferencias del usuario
  useEffect(() => {
    audioEngine.setMuted(!appSettings.soundEnabled);
    audioEngine.setHapticsEnabled(appSettings.hapticFeedbackEnabled ?? true);
  }, [appSettings.soundEnabled, appSettings.hapticFeedbackEnabled]);

  const t = i18n ? i18n.t : fallbackDict;

  const setLanguage = useCallback(
    (newLang: SupportedLanguage) => {
      applyResolvedLanguage(newLang);
      setAppSettings((prev) => {
        const next = { ...prev, language: newLang };
        saveToStorage(STORAGE_KEYS.SETTINGS, next);
        if (uidRef.current && uidRef.current !== "unauthenticated" && uidRef.current !== "local-user") {
          saveFullUserDataToCloud(uidRef.current, { appSettings: next });
        }
        return next;
      });
      audioEngine.playPulse();
    },
    [applyResolvedLanguage]
  );

  const setUnitSystem = useCallback((newUnit: UnitSystem) => {
    setUnitSystemState(newUnit);
    setAppSettings((prev) => {
      const next = { ...prev, unitSystem: newUnit };
      saveToStorage(STORAGE_KEYS.SETTINGS, next);
      if (uidRef.current && uidRef.current !== "unauthenticated" && uidRef.current !== "local-user") {
        saveFullUserDataToCloud(uidRef.current, { appSettings: next });
      }
      return next;
    });
    audioEngine.playPulse();
  }, []);

  const updateAppSettings = useCallback((updates: Partial<AppSettings>) => {
    setAppSettings((prev) => {
      const next = { ...prev, ...updates };
      saveToStorage(STORAGE_KEYS.SETTINGS, next);
      if (uidRef.current && uidRef.current !== "unauthenticated" && uidRef.current !== "local-user") {
        saveFullUserDataToCloud(uidRef.current, { appSettings: next });
      }
      return next;
    });
  }, []);

  // Cross-tab storage synchronization
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleStorageSync = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.SETTINGS && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as Partial<AppSettings>;
          if (parsed && typeof parsed === "object") {
            setAppSettings((prev) => ({
              ...prev,
              ...parsed,
              glassAppearance: isValidGlassAppearance(parsed.glassAppearance)
                ? parsed.glassAppearance
                : prev.glassAppearance,
            }));
            if (parsed.language) applyResolvedLanguage(parsed.language);
            if (parsed.unitSystem) setUnitSystemState(parsed.unitSystem);
          }
        } catch {
          // Ignore malformed storage payload
        }
      } else if (e.key === GLASS_APPEARANCE_STORAGE_KEY && isValidGlassAppearance(e.newValue)) {
        const nextMode = e.newValue;
        setAppSettings((prev) => ({ ...prev, glassAppearance: nextMode }));
      }
    };

    window.addEventListener("storage", handleStorageSync);
    return () => {
      window.removeEventListener("storage", handleStorageSync);
    };
  }, [applyResolvedLanguage]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (typeof window.matchMedia === "function") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      setSystemPrefersDark(mediaQuery.matches);
      setIsThemeHydrated(true);

      const handleChange = (event: MediaQueryListEvent) => {
        setSystemPrefersDark(event.matches);
      };

      if (typeof mediaQuery.addEventListener === "function") {
        mediaQuery.addEventListener("change", handleChange);
        return () => mediaQuery.removeEventListener("change", handleChange);
      }
      mediaQuery.addListener?.(handleChange);
      return () => mediaQuery.removeListener?.(handleChange);
    }
    setIsThemeHydrated(true);
  }, []);

  const glassAppearance: GlassAppearanceMode = isValidGlassAppearance(appSettings.glassAppearance)
    ? appSettings.glassAppearance
    : "system";

  const resolvedGlassTheme: ResolvedGlassTheme =
    glassAppearance === "system"
      ? systemPrefersDark
        ? "dark"
        : "light"
      : glassAppearance;

  const applyGlassThemeToDocument = useCallback((theme: ResolvedGlassTheme) => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.setAttribute("data-glass-theme", theme);
    root.style.colorScheme = theme;
    root.classList.remove(theme === "dark" ? "light" : "dark");
    root.classList.add(theme);

    if (document.body) {
      document.body.setAttribute("data-glass-theme", theme);
      document.body.classList.remove(theme === "dark" ? "light" : "dark");
      document.body.classList.add(theme);
    }

    const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
    if (colorSchemeMeta) {
      colorSchemeMeta.setAttribute("content", theme);
    }

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", theme === "dark" ? "#161311" : "#FAF7F2");
    }
  }, []);

  const useIsomorphicLayoutEffect =
    typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

  useIsomorphicLayoutEffect(() => {
    if (!isThemeHydrated) return;
    applyGlassThemeToDocument(resolvedGlassTheme);
  }, [applyGlassThemeToDocument, isThemeHydrated, resolvedGlassTheme]);

  const setGlassAppearance = useCallback(
    (mode?: GlassAppearanceMode) => {
      const nextMode: GlassAppearanceMode = isValidGlassAppearance(mode)
        ? mode
        : glassAppearance === "light"
        ? "dark"
        : glassAppearance === "dark"
        ? "system"
        : "light";

      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(GLASS_APPEARANCE_STORAGE_KEY, nextMode);
        } catch {
          // Ignore storage write errors
        }
      }

      const prefersDark =
        typeof window !== "undefined" && typeof window.matchMedia === "function"
          ? window.matchMedia("(prefers-color-scheme: dark)").matches
          : systemPrefersDark;
      const nextResolved: ResolvedGlassTheme =
        nextMode === "system" ? (prefersDark ? "dark" : "light") : nextMode;

      applyGlassThemeToDocument(nextResolved);
      updateAppSettings({ glassAppearance: nextMode });
      audioEngine.playPulse();
    },
    [applyGlassThemeToDocument, glassAppearance, systemPrefersDark, updateAppSettings]
  );

  const contextPreset: ContextPreset = appSettings.contextPreset || "home";

  const setContextPreset = useCallback(
    (preset: ContextPreset) => {
      updateAppSettings({ contextPreset: preset });
      if (preset === "home") {
        audioEngine.playSubBass(70, 0.12);
      } else if (preset === "street") {
        audioEngine.playSubBass(55, 0.15);
      } else if (preset === "work") {
        audioEngine.playSubBass(45, 0.2);
      } else if (preset === "party") {
        audioEngine.triggerTacticalPulse();
        audioEngine.playSubBass(80, 0.15);
      }
    },
    [updateAppSettings]
  );

  const formatDist = useCallback(
    (meters: number): string => {
      return formatDistance(meters, unitSystem);
    },
    [unitSystem]
  );

  const openAppSettingsModal = useCallback(() => {
    setIsAppSettingsModalOpen(true);
    audioEngine.playPulse();
  }, []);

  const closeAppSettingsModal = useCallback(() => {
    setIsAppSettingsModalOpen(false);
  }, []);

  const openUnlimitedModal = useCallback(() => {
    setIsUnlimitedModalOpen(true);
    audioEngine.playPulse();
  }, []);

  const closeUnlimitedModal = useCallback(() => {
    setIsUnlimitedModalOpen(false);
  }, []);

  const setUserPlan = useCallback((plan: UserSubscriptionTier) => {
    setUserPlanState(plan);
    saveToStorage(STORAGE_KEYS.PLAN, plan);
    if (uidRef.current && uidRef.current !== "local-user" && uidRef.current !== "unauthenticated") {
      requestUserPlanChange(plan)
        .then((res) => {
          if (!res.ok && !res.skipped) {
            console.warn(
              `[VESSEL Entitlements] Cambio de plan rechazado por servidor (status ${res.status ?? "unknown"})`
            );
          }
        })
        .catch((err) =>
          console.warn("Fallo al sincronizar userPlan vía /api/user/entitlements:", err)
        );
    }
    audioEngine.playSignalSent();
  }, []);

  const activateWeekendPass = useCallback(() => {
    const expiresAt = new Date(
      Date.now() + FREE_TIER_LIMITS.weekendPassDurationHours * 60 * 60 * 1000
    ).toISOString();
    const pass: WeekendPassState = {
      isActive: true,
      expiresAt,
    };
    setWeekendPass(pass);
    setPassClockTick(Date.now());
    saveToStorage(STORAGE_KEYS.WEEKEND_PASS, pass);
    audioEngine.playSubBass(80);
  }, []);

  const activatePartyPass = useCallback((eventId?: string) => {
    const expiresAt = new Date(
      Date.now() + FREE_TIER_LIMITS.partyPassDurationHours * 60 * 60 * 1000
    ).toISOString();
    const pass: PartyPassState = {
      isActive: true,
      expiresAt,
      eventId,
    };
    setPartyPass(pass);
    setPassClockTick(Date.now());
    saveToStorage(STORAGE_KEYS.PARTY_PASS, pass);
    audioEngine.playSubBass(70);
  }, []);

  const isUnlimited = useMemo(
    () =>
      userPlan === "unlimited" ||
      userPlan === "pro" ||
      isTemporaryPassActive(weekendPass, passClockTick) ||
      isTemporaryPassActive(partyPass, passClockTick),
    [userPlan, weekendPass, partyPass, passClockTick]
  );

  const incognitoMode = Boolean(isUnlimited && appSettings.incognitoMode);
  const silentReadMode = Boolean(isUnlimited && appSettings.silentReadMode);

  const toggleIncognitoMode = useCallback((): boolean => {
    if (!isUnlimited) {
      openUnlimitedModal();
      return false;
    }
    const next = !appSettings.incognitoMode;
    updateAppSettings({ incognitoMode: next });
    audioEngine.playPulse();
    return true;
  }, [isUnlimited, appSettings.incognitoMode, updateAppSettings, openUnlimitedModal]);

  const toggleSilentReadMode = useCallback((): boolean => {
    if (!isUnlimited) {
      openUnlimitedModal();
      return false;
    }
    const next = !appSettings.silentReadMode;
    updateAppSettings({ silentReadMode: next });
    audioEngine.playPulse();
    return true;
  }, [isUnlimited, appSettings.silentReadMode, updateAppSettings, openUnlimitedModal]);

  const canClaimWeeklyFlash = useMemo(
    () =>
      Boolean(
        isUnlimited && isWeeklyFlashAvailable(appSettings.lastWeeklyFlashClaimedAt)
      ),
    [isUnlimited, appSettings.lastWeeklyFlashClaimedAt]
  );

  const weeklyFlashDaysRemaining = useMemo(
    () => getWeeklyFlashDaysRemaining(appSettings.lastWeeklyFlashClaimedAt),
    [appSettings.lastWeeklyFlashClaimedAt]
  );

  const markWeeklyFlashClaimed = useCallback(() => {
    updateAppSettings({ lastWeeklyFlashClaimedAt: new Date().toISOString() });
  }, [updateAppSettings]);

  const savedFilterPresets = useMemo(
    () => (Array.isArray(appSettings.savedFilterPresets) ? appSettings.savedFilterPresets : []),
    [appSettings.savedFilterPresets]
  );

  const saveFilterPreset = useCallback(
    (
      name: string,
      presetFilters: Partial<FilterState>
    ): { ok: boolean; reason?: "not_unlimited" | "empty" | "limit" } => {
      if (!isUnlimited) {
        openUnlimitedModal();
        return { ok: false, reason: "not_unlimited" };
      }
      const cleanName = name.trim();
      if (!cleanName) return { ok: false, reason: "empty" };
      if (savedFilterPresets.length >= FREE_TIER_LIMITS.maxSavedFilterPresets) {
        return { ok: false, reason: "limit" };
      }
      const entry: RadarFilterPreset = {
        id: `preset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: cleanName.slice(0, 40),
        filters: presetFilters,
        createdAt: new Date().toISOString(),
      };
      updateAppSettings({
        savedFilterPresets: [entry, ...savedFilterPresets].slice(
          0,
          FREE_TIER_LIMITS.maxSavedFilterPresets
        ),
      });
      audioEngine.playSuccess();
      return { ok: true };
    },
    [isUnlimited, openUnlimitedModal, savedFilterPresets, updateAppSettings]
  );

  const deleteFilterPreset = useCallback(
    (id: string) => {
      updateAppSettings({
        savedFilterPresets: savedFilterPresets.filter((p) => p.id !== id),
      });
      audioEngine.playPulse();
    },
    [savedFilterPresets, updateAppSettings]
  );

  const syncCloudNow = useCallback(async () => {
    setIsSyncingCloud(true);
    try {
      if (uidRef.current && uidRef.current !== "local-user") {
        const customPayload = getBackupPayload ? getBackupPayload() : {};
        await saveFullUserDataToCloud(uidRef.current, {
          albums: userAlbums,
          appSettings: appSettings,
          ...customPayload,
        });
      } else {
        await new Promise((resolve) => setTimeout(resolve, 300));
      }
      const now = formatTodayWithTime(new Date(), language);
      updateAppSettings({ lastCloudSyncAt: now });
      audioEngine.playSignalSent();
    } catch (err) {
      console.warn("Error en syncCloudNow:", err);
    } finally {
      setIsSyncingCloud(false);
    }
  }, [userAlbums, appSettings, getBackupPayload, updateAppSettings, language]);

  const exportBackupData = useCallback(() => {
    const customPayload = getBackupPayload ? getBackupPayload() : {};
    const backup = {
      version: "vessel-e2e-v1",
      exportedAt: new Date().toISOString(),
      userAlbums,
      settings: appSettings,
      ...customPayload,
    };
    return JSON.stringify(backup, null, 2);
  }, [userAlbums, appSettings, getBackupPayload]);

  const createAlbum = useCallback(
    (data: {
      title: string;
      description?: string;
      privacy: AlbumPrivacy;
      coverUrl?: string;
      photos?: AlbumPhoto[];
    }): { success: boolean; error?: string } => {
      if (!isUnlimited) {
        const existingCount = userAlbums.filter((a) => a.privacy === data.privacy).length;
        const maxAllowed =
          data.privacy === "public"
            ? quotaSettings.maxPublicAlbumsFree
            : quotaSettings.maxPrivateAlbumsFree;

        if (existingCount >= maxAllowed) {
          return {
            success: false,
            error: `Límite de versión gratuita alcanzado: solo puedes tener ${maxAllowed} álbum ${
              data.privacy === "public" ? "público" : "privado (Bóveda)"
            }. Elimina el existente o mejora tu suscripción.`,
          };
        }

        if (
          !quotaSettings.canUseVideoFree &&
          data.photos?.some((p) => p.mediaType === "video")
        ) {
          return {
            success: false,
            error:
              "Los clips de video HD están disponibles con Vessel Unlimited o Pase Noche.",
          };
        }
      }

      const defaultCover =
        data.coverUrl ||
        (data.photos && data.photos.length > 0 ? data.photos[0].url : undefined) ||
        (data.privacy === "public"
          ? "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&auto=format&fit=crop&q=80"
          : "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&auto=format&fit=crop&q=80");

      const newAlbum: UserAlbum = {
        id: `album-${Date.now()}`,
        title: data.title.trim() || (data.privacy === "public" ? "Nuevo Álbum Público" : "Bóveda Privada"),
        description: data.description?.trim() || "",
        privacy: data.privacy,
        coverUrl: defaultCover,
        photos: data.photos || [],
        createdAt: "Hoy",
      };

      const nextAlbums = [newAlbum, ...userAlbums];
      setUserAlbums(nextAlbums);
      saveToStorage(STORAGE_KEYS.ALBUMS, nextAlbums);

      if (uidRef.current && uidRef.current !== "local-user") {
        saveCloudAlbum(uidRef.current, newAlbum).catch((err) =>
          console.warn("Fallo al guardar álbum en Firestore:", err)
        );
      }

      audioEngine.playSignalSent();
      return { success: true };
    },
    [
      isUnlimited,
      quotaSettings.canUseVideoFree,
      quotaSettings.maxPrivateAlbumsFree,
      quotaSettings.maxPublicAlbumsFree,
      userAlbums,
    ]
  );

  const deleteAlbum = useCallback((albumId: string) => {
    const nextAlbums = userAlbums.filter((a) => a.id !== albumId);
    setUserAlbums(nextAlbums);
    saveToStorage(STORAGE_KEYS.ALBUMS, nextAlbums);

    if (uidRef.current && uidRef.current !== "local-user") {
      deleteCloudAlbum(uidRef.current, albumId).catch((err) =>
        console.warn("Fallo al eliminar álbum en Firestore:", err)
      );
    }

    audioEngine.playStateSwitch("dormant");
  }, [userAlbums]);

  const updateAlbum = useCallback((albumId: string, updates: Partial<UserAlbum>) => {
    const nextAlbums = userAlbums.map((a) => (a.id === albumId ? { ...a, ...updates } : a));
    setUserAlbums(nextAlbums);
    saveToStorage(STORAGE_KEYS.ALBUMS, nextAlbums);
  }, [userAlbums]);

  const registerAlbumSharedWith = useCallback(
    (albumId: string, profileId: string, durationHours?: number | null) => {
      const nowIso = new Date().toISOString();
      const expiresAt =
        isUnlimited && durationHours && durationHours > 0
          ? new Date(Date.now() + durationHours * 60 * 60 * 1000).toISOString()
          : null;

      setUserAlbums((prev) => {
        const next = prev.map((a) => {
          if (a.id === albumId) {
            const currentShared = a.sharedWithProfileIds || [];
            const nextShared = currentShared.includes(profileId)
              ? currentShared
              : [...currentShared, profileId];
            const nextGrants = {
              ...(a.sharedGrants || {}),
              [profileId]: {
                profileId,
                grantedAt: nowIso,
                expiresAt,
              },
            };
            const updated: UserAlbum = {
              ...a,
              sharedWithProfileIds: nextShared,
              sharedGrants: nextGrants,
            };
            if (uidRef.current && uidRef.current !== "local-user") {
              saveCloudAlbum(uidRef.current, updated).catch((err) =>
                console.warn("Fallo al sincronizar sharedWithProfileIds en Firestore:", err)
              );
            }
            return updated;
          }
          return a;
        });
        saveToStorage(STORAGE_KEYS.ALBUMS, next);
        return next;
      });
    },
    [isUnlimited]
  );

  const unregisterAlbumSharedWith = useCallback((albumId: string, profileId: string) => {
    setUserAlbums((prev) => {
      const next = prev.map((a) => {
        if (
          a.id === albumId &&
          (a.sharedWithProfileIds?.includes(profileId) || a.sharedGrants?.[profileId])
        ) {
          const nextGrants = { ...(a.sharedGrants || {}) };
          delete nextGrants[profileId];
          const updated: UserAlbum = {
            ...a,
            sharedWithProfileIds: (a.sharedWithProfileIds || []).filter((p) => p !== profileId),
            sharedGrants: nextGrants,
          };
          if (uidRef.current && uidRef.current !== "local-user") {
            saveCloudAlbum(uidRef.current, updated).catch((err) =>
              console.warn("Fallo al des-sincronizar sharedWithProfileIds en Firestore:", err)
            );
          }
          return updated;
        }
        return a;
      });
      saveToStorage(STORAGE_KEYS.ALBUMS, next);
      return next;
    });
  }, []);

  const unshareAlbumGlobally = useCallback((albumId: string) => {
    setUserAlbums((prev) => {
      const next = prev.map((a) => {
        if (a.id === albumId) {
          const updated: UserAlbum = {
            ...a,
            sharedWithProfileIds: [],
            sharedGrants: {},
          };
          if (uidRef.current && uidRef.current !== "local-user") {
            saveCloudAlbum(uidRef.current, updated).catch((err) =>
              console.warn("Fallo al revocar sharedWithProfileIds en Firestore:", err)
            );
          }
          return updated;
        }
        return a;
      });
      saveToStorage(STORAGE_KEYS.ALBUMS, next);
      return next;
    });
  }, []);

  const addPhotoToAlbum = useCallback(
    (
      albumId: string,
      photo: {
        id?: string;
        url: string;
        blurredUrl?: string;
        caption?: string;
        mediaType?: "photo" | "video";
        durationSeconds?: number;
        thumbnailUrl?: string;
        isUploading?: boolean;
        uploadProgress?: number;
      }
    ) => {
      if (photo.mediaType === "video" && !isUnlimited && !quotaSettings.canUseVideoFree) {
        audioEngine.playError();
        openUnlimitedModal();
        return;
      }
      const newPhoto: AlbumPhoto = {
        id: photo.id || `media-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        url: photo.url,
        blurredUrl: photo.blurredUrl || photo.url,
        caption: photo.caption,
        mediaType: photo.mediaType || "photo",
        durationSeconds: photo.durationSeconds,
        thumbnailUrl: photo.thumbnailUrl,
        isUploading: photo.isUploading,
        uploadProgress: photo.uploadProgress,
        createdAt: "Ahora",
      };

      setUserAlbums((prev) => {
        let currentAlbums = prev;
        const albumExists = prev.some((a) => a.id === albumId);
        if (!albumExists) {
          const fallbackAlbum: UserAlbum = {
            id: albumId || "album-pub-01",
            title: "Galería Pública Principal",
            description: "Fotos visibles para todos en el radar y la matriz.",
            privacy: "public",
            coverUrl: newPhoto.url,
            createdAt: "Hoy",
            photos: [],
          };
          currentAlbums = [fallbackAlbum, ...prev];
          if (uidRef.current && uidRef.current !== "local-user") {
            saveCloudAlbum(uidRef.current, fallbackAlbum).catch((err) =>
              console.warn("Fallo al inicializar álbum en Firestore:", err)
            );
          }
        }

        const targetId = albumExists ? albumId : (albumId || "album-pub-01");
        const next = currentAlbums.map((a) => {
          if (a.id === targetId) {
            const updatedPhotos = [...a.photos, newPhoto];
            return {
              ...a,
              coverUrl: a.coverUrl || newPhoto.thumbnailUrl || newPhoto.url,
              photos: updatedPhotos,
            };
          }
          return a;
        });

        // Auto-asignación de avatar si es la primera foto pública
        const allPublicPhotos = next
          .filter((a) => a.privacy === "public")
          .flatMap((a) => a.photos)
          .filter((p) => p.mediaType !== "video");

        if (allPublicPhotos.length === 1 && newPhoto.mediaType !== "video" && !newPhoto.isUploading) {
          if (onAvatarUpdated) {
            onAvatarUpdated(newPhoto.url);
          }
          if (typeof window !== "undefined") {
            window.dispatchEvent(
              new CustomEvent("vessel:avatar-updated", { detail: { url: newPhoto.url, isStylized: false } })
            );
          }
        }

        if (!newPhoto.isUploading) {
          saveToStorage(STORAGE_KEYS.ALBUMS, next);
          if (uidRef.current && uidRef.current !== "local-user") {
            addMediaToCloudAlbum(uidRef.current, targetId, newPhoto).catch((err) =>
              console.warn("Fallo al agregar media a álbum en Firestore:", err)
            );
          }
        }
        return next;
      });
      audioEngine.playPulse();
    },
    [onAvatarUpdated, isUnlimited, quotaSettings.canUseVideoFree, openUnlimitedModal]
  );

  const updatePhotoInAlbum = useCallback(
    (albumId: string, photoId: string, updates: Partial<AlbumPhoto>) => {
      setUserAlbums((prev) => {
        const next = prev.map((a) => {
          if (a.id === albumId) {
            const updatedPhotos = a.photos.map((p) =>
              p.id === photoId ? { ...p, ...updates } : p
            );
            return {
              ...a,
              coverUrl: updatedPhotos.length > 0 ? updatedPhotos[0].url : undefined,
              photos: updatedPhotos,
            };
          }
          return a;
        });
        saveToStorage(STORAGE_KEYS.ALBUMS, next);
        return next;
      });
    },
    []
  );

  const removePhotoFromAlbum = useCallback((albumId: string, photoId: string) => {
    setUserAlbums((prev) => {
      const next = prev.map((a) => {
        if (a.id === albumId) {
          const updatedPhotos = a.photos.filter((p) => p.id !== photoId);
          return {
            ...a,
            coverUrl: updatedPhotos.length > 0 ? updatedPhotos[0].url : undefined,
            photos: updatedPhotos,
          };
        }
        return a;
      });
      saveToStorage(STORAGE_KEYS.ALBUMS, next);
      return next;
    });
    audioEngine.playPulse();
  }, []);

  const setProfileCoverPhoto = useCallback((photoUrl: string) => {
    setUserAlbums((prev) => {
      const publicAlbum = prev.find((a) => a.privacy === "public");
      let next: UserAlbum[];
      if (!publicAlbum) {
        const newAlbum: UserAlbum = {
          id: "album-pub-01",
          title: "Galería Pública Principal",
          description: "Fotos visibles para todos en el radar y la matriz.",
          privacy: "public",
          coverUrl: photoUrl,
          createdAt: "Hoy",
          photos: [
            {
              id: `photo-${Date.now()}`,
              url: photoUrl,
              createdAt: "Hoy",
            },
          ],
        };
        next = [newAlbum, ...prev];
        if (uidRef.current && uidRef.current !== "local-user") {
          saveCloudAlbum(uidRef.current, newAlbum).catch((err) =>
            console.warn("Fallo al crear álbum público en Firestore:", err)
          );
        }
      } else {
        const photoExists = publicAlbum.photos.some((p) => p.url === photoUrl);
        const updatedPhotos = photoExists
          ? publicAlbum.photos
          : [{ id: `photo-${Date.now()}`, url: photoUrl, createdAt: "Hoy" }, ...publicAlbum.photos];
        next = prev.map((a) =>
          a.id === publicAlbum.id ? { ...a, coverUrl: photoUrl, photos: updatedPhotos } : a
        );
        if (uidRef.current && uidRef.current !== "local-user") {
          const updatedAlbum = next.find((a) => a.id === publicAlbum.id);
          if (updatedAlbum) {
            saveCloudAlbum(uidRef.current, updatedAlbum).catch((err) =>
              console.warn("Fallo al actualizar cover en Firestore:", err)
            );
          }
        }
      }
      saveToStorage(STORAGE_KEYS.ALBUMS, next);
      return next;
    });

    if (onAvatarUpdated) {
      onAvatarUpdated(photoUrl);
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("vessel:avatar-updated", { detail: { url: photoUrl, isStylized: false } })
      );
    }
    audioEngine.playSignalSent();
  }, [onAvatarUpdated]);

  const value = useMemo<SettingsContextType>(
    () => ({
      appMode,
      setAppMode,
      resetModeData,
      cleanupUserSessionData,
      appSettings,
      updateAppSettings,
      glassAppearance,
      resolvedGlassTheme,
      systemPrefersLight: !systemPrefersDark,
      setGlassAppearance,
      contextPreset,
      setContextPreset,
      language,
      setLanguage,
      unitSystem,
      setUnitSystem,
      t,
      formatDist,
      isSyncingCloud,
      syncCloudNow,
      exportBackupData,
      isAppSettingsModalOpen,
      setIsAppSettingsModalOpen,
      openAppSettingsModal,
      closeAppSettingsModal,
      userPlan,
      setUserPlan,
      userAlbums,
      createAlbum,
      deleteAlbum,
      updateAlbum,
      addPhotoToAlbum,
      updatePhotoInAlbum,
      removePhotoFromAlbum,
      setProfileCoverPhoto,
      registerAlbumSharedWith,
      unregisterAlbumSharedWith,
      unshareAlbumGlobally,
      isUnlimitedModalOpen,
      openUnlimitedModal,
      closeUnlimitedModal,
      weekendPass,
      activateWeekendPass,
      partyPass,
      activatePartyPass,
      isUnlimited,
      quotaSettings,
      incognitoMode,
      silentReadMode,
      toggleIncognitoMode,
      toggleSilentReadMode,
      canClaimWeeklyFlash,
      weeklyFlashDaysRemaining,
      markWeeklyFlashClaimed,
      savedFilterPresets,
      saveFilterPreset,
      deleteFilterPreset,
      featureFlags,
    }),
    [
      appMode,
      setAppMode,
      resetModeData,
      cleanupUserSessionData,
      appSettings,
      updateAppSettings,
      glassAppearance,
      resolvedGlassTheme,
      systemPrefersDark,
      setGlassAppearance,
      contextPreset,
      setContextPreset,
      language,
      setLanguage,
      unitSystem,
      setUnitSystem,
      t,
      formatDist,
      isSyncingCloud,
      syncCloudNow,
      exportBackupData,
      isAppSettingsModalOpen,
      openAppSettingsModal,
      closeAppSettingsModal,
      userPlan,
      setUserPlan,
      userAlbums,
      createAlbum,
      deleteAlbum,
      updateAlbum,
      registerAlbumSharedWith,
      unregisterAlbumSharedWith,
      unshareAlbumGlobally,
      addPhotoToAlbum,
      updatePhotoInAlbum,
      removePhotoFromAlbum,
      setProfileCoverPhoto,
      isUnlimitedModalOpen,
      openUnlimitedModal,
      closeUnlimitedModal,
      weekendPass,
      activateWeekendPass,
      partyPass,
      activatePartyPass,
      isUnlimited,
      quotaSettings,
      incognitoMode,
      silentReadMode,
      toggleIncognitoMode,
      toggleSilentReadMode,
      canClaimWeeklyFlash,
      weeklyFlashDaysRemaining,
      markWeeklyFlashClaimed,
      savedFilterPresets,
      saveFilterPreset,
      deleteFilterPreset,
      featureFlags,
    ]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export const useSettings = (): SettingsContextType => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
};

export const useSettingsOptional = (): SettingsContextType | undefined => {
  return useContext(SettingsContext);
};
