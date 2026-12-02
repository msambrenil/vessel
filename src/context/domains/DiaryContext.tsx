"use client";

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from "react";
import {
  DiaryEntry,
  DiaryStats,
  EncounterRecord,
  EncounterTestimonial,
  EncounterValidationMethod,
  TestimonialStatus,
  DoxyPepTracker,
  PrepControlState,
  ItsExposureAlert,
  ItsExposureType,
  ProfileDossier,
  ConquestZone,
  VesselWrappedMetrics,
} from "@/types/vessel";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from "@/lib/storage/localStorageSync";
import {
  submitTestimonialToCloud,
  subscribeToReceivedTestimonials,
  updateTestimonialStatusCloud,
} from "@/lib/firebase/testimonialService";
import { saveFullUserDataToCloud } from "@/lib/firebase/userDataService";
import { getLocalTodayIso } from "@/lib/calendar/dateLocale";
import { pickLang } from "@/lib/i18n/localize";
import { useAuth } from "./AuthContext";
import { useSettings } from "./SettingsContext";

const INITIAL_VALIDATED_ENCOUNTERS: Record<string, EncounterRecord> = {};
const INITIAL_MY_TESTIMONIALS: EncounterTestimonial[] = [];
const INITIAL_DOSSIERS: Record<string, ProfileDossier> = {};
const INITIAL_DOXYPEP_TRACKERS: DoxyPepTracker[] = [];

export interface DiaryContextType {
  // Diario de Citas & Calendario Inteligente
  diaryEntries: DiaryEntry[];
  diaryStats: DiaryStats;
  isDiaryModalOpen: boolean;
  setIsDiaryModalOpen: (open: boolean) => void;
  diaryModalPreselectedProfileId: string | null;
  editingDiaryEntry: DiaryEntry | null;
  openCreateDiaryModal: (profileId?: string, editingEntryId?: string) => void;
  closeCreateDiaryModal: () => void;
  addDiaryEntry: (
    entry: Omit<DiaryEntry, "id" | "createdAt" | "updatedAt">
  ) => DiaryEntry;
  updateDiaryEntry: (id: string, updates: Partial<DiaryEntry>) => void;
  deleteDiaryEntry: (id: string) => void;
  toggleHealthReminderResolved: (diaryId: string) => void;
  restoreDiaryBackup: (backup: { entries?: DiaryEntry[]; dossiers?: Record<string, Partial<ProfileDossier>> }) => void;

  // Testimonios Consensuados & Geofencing
  validatedEncounters: Record<string, EncounterRecord>;
  validateEncounter: (profileId: string, method?: EncounterValidationMethod) => void;
  addTestimonial: (
    profileId: string,
    content: string,
    tags: string[],
    validationMethod?: EncounterValidationMethod
  ) => void;
  approveTestimonial: (profileId: string, testimonialId: string, makePublic?: boolean) => void;
  hideTestimonial: (profileId: string, testimonialId: string) => void;
  toggleTestimonialVisibility: (profileId: string, testimonialId: string) => void;
  rejectTestimonial: (profileId: string, testimonialId: string) => void;
  myReceivedTestimonials: EncounterTestimonial[];

  // Salud Sexual, Botiquín Doxy-PEP & Control PrEP
  doxyPepTrackers: DoxyPepTracker[];
  addDoxyPepTracker: (encounter: { partnerCodename: string; encounterDate: string; encounterTime: string }) => void;
  toggleDoxyPepDose: (trackerId: string, dose: "24h" | "72h") => void;
  dismissDoxyPepTracker: (trackerId: string) => void;
  prepControl: PrepControlState | null;
  savePrepControl: (updates: Partial<PrepControlState>) => void;
  markPrepCheckupCompleted: () => void;

  // Alerta Anónima de Exposición a ITS
  isItsExposureModalOpen: boolean;
  openItsExposureModal: () => void;
  closeItsExposureModal: () => void;
  sendAnonymousItsAlert: (
    condition: ItsExposureType,
    conditionLabel: string,
    daysWindow: number,
    selectedPartners?: string[]
  ) => void;

  // Dossier Privado, Ranking, Fotos de Amantes & The Black Vault
  profileDossiers: Record<string, ProfileDossier>;
  getProfileDossier: (profileId: string) => ProfileDossier | undefined;
  saveProfileDossier: (profileId: string, data: Partial<ProfileDossier>) => void;
  deleteProfileDossier: (profileId: string) => void;
  archivePhotosToDossier: (profileId: string, photoUrls: string[]) => void;
  removePhotoFromDossier: (profileId: string, photoUrl: string) => void;
  selectedDossierProfileId: string | null;
  setSelectedDossierProfileId: (id: string | null) => void;
  isDossierModalOpen: boolean;
  openLoverDossierModal: (profileId: string) => void;
  closeLoverDossierModal: () => void;

  // VESSEL Wrapped & Heatmap de Conquistas
  isWrappedModalOpen: boolean;
  openWrappedModal: () => void;
  closeWrappedModal: () => void;
  getVesselWrappedMetrics: (period?: "month" | "year") => VesselWrappedMetrics;
  getConquestZones: () => ConquestZone[];

  // Bóvedas Desbloqueadas & Auditoría
  unlockedVaults: Record<string, boolean>;
  unlockVault: (vaultId: string) => void;
  revokeVaultAccess: (vaultId: string) => void;
  isVaultAuditModalOpen: boolean;
  openVaultAuditModal: () => void;
  closeVaultAuditModal: () => void;
}

