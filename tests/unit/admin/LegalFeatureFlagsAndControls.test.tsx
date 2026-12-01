import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import {
  DEFAULT_FEATURE_FLAGS,
  updateFeatureFlags,
} from "@/lib/version/systemControlService";
import { SystemVersionTab } from "@/components/admin/tabs/SystemVersionTab";
import { ItsExposureModal } from "@/components/diary/ItsExposureModal";
import { UserPlansFeed } from "@/components/nightlife/UserPlansFeed";
import { StaffMember } from "@/types/admin";
import { UserSpontaneousPlan } from "@/types/vessel";

// Mock del motor de audio
vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playSubBass: vi.fn(),
    playPulse: vi.fn(),
    triggerTacticalPulse: vi.fn(),
    playTacticalNotification: vi.fn(),
  },
}));

// Mock atómico de SettingsContext
vi.mock("@/context/domains/SettingsContext", () => ({
  useSettings: () => ({
    language: "es",
    t: (key: string) => key,
  }),
}));

// Mock atómico de AuthContext
vi.mock("@/context/domains/AuthContext", () => ({
  useAuth: () => ({
    currentUserUid: "admin_user_01",
    userProfile: { codename: "ADMIN_VESSEL" },
  }),
}));

// Mock atómico de DiaryContext
const mockCloseItsExposureModal = vi.fn();
const mockSendAnonymousItsAlert = vi.fn();
let mockIsItsExposureModalOpen = true;

vi.mock("@/context/domains/DiaryContext", () => ({
  useDiary: () => ({
    isItsExposureModalOpen: mockIsItsExposureModalOpen,
    closeItsExposureModal: mockCloseItsExposureModal,
    sendAnonymousItsAlert: mockSendAnonymousItsAlert,
    diaryEntries: [
      {
        id: "d1",
        person: { codename: "LUCAS_RAW" },
        date: "2026-10-01",
        time: "22:00",
      },
    ],
  }),
}));

// Mock atómico de NocheVivaContext
let mockIsOrganizerEventsEnabled = false;
const mockPlans: UserSpontaneousPlan[] = [
  {
    id: "plan_ugc_01",
    creatorUserId: "usr_nico_88",
    creatorCodename: "NICO_MED",
    creatorAvatarUrl: "https://example.com/nico.jpg",
    type: "previa",
    title: "Previa con gin & techno en Palermo",
    description: "Depto con terraza y buena onda.",
    zoneNeighborhood: "Palermo Soho",
    capacity: 6,
    joinedUserIds: ["usr_nico_88"],
    pendingRequestUserIds: [],
    expiresAt: Date.now() + 3600000,
    createdAt: Date.now() - 60000,
    status: "open",
    isOrganizerEvent: false,
  },
  {
    id: "plan_crobar_b2b",
    creatorUserId: "org_crobar_official",
    creatorCodename: "CROBAR BSAS 🪩",
    creatorAvatarUrl: "https://example.com/crobar.jpg",
    type: "boliche",
    title: "VESSEL NIGHT // CLUB CROBAR UNDERGROUND",
    description: "Fiesta oficial con line-up dark techno.",
    zoneNeighborhood: "Palermo (Bosques)",
    capacity: 250,
    joinedUserIds: [],
    pendingRequestUserIds: [],
    expiresAt: Date.now() + 7200000,
    createdAt: Date.now() - 60000,
    status: "open",
    isOrganizerEvent: true,
    organizerBadge: "ORGANIZADOR VERIFICADO 🪩",
    ticketPrice: "$8.500 ARS",
    venueAddress: "Av. Coronel Marcelino Freyre s/n, Palermo",
    ticketUrl: "https://passline.com/eventos/vessel-night",
  },
];

vi.mock("@/context/domains/NocheVivaContext", () => ({
  useNocheViva: () => ({
    userPlans: mockPlans,
    selectedZoneFilter: null,
    setSelectedZoneFilter: vi.fn(),
    openPlanCreator: vi.fn(),
    requestJoinPlan: vi.fn(),
    respondToJoinRequest: vi.fn(),
    isOrganizerEventsEnabled: mockIsOrganizerEventsEnabled,
  }),
}));

const mockSuperadmin: StaffMember = {
  id: "staff_super_1",
  name: "Master Architect",
  email: "admin@vessel.app",
  role: "superadmin",
  createdAt: "2026-01-01",
  lastLoginAt: "2026-01-01",
  isActive: true,
};

