import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { TravelModeModal } from "@/components/radar/TravelModeModal";

const mockCloseTravelModal = vi.fn();
const mockSetTravelModeCity = vi.fn();
const mockUpdateTravelTripSchedule = vi.fn();
const mockResetTravelMode = vi.fn();
const mockOpenUnlimitedModal = vi.fn();
let mockIsUnlimited = false;
let mockTravelMode = {
  isActive: false,
  cityName: "",
  country: "",
  province: "",
  virtualCoords: { lat: 0, lng: 0 },
  arrivalDate: null as string | null,
  departureDate: null as string | null,
  announceTrip: false,
};

vi.mock("@/context/VesselContext", () => {
  const ctx = () => ({
    isTravelModalOpen: true,
    closeTravelModal: mockCloseTravelModal,
    travelMode: mockTravelMode,
    setTravelModeCity: mockSetTravelModeCity,
    updateTravelTripSchedule: mockUpdateTravelTripSchedule,
    resetTravelMode: mockResetTravelMode,
    isUnlimited: mockIsUnlimited,
    openUnlimitedModal: mockOpenUnlimitedModal,
    language: "es",
    t: {
      tacticalSuite: {
        unlimited: {
          travelMode: "Modo Viajero Táctico",
        },
      },
    },
  });
  return {
    useVessel: ctx,
    useLogistics: ctx,
    useSettings: ctx,
    useAuth: ctx,
    useRadarMatrix: () => ({ profiles: [] }),
    useRadarMatrixOptional: () => ({ profiles: [] }),
    useChat: ctx,
    useDiary: ctx,
    useSafety: ctx,
  };
});

describe("TravelModeModal — Modo Viajero y Destinos Argentinos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsUnlimited = false;
    mockTravelMode = {
      isActive: false,
      cityName: "",
      country: "",
      province: "",
      virtualCoords: { lat: 0, lng: 0 },
      arrivalDate: null,
      departureDate: null,
      announceTrip: false,
    };
  });

  it("renderiza el modal con el título traducido y destinos tácticos de Argentina incluyendo Río Cuarto", () => {
    render(<TravelModeModal />);

    expect(screen.getByText("Modo Viajero Táctico")).toBeInTheDocument();
    expect(screen.getByTestId("travel-city-rio-cuarto")).toHaveTextContent("Río Cuarto");
    expect(screen.getByTestId("travel-city-buenos-aires")).toHaveTextContent("Buenos Aires");
    expect(screen.getByTestId("travel-city-cordoba")).toHaveTextContent("Córdoba");
    expect(screen.getByTestId("travel-city-rosario")).toHaveTextContent("Rosario");
    expect(screen.getByTestId("travel-city-mendoza")).toHaveTextContent("Mendoza");
    expect(screen.getByTestId("travel-city-mar-del-plata")).toHaveTextContent("Mar del Plata");
    expect(screen.queryByText("Berlín")).not.toBeInTheDocument();
  });

  it("al hacer clic en una ciudad argentina como Mendoza, despacha setTravelModeCity con coordenadas", () => {
    render(<TravelModeModal />);

    const mendozaBtn = screen.getByRole("button", { name: /Mendoza/i });
    fireEvent.click(mendozaBtn);

    expect(mockSetTravelModeCity).toHaveBeenCalledWith(
      "Mendoza",
      "Argentina",
      expect.objectContaining({ lat: -32.8895, lng: -68.8458 })
    );
  });

  it("el pie de ayuda está 100% en español sin anglicismos de Travel Mode", () => {
    render(<TravelModeModal />);

    expect(
      screen.getByText(/Al activar Modo Viaje, el radar busca perfiles en la ciudad que elijas/i)
    ).toBeInTheDocument();
  });

  it("permite filtrar ciudades y barrios de Argentina desde el buscador y las pestañas", () => {
    render(<TravelModeModal />);

    const searchInput = screen.getByTestId("travel-destination-search");
    fireEvent.change(searchInput, { target: { value: "palermo" } });

    expect(screen.getByText("Palermo")).toBeInTheDocument();
    expect(screen.queryByText("Mendoza")).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: "" } });
    fireEvent.click(screen.getByRole("tab", { name: /Barrios/i }));

    expect(screen.getByText("Nueva Córdoba")).toBeInTheDocument();
    expect(screen.queryByTestId("travel-city-mar-del-plata")).not.toBeInTheDocument();
  });

  it("gating de Viajo pronto: deriva a Unlimited en plan Free y habilita la insignia en Unlimited", () => {
    const { rerender } = render(<TravelModeModal embedded />);

    const toggle = screen.getByRole("switch", {
      name: /Mostrar insignia Viajo pronto en mi perfil/i,
    });
    fireEvent.click(toggle);
    expect(mockOpenUnlimitedModal).toHaveBeenCalledTimes(1);
    expect(mockUpdateTravelTripSchedule).not.toHaveBeenCalled();

    mockIsUnlimited = true;
    rerender(<TravelModeModal embedded />);

    const arrivalInput = screen.getByTestId("travel-arrival-date-input");
    fireEvent.change(arrivalInput, { target: { value: "2026-12-20" } });
    expect(mockUpdateTravelTripSchedule).toHaveBeenCalledWith({
      arrivalDate: "2026-12-20",
    });

    fireEvent.click(toggle);
    expect(mockUpdateTravelTripSchedule).toHaveBeenCalledWith({
      announceTrip: true,
    });
  });
});
