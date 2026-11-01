"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useEffect,
} from "react";
import {
  UserSpontaneousPlan,
  CityPulseHeatZone,
  SpontaneousPlanType,
  VenueReportStatus,
  VenueCrowdReport,
} from "@/types/vessel";
import {
  calculateCityPulseZones,
  loadUserSpontaneousPlans,
  saveUserSpontaneousPlans,
  createSpontaneousPlan,
  requestJoinPlan as serviceRequestJoinPlan,
  respondToJoinRequest as serviceRespondToJoinRequest,
  submitVenueCrowdReport as serviceSubmitVenueCrowdReport,
  loadVenueCrowdReports,
  VENUE_REPORT_OPTIONS,
} from "@/lib/nightlife/nocheVivaService";
import {
  getSystemControlState,
  subscribeToSystemControl,
} from "@/lib/version/systemControlService";
import { useAuth } from "./AuthContext";
import { useSignal } from "./SignalContext";
import { audioEngine } from "@/lib/audio/SubBassAudioEngine";

export interface CreatePlanInput {
  type: SpontaneousPlanType;
  title: string;
  description: string;
  zoneNeighborhood: string;
  capacity: number;
  durationHours?: number;
  isOrganizerEvent?: boolean;
  organizerBadge?: string;
  ticketPrice?: string;
  venueAddress?: string;
  ticketUrl?: string;
}

export interface NocheVivaContextType {
  userPlans: UserSpontaneousPlan[];
  heatZones: CityPulseHeatZone[];
  venueReports: VenueCrowdReport[];
  selectedZoneFilter: string | null;
  isNocheVivaModalOpen: boolean;
  isPlanCreatorOpen: boolean;
  isOrganizerEventsEnabled: boolean;
  openNocheVivaModal: () => void;
  closeNocheVivaModal: () => void;
  openPlanCreator: () => void;
  closePlanCreator: () => void;
  setSelectedZoneFilter: (zone: string | null) => void;
  createPlan: (input: CreatePlanInput) => Promise<UserSpontaneousPlan>;
  requestJoinPlan: (planId: string) => Promise<void>;
  respondToJoinRequest: (
    planId: string,
    applicantUserId: string,
    action: "accept" | "decline"
  ) => Promise<void>;
  submitVenueReport: (venueOrZoneName: string, status: VenueReportStatus) => void;
}

const NocheVivaContext = createContext<NocheVivaContextType | null>(null);