describe("VESSEL // Controles de Admin & Features Legales/Regulatorias", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    mockIsItsExposureModalOpen = true;
    mockIsOrganizerEventsEnabled = false;
  });

  describe("1. Feature Flags & Defaults del Sistema", () => {
    it("debe tener apagadas por defecto las 2 características que requieren marco legal", () => {
      expect(DEFAULT_FEATURE_FLAGS.organizerEventsEnabled).toBe(false);
      expect(DEFAULT_FEATURE_FLAGS.anonymousStiAlertEnabled).toBe(false);
    });

    it("permite a un superadmin alternar el flag de Aviso de ITS y Eventos de Organizadores", async () => {
      const state1 = await updateFeatureFlags(
        { anonymousStiAlertEnabled: true },
        mockSuperadmin,
        "test"
      );
      expect(state1.featureFlags.anonymousStiAlertEnabled).toBe(true);

      const state2 = await updateFeatureFlags(
        { organizerEventsEnabled: true },
        mockSuperadmin,
        "test"
      );
      expect(state2.featureFlags.organizerEventsEnabled).toBe(true);
      expect(state2.featureFlags.anonymousStiAlertEnabled).toBe(true);
    });
  });

  describe("2. Panel de Admin (SystemVersionTab) - Descripciones Legales & Switches", () => {
    it("renderiza los dos switches y sus extensos desgloses legales y regulatorios", async () => {
      render(<SystemVersionTab currentStaff={mockSuperadmin} />);

      // Switch y título de Eventos B2B
      expect(
        screen.getByText(/Eventos Comerciales de Organizadores \(Boliches, Fiestas & Marcas B2B\)/i)
      ).toBeInTheDocument();
      // Leyes citadas en el desglose B2B
      expect(screen.getByText(/Régimen Tributario & Facturación \(ARCA \/ AFIP\)/i)).toBeInTheDocument();
      expect(screen.getByText(/Defensa del Consumidor \(Ley 24.240\)/i)).toBeInTheDocument();
      expect(screen.getByText(/Seguridad Nocturna, Aforo y Habilitación \(AGC \/ ReBA\)/i)).toBeInTheDocument();
      expect(screen.getByText(/Derecho de Admisión y No Discriminación \(Ley 26.370\)/i)).toBeInTheDocument();

      // Switch y título de Aviso Anónimo de ITS
      expect(
        screen.getByText(/Aviso Clínico Anónimo de ITS a Contactos Recientes/i)
      ).toBeInTheDocument();
      // Leyes citadas en el desglose de salud
      expect(screen.getByText(/Ley 25.326 de Protección de Datos Personales \(Datos Sensibles\)/i)).toBeInTheDocument();
      expect(screen.getByText(/Prevención de Abuso, Venganza y Acoso \(Anti-Griefing\)/i)).toBeInTheDocument();
      expect(screen.getByText(/Límites de Responsabilidad Médica y Sanitaria/i)).toBeInTheDocument();
      expect(screen.getByText(/Canalización a Red Pública de Salud & Doxy-PEP/i)).toBeInTheDocument();
    });
  });

  describe("3. Modal de Alerta de ITS (ItsExposureModal)", () => {
    it("muestra banner de pausa regulatoria y recursos de salud cuando el flag está apagado", async () => {
      await updateFeatureFlags({ anonymousStiAlertEnabled: false }, mockSuperadmin, "test");

      render(<ItsExposureModal />);

      await waitFor(() => {
        expect(screen.getByText(/Módulo en Revisión Regulatoria/i)).toBeInTheDocument();
      });

      expect(screen.getByText(/Ley 25.326 de Protección de Datos Personales/i)).toBeInTheDocument();
      expect(screen.getByText(/CeSACs y Hospitales Públicos/i)).toBeInTheDocument();
      expect(screen.getByText(/0800-222-3444/i)).toBeInTheDocument();
      expect(screen.getByText(/Emisión Desactivada/i)).toBeInTheDocument();
    });

    it("muestra formulario de emisión y descargo legal cuando el flag está activo", async () => {
      await updateFeatureFlags({ anonymousStiAlertEnabled: true }, mockSuperadmin, "test");

      render(<ItsExposureModal />);

      await waitFor(() => {
        expect(screen.getByText(/1. Diagnóstico o Sospecha Clínica:/i)).toBeInTheDocument();
      });

      expect(screen.getByText(/ENVIAR ALERTA ANÓNIMA/i)).toBeInTheDocument();
      expect(screen.getByText(/Descargo Legal & Sanitario/i)).toBeInTheDocument();
      expect(screen.getByText(/LUCAS_RAW/i)).toBeInTheDocument();
    });
  });

  describe("4. Feed de Noche Viva (UserPlansFeed) - Eventos B2B", () => {
    it("oculta eventos de organizadores comerciales cuando isOrganizerEventsEnabled es false", async () => {
      mockIsOrganizerEventsEnabled = false;

      render(<UserPlansFeed />);

      expect(screen.getByTestId("user-plans-feed")).toBeInTheDocument();

      // Debe mostrar el plan particular
      expect(screen.getByText(/Previa con gin & techno en Palermo/i)).toBeInTheDocument();

      // No debe figurar el boliche comercial ni el badge de organizador verificado
      expect(screen.queryByText(/ORGANIZADOR VERIFICADO/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/CROBAR BSAS/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/Boliches & Fiestas/i)).not.toBeInTheDocument();
    });

    it("muestra eventos comerciales con badge, precio de entrada y botón de compra cuando isOrganizerEventsEnabled es true", async () => {
      mockIsOrganizerEventsEnabled = true;

      render(<UserPlansFeed />);

      expect(screen.getByText(/ORGANIZADOR VERIFICADO 🪩/i)).toBeInTheDocument();
      expect(screen.getByText(/CROBAR BSAS 🪩/i)).toBeInTheDocument();
      expect(screen.getByText(/\$8.500 ARS/i)).toBeInTheDocument();
      expect(screen.getByText(/Conseguir Entrada/i)).toBeInTheDocument();
      expect(screen.getAllByText(/Boliches & Fiestas/i).length).toBeGreaterThanOrEqual(1);
    });
  });
});
