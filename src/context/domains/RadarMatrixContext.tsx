"use client";

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  VesselProfile,
  RoleType,
  FilterState,
  ActiveNavView,
  ReceivedPulse,
  OnTheClockState,
  KinkMatrixMap,
  KinkPreferenceLevel,
  KinkMutualMatch,
  AmbientSoundVibeType,
  UserBoundarySetting,
  ProfileDossier,
  EncounterTestimonial,
  OperatingIntentMode,
  IntentClusterGroup,
  ChatMessage,
  TravelPlanInfo,
} from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { pickLang } from "@/lib/i18n/localize";
import {
  encodeGeohash,
  discretizeDistance,
  calculateHaversineDistance,
  computePresenceExpiry,
  isProfileActiveInMatrix,
  sortAndEnrichProfilesByProximity,
} from "@/lib/geo/GeospatialEngine";
import { calculateBatchProximityOffMainThread } from "@/lib/geo/proximityWorkerClient";
import { hasHostingCapability, canTravel, isInClubOrCruising } from "@/lib/geo/mobility";
import { FREE_TIER_LIMITS } from "@/lib/business/freeTierLimits";
import {
  subscribeToMatrixProfiles,
  updateMyMatrixPresence,
  isGhostOrMockProfileId,
} from "@/lib/firebase/matrixService";
import {
  sendPulseToCloud,
  subscribeToIncomingPulses,
  markPulseReadInCloud,
  returnPulseInCloud,
  clearPulseInCloud,
} from "@/lib/firebase/pulseService";
import { saveFullUserDataToCloud, FullUserDataPayload } from "@/lib/firebase/userDataService";
import { enqueueOfflineMutation } from "@/lib/sync/offlineMutationQueue";
import { loadFromStorage, saveToStorage, STORAGE_KEYS, getActiveAppMode } from "@/lib/storage/localStorageSync";
import { checkGenderInterestMatch } from "@/data/genderCatalog";
import { isDeletedUserId } from "@/lib/storage/deletedUsersRegistry";
import { fetchPublicProfileById } from "@/lib/firebase/profileService";
import { useAuth } from "./AuthContext";
import { useLogistics } from "./LogisticsContext";
import { useSettings } from "./SettingsContext";
import { useSafety } from "./SafetyContext";
import { useDiary } from "./DiaryContext";

/**
 * Crea un perfil fallback consistente si el usuario aún no cargó desde Firestore.
 * Garantiza que chats, agenda, fotos y pulsos NUNCA queden invisibles o colapsen la UI.
 */
export const createFallbackProfile = (id: string): VesselProfile => {
  const isMock = id.startsWith("vessel-");
  const fallbackCodename = isMock ? id.toUpperCase() : `USUARIO_${id.slice(0, 6).toUpperCase()}`;
  return {
    id,
    codename: fallbackCodename,
    age: 28,
    showAge: false,
    role: "Versatile",
    yoSoy: "Discreto / Perfil bajo",
    mobility: "Me muevo / voy",
    hivStatus: "Lo charlamos por privado",
    genderIdentity: "Hombre Cis",
    pronouns: "Él",
    orientation: "Gay",
    avatarUrl: "",
    isStylizedAvatar: true,
    bodyState: "dormant",
    coordinates: { lat: -33.1325, lng: -64.3470 },
    distanceMeters: 50,
    respectScore: 100,
    isAntiGhost: true,
    desires: [],
    intentions: [],
    boundaries: [],
    energyVibes: [],
    heightCm: 180,
    weightKg: 78,
    bodyArchetype: "Muscular / Athletic",
    intensity: 3,
    hosting: "Me muevo / voy",
    tagline: "VESSEL OPERATIVE",
    statement: "Operativo en la Matrix",
    verification: {
      isVerified: false,
      hasFacialPrivacy: true,
      badgeLabel: "NO VERIFICADO",
      trustScore: 80,
    },
    totalEncountersVerified: 0,
    galleryUrls: [],
    privateVault: [],
    testimonials: [],
    kinks: [],
    healthStatus: {
      prep: false,
      testedDate: "",
      details: "",
    },
  };
};

export const DEFAULT_FILTERS: FilterState = {
  bodyStates: ["open", "occupied", "dormant"],
  roles: [],
  minIntensity: 1,
  maxDistanceKm: 5,
  immediateHostOnly: false,
  selectedKinks: [],
  energyVibes: [],
  onlyAntiGhost: false,
  searchQuery: "",
  onlyVerified: false,
  onlyMutualKinks: false,
  genderInterests: undefined,
  onlyFavorites: false,
  onlyTappedMe: false,
  clearPhotoOnly: false,
  hasPrivateVaultOnly: false,
  prepOnly: false,
  minAge: null,
  maxAge: null,
};

const INITIAL_ON_THE_CLOCK: OnTheClockState = {
  isActive: false,
  expiresAt: null,
  durationMinutes: 30,
};

const INITIAL_MY_KINK_MATRIX: KinkMatrixMap = {
  leather: "love",
  darkroom: "love",
  "raw-carnal": "curious",
};

export type RadarSortOption = "distance" | "recent" | "affinity" | "respect";

export interface RadarMatrixContextType {
  profiles: VesselProfile[];
  updateProfile: (profileId: string, updates: Partial<VesselProfile>) => void;
  resetProfilesToDefault: () => void;
  filteredProfiles: VesselProfile[];
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  resetFilters: () => void;
  radarSortBy: RadarSortOption;
  setRadarSortBy: React.Dispatch<React.SetStateAction<RadarSortOption>>;
  activeView: ActiveNavView;
  setActiveView: (view: ActiveNavView) => void;
  selectedProfile: VesselProfile | null;
  setSelectedProfile: (profile: VesselProfile | null) => void;
  transmissions: Record<string, number>;
  sentPulsesMeta: Record<string, { lastSentAt: string; syncStatus?: "synced" | "queued_offline" }>;
  transmitSignal: (profileId: string, options?: { isPriority?: boolean; note?: string }) => void;
  receivedPulses: ReceivedPulse[];
  returnPulse: (profileId: string) => void;
  markPulsesAsRead: () => void;
  markProfilePulseAsRead: (profileId: string) => void;
  clearPulse: (pulseId: string) => void;
  clearAllReadPulses: () => void;
  unreadPulsesCount: number;
  isFilterDrawerOpen: boolean;
  setIsFilterDrawerOpen: (open: boolean) => void;
  myOnTheClock: OnTheClockState;
  startOnTheClock: (durationMinutes: number, note?: string) => void;
  stopOnTheClock: () => void;
  isOnTheClockFilterActive: boolean;
  setIsOnTheClockFilterActive: (active: boolean) => void;
  myKinkMatrix: KinkMatrixMap;
  setKinkPreference: (kinkId: string, level: KinkPreferenceLevel) => void;
  getMutualKinkMatches: (theirKinkMatrix?: KinkMatrixMap) => KinkMutualMatch[];
  myAmbientVibe: AmbientSoundVibeType;
  setMyAmbientVibe: (vibe: AmbientSoundVibeType) => void;
  isPlayingAmbientTone: boolean;
  playAmbientTonePreview: (vibe: AmbientSoundVibeType) => void;
  stopAmbientTonePreview: () => void;
  myFullProfile: VesselProfile;
  hasMutualPulse: (profileId: string) => boolean;
  matrixTab: "people" | "places";
  setMatrixTab: (tab: "people" | "places") => void;
  favoriteProfileIds: string[];
  toggleFavoriteProfile: (profileId: string) => void;
  isFavoriteProfile: (profileId: string) => boolean;
  operatingIntent: OperatingIntentMode;
  setOperatingIntent: (intent: OperatingIntentMode) => void;
  intentClusters: IntentClusterGroup[];
  knownProfiles: Record<string, VesselProfile>;
  getProfileById: (idOrCodename: string) => VesselProfile | undefined;
  getKnownProfile: (id: string) => VesselProfile | undefined;
  registerKnownProfiles: (profiles: VesselProfile[]) => void;
  boundaries?: Record<string, UserBoundarySetting>;
  profileDossiers?: Record<string, ProfileDossier>;
}

const RadarMatrixContext = createContext<RadarMatrixContextType | undefined>(undefined);

interface RadarMatrixProviderProps {
  children: React.ReactNode;
  boundaries?: Record<string, UserBoundarySetting>;
  profileDossiers?: Record<string, ProfileDossier>;
  myReceivedTestimonials?: EncounterTestimonial[];
}