const DiaryContext = createContext<DiaryContextType | undefined>(undefined);

interface DiaryProviderProps {
  children: React.ReactNode;
  onProfileEncounterVerified?: (profileId: string, testimonial: EncounterTestimonial) => void;
  onSendItsAlertMessages?: (alertData: ItsExposureAlert, label: string) => void;
}

export const DiaryProvider: React.FC<DiaryProviderProps> = ({
  children,
  onProfileEncounterVerified,
  onSendItsAlertMessages,
}) => {
  const { myProfile, currentUserUid, authUser } = useAuth();
  const { language } = useSettings();

  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>([]);
  const [isDiaryModalOpen, setIsDiaryModalOpen] = useState(false);
  const [diaryModalPreselectedProfileId, setDiaryModalPreselectedProfileId] = useState<string | null>(null);
  const [editingDiaryEntryId, setEditingDiaryEntryId] = useState<string | null>(null);

  const [validatedEncounters, setValidatedEncounters] = useState<Record<string, EncounterRecord>>(INITIAL_VALIDATED_ENCOUNTERS);
  const [myReceivedTestimonials, setMyReceivedTestimonials] = useState<EncounterTestimonial[]>([]);

  const [doxyPepTrackers, setDoxyPepTrackers] = useState<DoxyPepTracker[]>(INITIAL_DOXYPEP_TRACKERS);
  const [prepControl, setPrepControl] = useState<PrepControlState | null>(null);
  const [isItsExposureModalOpen, setIsItsExposureModalOpen] = useState(false);

  const [profileDossiers, setProfileDossiers] = useState<Record<string, ProfileDossier>>({});
  const [selectedDossierProfileId, setSelectedDossierProfileId] = useState<string | null>(null);
  const [isDossierModalOpen, setIsDossierModalOpen] = useState<boolean>(false);
  const [isWrappedModalOpen, setIsWrappedModalOpen] = useState<boolean>(false);
  const [unlockedVaults, setUnlockedVaults] = useState<Record<string, boolean>>({});
  const [isVaultAuditModalOpen, setIsVaultAuditModalOpen] = useState<boolean>(false);

  const openLoverDossierModal = useCallback((profileId: string) => {
    setSelectedDossierProfileId(profileId);
    setIsDossierModalOpen(true);
    audioEngine.playPulse();
  }, []);

  const closeLoverDossierModal = useCallback(() => {
    setIsDossierModalOpen(false);
    setSelectedDossierProfileId(null);
  }, []);

  const openWrappedModal = useCallback(() => {
    setIsWrappedModalOpen(true);
    audioEngine.playSubBass(60);
  }, []);

  const closeWrappedModal = useCallback(() => {
    setIsWrappedModalOpen(false);
  }, []);

  const openVaultAuditModal = useCallback(() => {
    setIsVaultAuditModalOpen(true);
    audioEngine.playPulse();
  }, []);

  const closeVaultAuditModal = useCallback(() => {
    setIsVaultAuditModalOpen(false);
  }, []);

  // Hidratación local-first
  useEffect(() => {
    const localDiary = loadFromStorage<DiaryEntry[]>(STORAGE_KEYS.DIARY, []);
    if (localDiary) setDiaryEntries(localDiary);

    const localEncounters = loadFromStorage<Record<string, EncounterRecord>>(
      STORAGE_KEYS.VALIDATED_ENCOUNTERS,
      {}
    );
    setValidatedEncounters(localEncounters || {});

    const localDossiers = loadFromStorage<Record<string, ProfileDossier>>(
      STORAGE_KEYS.DOSSIERS,
      {}
    );
    if (localDossiers && Object.keys(localDossiers).length > 0) {
      const normalized: Record<string, ProfileDossier> = {};
      Object.entries(localDossiers).forEach(([k, d]) => {
        const rawChem = d.chemistryLevel ?? 5;
        normalized[k] = {
          ...d,
          chemistryLevel: rawChem > 5 ? Math.min(5, Math.ceil(rawChem / 2)) : Math.max(1, rawChem),
        };
      });
      setProfileDossiers(normalized);
    } else {
      setProfileDossiers({});
    }

    const localDoxyPep = loadFromStorage<DoxyPepTracker[]>(
      STORAGE_KEYS.DOXYPEP_TRACKERS,
      []
    );
    setDoxyPepTrackers(localDoxyPep || []);

    const localPrepControl = loadFromStorage<PrepControlState | null>(
      STORAGE_KEYS.PREP_CONTROL,
      null
    );
    if (localPrepControl) {
      setPrepControl(localPrepControl);
    }

    const localTestimonials = loadFromStorage<EncounterTestimonial[]>(STORAGE_KEYS.MY_TESTIMONIALS, []);
    if (localTestimonials) setMyReceivedTestimonials(localTestimonials);

    // Sincronización reactiva con sembrado o purga de demos
    const handleDemoSync = () => {
      const refreshedDiary = loadFromStorage<DiaryEntry[]>(STORAGE_KEYS.DIARY, []);
      if (refreshedDiary) setDiaryEntries(refreshedDiary);
      const refreshedDossiers = loadFromStorage<Record<string, ProfileDossier>>(STORAGE_KEYS.DOSSIERS, {});
      if (refreshedDossiers) setProfileDossiers(refreshedDossiers);
      const refreshedDoxy = loadFromStorage<DoxyPepTracker[]>(STORAGE_KEYS.DOXYPEP_TRACKERS, []);
      if (refreshedDoxy) setDoxyPepTrackers(refreshedDoxy);
    };

    const handleCloudHydrated = (e: Event) => {
      const detail = (
        e as CustomEvent<{
          uid: string;
          cloudData?: {
            prepControl?: PrepControlState;
            doxyPepTrackers?: DoxyPepTracker[];
            diaryEntries?: DiaryEntry[];
          };
        }>
      ).detail;
      const cloud = detail?.cloudData;
      if (!cloud) return;
      if (cloud.prepControl) {
        setPrepControl(cloud.prepControl);
        saveToStorage(STORAGE_KEYS.PREP_CONTROL, cloud.prepControl);
      }
      if (Array.isArray(cloud.doxyPepTrackers)) {
        setDoxyPepTrackers(cloud.doxyPepTrackers);
        saveToStorage(STORAGE_KEYS.DOXYPEP_TRACKERS, cloud.doxyPepTrackers);
      }
      if (Array.isArray(cloud.diaryEntries) && cloud.diaryEntries.length > 0) {
        setDiaryEntries(cloud.diaryEntries);
        saveToStorage(STORAGE_KEYS.DIARY, cloud.diaryEntries);
      }
    };

    const handleUserSwitched = () => {
      setPrepControl(null);
      setDoxyPepTrackers(INITIAL_DOXYPEP_TRACKERS);
    };

    window.addEventListener("vessel:demo-sync", handleDemoSync);
    window.addEventListener("vessel:cloud-user-hydrated", handleCloudHydrated);
    window.addEventListener("vessel:user-switched", handleUserSwitched);
    return () => {
      window.removeEventListener("vessel:demo-sync", handleDemoSync);
      window.removeEventListener("vessel:cloud-user-hydrated", handleCloudHydrated);
      window.removeEventListener("vessel:user-switched", handleUserSwitched);
    };
  }, []);

  // Suscripción en tiempo real a testimonios recibidos desde Firestore
  useEffect(() => {
    if (!currentUserUid || currentUserUid === "local-user" || !authUser) return;

    const unsubscribe = subscribeToReceivedTestimonials(currentUserUid, (cloudTestimonials) => {
      if (!cloudTestimonials) return;
      setMyReceivedTestimonials((prevLocal) => {
        const merged = new Map<string, EncounterTestimonial>();
        prevLocal
          .filter((t) => t.id.startsWith("local-"))
          .forEach((t) => merged.set(t.id, t));
        cloudTestimonials
          .filter((t) => t.status !== "rejected")
          .forEach((t) => merged.set(t.id, t));
        const next = Array.from(merged.values());
        saveToStorage(STORAGE_KEYS.MY_TESTIMONIALS, next);
        return next;
      });
    });

    return () => unsubscribe();
  }, [currentUserUid, authUser]);

  const openCreateDiaryModal = useCallback((profileId?: string, editingEntryId?: string) => {
    setDiaryModalPreselectedProfileId(profileId || null);
    setEditingDiaryEntryId(editingEntryId || null);
    setIsDiaryModalOpen(true);
  }, []);

  const closeCreateDiaryModal = useCallback(() => {
    setIsDiaryModalOpen(false);
    setDiaryModalPreselectedProfileId(null);
    setEditingDiaryEntryId(null);
  }, []);

  const addDiaryEntry = useCallback(
    (entry: Omit<DiaryEntry, "id" | "createdAt" | "updatedAt">): DiaryEntry => {
      const newEntry: DiaryEntry = {
        ...entry,
        id: `diary-${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setDiaryEntries((prev) => {
        const next = [newEntry, ...prev];
        saveToStorage(STORAGE_KEYS.DIARY, next);
        if (currentUserUid && currentUserUid !== "local-user") {
          saveFullUserDataToCloud(currentUserUid, { diaryEntries: next });
        }
        return next;
      });
      audioEngine.playVaultUnlock();
      return newEntry;
    },
    [currentUserUid]
  );

  const updateDiaryEntry = useCallback((id: string, updates: Partial<DiaryEntry>) => {
    setDiaryEntries((prev) => {
      const next = prev.map((entry) =>
        entry.id === id
          ? {
              ...entry,
              ...updates,
              updatedAt: new Date().toISOString(),
            }
          : entry
      );
      saveToStorage(STORAGE_KEYS.DIARY, next);
      if (currentUserUid && currentUserUid !== "local-user") {
        saveFullUserDataToCloud(currentUserUid, { diaryEntries: next });
      }
      return next;
    });
    audioEngine.playPulse();
  }, [currentUserUid]);

  const deleteDiaryEntry = useCallback((id: string) => {
    setDiaryEntries((prev) => {
      const next = prev.filter((entry) => entry.id !== id);
      saveToStorage(STORAGE_KEYS.DIARY, next);
      if (currentUserUid && currentUserUid !== "local-user") {
        saveFullUserDataToCloud(currentUserUid, { diaryEntries: next });
      }
      return next;
    });
    audioEngine.playStateSwitch("dormant");
  }, [currentUserUid]);

  const toggleHealthReminderResolved = useCallback((diaryId: string) => {
    setDiaryEntries((prev) => {
      const next = prev.map((entry) => {
        if (entry.id === diaryId && entry.healthRoutineReminder) {
          return {
            ...entry,
            healthRoutineReminder: {
              ...entry.healthRoutineReminder,
              isResolved: !entry.healthRoutineReminder.isResolved,
            },
          };
        }
        return entry;
      });
      saveToStorage(STORAGE_KEYS.DIARY, next);
      if (currentUserUid && currentUserUid !== "local-user") {
        saveFullUserDataToCloud(currentUserUid, { diaryEntries: next });
      }
      return next;
    });
    audioEngine.playPulse();
  }, [currentUserUid]);

  const restoreDiaryBackup = useCallback(
    (backup: { entries?: DiaryEntry[]; dossiers?: Record<string, Partial<ProfileDossier>> }) => {
      if (backup.entries && Array.isArray(backup.entries)) {
        setDiaryEntries((prev) => {
          const map = new Map<string, DiaryEntry>();
          prev.forEach((e) => map.set(e.id, e));
          backup.entries!.forEach((e) => map.set(e.id, e));
          const merged = Array.from(map.values());
          saveToStorage(STORAGE_KEYS.DIARY, merged);
          if (currentUserUid && currentUserUid !== "local-user") {
            saveFullUserDataToCloud(currentUserUid, { diaryEntries: merged });
          }
          return merged;
        });
      }
      if (backup.dossiers && typeof backup.dossiers === "object") {
        setProfileDossiers((prev) => {
          const merged: Record<string, ProfileDossier> = { ...prev };
          Object.entries(backup.dossiers!).forEach(([pid, partialDossier]) => {
            if (!partialDossier) return;
            const existing = prev[pid];
            merged[pid] = {
              profileId: pid,
              customAlias: partialDossier.customAlias || existing?.customAlias,
              privateNotes: partialDossier.privateNotes !== undefined ? partialDossier.privateNotes : existing?.privateNotes,
              rating: partialDossier.rating !== undefined ? partialDossier.rating : existing?.rating,
              rankingTier: partialDossier.rankingTier || existing?.rankingTier,
              redFlags: Array.isArray(partialDossier.redFlags) ? partialDossier.redFlags : (existing?.redFlags || []),
              greenFlags: Array.isArray(partialDossier.greenFlags) ? partialDossier.greenFlags : (existing?.greenFlags || []),
              sharedPhotos: Array.isArray(partialDossier.sharedPhotos) ? partialDossier.sharedPhotos : existing?.sharedPhotos,
              chemistryLevel: partialDossier.chemistryLevel !== undefined ? partialDossier.chemistryLevel : existing?.chemistryLevel,
              badges: Array.isArray(partialDossier.badges) ? partialDossier.badges : existing?.badges,
              preferredRoles: Array.isArray(partialDossier.preferredRoles) ? partialDossier.preferredRoles : existing?.preferredRoles,
              favoriteKinks: Array.isArray(partialDossier.favoriteKinks) ? partialDossier.favoriteKinks : existing?.favoriteKinks,
              lastEncounterDate: partialDossier.lastEncounterDate || existing?.lastEncounterDate,
              encounterCount: partialDossier.encounterCount !== undefined ? partialDossier.encounterCount : existing?.encounterCount,
              updatedAt: partialDossier.updatedAt || existing?.updatedAt || new Date().toISOString(),
            };
          });
          saveToStorage(STORAGE_KEYS.DOSSIERS, merged);
          if (currentUserUid && currentUserUid !== "local-user") {
            saveFullUserDataToCloud(currentUserUid, { dossiers: merged });
          }
          return merged;
        });
      }
      audioEngine.playSubBass(75);
    },
    [currentUserUid]
  );

  const editingDiaryEntry = useMemo(
    () => diaryEntries.find((d) => d.id === editingDiaryEntryId) || null,
    [diaryEntries, editingDiaryEntryId]
  );

  // Estadísticas calculadas del diario
  const diaryStats = useMemo<DiaryStats>(() => {
    const evaluatedEntries = diaryEntries.filter(
      (e) => !e.isUpcoming && e.satisfaction
    );
    const totalWithScore = evaluatedEntries.length;

    const avgSatisfaction =
      totalWithScore > 0
        ? evaluatedEntries.reduce(
            (acc, e) =>
              acc +
              (e.satisfaction?.expectationsRating ??
                e.satisfaction?.overallScore ??
                0),
            0
          ) / totalWithScore
        : 0;

    const avgChemistry =
      totalWithScore > 0
        ? evaluatedEntries.reduce(
            (acc, e) =>
              acc +
              Math.min(5, Math.max(1, e.satisfaction?.chemistryLevel || 5)),
            0
          ) / totalWithScore
        : 0;

    const repeatCount = evaluatedEntries.filter(
      (e) => e.satisfaction?.wouldRepeat === "yes"
    ).length;
    const repeatPercentage =
      totalWithScore > 0 ? Math.round((repeatCount / totalWithScore) * 100) : 0;

    const locationCounts: Record<string, number> = {};
    diaryEntries.forEach((e) => {
      locationCounts[e.location.category] =
        (locationCounts[e.location.category] || 0) + 1;
    });
    let topLocationCategory = "Sin datos";
    let maxCount = 0;
    Object.entries(locationCounts).forEach(([cat, count]) => {
      if (count > maxCount) {
        maxCount = count;
        topLocationCategory = cat;
      }
    });

    const upcomingDatesCount = diaryEntries.filter((e) => e.isUpcoming).length;
    const pendingHealthChecksCount = diaryEntries.filter(
      (e) => e.healthRoutineReminder?.enabled && !e.healthRoutineReminder?.isResolved
    ).length;

    return {
      totalEncounters: diaryEntries.filter((e) => !e.isUpcoming).length,
      averageSatisfaction: Number(avgSatisfaction.toFixed(1)),
      averageChemistry: Number(avgChemistry.toFixed(1)),
      repeatPercentage,
      topLocationCategory,
      upcomingDatesCount,
      pendingHealthChecksCount,
    };
  }, [diaryEntries]);

  const validateEncounter = useCallback(
    (profileId: string, method: EncounterValidationMethod = "rendezvous_pin") => {
      const record: EncounterRecord = {
        profileId,
        validatedAt: new Date().toISOString(),
        method,
        isCompleted: true,
      };

      setValidatedEncounters((prev) => {
        const next = { ...prev, [profileId]: record };
        saveToStorage(STORAGE_KEYS.VALIDATED_ENCOUNTERS, next);
        return next;
      });

      audioEngine.playVaultUnlock();
    },
    []
  );

  const addTestimonial = useCallback(
    (
      profileId: string,
      content: string,
      tags: string[],
      validationMethod: EncounterValidationMethod = "mutual_chat"
    ) => {
      const isPactOrPin =
        validationMethod === "pact_completed" ||
        validationMethod === "rendezvous_pin" ||
        validationMethod === "geofencing";
      const newTestimonial: EncounterTestimonial = {
        id: `local-${Date.now()}`,
        authorId: currentUserUid || "me",
        authorCodename: myProfile.codename || "TÚ (Vessel)",
        authorAvatar: myProfile.avatarUrl,
        content,
        tags,
        createdAt: "Recién enviado",
        validationMethod,
        encounterVerified: isPactOrPin || true,
        status: "pending",
      };

      if (onProfileEncounterVerified) {
        onProfileEncounterVerified(profileId, newTestimonial);
      }

      // Persistencia en Firestore
      if (currentUserUid && currentUserUid !== "local-user") {
        submitTestimonialToCloud(profileId, newTestimonial, currentUserUid).catch((err) =>
          console.warn("Fallo al guardar testimonio en Firestore:", err)
        );
      }

      audioEngine.playSignalSent();
    },
    [currentUserUid, myProfile.codename, myProfile.avatarUrl, onProfileEncounterVerified]
  );

  const approveTestimonial = useCallback(
    (profileId: string, testimonialId: string, makePublic: boolean = true) => {
      const targetStatus: TestimonialStatus = makePublic ? "approved" : "hidden";

      if (profileId === "me" || profileId === "my-profile") {
        setMyReceivedTestimonials((prev) => {
          const next = prev.map((t) => (t.id === testimonialId ? { ...t, status: targetStatus } : t));
          saveToStorage(STORAGE_KEYS.MY_TESTIMONIALS, next);
          return next;
        });
      }
      updateTestimonialStatusCloud(testimonialId, targetStatus).catch((err) =>
        console.warn("Fallo al actualizar testimonio en Firestore:", err)
      );
      audioEngine.playPulse();
    },
    []
  );

  const hideTestimonial = useCallback((profileId: string, testimonialId: string) => {
    approveTestimonial(profileId, testimonialId, false);
  }, [approveTestimonial]);

  const toggleTestimonialVisibility = useCallback((profileId: string, testimonialId: string) => {
    let nextStatus: TestimonialStatus = "approved";
    if (profileId === "me" || profileId === "my-profile") {
      setMyReceivedTestimonials((prev) => {
        const next = prev.map((t) => {
          if (t.id === testimonialId) {
            nextStatus = t.status === "approved" ? "hidden" : "approved";
            return { ...t, status: nextStatus };
          }
          return t;
        });
        saveToStorage(STORAGE_KEYS.MY_TESTIMONIALS, next);
        return next;
      });
    }
    updateTestimonialStatusCloud(testimonialId, nextStatus).catch((err) =>
      console.warn("Fallo al actualizar visibilidad de testimonio en Firestore:", err)
    );
    audioEngine.playPulse();
  }, []);

  const rejectTestimonial = useCallback((profileId: string, testimonialId: string) => {
    if (profileId === "me" || profileId === "my-profile") {
      setMyReceivedTestimonials((prev) => {
        const next: EncounterTestimonial[] = prev.map((t) =>
          t.id === testimonialId ? { ...t, status: "rejected" as TestimonialStatus } : t
        );
        saveToStorage(STORAGE_KEYS.MY_TESTIMONIALS, next);
        return next;
      });
    }
    updateTestimonialStatusCloud(testimonialId, "rejected").catch((err) =>
      console.warn("Fallo al rechazar testimonio en Firestore:", err)
    );
    audioEngine.playStateSwitch("dormant");
  }, []);

  const canSyncCloudHealth = Boolean(
    currentUserUid && currentUserUid !== "local-user" && currentUserUid !== "unauthenticated"
  );

  const addDoxyPepTracker = useCallback(
    (encounter: { partnerCodename: string; encounterDate: string; encounterTime: string }) => {
      const now = Date.now();
      const newTracker: DoxyPepTracker = {
        id: `doxy-${now}`,
        partnerCodename: encounter.partnerCodename,
        encounterDate: encounter.encounterDate,
        encounterTime: encounter.encounterTime,
        due24h: new Date(now + 24 * 60 * 60 * 1000).toISOString(),
        due72h: new Date(now + 72 * 60 * 60 * 1000).toISOString(),
        taken24h: false,
        taken72h: false,
        isDismissed: false,
        createdAt: new Date().toISOString(),
      };
      setDoxyPepTrackers((prev) => {
        const next = [newTracker, ...prev];
        saveToStorage(STORAGE_KEYS.DOXYPEP_TRACKERS, next);
        if (canSyncCloudHealth) {
          saveFullUserDataToCloud(currentUserUid, { doxyPepTrackers: next });
        }
        return next;
      });
      audioEngine.playSubBass(70);
    },
    [canSyncCloudHealth, currentUserUid]
  );

  const toggleDoxyPepDose = useCallback(
    (trackerId: string, dose: "24h" | "72h") => {
      setDoxyPepTrackers((prev) => {
        const next = prev.map((t) => {
          if (t.id === trackerId) {
            return dose === "24h" ? { ...t, taken24h: !t.taken24h } : { ...t, taken72h: !t.taken72h };
          }
          return t;
        });
        saveToStorage(STORAGE_KEYS.DOXYPEP_TRACKERS, next);
        if (canSyncCloudHealth) {
          saveFullUserDataToCloud(currentUserUid, { doxyPepTrackers: next });
        }
        return next;
      });
      audioEngine.playPulse();
    },
    [canSyncCloudHealth, currentUserUid]
  );

  const dismissDoxyPepTracker = useCallback(
    (trackerId: string) => {
      setDoxyPepTrackers((prev) => {
        const next = prev.filter((t) => t.id !== trackerId);
        saveToStorage(STORAGE_KEYS.DOXYPEP_TRACKERS, next);
        if (canSyncCloudHealth) {
          saveFullUserDataToCloud(currentUserUid, { doxyPepTrackers: next });
        }
        return next;
      });
      audioEngine.playPulse();
    },
    [canSyncCloudHealth, currentUserUid]
  );

  const savePrepControl = useCallback(
    (updates: Partial<PrepControlState>) => {
      const todayIso = getLocalTodayIso();
      const defaultDue = (() => {
        const d = new Date(`${todayIso}T12:00:00`);
        d.setDate(d.getDate() + 90);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
          d.getDate()
        ).padStart(2, "0")}`;
      })();

      setPrepControl((prev) => {
        const next: PrepControlState = {
          regimen: updates.regimen ?? prev?.regimen ?? "daily",
          nextCheckupDate: updates.nextCheckupDate ?? prev?.nextCheckupDate ?? defaultDue,
          lastCheckupDate: updates.lastCheckupDate ?? prev?.lastCheckupDate,
          coverageSource:
            updates.coverageSource ?? prev?.coverageSource ?? "Hospital / Centro público",
          pillsRemaining:
            updates.pillsRemaining !== undefined ? updates.pillsRemaining : prev?.pillsRemaining,
          updatedAt: new Date().toISOString(),
        };
        saveToStorage(STORAGE_KEYS.PREP_CONTROL, next);
        if (canSyncCloudHealth) {
          saveFullUserDataToCloud(currentUserUid, { prepControl: next });
        }
        return next;
      });
      audioEngine.playPulse();
    },
    [canSyncCloudHealth, currentUserUid]
  );

  const markPrepCheckupCompleted = useCallback(() => {
    const todayIso = getLocalTodayIso();
    const d = new Date(`${todayIso}T12:00:00`);
    d.setDate(d.getDate() + 90);
    const nextDue = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;

    setPrepControl((prev) => {
      const next: PrepControlState = {
        regimen: prev?.regimen ?? "daily",
        nextCheckupDate: nextDue,
        lastCheckupDate: todayIso,
        coverageSource: prev?.coverageSource ?? "Hospital / Centro público",
        pillsRemaining: prev?.pillsRemaining,
        updatedAt: new Date().toISOString(),
      };
      saveToStorage(STORAGE_KEYS.PREP_CONTROL, next);
      if (canSyncCloudHealth) {
        saveFullUserDataToCloud(currentUserUid, { prepControl: next });
      }
      return next;
    });
    audioEngine.playPulse();
  }, [canSyncCloudHealth, currentUserUid]);

  const openItsExposureModal = useCallback(() => {
    setIsItsExposureModalOpen(true);
    audioEngine.playPulse();
  }, []);

  const closeItsExposureModal = useCallback(() => {
    setIsItsExposureModalOpen(false);
  }, []);

  const sendAnonymousItsAlert = useCallback(
    (
      condition: ItsExposureType,
      conditionLabel: string,
      daysWindow: number,
      selectedPartners?: string[]
    ) => {
      const token = `token-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
      const recipientsNote =
        selectedPartners && selectedPartners.length > 0
          ? ` (${selectedPartners.length} contactos seleccionados)`
          : "";
      const alertData: ItsExposureAlert = {
        id: `its-${Date.now()}`,
        conditionType: condition,
        conditionLabel: `${conditionLabel}${recipientsNote}`,
        diagnosedDate: getLocalTodayIso(),
        anonymousToken: token,
        sentAt: new Date().toISOString(),
        adviceText: pickLang(
          language,
          `Ventana de ${daysWindow} días: Te recomendamos realizarte un chequeo médico de rutina preventivo.`,
          `${daysWindow}-day window: We recommend taking a routine medical screening.`,
          `Janela de ${daysWindow} dias: Recomendamos fazer um check-up médico preventivo de rotina.`
        ),
        notifiedProfileIds: selectedPartners,
      };

      if (onSendItsAlertMessages) {
        onSendItsAlertMessages(alertData, conditionLabel);
      }

      audioEngine.playSubBass(50);
      setIsItsExposureModalOpen(false);
    },
    [language, onSendItsAlertMessages]
  );

  const getProfileDossier = useCallback(
    (profileId: string): ProfileDossier | undefined => {
      return profileDossiers[profileId];
    },
    [profileDossiers]
  );

  const saveProfileDossier = useCallback(
    (profileId: string, data: Partial<ProfileDossier>) => {
      setProfileDossiers((prev) => {
        const existing = prev[profileId] || {
          profileId,
          redFlags: [],
          greenFlags: [],
          updatedAt: new Date().toISOString(),
        };
        const rawChem = data.chemistryLevel ?? existing.chemistryLevel ?? 5;
        const clampedChem = Math.min(5, Math.max(1, rawChem > 5 ? Math.ceil(rawChem / 2) : rawChem));
        const updated: ProfileDossier = {
          ...existing,
          ...data,
          chemistryLevel: clampedChem,
          profileId,
          redFlags: data.redFlags ?? existing.redFlags ?? [],
          greenFlags: data.greenFlags ?? existing.greenFlags ?? [],
          updatedAt: new Date().toISOString(),
        };
        const next = { ...prev, [profileId]: updated };
        saveToStorage(STORAGE_KEYS.DOSSIERS, next);
        if (currentUserUid && currentUserUid !== "local-user") {
          saveFullUserDataToCloud(currentUserUid, { dossiers: next });
        }
        return next;
      });
    },
    [currentUserUid]
  );

  const deleteProfileDossier = useCallback((profileId: string) => {
    setProfileDossiers((prev) => {
      if (!prev[profileId]) return prev;
      const next = { ...prev };
      delete next[profileId];
      saveToStorage(STORAGE_KEYS.DOSSIERS, next);
      if (currentUserUid && currentUserUid !== "local-user") {
        saveFullUserDataToCloud(currentUserUid, { dossiers: next });
      }
      return next;
    });
  }, [currentUserUid]);

  const unlockVault = useCallback((vaultId: string) => {
    setUnlockedVaults((prev) => ({
      ...prev,
      [vaultId]: true,
    }));
    audioEngine.playVaultUnlock();
  }, []);

  const revokeVaultAccess = useCallback((vaultId: string) => {
    setUnlockedVaults((prev) => {
      const next = { ...prev };
      delete next[vaultId];
      return next;
    });
  }, []);

  const archivePhotosToDossier = useCallback(
    (profileId: string, photoUrls: string[]) => {
      if (!photoUrls || photoUrls.length === 0) return;
      setProfileDossiers((prev) => {
        const existing = prev[profileId] || {
          profileId,
          redFlags: [],
          greenFlags: [],
          sharedPhotos: [],
          updatedAt: new Date().toISOString(),
        };
        const currentPhotos = existing.sharedPhotos || [];
        const combined = Array.from(new Set([...currentPhotos, ...photoUrls]));
        const updated: ProfileDossier = {
          ...existing,
          sharedPhotos: combined,
          updatedAt: new Date().toISOString(),
        };
        const next = { ...prev, [profileId]: updated };
        saveToStorage(STORAGE_KEYS.DOSSIERS, next);
        if (currentUserUid && currentUserUid !== "local-user") {
          saveFullUserDataToCloud(currentUserUid, { dossiers: next });
        }
        return next;
      });
      audioEngine.playPulse();
    },
    [currentUserUid]
  );

  const removePhotoFromDossier = useCallback(
    (profileId: string, photoUrl: string) => {
      setProfileDossiers((prev) => {
        const existing = prev[profileId];
        if (!existing || !existing.sharedPhotos) return prev;
        const filtered = existing.sharedPhotos.filter((url) => url !== photoUrl);
        const updated: ProfileDossier = {
          ...existing,
          sharedPhotos: filtered,
          updatedAt: new Date().toISOString(),
        };
        const next = { ...prev, [profileId]: updated };
        saveToStorage(STORAGE_KEYS.DOSSIERS, next);
        if (currentUserUid && currentUserUid !== "local-user") {
          saveFullUserDataToCloud(currentUserUid, { dossiers: next });
        }
        return next;
      });
    },
    [currentUserUid]
  );

  const getConquestZones = useCallback((): ConquestZone[] => {
    const counts: Record<string, { count: number; lastDate: string }> = {};
    diaryEntries.forEach((entry) => {
      const zone = entry.location.name || (entry.location.category === "my_place" ? "Mi Bóveda" : "Exterior");
      if (!counts[zone]) {
        counts[zone] = { count: 0, lastDate: entry.date };
      }
      counts[zone].count += 1;
      if (entry.date > counts[zone].lastDate) {
        counts[zone].lastDate = entry.date;
      }
    });

    const total = diaryEntries.length || 1;
    return Object.entries(counts)
      .map(([zoneName, data]) => ({
        zoneName,
        encounterCount: data.count,
        percentage: Math.round((data.count / total) * 100),
        lastDate: data.lastDate,
      }))
      .sort((a, b) => b.encounterCount - a.encounterCount);
  }, [diaryEntries]);

  const getVesselWrappedMetrics = useCallback(
    (period: "month" | "year" = "year"): VesselWrappedMetrics => {
      const completed = diaryEntries.filter((e) => !e.isUpcoming);
      const total = completed.length;

      const partnerCounts: Record<string, { count: number; codename: string; avatarUrl?: string; totalChem: number }> = {};
      completed.forEach((e) => {
        const key = e.person.profileId || e.person.codename;
        if (!partnerCounts[key]) {
          partnerCounts[key] = {
            count: 0,
            codename: e.person.codename,
            avatarUrl: e.person.avatarUrl,
            totalChem: 0,
          };
        }
        partnerCounts[key].count += 1;
        partnerCounts[key].totalChem += e.satisfaction?.chemistryLevel || 5;
      });

      const uniqueCount = Object.keys(partnerCounts).length;
      let mvp: VesselWrappedMetrics["mvpPartner"] = undefined;
      let maxCount = 0;
      Object.values(partnerCounts).forEach((p) => {
        if (p.count > maxCount) {
          maxCount = p.count;
          mvp = {
            codename: p.codename,
            avatarUrl: p.avatarUrl,
            encountersCount: p.count,
            chemistry: Number((p.totalChem / p.count).toFixed(1)),
          };
        }
      });

      const dateCounts: Record<string, number> = {};
      completed.forEach((e) => {
        dateCounts[e.date] = (dateCounts[e.date] || 0) + 1;
      });
      let wildestDate = "";
      let wildestMax = 0;
      Object.entries(dateCounts).forEach(([d, c]) => {
        if (c > wildestMax) {
          wildestMax = c;
          wildestDate = d;
        }
      });

      const repeatPercentage =
        total > 0 && uniqueCount > 0 ? Math.min(100, Math.round(((total - uniqueCount) / total) * 100)) : 65;

      return {
        period,
        periodLabel: period === "month" ? "Último Mes" : "Año 2026",
        totalEncounters: total,
        uniquePartnersCount: uniqueCount,
        topRankPercentile: total > 15 ? 3 : total > 5 ? 10 : 25,
        averageChemistry: diaryStats.averageChemistry || 4.8,
        repeatRatePercentage: repeatPercentage || 65,
        mvpPartner: mvp,
        wildestNight: wildestDate
          ? {
              date: wildestDate,
              encountersCount: wildestMax,
              description: wildestMax > 1 ? `${wildestMax} encuentros en una sola noche` : "Noche de máxima intensidad carnal",
            }
          : undefined,
        dominantRole: "Versátil Dominante",
        topConquestZones: getConquestZones().slice(0, 5),
      };
    },
    [diaryEntries, diaryStats, getConquestZones]
  );

  const value = useMemo<DiaryContextType>(
    () => ({
      diaryEntries,
      diaryStats,
      isDiaryModalOpen,
      setIsDiaryModalOpen,
      diaryModalPreselectedProfileId,
      editingDiaryEntry,
      openCreateDiaryModal,
      closeCreateDiaryModal,
      addDiaryEntry,
      updateDiaryEntry,
      deleteDiaryEntry,
      toggleHealthReminderResolved,
      restoreDiaryBackup,
      validatedEncounters,
      validateEncounter,
      addTestimonial,
      approveTestimonial,
      hideTestimonial,
      toggleTestimonialVisibility,
      rejectTestimonial,
      myReceivedTestimonials,
      doxyPepTrackers,
      addDoxyPepTracker,
      toggleDoxyPepDose,
      dismissDoxyPepTracker,
      prepControl,
      savePrepControl,
      markPrepCheckupCompleted,
      isItsExposureModalOpen,
      openItsExposureModal,
      closeItsExposureModal,
      sendAnonymousItsAlert,
      profileDossiers,
      getProfileDossier,
      saveProfileDossier,
      deleteProfileDossier,
      archivePhotosToDossier,
      removePhotoFromDossier,
      selectedDossierProfileId,
      setSelectedDossierProfileId,
      isDossierModalOpen,
      openLoverDossierModal,
      closeLoverDossierModal,
      isWrappedModalOpen,
      openWrappedModal,
      closeWrappedModal,
      getVesselWrappedMetrics,
      getConquestZones,
      unlockedVaults,
      unlockVault,
      revokeVaultAccess,
      isVaultAuditModalOpen,
      openVaultAuditModal,
      closeVaultAuditModal,
    }),
    [
      diaryEntries,
      diaryStats,
      isDiaryModalOpen,
      diaryModalPreselectedProfileId,
      editingDiaryEntry,
      openCreateDiaryModal,
      closeCreateDiaryModal,
      addDiaryEntry,
      updateDiaryEntry,
      deleteDiaryEntry,
      toggleHealthReminderResolved,
      restoreDiaryBackup,
      validatedEncounters,
      validateEncounter,
      addTestimonial,
      approveTestimonial,
      hideTestimonial,
      toggleTestimonialVisibility,
      rejectTestimonial,
      myReceivedTestimonials,
      doxyPepTrackers,
      addDoxyPepTracker,
      toggleDoxyPepDose,
      dismissDoxyPepTracker,
      prepControl,
      savePrepControl,
      markPrepCheckupCompleted,
      isItsExposureModalOpen,
      openItsExposureModal,
      closeItsExposureModal,
      sendAnonymousItsAlert,
      profileDossiers,
      getProfileDossier,
      saveProfileDossier,
      deleteProfileDossier,
      archivePhotosToDossier,
      removePhotoFromDossier,
      selectedDossierProfileId,
      isDossierModalOpen,
      openLoverDossierModal,
      closeLoverDossierModal,
      isWrappedModalOpen,
      openWrappedModal,
      closeWrappedModal,
      getVesselWrappedMetrics,
      getConquestZones,
      unlockedVaults,
      unlockVault,
      revokeVaultAccess,
      isVaultAuditModalOpen,
      openVaultAuditModal,
      closeVaultAuditModal,
    ]
  );

  return <DiaryContext.Provider value={value}>{children}</DiaryContext.Provider>;
};

export const useDiary = (): DiaryContextType => {
  const context = useContext(DiaryContext);
  if (!context) {
    throw new Error("useDiary must be used within a DiaryProvider");
  }
  return context;
};

export const useDiaryOptional = (): DiaryContextType | null => {
  return useContext(DiaryContext) ?? null;
};
