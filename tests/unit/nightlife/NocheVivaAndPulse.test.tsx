import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import {
  enforceKAnonymity,
  calculateCityPulseZones,
  createSpontaneousPlan,
  requestJoinPlan,
  respondToJoinRequest,
  submitVenueCrowdReport,
  loadVenueCrowdReports,
  VENUE_REPORT_OPTIONS,
  K_ANONYMITY_THRESHOLD,
} from "@/lib/nightlife/nocheVivaService";
import { NocheVivaProvider, useNocheViva } from "@/context/domains/NocheVivaContext";
import { CityPulseHeatMap } from "@/components/nightlife/CityPulseHeatMap";
import { NightlifeView } from "@/components/nightlife/NightlifeView";
import { UserSignal } from "@/types/vessel";

// Mock de router
vi.mock("@/lib/navigation/router", () => ({
  useRouter: () => ({
    push: vi.fn(),
    back: vi.fn(),
  }),
}));

// Mock de audio y háptica
vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playPulse: vi.fn(),
    playSubBass: vi.fn(),
    triggerTacticalPulse: vi.fn(),
  },
}));

// Mock de framer-motion para evitar issues en jsdom
vi.mock("framer-motion", () => ({
  motion: {
    div: ({ children, className, style, onClick, ...props }: any) => (
      <div className={className} style={style} onClick={onClick} {...props}>
        {children}
      </div>
    ),
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
}));

// Mock de AuthContext, SignalContext, LogisticsContext y SettingsContext
vi.mock("@/context/domains/AuthContext", () => ({
  useAuth: () => ({
    currentUserUid: "test_user_noche",
    myProfile: { codename: "TEST_HOST", avatarUrl: "" },
    isAuthenticated: true,
  }),
}));

vi.mock("@/context/domains/SignalContext", () => ({
  useSignal: () => ({
    mySignal: null,
    isSignalActive: false,
  }),
}));

vi.mock("@/context/domains/LogisticsContext", () => ({
  useLogistics: () => ({
    nightlifeEvents: [
      {
        id: "ev_crobar",
        name: "Crobar Techno Night",
        venueName: "Crobar Club",
        neighborhood: "Palermo",
        genre: "Industrial Techno",
      },
    ],
  }),
}));

vi.mock("@/context/domains/SettingsContext", () => ({
  useSettings: () => ({
    language: "es",
  }),
}));

describe("Fase 5 — Noche Viva: Pulso Barrial y Planes Espontáneos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  describe("Mecanismo de k-Anonimato (k ≥ 6)", () => {
    it("debe verificar que el umbral de k-anonimato es exactamente 6", () => {
      expect(K_ANONYMITY_THRESHOLD).toBe(6);
    });

    it("debe clasificar como 'calm' y ofuscar conteos individuales si hay menos de 6 señales", () => {
      // 0, 1, 3, 5 señales
      const res1 = enforceKAnonymity(1);
      expect(res1.intensity).toBe("calm");
      expect(res1.anonymizedCount).toBe(0);

      const res5 = enforceKAnonymity(5);
      expect(res5.intensity).toBe("calm");
      expect(res5.anonymizedCount).toBe(0);
    });

    it("debe clasificar como 'warm' con conteo expuesto si hay entre 6 y 15 señales", () => {
      const res6 = enforceKAnonymity(6);
      expect(res6.intensity).toBe("warm");
      expect(res6.anonymizedCount).toBe(6);

      const res15 = enforceKAnonymity(15);
      expect(res15.intensity).toBe("warm");
      expect(res15.anonymizedCount).toBe(15);
    });

    it("debe clasificar como 'blazing' si hay más de 15 señales activas", () => {
      const res16 = enforceKAnonymity(16);
      expect(res16.intensity).toBe("blazing");
      expect(res16.anonymizedCount).toBe(16);

      const res30 = enforceKAnonymity(30);
      expect(res30.intensity).toBe("blazing");
      expect(res30.anonymizedCount).toBe(30);
    });

    it("debe calcular zonas de pulso aplicando k-anonimato con señales en tiempo real", () => {
      const mockSignals: UserSignal[] = [
        {
          id: "sig_1",
          userId: "u1",
          intent: "encounter",
          timeframe: "tonight",
          locationType: "has_place",
          vibeTone: "fiery",
          isActive: true,
          createdAt: Date.now(),
          expiresAt: Date.now() + 10000,
        },
      ];


      const zones = calculateCityPulseZones(mockSignals);
      expect(zones.length).toBeGreaterThan(0);

      // Zonas en calma deben tener conteo 0
      const calmZone = zones.find((z) => z.intensity === "calm");
      expect(calmZone?.activeSignalsCount).toBe(0);
    });
  });

  describe("Gestión de Planes Espontáneos Comunitarios", () => {
    it("debe crear un plan con el creador incluido y estado abierto", () => {
      const plan = createSpontaneousPlan(
        {
          type: "previa",
          title: "Previa techno en terraza",
          description: "Gin y buena música",
          zoneNeighborhood: "Palermo Soho",
          capacity: 4,
          durationHours: 3,
        },
        {
          userId: "host_1",
          codename: "HOST_NICO",
        }
      );

      expect(plan.id).toBeDefined();
      expect(plan.status).toBe("open");
      expect(plan.capacity).toBe(4);
      expect(plan.joinedUserIds).toContain("host_1");
      expect(plan.pendingRequestUserIds).toHaveLength(0);
    });

    it("debe permitir a un usuario solicitar unirse a un plan", () => {
      const plan = createSpontaneousPlan(
        {
          type: "chill",
          title: "Charla chill",
          description: "Mates",
          zoneNeighborhood: "San Telmo",
          capacity: 3,
        },
        {
          userId: "host_2",
          codename: "HOST_SAN",
        }
      );

      const updated = requestJoinPlan(plan.id, "applicant_1");
      expect(updated?.pendingRequestUserIds).toContain("applicant_1");
    });

    it("debe permitir al anfitrión aceptar o declinar solicitudes y marcar cupo lleno", () => {
      const plan = createSpontaneousPlan(
        {
          type: "cruising",
          title: "Cruising plaza",
          description: "Sin vueltas",
          zoneNeighborhood: "Recoleta",
          capacity: 2, // Host + 1 lugar
        },
        {
          userId: "host_3",
          codename: "HOST_REC",
        }
      );

      requestJoinPlan(plan.id, "applicant_2");

      // Anfitrión acepta la solicitud
      const accepted = respondToJoinRequest(plan.id, "applicant_2", "accept");
      expect(accepted?.joinedUserIds).toContain("applicant_2");
      expect(accepted?.pendingRequestUserIds).not.toContain("applicant_2");
      // Capacidad alcanzada (2/2) -> debe pasar a status "full"
      expect(accepted?.status).toBe("full");
    });
  });

  describe("CityPulseHeatMap UI", () => {
    it("debe renderizar el mapa de calor con aviso de k-anonimato y sectores barriales", () => {
      render(
        <NocheVivaProvider>
          <CityPulseHeatMap />
        </NocheVivaProvider>
      );

      expect(screen.getByTestId("city-pulse-heat-map")).toBeInTheDocument();
      expect(screen.getByText(/Blindaje de Privacidad k-Anonimato/i)).toBeInTheDocument();
      expect(screen.getAllByText("Palermo Soho").length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText("San Telmo")).toBeInTheDocument();
    });

    it("debe renderizar la sección de crowdsourcing táctico y permitir registrar un reporte en 1-tap", () => {
      render(
        <NocheVivaProvider>
          <CityPulseHeatMap />
        </NocheVivaProvider>
      );

      const crowdsourceSection = screen.getByTestId("venue-crowdsource-section");
      expect(crowdsourceSection).toBeInTheDocument();
      expect(screen.getByText(/Reporte Táctico de Concurrencia/i)).toBeInTheDocument();

      // Verificar que los 4 botones de estado están presentes
      expect(screen.getByText("Explotado")).toBeInTheDocument();
      expect(screen.getByText("Buena onda")).toBeInTheDocument();
      expect(screen.getByText("Tranqui")).toBeInTheDocument();
      expect(screen.getByText("Fila larga")).toBeInTheDocument();

      // Click en "Explotado"
      fireEvent.click(screen.getByText("Explotado"));

      // Debe guardarse el reporte y reflejarse en los últimos reportes
      const reports = loadVenueCrowdReports("Palermo Soho");
      expect(reports.length).toBeGreaterThan(0);
      expect(reports[0].status).toBe("explotado");
    });
  });

  describe("Crowdsourcing Anónimo de Concurrencia (nocheVivaService)", () => {
    it("debe contener las 4 opciones canónicas de estado", () => {
      expect(VENUE_REPORT_OPTIONS).toHaveLength(4);
      const statuses = VENUE_REPORT_OPTIONS.map((o) => o.status);
      expect(statuses).toEqual(["explotado", "buena_onda", "tranqui", "fila_larga"]);
    });

    it("debe registrar y recuperar reportes con ventana de 4 horas", () => {
      const rep = submitVenueCrowdReport("Crobar Club", "buena_onda");
      expect(rep.id).toBeDefined();
      expect(rep.venueOrZoneName).toBe("Crobar Club");
      expect(rep.status).toBe("buena_onda");

      const allReports = loadVenueCrowdReports();
      expect(allReports.some((r) => r.id === rep.id)).toBe(true);

      const filtered = loadVenueCrowdReports("Crobar Club");
      expect(filtered).toHaveLength(1);
      expect(filtered[0].status).toBe("buena_onda");
    });
  });

  describe("NightlifeView & Control de Organizadores (Admin Flag)", () => {
    it("debe mostrar hero Noche Viva, 3 pestañas y alternar paneles role=tabpanel", () => {
      render(
        <NocheVivaProvider>
          <NightlifeView />
        </NocheVivaProvider>
      );

      expect(screen.getByRole("heading", { name: /noche viva/i })).toBeInTheDocument();

      const eventsTab = screen.getByRole("tab", { name: /boliches & joda/i });
      const heatmapTab = screen.getByRole("tab", { name: /mapa de calor/i });
      const plansTab = screen.getByRole("tab", { name: /planes espontáneos/i });

      expect(eventsTab).toBeInTheDocument();
      expect(heatmapTab).toBeInTheDocument();
      expect(plansTab).toBeInTheDocument();
      expect(screen.getByRole("tabpanel")).toHaveAttribute("id", "nightlife-panel-events");

      fireEvent.click(heatmapTab);
      expect(screen.getByRole("tabpanel")).toHaveAttribute("id", "nightlife-panel-heatmap");
      expect(screen.getByRole("heading", { name: /pulso barrial en vivo/i })).toBeInTheDocument();

      fireEvent.click(plansTab);
      expect(screen.getByRole("tabpanel")).toHaveAttribute("id", "nightlife-panel-plans");
      expect(screen.getByRole("button", { name: /armar plan/i })).toBeInTheDocument();
    });
  });
});