export const RadarMatrixProvider: React.FC<RadarMatrixProviderProps> = ({
  children,
  boundaries: propBoundaries,
  profileDossiers: propProfileDossiers,
  myReceivedTestimonials: propTestimonials,
}) => {
  // 2026 Architecture: RadarMatrixProvider completamente desacoplado de useChat()
  // Las boundaries se leen de props o de almacenamiento persistente con actualización reactiva por evento
  const [boundaries, setBoundaries] = useState<Record<string, UserBoundarySetting>>(() => {
    return propBoundaries ?? loadFromStorage<Record<string, UserBoundarySetting>>(STORAGE_KEYS.BOUNDARIES, {});
  });

  useEffect(() => {
    if (propBoundaries) {
      setBoundaries(propBoundaries);
      return;
    }
    const handleBoundariesChanged = (e: Event) => {
      const customEvent = e as CustomEvent<Record<string, UserBoundarySetting>>;
      if (customEvent.detail) {
        setBoundaries(customEvent.detail);
      } else {
        setBoundaries(loadFromStorage<Record<string, UserBoundarySetting>>(STORAGE_KEYS.BOUNDARIES, {}));
      }
    };
    if (typeof window !== "undefined") {
      window.addEventListener("vessel_boundaries_changed", handleBoundariesChanged);
      return () => window.removeEventListener("vessel_boundaries_changed", handleBoundariesChanged);
    }
  }, [propBoundaries]);

  let diaryDossiers: Record<string, ProfileDossier> | undefined;
  let diaryTestimonials: EncounterTestimonial[] | undefined;
  try {
    const diary = useDiary();
    diaryDossiers = diary.profileDossiers;
    diaryTestimonials = diary.myReceivedTestimonials;
  } catch {
    // standalone fallback
  }

  const profileDossiers = useMemo(
    () => propProfileDossiers ?? diaryDossiers ?? {},
    [propProfileDossiers, diaryDossiers]
  );
  const myReceivedTestimonials = useMemo(
    () => propTestimonials ?? diaryTestimonials ?? [],
    [propTestimonials, diaryTestimonials]
  );

  const { myProfile, myBodyState, updateMyProfile, currentUserUid, authUser } = useAuth();
  const {
    myCoordinates,
    geoPrivacyLevel,
    myHostCard,
    updateMyHostCard,
    myVoiceVibe,
    myExitProtocol,
    myDuoLink,
    nightlifeEvents,
    activeCheckin,
    isGpsHibernating,
    lastGpsPingAt,
    travelMode,
  } = useLogistics();
  const { language, userAlbums, isUnlimited, incognitoMode, openUnlimitedModal, quotaSettings } = useSettings();
  const maxFreeFavorites =
    quotaSettings?.maxFreeFavorites ?? FREE_TIER_LIMITS.maxFreeFavorites;
  const { stealthMode } = useSafety();
  const effectiveStealthMode = stealthMode || Boolean(isUnlimited && incognitoMode);

  const travelVirtualLat = travelMode?.virtualCoords?.lat;
  const travelVirtualLng = travelMode?.virtualCoords?.lng;

  const effectiveRadarCoords = useMemo(() => {
    if (
      travelMode?.isActive &&
      typeof travelVirtualLat === "number" &&
      typeof travelVirtualLng === "number" &&
      Number.isFinite(travelVirtualLat) &&
      Number.isFinite(travelVirtualLng) &&
      (travelVirtualLat !== 0 || travelVirtualLng !== 0)
    ) {
      return { lat: travelVirtualLat, lng: travelVirtualLng };
    }
    return myCoordinates;
  }, [travelMode?.isActive, travelVirtualLat, travelVirtualLng, myCoordinates]);

  const activeTravelPlan: TravelPlanInfo | null = useMemo(() => {
    if (!travelMode?.isActive || !travelMode?.announceTrip || !isUnlimited || !travelMode.cityName) {
      return null;
    }
    return {
      cityName: travelMode.cityName,
      country: travelMode.country || "Argentina",
      arrivalDate: travelMode.arrivalDate ?? null,
      departureDate: travelMode.departureDate ?? null,
      virtualCoords: travelMode.virtualCoords,
    };
  }, [
    travelMode?.isActive,
    travelMode?.announceTrip,
    travelMode?.cityName,
    travelMode?.country,
    travelMode?.arrivalDate,
    travelMode?.departureDate,
    travelMode?.virtualCoords,
    isUnlimited,
  ]);

  const [profiles, setProfiles] = useState<VesselProfile[]>([]);

  // Registro persistente de todos los perfiles conocidos (para que chats, agenda, fotos y pulsos NUNCA desaparezcan)
  const [knownProfiles, setKnownProfiles] = useState<Record<string, VesselProfile>>(() => {
    return loadFromStorage<Record<string, VesselProfile>>(STORAGE_KEYS.KNOWN_PROFILES, {}) || {};
  });

  const registerKnownProfiles = useCallback((newProfiles: VesselProfile[]) => {
    if (!newProfiles || newProfiles.length === 0) return;
    setKnownProfiles((prev) => {
      let changed = false;
      const next = { ...prev };
      newProfiles.forEach((p) => {
        if (!p || !p.id) return;
        const existing = next[p.id];
        if (
          !existing ||
          existing.avatarUrl !== p.avatarUrl ||
          existing.codename !== p.codename ||
          existing.bodyState !== p.bodyState ||
          existing.role !== p.role
        ) {
          next[p.id] = { ...(existing || {}), ...p };
          changed = true;
        }
      });
      if (changed) {
        saveToStorage(STORAGE_KEYS.KNOWN_PROFILES, next);
      }
      return changed ? next : prev;
    });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleKnownProfileHydrated = (event: Event) => {
      const customEvent = event as CustomEvent<VesselProfile | undefined>;
      const profile = customEvent.detail;
      if (profile && profile.id) {
        registerKnownProfiles([profile]);
      }
    };
    window.addEventListener("vessel:known-profile-hydrated", handleKnownProfileHydrated);
    return () => {
      window.removeEventListener("vessel:known-profile-hydrated", handleKnownProfileHydrated);
    };
  }, [registerKnownProfiles]);

  const getKnownProfile = useCallback(
    (id: string): VesselProfile | undefined => {
      if (!id) return undefined;
      return knownProfiles[id];
    },
    [knownProfiles]
  );

  const getProfileById = useCallback(
    (idOrCodename: string): VesselProfile | undefined => {
      if (!idOrCodename) return undefined;
      const normalized = idOrCodename.toLowerCase();

      // 1. Matriz activa (radar)
      const inActive = profiles.find(
        (p) => p.id === idOrCodename || (p.codename && p.codename.toLowerCase() === normalized)
      );
      if (inActive) return inActive;

      // 2. Caché persistente conocida
      if (knownProfiles[idOrCodename]) return knownProfiles[idOrCodename];
      const inKnown = Object.values(knownProfiles).find(
        (p) => p.codename && p.codename.toLowerCase() === normalized
      );
      if (inKnown) return inKnown;

      // 3. Si no está en caché, disparar fetch asíncrono a Firestore
      if (idOrCodename !== "me" && idOrCodename !== "local-user" && idOrCodename !== "unauthenticated" && idOrCodename !== "system") {
        fetchPublicProfileById(idOrCodename)
          .then((fetched) => {
            if (fetched) {
              registerKnownProfiles([fetched]);
            }
          })
          .catch(() => {});
      }

      return undefined;
    },
    [profiles, knownProfiles, registerKnownProfiles]
  );

  const [filters, setFiltersState] = useState<FilterState>(() => {
    const saved = loadFromStorage<Partial<FilterState> | null>(STORAGE_KEYS.FILTERS, null);
    if (!saved) return DEFAULT_FILTERS;
    return {
      ...DEFAULT_FILTERS,
      ...saved,
    };
  });

  const [radarSortBy, setRadarSortBy] = useState<RadarSortOption>("distance");

  const setFilters: React.Dispatch<React.SetStateAction<FilterState>> = useCallback(
    (action) => {
      setFiltersState((prev) => {
        const next = typeof action === "function" ? action(prev) : action;
        saveToStorage(STORAGE_KEYS.FILTERS, next);
        return next;
      });
    },
    []
  );

  const prevRolesRef = useRef<RoleType[] | undefined>(undefined);

  // Sincronizar roles de filtros con seekingRoles del perfil en Firestore
  // Se ejecuta en un useEffect para evitar mutar AuthProvider durante la fase de render de RadarMatrixProvider
  useEffect(() => {
    if (
      updateMyProfile &&
      currentUserUid &&
      currentUserUid !== "local-user" &&
      currentUserUid !== "unauthenticated"
    ) {
      if (prevRolesRef.current !== undefined) {
        if (JSON.stringify(prevRolesRef.current) !== JSON.stringify(filters.roles)) {
          updateMyProfile({ seekingRoles: filters.roles });
        }
      }
      prevRolesRef.current = filters.roles;
    }
  }, [filters.roles, updateMyProfile, currentUserUid]);

  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState<boolean>(false);
  const [selectedProfile, setSelectedProfile] = useState<VesselProfile | null>(null);
  const [activeView, setActiveViewState] = useState<ActiveNavView>("grid");

  const setActiveView = useCallback((view: ActiveNavView) => {
    setActiveViewState(view);
  }, []);
  const [matrixTab, setMatrixTabState] = useState<"people" | "places">("people");
  const [operatingIntent, setOperatingIntentState] = useState<OperatingIntentMode>(() => {
    return loadFromStorage<OperatingIntentMode>(STORAGE_KEYS.OPERATING_INTENT, "now", getActiveAppMode());
  });

  const setOperatingIntent = useCallback((intent: OperatingIntentMode) => {
    audioEngine.playSubBass(55, 0.12);
    setOperatingIntentState(intent);
    saveToStorage(STORAGE_KEYS.OPERATING_INTENT, intent, getActiveAppMode());
  }, []);

  const [favoriteProfileIds, setFavoriteProfileIds] = useState<string[]>(() => {
    return loadFromStorage<string[]>(STORAGE_KEYS.FAVORITES, [], getActiveAppMode());
  });

  const toggleFavoriteProfile = useCallback(
    (profileId: string) => {
      if (!profileId || profileId === "me") return;
      const alreadyExists = favoriteProfileIds.includes(profileId);
      if (!alreadyExists && !isUnlimited && favoriteProfileIds.length >= maxFreeFavorites) {
        audioEngine.playSubBass(60);
        openUnlimitedModal();
        return;
      }

      setFavoriteProfileIds((prev) => {
        const exists = prev.includes(profileId);
        const next = exists ? prev.filter((id) => id !== profileId) : [...prev, profileId];
        saveToStorage(STORAGE_KEYS.FAVORITES, next, getActiveAppMode());
        if (currentUserUid && currentUserUid !== "local-user" && currentUserUid !== "unauthenticated") {
          saveFullUserDataToCloud(currentUserUid, { favoriteProfileIds: next });
        }
        return next;
      });
      audioEngine.playPulse();
    },
    [currentUserUid, favoriteProfileIds, isUnlimited, maxFreeFavorites, openUnlimitedModal]
  );

  const isFavoriteProfile = useCallback(
    (profileId: string): boolean => {
      return favoriteProfileIds.includes(profileId);
    },
    [favoriteProfileIds]
  );

  const setMatrixTab = useCallback((tab: "people" | "places") => {
    setMatrixTabState(tab);
    audioEngine.playPulse();
  }, []);

  const [transmissions, setTransmissions] = useState<Record<string, number>>({});
  const transmissionsRef = useRef(transmissions);
  useEffect(() => {
    transmissionsRef.current = transmissions;
  }, [transmissions]);
  const [sentPulsesMeta, setSentPulsesMeta] = useState<
    Record<string, { lastSentAt: string; syncStatus?: "synced" | "queued_offline" }>
  >({});
  const [receivedPulses, setReceivedPulses] = useState<ReceivedPulse[]>(() => {
    const local = loadFromStorage<ReceivedPulse[]>(STORAGE_KEYS.RECEIVED_PULSES, []);
    return (local || []).filter((p) => !isGhostOrMockProfileId(p.fromProfileId));
  });
  const receivedPulsesRef = useRef(receivedPulses);
  useEffect(() => {
    receivedPulsesRef.current = receivedPulses;
  }, [receivedPulses]);

  const [myOnTheClock, setMyOnTheClock] = useState<OnTheClockState>(INITIAL_ON_THE_CLOCK);
  const [isOnTheClockFilterActive, setIsOnTheClockFilterActive] = useState<boolean>(false);
  const [myKinkMatrix, setMyKinkMatrix] = useState<KinkMatrixMap>(() => ({}));
  const [myAmbientVibe, setMyAmbientVibeState] = useState<AmbientSoundVibeType>("subbass_50hz");
  const [isPlayingAmbientTone, setIsPlayingAmbientTone] = useState(false);

  // Hidratación local-first unificada
  useEffect(() => {
    const localReceivedPulses = loadFromStorage<ReceivedPulse[]>(STORAGE_KEYS.RECEIVED_PULSES, []);
    const cleanPulses = (localReceivedPulses || []).filter((p) => !isGhostOrMockProfileId(p.fromProfileId));
    setReceivedPulses(cleanPulses);
    if (localReceivedPulses && localReceivedPulses.length !== cleanPulses.length) {
      saveToStorage(STORAGE_KEYS.RECEIVED_PULSES, cleanPulses);
    }

    const localOnTheClock = loadFromStorage<OnTheClockState>(STORAGE_KEYS.ON_THE_CLOCK, INITIAL_ON_THE_CLOCK);
    if (localOnTheClock && localOnTheClock.expiresAt && new Date(localOnTheClock.expiresAt).getTime() > Date.now()) {
      setMyOnTheClock(localOnTheClock);
    }

    const localKinkMatrix = loadFromStorage<KinkMatrixMap>(STORAGE_KEYS.KINK_MATRIX, {});
    if (localKinkMatrix) {
      const keys = Object.keys(localKinkMatrix);
      const isLegacyMockKinks =
        keys.length === 3 &&
        localKinkMatrix.leather === "love" &&
        localKinkMatrix.darkroom === "love" &&
        localKinkMatrix["raw-carnal"] === "curious";
      if (isLegacyMockKinks) {
        setMyKinkMatrix({});
        saveToStorage(STORAGE_KEYS.KINK_MATRIX, {});
      } else {
        setMyKinkMatrix(localKinkMatrix);
      }
    } else {
      setMyKinkMatrix({});
    }

    const localAmbientVibe = loadFromStorage<AmbientSoundVibeType>(STORAGE_KEYS.AMBIENT_VIBE, "subbass_50hz");
    if (localAmbientVibe) setMyAmbientVibeState(localAmbientVibe);

    const localFavorites = loadFromStorage<string[]>(STORAGE_KEYS.FAVORITES, []);
    setFavoriteProfileIds(localFavorites || []);

    const localFilters = loadFromStorage<Partial<FilterState> | null>(STORAGE_KEYS.FILTERS, null);
    if (localFilters && Object.keys(localFilters).length > 0) {
      setFiltersState({ ...DEFAULT_FILTERS, ...localFilters });
    }

    // Sincronización reactiva con sembrado o purga de demos
    const handleDemoSync = () => {
      const refreshedPulses = loadFromStorage<ReceivedPulse[]>(STORAGE_KEYS.RECEIVED_PULSES, []);
      const clean = (refreshedPulses || []).filter((p) => !isGhostOrMockProfileId(p.fromProfileId));
      setReceivedPulses(clean);
      const refreshedTrans = loadFromStorage<Record<string, number>>("vessel_transmissions_v1", {});
      if (refreshedTrans) setTransmissions(refreshedTrans);
      const refreshedFavs = loadFromStorage<string[]>(STORAGE_KEYS.FAVORITES, []);
      if (refreshedFavs) setFavoriteProfileIds(refreshedFavs);
      const refreshedBoundaries = loadFromStorage<Record<string, UserBoundarySetting>>(STORAGE_KEYS.BOUNDARIES, {});
      if (refreshedBoundaries) setBoundaries(refreshedBoundaries);
    };
    window.addEventListener("vessel:demo-sync", handleDemoSync);
    return () => {
      window.removeEventListener("vessel:demo-sync", handleDemoSync);
    };
  }, []);

  // Sincronización reactiva desde Firestore cuando el usuario inicia sesión o cambia de cuenta
  useEffect(() => {
    const handleCloudHydrated = (e: Event) => {
      const detail = (e as CustomEvent<{ uid: string; cloudData: FullUserDataPayload }>).detail;
      if (!detail || !detail.cloudData) return;
      const { cloudData } = detail;

      const userKinks = cloudData.kinkMatrix || {};
      setMyKinkMatrix((prev) => {
        const prevKeys = Object.keys(prev);
        const nextKeys = Object.keys(userKinks);
        if (
          prevKeys.length === nextKeys.length &&
          prevKeys.every((k) => prev[k] === userKinks[k])
        ) {
          return prev;
        }
        saveToStorage(STORAGE_KEYS.KINK_MATRIX, userKinks);
        return userKinks;
      });

      if (cloudData.ambientVibe) {
        setMyAmbientVibeState(cloudData.ambientVibe);
        saveToStorage(STORAGE_KEYS.AMBIENT_VIBE, cloudData.ambientVibe);
      }

      if (cloudData.favoriteProfileIds) {
        setFavoriteProfileIds((prev) => {
          if (
            prev.length === cloudData.favoriteProfileIds!.length &&
            prev.every((id, i) => id === cloudData.favoriteProfileIds![i])
          ) {
            return prev;
          }
          saveToStorage(STORAGE_KEYS.FAVORITES, cloudData.favoriteProfileIds!);
          return cloudData.favoriteProfileIds!;
        });
      } else {
        setFavoriteProfileIds((prev) => (prev.length === 0 ? prev : []));
      }

      // Solo aplicar seekingRoles e intereses desde la nube si el usuario JAMÁS ha configurado filtros en este cliente
      const existingFilters = loadFromStorage<Partial<FilterState> | null>(STORAGE_KEYS.FILTERS, null);
      const hasConfiguredFilters =
        existingFilters !== null &&
        (existingFilters.roles !== undefined || existingFilters.genderInterests !== undefined);
      const cloudRoles =
        cloudData.profile?.seekingRoles &&
        Array.isArray(cloudData.profile.seekingRoles) &&
        cloudData.profile.seekingRoles.length > 0
          ? cloudData.profile.seekingRoles
          : undefined;
      const cloudInterests =
        cloudData.profile?.genderInterests &&
        Array.isArray(cloudData.profile.genderInterests) &&
        cloudData.profile.genderInterests.length > 0
          ? cloudData.profile.genderInterests
          : undefined;
      if (!hasConfiguredFilters && (cloudRoles || cloudInterests)) {
        setFilters((prev) => {
          const next = {
            ...prev,
            ...(cloudRoles ? { roles: cloudRoles } : {}),
            ...(cloudInterests ? { genderInterests: cloudInterests } : {}),
          };
          saveToStorage(STORAGE_KEYS.FILTERS, next);
          return next;
        });
      }
    };

    const handleUserSwitched = () => {
      const defaultKinks = {};
      setMyKinkMatrix(defaultKinks);
      setFavoriteProfileIds([]);
      const saved = loadFromStorage<Partial<FilterState> | null>(STORAGE_KEYS.FILTERS, null);
      if (saved && Object.keys(saved).length > 0) {
        setFiltersState({ ...DEFAULT_FILTERS, ...saved });
      } else {
        setFiltersState(DEFAULT_FILTERS);
      }
    };

    const handleOfflineQueueFlushed = () => {
      setSentPulsesMeta((prev) => {
        let changed = false;
        const next = { ...prev };
        for (const [key, val] of Object.entries(next)) {
          if (val.syncStatus === "queued_offline") {
            next[key] = { ...val, syncStatus: "synced" };
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    };

    window.addEventListener("vessel:cloud-user-hydrated", handleCloudHydrated);
    window.addEventListener("vessel:user-switched", handleUserSwitched);
    window.addEventListener("vessel:offline-queue-flushed", handleOfflineQueueFlushed);
    return () => {
      window.removeEventListener("vessel:cloud-user-hydrated", handleCloudHydrated);
      window.removeEventListener("vessel:user-switched", handleUserSwitched);
      window.removeEventListener("vessel:offline-queue-flushed", handleOfflineQueueFlushed);
    };
  }, [setFilters]);

  const [rawBaseProfiles, setRawBaseProfiles] = useState<VesselProfile[]>([]);

  // 1. Suscripción a perfiles públicos de la matriz en Firestore (Desacoplada de myCoordinates / GPS)
  useEffect(() => {
    const unsubMatrix = subscribeToMatrixProfiles((cloudProfiles) => {
      const now = Date.now();
      const validCloudProfiles = cloudProfiles.filter(
        (cp) =>
          cp.id !== currentUserUid &&
          cp.id !== "me" &&
          cp.id !== "unauthenticated" &&
          !isDeletedUserId(cp.id)
      );
      // Registrar perfiles en la caché persistente para que chats, fotos, agenda y pulsos NUNCA desaparezcan
      registerKnownProfiles(validCloudProfiles);

      const activeOthers = validCloudProfiles.filter((cp) => isProfileActiveInMatrix(cp, now));
      setRawBaseProfiles((prev) => {
        if (
          prev.length === activeOthers.length &&
          prev.every(
            (p, i) =>
              p.id === activeOthers[i].id &&
              p.lastActiveAt === activeOthers[i].lastActiveAt &&
              p.bodyState === activeOthers[i].bodyState &&
              p.avatarUrl === activeOthers[i].avatarUrl &&
              p.mobility === activeOthers[i].mobility
          )
        ) {
          return prev;
        }
        return activeOthers;
      });
    });

    // Barrido periódico cada 30s para expulsar de la Matrix radar perfiles cuyo TTL de 1 hora haya expirado o hayan sido eliminados
    const ttlSweepInterval = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      const now = Date.now();
      setRawBaseProfiles((prev) => {
        const next = prev.filter((cp) => !isDeletedUserId(cp.id) && isProfileActiveInMatrix(cp, now));
        if (next.length === prev.length) return prev;
        return next;
      });
    }, 30000);

    return () => {
      unsubMatrix();
      clearInterval(ttlSweepInterval);
    };
  }, [currentUserUid, registerKnownProfiles]);

  // 2. Cómputo geoespacial en segundo plano (Web Worker fuera del Main Thread) reactivo a coordenadas o perfiles
  useEffect(() => {
    let isCancelled = false;
    const currentBase = rawBaseProfiles;

    if (currentBase.length === 0) {
      setProfiles([]);
      return;
    }

    calculateBatchProximityOffMainThread(effectiveRadarCoords, currentBase)
      .then((results) => {
        if (isCancelled) return;
        const distMap = new Map(results.map((r) => [r.id, r.distanceMeters]));
        const enriched = currentBase.map((p) => ({
          ...p,
          distanceMeters: distMap.get(p.id) ?? p.distanceMeters ?? 300,
        }));
        enriched.sort((a, b) => {
          const verifiedA = a.verification?.isVerified ? 1 : 0;
          const verifiedB = b.verification?.isVerified ? 1 : 0;
          if (verifiedA !== verifiedB) return verifiedB - verifiedA;
          const antiGhostA = a.isAntiGhost ? 1 : 0;
          const antiGhostB = b.isAntiGhost ? 1 : 0;
          if (antiGhostA !== antiGhostB) return antiGhostB - antiGhostA;
          return (a.distanceMeters ?? 999999) - (b.distanceMeters ?? 999999);
        });
        setProfiles((prev) => {
          if (
            prev.length === enriched.length &&
            prev.every(
              (p, i) =>
                p.id === enriched[i].id &&
                p.distanceMeters === enriched[i].distanceMeters &&
                p.bodyState === enriched[i].bodyState &&
                p.avatarUrl === enriched[i].avatarUrl &&
                p.codename === enriched[i].codename
            )
          ) {
            return prev;
          }
          return enriched;
        });
      })
      .catch(() => {
        if (isCancelled) return;
        setProfiles((prev) => {
          const fallback = sortAndEnrichProfilesByProximity(currentBase, effectiveRadarCoords);
          if (
            prev.length === fallback.length &&
            prev.every(
              (p, i) =>
                p.id === fallback[i].id &&
                p.distanceMeters === fallback[i].distanceMeters &&
                p.bodyState === fallback[i].bodyState
            )
          ) {
            return prev;
          }
          return fallback;
        });
      });

    return () => {
      isCancelled = true;
    };
  }, [rawBaseProfiles, effectiveRadarCoords]);

  // Suscripción en tiempo real a pulsos entrantes en Firestore
  useEffect(() => {
    if (!currentUserUid || currentUserUid === "local-user" || currentUserUid === "unauthenticated" || !authUser) return;

    const unsubPulses = subscribeToIncomingPulses(currentUserUid, (cloudPulses) => {
      if (!cloudPulses || cloudPulses.length === 0) return;

      const existingIds = new Set(receivedPulsesRef.current.map((p) => p.id));
      const hasNewIncoming = cloudPulses.some((p) => !existingIds.has(p.id) && !p.isRead);

      setReceivedPulses((prev) => {
        const map = new Map<string, ReceivedPulse>();
        prev.forEach((p) => map.set(p.id, p));
        cloudPulses.forEach((p) => map.set(p.id, p));
        const merged = Array.from(map.values());
        saveToStorage(STORAGE_KEYS.RECEIVED_PULSES, merged);
        return merged;
      });

      if (hasNewIncoming) {
        audioEngine.playNudgeReceived();
      }
    });

    return () => {
      unsubPulses();
    };
  }, [currentUserUid, authUser]);

  const presenceSnapshotRef = useRef({
    activeCheckin,
    myCoordinates,
    myHostCard,
    myProfile,
    galleryUrls: [] as string[],
  });

  // Publicar presencia en la nube cuando el usuario abre la app o confirma Modo Fiesta (Debounceado para evitar saturación de Firestore)
  useEffect(() => {
    if (!currentUserUid || currentUserUid === "local-user" || currentUserUid === "unauthenticated" || !authUser) return;
    if (authUser.isAnonymous || authUser.email?.endsWith("@vessel.dev")) return;
    const cleanCodename = (myProfile.codename || "").trim().toUpperCase();
    if (!cleanCodename || cleanCodename === "VESSEL_USER") return;
    if (myProfile.avatarUrl?.includes("images.unsplash.com")) return;

    const isPartyAnchored = Boolean(activeCheckin?.venueName) || isGpsHibernating;
    const nowMs = lastGpsPingAt || Date.now();

    const timer = setTimeout(() => {
      const snap = presenceSnapshotRef.current;
      updateMyMatrixPresence(currentUserUid, {
        id: currentUserUid,
        codename: snap.myProfile.codename,
        age: snap.myProfile.age || 28,
        role: snap.myProfile.role || "Versátil",
        yoSoy: snap.myProfile.yoSoy || "tranqui",
        mobility: snap.myProfile.mobility || "se_desplaza",
        avatarUrl: snap.myProfile.avatarUrl || "",
        isStylizedAvatar: !!snap.myProfile.isStylizedAvatar,
        isFogMode: !!snap.myProfile.isFogMode,
        bodyState: myBodyState,
        coordinates: snap.myCoordinates,
        intensity: 3,
        statement: snap.myProfile.intentions?.join(" · ") || "Disponible",
        verification: snap.myProfile.verification,
        isAntiGhost: !!snap.myProfile.isAntiGhost,
        hostCard: snap.myHostCard,
        energyVibes: snap.myProfile.energyVibes || [],
        desires: snap.myProfile.desires || [],
        intentions: snap.myProfile.intentions || [],
        boundaries: snap.myProfile.boundaries || [],
        galleryUrls: snap.galleryUrls || [],
        lastActiveAt: nowMs,
        presenceExpiresAt: computePresenceExpiry(isPartyAnchored, nowMs),
        isPartyAnchored,
        partyVenueName: snap.activeCheckin?.venueName,
        travelPlan: activeTravelPlan,
      });
    }, 1200);

    return () => clearTimeout(timer);
  }, [
    currentUserUid,
    authUser,
    myProfile.codename,
    myProfile.age,
    myProfile.role,
    myProfile.yoSoy,
    myProfile.mobility,
    myProfile.avatarUrl,
    myBodyState,
    myCoordinates.lat,
    myCoordinates.lng,
    myHostCard.hasPlace,
    activeCheckin?.venueName,
    isGpsHibernating,
    lastGpsPingAt,
    activeTravelPlan,
  ]);



  const updateProfile = useCallback((profileId: string, updates: Partial<VesselProfile>) => {
    setProfiles((prev) => {
      const next = prev.map((p) => (p.id === profileId ? { ...p, ...updates } : p));
      saveToStorage(STORAGE_KEYS.CUSTOM_PROFILES, next);
      return next;
    });
    audioEngine.playPulse();
  }, []);

  const resetProfilesToDefault = useCallback(() => {
    setProfiles([]);
    saveToStorage(STORAGE_KEYS.CUSTOM_PROFILES, []);
    audioEngine.playSignalSent();
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({
      ...DEFAULT_FILTERS,
      roles: [],
      genderInterests: ["all"],
    });
  }, [setFilters]);

  const transmitSignal = useCallback(
    (profileId: string, options?: { isPriority?: boolean; note?: string }) => {
      const cleanNote = isUnlimited ? options?.note?.trim().slice(0, 80) : undefined;
      const alreadySent = (transmissionsRef.current[profileId] || 0) > 0;

      // Simplificación 1-toque por perfil: si ya enviaste toque y no estás mandando nota prioritaria, actúa como toggle limpio
      if (alreadySent && !cleanNote) {
        setTransmissions((prev) => ({
          ...prev,
          [profileId]: 0,
        }));
        audioEngine.playPulse();
        return;
      }

      const nowIso = new Date().toISOString();
      const canUsePriority = Boolean(isUnlimited && options?.isPriority);

      setTransmissions((prev) => ({
        ...prev,
        [profileId]: 1,
      }));
      setSentPulsesMeta((prev) => ({
        ...prev,
        [profileId]: { lastSentAt: nowIso, syncStatus: "synced" },
      }));
      audioEngine.playSignalSent();

      let matchedPulseId: string | null = null;
      const hasIncoming = receivedPulsesRef.current.some(
        (p) => p.fromProfileId === profileId || p.fromCodename === profileId
      );
      if (hasIncoming) {
        setReceivedPulses((prev) => {
          const next = prev.map((p) => {
            if (p.fromProfileId === profileId || p.fromCodename === profileId) {
              matchedPulseId = p.id;
              return { ...p, returned: true, isRead: true };
            }
            return p;
          });
          saveToStorage(STORAGE_KEYS.RECEIVED_PULSES, next);
          return next;
        });
      }

      if (currentUserUid && currentUserUid !== "local-user") {
        const senderId = currentUserUid || "me";
        sendPulseToCloud(
          currentUserUid,
          senderId,
          profileId,
          myProfile.codename || "VESSEL_USER",
          canUsePriority || cleanNote
            ? { isPriority: canUsePriority, note: cleanNote }
            : undefined
        ).catch((err) => {
          console.warn("Error enviando pulso a la nube:", err);
          enqueueOfflineMutation("SEND_PULSE", {
            currentUserUid,
            fromUid: senderId,
            toUid: profileId,
            fromCodename: myProfile.codename || "VESSEL_USER",
          });
          setSentPulsesMeta((prev) => ({
            ...prev,
            [profileId]: { lastSentAt: nowIso, syncStatus: "queued_offline" },
          }));
        });
        if (matchedPulseId) {
          returnPulseInCloud(matchedPulseId).catch((err) =>
            console.warn("Error marcando pulso devuelto en Firestore:", err)
          );
        }
      }
    },
    [currentUserUid, myProfile.codename, isUnlimited]
  );

  const returnPulse = useCallback(
    (profileId: string) => {
      const nowIso = new Date().toISOString();
      setTransmissions((prev) => ({
        ...prev,
        [profileId]: 1,
      }));
      setSentPulsesMeta((prev) => ({
        ...prev,
        [profileId]: { lastSentAt: nowIso, syncStatus: "synced" },
      }));
      audioEngine.playSignalSent();

      let matchedPulseId: string | null = null;
      setReceivedPulses((prev) => {
        const next = prev.map((p) => {
          if (p.fromProfileId === profileId || p.fromCodename === profileId) {
            matchedPulseId = p.id;
            return { ...p, returned: true, isRead: true };
          }
          return p;
        });
        saveToStorage(STORAGE_KEYS.RECEIVED_PULSES, next);
        return next;
      });

      if (currentUserUid && currentUserUid !== "local-user") {
        const senderId = currentUserUid || "me";
        sendPulseToCloud(
          currentUserUid,
          senderId,
          profileId,
          myProfile.codename || "VESSEL_USER"
        ).catch((err) => {
          console.warn("Error devolviendo pulso a la nube:", err);
          enqueueOfflineMutation("SEND_PULSE", {
            currentUserUid,
            fromUid: senderId,
            toUid: profileId,
            fromCodename: myProfile.codename || "VESSEL_USER",
          });
        });
        if (matchedPulseId) {
          returnPulseInCloud(matchedPulseId).catch((err) =>
            console.warn("Error marcando pulso devuelto en Firestore:", err)
          );
        }
      }
    },
    [currentUserUid, myProfile.codename]
  );

  const markPulsesAsRead = useCallback(() => {
    setReceivedPulses((prev) => {
      const hasUnread = prev.some((p) => !p.isRead);
      if (!hasUnread) return prev;
      const next = prev.map((p) => {
        if (!p.isRead && currentUserUid && currentUserUid !== "local-user") {
          markPulseReadInCloud(p.id).catch((err) =>
            console.warn("Error marcando leído en nube:", err)
          );
        }
        return { ...p, isRead: true };
      });
      saveToStorage(STORAGE_KEYS.RECEIVED_PULSES, next);
      return next;
    });
  }, [currentUserUid]);

  const markProfilePulseAsRead = useCallback(
    (profileId: string) => {
      setReceivedPulses((prev) => {
        let changed = false;
        const next = prev.map((p) => {
          if (
            !p.isRead &&
            (p.fromProfileId === profileId || p.fromCodename === profileId)
          ) {
            changed = true;
            if (currentUserUid && currentUserUid !== "local-user") {
              markPulseReadInCloud(p.id).catch((err) =>
                console.warn("Error marcando pulso leído en nube:", err)
              );
            }
            return { ...p, isRead: true };
          }
          return p;
        });
        if (!changed) return prev;
        saveToStorage(STORAGE_KEYS.RECEIVED_PULSES, next);
        return next;
      });
    },
    [currentUserUid]
  );

  const clearPulse = useCallback(
    (pulseId: string) => {
      setReceivedPulses((prev) => {
        const next = prev.filter((p) => p.id !== pulseId);
        saveToStorage(STORAGE_KEYS.RECEIVED_PULSES, next);
        return next;
      });

      if (currentUserUid && currentUserUid !== "local-user") {
        clearPulseInCloud(pulseId).catch((err) =>
          console.warn("Error eliminando pulso en Firestore:", err)
        );
      }
    },
    [currentUserUid]
  );

  const hasMutualPulse = useCallback(
    (profileId: string): boolean => {
      const hasSent = (transmissions[profileId] || 0) > 0;
      const received = receivedPulses.find(
        (p) => p.fromProfileId === profileId || p.fromCodename === profileId
      );
      if (!received) return false;
      return hasSent || Boolean(received.returned);
    },
    [transmissions, receivedPulses]
  );

  const clearAllReadPulses = useCallback(() => {
    setReceivedPulses((prev) => {
      const toRemove = prev.filter(
        (p) => p.isRead && !p.returned && (transmissions[p.fromProfileId] || 0) === 0
      );
      if (toRemove.length === 0) return prev;

      if (currentUserUid && currentUserUid !== "local-user") {
        toRemove.forEach((p) => {
          clearPulseInCloud(p.id).catch((err) =>
            console.warn("Error limpiando pulso visto en nube:", err)
          );
        });
      }

      const next = prev.filter(
        (p) => !p.isRead || Boolean(p.returned) || (transmissions[p.fromProfileId] || 0) > 0
      );
      saveToStorage(STORAGE_KEYS.RECEIVED_PULSES, next);
      return next;
    });
    audioEngine.playPulse();
  }, [currentUserUid, transmissions]);

  const unreadPulsesCount = useMemo(() => {
    return receivedPulses.filter((p) => !p.isRead).length;
  }, [receivedPulses]);

  const startOnTheClock = useCallback(
    (durationMinutes: number, note?: string) => {
      const expiresAt = new Date(Date.now() + durationMinutes * 60 * 1000).toISOString();
      const newState: OnTheClockState = {
        isActive: true,
        expiresAt,
        durationMinutes,
        statusNote:
          note ||
          pickLang(
            language,
            "Listo ahora // Tengo lugar",
            "Ready now // Hosting",
            "Disponível agora // Tenho local"
          ),
        startedAt: new Date().toISOString(),
      };
      setMyOnTheClock(newState);
      saveToStorage(STORAGE_KEYS.ON_THE_CLOCK, newState);
      audioEngine.playSubBass(75);
    },
    [language]
  );

  const stopOnTheClock = useCallback(() => {
    const newState: OnTheClockState = {
      isActive: false,
      expiresAt: null,
      durationMinutes: 30,
    };
    setMyOnTheClock(newState);
    saveToStorage(STORAGE_KEYS.ON_THE_CLOCK, newState);
    audioEngine.playPulse();
  }, []);

  // Timer reactivo de expiración de On-The-Clock (cero polling, precisión exacta con setTimeout y sincronización al volver a primer plano)
  useEffect(() => {
    if (!myOnTheClock.isActive || !myOnTheClock.expiresAt) return;
    const expiry = new Date(myOnTheClock.expiresAt).getTime();
    const delay = Math.max(0, expiry - Date.now());

    if (delay === 0) {
      stopOnTheClock();
      return;
    }

    const timer = setTimeout(() => {
      stopOnTheClock();
    }, delay);

    const handleVisibilityChange = () => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        if (Date.now() >= expiry) {
          stopOnTheClock();
        }
      }
    };

    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", handleVisibilityChange);
    }

    return () => {
      clearTimeout(timer);
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", handleVisibilityChange);
      }
    };
  }, [myOnTheClock.isActive, myOnTheClock.expiresAt, stopOnTheClock]);

  const setKinkPreference = useCallback(
    (kinkId: string, level: KinkPreferenceLevel) => {
      setMyKinkMatrix((prev) => {
        const next = { ...prev };
        if (!level || prev[kinkId] === level) {
          delete next[kinkId];
        } else {
          next[kinkId] = level;
        }
        saveToStorage(STORAGE_KEYS.KINK_MATRIX, next);
        if (currentUserUid && currentUserUid !== "local-user" && currentUserUid !== "unauthenticated") {
          saveFullUserDataToCloud(currentUserUid, { kinkMatrix: next });
        }
        return next;
      });
      audioEngine.playPulse();
    },
    [currentUserUid]
  );

  const getMutualKinkMatches = useCallback(
    (theirKinkMatrix?: KinkMatrixMap): KinkMutualMatch[] => {
      if (!theirKinkMatrix) return [];
      const matches: KinkMutualMatch[] = [];
      for (const [kinkId, myLevel] of Object.entries(myKinkMatrix)) {
        const theirLevel = theirKinkMatrix[kinkId];
        if (!theirLevel) continue;
        if ((myLevel === "love" || myLevel === "curious") && (theirLevel === "love" || theirLevel === "curious")) {
          matches.push({
            kinkId,
            myPreference: myLevel,
            theirPreference: theirLevel,
          });
        }
      }
      return matches;
    },
    [myKinkMatrix]
  );

  const setMyAmbientVibe = useCallback(
    (vibe: AmbientSoundVibeType) => {
      setMyAmbientVibeState(vibe);
      saveToStorage(STORAGE_KEYS.AMBIENT_VIBE, vibe);
      updateMyHostCard({ ambientVibe: vibe });
      if (currentUserUid && currentUserUid !== "local-user" && currentUserUid !== "unauthenticated") {
        saveFullUserDataToCloud(currentUserUid, { ambientVibe: vibe });
      }
      audioEngine.playPulse();
    },
    [updateMyHostCard, currentUserUid]
  );

  const playAmbientTonePreview = useCallback((vibe: AmbientSoundVibeType) => {
    setIsPlayingAmbientTone(true);
    audioEngine.playAmbientPreview(vibe);
  }, []);

  const stopAmbientTonePreview = useCallback(() => {
    setIsPlayingAmbientTone(false);
    audioEngine.stopAmbientPreview();
  }, []);

  const processedProfiles = useMemo(() => {
    return profiles.map((p) => {
      const lat = p.coordinates?.lat ?? effectiveRadarCoords.lat;
      const lng = p.coordinates?.lng ?? effectiveRadarCoords.lng;
      const geohash = p.geohash || encodeGeohash(lat, lng, 7);
      const s2CellId = p.s2CellId || `s2-${geohash.substring(0, 4)}-${geohash.substring(4)}`;
      const rawDist = p.coordinates
        ? calculateHaversineDistance(effectiveRadarCoords.lat, effectiveRadarCoords.lng, lat, lng)
        : (p.distanceMeters ?? 300);
      const realDist = p.coordinates
        ? calculateHaversineDistance(myCoordinates.lat, myCoordinates.lng, lat, lng)
        : rawDist;

      const discretized = discretizeDistance(rawDist, geoPrivacyLevel);

      return {
        ...p,
        geohash,
        s2CellId,
        distanceMeters: rawDist,
        realDistanceMeters: realDist,
        discretizedDistance: discretized,
      };
    });
  }, [profiles, effectiveRadarCoords, myCoordinates, geoPrivacyLevel]);

  const myFullProfile: VesselProfile = useMemo(() => {
    const rawPhotos = userAlbums[0]?.photos?.map((p) => p.url) || [];
    const allPhotos = rawPhotos.length > 0 ? rawPhotos : [myProfile.avatarUrl];

    return {
      id: "me",
      codename: myProfile.codename || "VESSEL_USER",
      age: myProfile.age,
      showAge: myProfile.showAge,
      twitterHandle: myProfile.twitterHandle,
      yoSoy: myProfile.yoSoy,
      mobility: myProfile.mobility,
      hivStatus: myProfile.hivStatus,
      genderIdentity: myProfile.genderIdentity,
      pronouns: myProfile.pronouns,
      desires: myProfile.desires,
      intentions: myProfile.intentions,
      boundaries: myProfile.boundaries,
      energyVibes: myProfile.energyVibes,
      respectScore: myProfile.respectScore,
      isAntiGhost: myProfile.isAntiGhost,
      responseRateMinutes: 3,
      distanceMeters: 0,
      discretizedDistance: {
        rawMeters: 0,
        displayLabel: pickLang(language, "VOS", "YOU", "VOCÊ"),
        rangeCategory: "<50m",
        isObfuscated: false,
      },
      bodyState: myBodyState,
      role: myProfile.role,
      heightCm: myProfile.heightCm,
      weightKg: myProfile.weightKg,
      bodyArchetype: myProfile.yoSoy,
      intensity: 3,
      hosting: myProfile.mobility,
      tagline: myProfile.genderIdentity ? `${myProfile.genderIdentity} • ${myProfile.pronouns}` : "Mi Perfil en VESSEL",
      statement: "Mi ficha oficial activa en la red VESSEL.",
      avatarUrl: myProfile.avatarUrl,
      isStylizedAvatar: myProfile.isStylizedAvatar,
      isFogMode: myProfile.isFogMode,
      isCurrentUser: true,
      verification: myProfile.verification,
      totalEncountersVerified: myProfile.totalEncountersVerified || 0,
      galleryUrls: allPhotos,
      privateVault: userAlbums[1]?.photos?.map((p, idx) => ({
        id: p.id,
        url: p.url,
        blurredUrl: p.blurredUrl || p.url,
        caption: p.caption || `Bóveda privada #${idx + 1}`,
        isUnlocked: true,
      })) || [],
      testimonials: myReceivedTestimonials.filter((t) => t.status === "approved"),
      kinks: ["Leather", "Darkroom", "Sensualidad", "Raw"],
      healthStatus: {
        prep: myProfile.hivStatus.includes("PrEP"),
        testedDate: "AGO 2026",
        details: myProfile.hivStatus,
      },
      coordinates: myCoordinates,
      geohash: encodeGeohash(myCoordinates.lat, myCoordinates.lng, 7),
      s2CellId: "s2-current-user",
      hostCard: myHostCard,
      voiceVibe: myVoiceVibe || undefined,
      exitProtocol: myExitProtocol,
      isDuo: myDuoLink.isLinked,
      duoInfo: myDuoLink,
      onTheClock: myOnTheClock,
      kinkMatrix: myKinkMatrix,
      ambientVibe: myAmbientVibe,
      isStealth: effectiveStealthMode,
      travelPlan: activeTravelPlan,
    };
  }, [
    myProfile,
    myBodyState,
    userAlbums,
    myReceivedTestimonials,
    myCoordinates,
    language,
    myHostCard,
    myVoiceVibe,
    myExitProtocol,
    myDuoLink,
    myOnTheClock,
    myKinkMatrix,
    myAmbientVibe,
    effectiveStealthMode,
    activeTravelPlan,
  ]);

  presenceSnapshotRef.current = {
    activeCheckin,
    myCoordinates,
    myHostCard,
    myProfile,
    galleryUrls: myFullProfile.galleryUrls || [],
  };

  const filteredProfiles = useMemo(() => {
    const otherFilteredProfiles = processedProfiles.filter((p) => {
      if (filters.bodyStates.length > 0 && !filters.bodyStates.includes(p.bodyState)) {
        return false;
      }
      if (filters.roles.length > 0 && !filters.roles.includes(p.role)) {
        return false;
      }
      if (p.intensity < filters.minIntensity) {
        return false;
      }
      if (p.distanceMeters / 1000 > filters.maxDistanceKm) {
        return false;
      }
      if (filters.immediateHostOnly && p.hosting !== "Tengo sitio") {
        return false;
      }
      if (filters.selectedKinks.length > 0) {
        const hasAnyKink = filters.selectedKinks.some((k) => (p.kinks || []).includes(k));
        if (!hasAnyKink) return false;
      }
      if (filters.energyVibes.length > 0) {
        const hasAnyEnergy = filters.energyVibes.some((v) => p.energyVibes?.includes(v));
        if (!hasAnyEnergy) return false;
      }
      if (filters.onlyAntiGhost && !p.isAntiGhost) {
        return false;
      }
      if (filters.onlyVerified && !p.verification?.isVerified) {
        return false;
      }
      if (filters.onlyMutualKinks) {
        if (!p.kinkMatrix) return false;
        let hasMutual = false;
        for (const [kinkId, myLevel] of Object.entries(myKinkMatrix)) {
          const theirLevel = p.kinkMatrix[kinkId];
          if (theirLevel && (myLevel === "love" || myLevel === "curious") && (theirLevel === "love" || theirLevel === "curious")) {
            hasMutual = true;
            break;
          }
        }
        if (!hasMutual) return false;
      }
      
      // Gender interest filtering
      const activeGenderInterests = filters.genderInterests ?? myProfile.genderInterests;
      if (!checkGenderInterestMatch(p, activeGenderInterests)) return false;

      if (filters.nightlifeEventId) {
        const ev = nightlifeEvents.find((e) => e.id === filters.nightlifeEventId);
        if (!ev || !ev.confirmedAttendees.includes(p.id)) {
          return false;
        }
      }
      if (filters.searchQuery.trim() !== "") {
        const q = filters.searchQuery.toLowerCase();
        const matchCodename = p.codename.toLowerCase().includes(q);
        const matchStatement = p.statement.toLowerCase().includes(q);
        const matchRole = p.role.toLowerCase().includes(q);
        const matchYoSoy = p.yoSoy.toLowerCase().includes(q);
        const matchGender = p.genderIdentity?.toLowerCase().includes(q) || false;
        const matchPronouns = p.pronouns?.toLowerCase().includes(q) || false;
        const matchDesire = p.desires?.some((d) => d.toLowerCase().includes(q)) || false;
        const matchIntention = p.intentions?.some((i) => i.toLowerCase().includes(q)) || false;
        const customAlias = profileDossiers[p.id]?.customAlias?.toLowerCase() || "";
        const matchAlias = customAlias.includes(q);
        const matchNotes = profileDossiers[p.id]?.privateNotes?.toLowerCase()?.includes(q) || false;
        if (
          !matchCodename &&
          !matchStatement &&
          !matchRole &&
          !matchYoSoy &&
          !matchGender &&
          !matchPronouns &&
          !matchDesire &&
          !matchIntention &&
          !matchAlias &&
          !matchNotes
        ) {
          return false;
        }
      }

      if (filters.onlyFavorites && !favoriteProfileIds.includes(p.id) && !p.isCurrentUser) {
        return false;
      }

      if (filters.onlyTappedMe && !p.isCurrentUser) {
        const codenameLower = p.codename?.toLowerCase();
        const hasTappedMe = receivedPulses.some(
          (pulse) =>
            pulse.fromProfileId === p.id ||
            (codenameLower && pulse.fromCodename?.toLowerCase() === codenameLower)
        );
        if (!hasTappedMe) {
          return false;
        }
      }

      if (filters.clearPhotoOnly && (p.isFogMode || p.isStylizedAvatar)) {
        return false;
      }

      if (filters.hasPrivateVaultOnly && (!p.privateVault || p.privateVault.length === 0)) {
        return false;
      }

      if (filters.prepOnly && !p.healthStatus?.prep) {
        return false;
      }

      if (typeof filters.minAge === "number" && (p.age ?? 0) < filters.minAge) {
        return false;
      }

      if (typeof filters.maxAge === "number" && (p.age ?? 99) > filters.maxAge) {
        return false;
      }

      if (isOnTheClockFilterActive && !p.onTheClock?.isActive && !p.isCurrentUser) {
        return false;
      }

      if (boundaries[p.id]?.radarVisibility === "hidden") {
        return false;
      }

      if (p.isStealth && !p.isCurrentUser) {
        return false;
      }

      return true;
    });

    const hasValidRealSelfCard = Boolean(
      (authUser && !authUser.isAnonymous && !authUser.email?.endsWith("@vessel.dev")) ||
      myProfile.isProfileCustomized ||
      (myProfile.codename && myProfile.codename.trim().toUpperCase() !== "VESSEL_USER") ||
      (myProfile.avatarUrl && !myProfile.avatarUrl.includes("images.unsplash.com"))
    );

    const sortedFiltered = [...otherFilteredProfiles].sort((a, b) => {
      const verifiedA = a.verification?.isVerified ? 1 : 0;
      const verifiedB = b.verification?.isVerified ? 1 : 0;
      if (verifiedA !== verifiedB) return verifiedB - verifiedA;

      const antiGhostA = a.isAntiGhost ? 1 : 0;
      const antiGhostB = b.isAntiGhost ? 1 : 0;
      if (antiGhostA !== antiGhostB) return antiGhostB - antiGhostA;

      return (a.distanceMeters ?? 999999) - (b.distanceMeters ?? 999999);
    });

    return hasValidRealSelfCard ? [myFullProfile, ...sortedFiltered] : sortedFiltered;
  }, [processedProfiles, filters, profileDossiers, boundaries, myFullProfile, myKinkMatrix, nightlifeEvents, isOnTheClockFilterActive, myProfile, favoriteProfileIds, authUser, receivedPulses]);

  const intentClusters = useMemo((): IntentClusterGroup[] => {
    const list = filteredProfiles;
    const myCard = list.find((p) => p.isCurrentUser);
    let rawClusters: IntentClusterGroup[] = [];

    if (operatingIntent === "now") {
      // 1. Con lugar disponible ahora (Hosts inmediatos)
      const hostProfiles = list.filter(
        (p) =>
          !p.isCurrentUser &&
          p.bodyState !== "dormant" &&
          (p.hostCard?.hasPlace ||
            hasHostingCapability(p.hosting) ||
            hasHostingCapability(p.mobility))
      );
      const hostIds = new Set(hostProfiles.map((p) => p.id));

      // 2. Listos para salir / On the clock
      const readyProfiles = list.filter(
        (p) =>
          !p.isCurrentUser &&
          !hostIds.has(p.id) &&
          (p.onTheClock?.isActive || p.bodyState === "open")
      );
      const readyIds = new Set(readyProfiles.map((p) => p.id));

      // 3. Con movilidad / Pueden desplazarse
      const mobileProfiles = list.filter(
        (p) =>
          !p.isCurrentUser &&
          !hostIds.has(p.id) &&
          !readyIds.has(p.id) &&
          (canTravel(p.hosting) || canTravel(p.mobility))
      );
      const mobileIds = new Set(mobileProfiles.map((p) => p.id));

      // 4. Cercanía táctica
      const nearbyProfiles = list.filter(
        (p) => !p.isCurrentUser && !hostIds.has(p.id) && !readyIds.has(p.id) && !mobileIds.has(p.id)
      );

      rawClusters = [
        {
          id: "cluster-now-host",
          intent: "now",
          title: pickLang(language, "Con lugar propio ya", "Immediate Hosts Available", "Com local próprio agora"),
          subtitle: pickLang(language, "Listos para recibir con privacidad", "Ready to host with privacy", "Prontos para receber com privacidade"),
          icon: "🏠",
          accentColor: "border-electricViolet text-electricViolet",
          profiles: hostProfiles,
        },
        {
          id: "cluster-now-ready",
          intent: "now",
          title: pickLang(language, "Listos para salir", "Ready to Go", "Prontos agora"),
          subtitle: pickLang(language, "Disponibilidad inmediata declarada", "Immediate availability declared", "Disponibilidade imediata declarada"),
          icon: "⚡",
          accentColor: "border-amber-400 text-amber-400",
          profiles: readyProfiles,
        },
        {
          id: "cluster-now-mobile",
          intent: "now",
          title: pickLang(language, "Se mueven / Van a donde estés", "Ready to Travel", "Vão até você"),
          subtitle: pickLang(language, "Van a donde estés o te buscan", "Have mobility or can travel", "Têm mobilidade ou vão até onde você estiver"),
          icon: "🚗",
          accentColor: "border-cyan-400 text-cyan-400",
          profiles: mobileProfiles,
        },
        {
          id: "cluster-now-nearby",
          intent: "now",
          title: pickLang(language, "Acá al toque", "Tactical Proximity", "Bem pertinho"),
          subtitle: pickLang(language, "En tu radio de alcance", "Profiles within your radius", "Perfis dentro do seu raio"),
          icon: "📍",
          accentColor: "border-zinc-500 text-zinc-400",
          profiles: nearbyProfiles,
        },
      ];
    } else if (operatingIntent === "nightlife") {
      const partyProfiles = list.filter(
        (p) =>
          !p.isCurrentUser &&
          (isInClubOrCruising(p.mobility) ||
            /boliche|club|party|fiesta|darkroom|cruising/i.test(p.yoSoy || "") ||
            (p.intentions && p.intentions.some((i) => /noche|fiesta|club|after/i.test(i))))
      );
      const partyIds = new Set(partyProfiles.map((p) => p.id));

      const afterProfiles = list.filter(
        (p) =>
          !p.isCurrentUser &&
          !partyIds.has(p.id) &&
          (p.bodyState === "open" || p.onTheClock?.isActive)
      );
      const afterIds = new Set(afterProfiles.map((p) => p.id));

      const otherNight = list.filter((p) => !p.isCurrentUser && !partyIds.has(p.id) && !afterIds.has(p.id));

      rawClusters = [
        {
          id: "cluster-night-venues",
          intent: "nightlife",
          title: pickLang(language, "Salidas & Joda Hoy", "Tonight's Venues & Parties", "Baladas & Rolês Hoje"),
          subtitle: pickLang(language, "Clubes, saunas y eventos activos", "Active clubs, saunas, and venues", "Clubes, saunas e eventos ativos"),
          icon: "🍸",
          accentColor: "border-pink-500 text-pink-400",
          profiles: partyProfiles,
        },
        {
          id: "cluster-night-after",
          intent: "nightlife",
          title: pickLang(language, "Para Continuar la Noche", "Looking for Late Night Encounters", "Para Continuar a Noite"),
          subtitle: pickLang(language, "Sintonía abierta para la madrugada", "Open for late night encounters", "Sintonia aberta para a madrugada"),
          icon: "🔥",
          accentColor: "border-bloodNeon text-bloodNeon",
          profiles: afterProfiles,
        },
        {
          id: "cluster-night-near",
          intent: "nightlife",
          title: pickLang(language, "Ruta Nocturna Cercana", "Nearby Night Route", "Rota Noturna Próxima"),
          subtitle: pickLang(language, "Perfiles activos en la noche", "Active profiles tonight", "Perfis ativos esta noite"),
          icon: "🌙",
          accentColor: "border-violet-400 text-violet-300",
          profiles: otherNight,
        },
      ];
    } else if (operatingIntent === "kink") {
      const intenseProfiles = list.filter((p) => !p.isCurrentUser && p.intensity >= 3);
      const intenseIds = new Set(intenseProfiles.map((p) => p.id));

      const roleSpecific = list.filter(
        (p) =>
          !p.isCurrentUser &&
          !intenseIds.has(p.id) &&
          (p.role === "Dominant" ||
            p.role === "Submissive" ||
            p.role === "Top" ||
            p.role === "Bottom" ||
            /Leather|Arnés|Pup|Amo|Sumiso/i.test(p.yoSoy || ""))
      );
      const roleIds = new Set(roleSpecific.map((p) => p.id));

      const otherKink = list.filter(
        (p) => !p.isCurrentUser && !intenseIds.has(p.id) && !roleIds.has(p.id) && p.kinks && p.kinks.length > 0
      );
      const otherKinkIds = new Set(otherKink.map((p) => p.id));

      const rest = list.filter(
        (p) => !p.isCurrentUser && !intenseIds.has(p.id) && !roleIds.has(p.id) && !otherKinkIds.has(p.id)
      );

      rawClusters = [
        {
          id: "cluster-kink-intense",
          intent: "kink",
          title: pickLang(language, "Intensidad Máxima (Nivel 3 y 4)", "Extreme Intensity (Tier 3 & 4)", "Intensidade Máxima (Nível 3 e 4)"),
          subtitle: pickLang(language, "Encuentros intensos sin inhibiciones", "Intense raw carnal dynamics", "Encontros intensos sem inibições"),
          icon: "⛓️",
          accentColor: "border-bloodNeon text-bloodNeon",
          profiles: intenseProfiles,
        },
        {
          id: "cluster-kink-roles",
          intent: "kink",
          title: pickLang(language, "Roles Definidos (Activo / Pasivo / Versátil)", "Explicit Roles (Top / Bottom / Versatile)", "Posições Definidas (Ativo / Passivo / Versátil)"),
          subtitle: pickLang(language, "Dinámicas de poder y posiciones claras", "Power dynamics and clear roles", "Dinâmicas de poder e posições claras"),
          icon: "🛡️",
          accentColor: "border-electricViolet text-electricViolet",
          profiles: roleSpecific,
        },
        {
          id: "cluster-kink-fetish",
          intent: "kink",
          title: pickLang(language, "Sintonía de Fetiches y Morbo", "Fetish & Morbo Affinity", "Sintonia de Fetiches e Tesão"),
          subtitle: pickLang(language, "Perfiles con gustos específicos declarados", "Profiles with declared tastes", "Perfis com gostos específicos declarados"),
          icon: "⚡",
          accentColor: "border-emerald-400 text-emerald-400",
          profiles: otherKink,
        },
        {
          id: "cluster-kink-rest",
          intent: "kink",
          title: pickLang(language, "Exploración de Morbos y Fetiches", "General Kink Exploration", "Exploração de Fetiches e Desejos"),
          subtitle: pickLang(language, "Perfiles abiertos a dinámicas", "Profiles open to explore", "Perfis abertos a novas dinâmicas"),
          icon: "🌐",
          accentColor: "border-zinc-500 text-zinc-400",
          profiles: rest,
        },
      ];
    } else {
      // stealth (Modo Sigilo)
      const fogProfiles = list.filter((p) => !p.isCurrentUser && (p.isFogMode || p.isStylizedAvatar));
      const fogIds = new Set(fogProfiles.map((p) => p.id));

      const antiGhostVerified = list.filter(
        (p) => !p.isCurrentUser && !fogIds.has(p.id) && p.isAntiGhost && (p.respectScore || 0) >= 80
      );
      const antiGhostIds = new Set(antiGhostVerified.map((p) => p.id));

      const discreetProfiles = list.filter(
        (p) => !p.isCurrentUser && !fogIds.has(p.id) && !antiGhostIds.has(p.id)
      );

      rawClusters = [
        {
          id: "cluster-stealth-fog",
          intent: "stealth",
          title: pickLang(language, "Modo Niebla Activo (Privacidad Facial)", "Fog Mode Active (Facial Privacy)", "Modo Neblina Ativo (Privacidade Facial)"),
          subtitle: pickLang(language, "Identidad visual protegida por criptografía", "Visual identity protected by cipher", "Identidade visual protegida por criptografia"),
          icon: "🌫️",
          accentColor: "border-cyan-400 text-cyan-300",
          profiles: fogProfiles,
        },
        {
          id: "cluster-stealth-antighost",
          intent: "stealth",
          title: pickLang(language, "Cero Rastro / Cero Plantones Verificado", "Zero Trace / Verified Anti-Ghost", "Zero Rastro / Sem Ghosting Verificado"),
          subtitle: pickLang(language, "Karma de respeto intachable y confidencial", "High respect karma and discretion", "Histórico de respeito e discrição"),
          icon: "🛡️",
          accentColor: "border-emerald-400 text-emerald-400",
          profiles: antiGhostVerified,
        },
        {
          id: "cluster-stealth-discreet",
          intent: "stealth",
          title: pickLang(language, "Perfiles Reservados", "Discreet Profiles", "Perfis Discretos"),
          subtitle: pickLang(language, "Navegación protegida sin exposición", "Protected navigation without exposure", "Navegação protegida sem exposição"),
          icon: "🔒",
          accentColor: "border-zinc-500 text-zinc-400",
          profiles: discreetProfiles,
        },
      ];
    }

    const activeClusters = rawClusters.filter((c) => c.profiles.length > 0);
    if (myCard && activeClusters.length > 0) {
      activeClusters[0] = {
        ...activeClusters[0],
        profiles: [myCard, ...activeClusters[0].profiles.filter((p) => !p.isCurrentUser)],
      };
    }
    return activeClusters;
  }, [filteredProfiles, operatingIntent, language]);

  const value = useMemo<RadarMatrixContextType>(
    () => ({
      profiles: processedProfiles,
      updateProfile,
      resetProfilesToDefault,
      filteredProfiles,
      filters,
      setFilters,
      resetFilters,
      radarSortBy,
      setRadarSortBy,
      activeView,
      setActiveView,
      selectedProfile,
      setSelectedProfile,
      transmissions,
      sentPulsesMeta,
      transmitSignal,
      receivedPulses,
      returnPulse,
      markPulsesAsRead,
      markProfilePulseAsRead,
      clearPulse,
      clearAllReadPulses,
      unreadPulsesCount,
      isFilterDrawerOpen,
      setIsFilterDrawerOpen,
      myOnTheClock,
      startOnTheClock,
      stopOnTheClock,
      isOnTheClockFilterActive,
      setIsOnTheClockFilterActive,
      myKinkMatrix,
      setKinkPreference,
      getMutualKinkMatches,
      myAmbientVibe,
      setMyAmbientVibe,
      isPlayingAmbientTone,
      playAmbientTonePreview,
      stopAmbientTonePreview,
      myFullProfile,
      hasMutualPulse,
      matrixTab,
      setMatrixTab,
      favoriteProfileIds,
      toggleFavoriteProfile,
      isFavoriteProfile,
      operatingIntent,
      setOperatingIntent,
      intentClusters,
      knownProfiles,
      getProfileById,
      getKnownProfile,
      registerKnownProfiles,
      boundaries,
      profileDossiers,
    }),
    [
      processedProfiles,
      updateProfile,
      resetProfilesToDefault,
      filteredProfiles,
      filters,
      setFilters,
      resetFilters,
      radarSortBy,
      activeView,
      setActiveView,
      selectedProfile,
      transmissions,
      sentPulsesMeta,
      transmitSignal,
      receivedPulses,
      returnPulse,
      markPulsesAsRead,
      markProfilePulseAsRead,
      clearPulse,
      clearAllReadPulses,
      unreadPulsesCount,
      isFilterDrawerOpen,
      myOnTheClock,
      startOnTheClock,
      stopOnTheClock,
      isOnTheClockFilterActive,
      myKinkMatrix,
      setKinkPreference,
      getMutualKinkMatches,
      myAmbientVibe,
      setMyAmbientVibe,
      isPlayingAmbientTone,
      playAmbientTonePreview,
      stopAmbientTonePreview,
      myFullProfile,
      hasMutualPulse,
      matrixTab,
      setMatrixTab,
      favoriteProfileIds,
      toggleFavoriteProfile,
      isFavoriteProfile,
      operatingIntent,
      setOperatingIntent,
      intentClusters,
      knownProfiles,
      getProfileById,
      getKnownProfile,
      registerKnownProfiles,
      boundaries,
      profileDossiers,
    ]
  );

  return <RadarMatrixContext.Provider value={value}>{children}</RadarMatrixContext.Provider>;
};

export const useRadarMatrix = (): RadarMatrixContextType => {
  const context = useContext(RadarMatrixContext);
  if (!context) {
    throw new Error("useRadarMatrix must be used within a RadarMatrixProvider");
  }
  return context;
};

export const useRadarMatrixOptional = (): RadarMatrixContextType | null => {
  return useContext(RadarMatrixContext) || null;
};