export const NocheVivaProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { currentUserUid, myProfile } = useAuth();
  const currentUserId = currentUserUid || "my_profile_user";
  const userCodename = myProfile?.codename || "USUARIO";

  const { mySignal } = useSignal();

  const [userPlans, setUserPlans] = useState<UserSpontaneousPlan[]>(() =>
    loadUserSpontaneousPlans()
  );
  const [selectedZoneFilter, setSelectedZoneFilter] = useState<string | null>(
    null
  );
  const [venueReports, setVenueReports] = useState<VenueCrowdReport[]>(() =>
    loadVenueCrowdReports()
  );
  const [isNocheVivaModalOpen, setIsNocheVivaModalOpen] = useState(false);
  const [isPlanCreatorOpen, setIsPlanCreatorOpen] = useState(false);
  const [isOrganizerEventsEnabled, setIsOrganizerEventsEnabled] =
    useState(false);

  // Escuchar feature flag de organizadores (Admin)
  useEffect(() => {
    let active = true;
    getSystemControlState().then((state) => {
      if (active) {
        setIsOrganizerEventsEnabled(
          Boolean(state.featureFlags?.organizerEventsEnabled)
        );
      }
    });

    const unsub = subscribeToSystemControl((state) => {
      if (active) {
        setIsOrganizerEventsEnabled(
          Boolean(state.featureFlags?.organizerEventsEnabled)
        );
      }
    });

    return () => {
      active = false;
      unsub();
    };
  }, []);

  // Sincronización reactiva con sembrado o purga de demos
  useEffect(() => {
    const handleDemoSync = () => {
      setUserPlans(loadUserSpontaneousPlans());
      setVenueReports(loadVenueCrowdReports());
    };
    window.addEventListener("vessel:demo-sync", handleDemoSync);
    return () => {
      window.removeEventListener("vessel:demo-sync", handleDemoSync);
    };
  }, []);

  // Calcular zonas barriales con k-anonimato
  const heatZones = useMemo(() => {
    const activeSignals = mySignal ? [mySignal] : [];
    return calculateCityPulseZones(activeSignals);
  }, [mySignal]);

  const openNocheVivaModal = useCallback(() => {
    audioEngine.playSubBass(55, 0.3);
    audioEngine.triggerTacticalPulse();
    setIsNocheVivaModalOpen(true);
  }, []);

  const closeNocheVivaModal = useCallback(() => {
    setIsNocheVivaModalOpen(false);
  }, []);

  const openPlanCreator = useCallback(() => {
    audioEngine.playSubBass(65, 0.25);
    setIsPlanCreatorOpen(true);
  }, []);

  const closePlanCreator = useCallback(() => {
    setIsPlanCreatorOpen(false);
  }, []);

  const createPlan = useCallback(
    async (input: CreatePlanInput): Promise<UserSpontaneousPlan> => {
      const plan = createSpontaneousPlan(input, {
        userId: currentUserId,
        codename: userCodename,
        avatarUrl: myProfile?.avatarUrl,
      });

      setUserPlans((prev) => [plan, ...prev]);
      audioEngine.playSubBass(60, 0.4);
      audioEngine.triggerTacticalPulse();
      setIsPlanCreatorOpen(false);
      return plan;
    },
    [currentUserId, userCodename, myProfile?.avatarUrl]
  );

  const requestJoinPlan = useCallback(
    async (planId: string) => {
      const updated = serviceRequestJoinPlan(planId, currentUserId);
      if (updated) {
        setUserPlans((prev) =>
          prev.map((p) => (p.id === planId ? updated : p))
        );
      }
      audioEngine.playSubBass(50, 0.2);
    },
    [currentUserId]
  );

  const respondToJoinRequest = useCallback(
    async (
      planId: string,
      applicantUserId: string,
      action: "accept" | "decline"
    ) => {
      const updated = serviceRespondToJoinRequest(
        planId,
        applicantUserId,
        action
      );
      if (updated) {
        setUserPlans((prev) =>
          prev.map((p) => (p.id === planId ? updated : p))
        );
      }
      audioEngine.playSubBass(action === "accept" ? 60 : 45, 0.25);
    },
    []
  );

  const submitVenueReport = useCallback(
    (venueOrZoneName: string, status: VenueReportStatus) => {
      audioEngine.playSubBass(60, 0.2);
      audioEngine.playPulse();
      const newReport = serviceSubmitVenueCrowdReport(venueOrZoneName, status);
      setVenueReports((prev) => [newReport, ...prev.filter((r) => r.id !== newReport.id)]);
    },
    []
  );

  const value = useMemo(
    () => ({
      userPlans,
      heatZones,
      venueReports,
      selectedZoneFilter,
      isNocheVivaModalOpen,
      isPlanCreatorOpen,
      isOrganizerEventsEnabled,
      openNocheVivaModal,
      closeNocheVivaModal,
      openPlanCreator,
      closePlanCreator,
      setSelectedZoneFilter,
      createPlan,
      requestJoinPlan,
      respondToJoinRequest,
      submitVenueReport,
    }),
    [
      userPlans,
      heatZones,
      venueReports,
      selectedZoneFilter,
      isNocheVivaModalOpen,
      isPlanCreatorOpen,
      isOrganizerEventsEnabled,
      openNocheVivaModal,
      closeNocheVivaModal,
      openPlanCreator,
      closePlanCreator,
      setSelectedZoneFilter,
      createPlan,
      requestJoinPlan,
      respondToJoinRequest,
      submitVenueReport,
    ]
  );

  return (
    <NocheVivaContext.Provider value={value}>
      {children}
    </NocheVivaContext.Provider>
  );
};

export const useNocheViva = (): NocheVivaContextType => {
  const context = useContext(NocheVivaContext);
  if (!context) {
    throw new Error(
      "useNocheViva debe utilizarse dentro de un NocheVivaProvider en VESSEL App 2026."
    );
  }
  return context;
};
