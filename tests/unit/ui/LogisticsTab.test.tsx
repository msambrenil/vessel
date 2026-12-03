import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { LogisticsTab } from "@/components/account/tabs/LogisticsTab";
import { TRANSLATIONS } from "@/lib/i18n/translations";

const mockUpdateMyHostCard = vi.fn();

vi.mock("@/context/VesselContext", () => {
  const mockCtx = () => ({
    myHostCard: {
      hasPlace: true,
      livingArrangement: "solo",
      spaceType: "private_apt",
      amenities: {
        showerReady: true,
        cleanTowels: true,
        elevator: false,
        easyParking: false,
        acOrHeating: true,
      },
      pets: "none",
      supplies: {
        condoms: true,
        lube: true,
        poppers: false,
        wipes: true,
      },
      notes: "Timbre 4B",
    },
    updateMyHostCard: mockUpdateMyHostCard,
    myProfile: {
      mobility: "Tengo depto / lugar",
    },
    language: "es",
    t: TRANSLATIONS.es,
  });
  return {
    useVessel: mockCtx,
    useAuth: mockCtx,
    useSettings: mockCtx,
    useRadarMatrix: mockCtx,
    useChat: mockCtx,
    useLogistics: mockCtx,
    useDiary: mockCtx,
    useSafety: mockCtx,
  };
});

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playPulse: vi.fn(),
    playSubBass: vi.fn(),
  },
}));

vi.mock("@/components/account/tabs/KinksTab", () => ({
  KinksTab: () => <div data-testid="kinks-tab">KinksTab Content</div>,
}));

describe("LogisticsTab — Bloque Integrado '¿Cómo es mi casa?' (Simplificado)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("debe renderizar el título '¿Cómo es mi casa?' y badge 'Pongo casa'", () => {
    render(<LogisticsTab />);

    expect(screen.getByText("¿Cómo es mi casa?")).toBeInTheDocument();
    expect(screen.getByText("Pongo casa")).toBeInTheDocument();
    expect(
      screen.getByText("Disponibilidad de lugar, convivencia y nota rápida de llegada")
    ).toBeInTheDocument();
  });

  it("debe permitir alternar disponibilidad de lugar con BrutalistSwitch", () => {
    render(<LogisticsTab />);

    const switchEl = screen.getByRole("switch", { name: /tengo lugar \/ pongo casa/i });
    expect(switchEl).toBeInTheDocument();
    expect(switchEl).toHaveAttribute("aria-checked", "true");

    fireEvent.click(switchEl);
    expect(mockUpdateMyHostCard).toHaveBeenCalledWith({ hasPlace: false });
  });

  it("debe renderizar opciones de convivencia e instrucciones de llegada y disparar actualización", () => {
    render(<LogisticsTab />);

    expect(screen.getByText("¿Con quién vivís?")).toBeInTheDocument();
    const roommatesBtn = screen.getByRole("button", { name: /con compas/i });
    fireEvent.click(roommatesBtn);

    expect(mockUpdateMyHostCard).toHaveBeenCalledWith({ livingArrangement: "roommates" });
    expect(screen.getByLabelText(/instrucciones de llegada/i)).toBeInTheDocument();
  });

  it("NO debe incluir comodidades del depto, protocolo de salida ni controles redundantes", () => {
    render(<LogisticsTab />);

    expect(screen.queryByText(/comodidades del depto/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /ducha lista/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /ascensor/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/protocolo de salida \/\/ tiempos claros/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/cosas a mano en casa/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/tus morbos y fetiches/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/atmósfera y consumo/i)).not.toBeInTheDocument();
  });

  it("NO debe incluir controles de banda sonora ni clima acústico", () => {
    render(<LogisticsTab />);

    expect(screen.queryByText(/banda sonora/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/clima acústico/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/síntesis analógica/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /configurar mi lugar/i })).not.toBeInTheDocument();
  });
});
