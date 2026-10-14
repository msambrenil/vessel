import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { MyProfileBentoHub } from "@/components/profile/MyProfileBentoHub";
import { TRANSLATIONS } from "@/lib/i18n/translations";

const mockUpdateMyProfile = vi.fn();
const mockSetMyBodyState = vi.fn();
const mockUpdateMyHostCard = vi.fn();
const mockOpenVoiceRecorder = vi.fn();
const mockDeleteMyVoiceVibe = vi.fn();
const mockSetSelectedProfile = vi.fn();

const mockAudioEngine = vi.hoisted(() => ({
  playPulse: vi.fn(),
  playSubBass: vi.fn(),
  playStateSwitch: vi.fn(),
  playError: vi.fn(),
}));

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: mockAudioEngine,
}));

let mockMyProfile = {
  codename: "JAZ_TACTICAL",
  age: 26,
  respectScore: 99,
  verification: { isVerified: true },
  hivStatus: "PrEP al día (Laboratorio 15 días)",
  mobility: "Pongo casa 🏠",
};

let mockHostCard = {
  hasPlace: true,
  livingArrangement: "solo",
  amenities: { privateBathroom: true, airConditioning: true },
  supplies: { towels: true, drinks: true },
};

let mockVoiceVibe: any = null;
let mockUserAlbums = [
  { id: "alb-1", privacy: "public", photos: [{ url: "https://photos.vessel/1.jpg" }] },
  { id: "alb-2", privacy: "private", photos: [{ url: "https://photos.vessel/2.jpg" }] },
];

vi.mock("@/context/VesselContext", () => {
  const getMockState = () => ({
    myProfile: mockMyProfile,
    updateMyProfile: mockUpdateMyProfile,
    myBodyState: "open",
    setMyBodyState: mockSetMyBodyState,
    isAuthenticated: true,
    authUser: { email: "jaz@vessel.app", uid: "jaz-123" },
    myHostCard: mockHostCard,
    updateMyHostCard: mockUpdateMyHostCard,
    myVoiceVibe: mockVoiceVibe,
    openVoiceRecorder: mockOpenVoiceRecorder,
    deleteMyVoiceVibe: mockDeleteMyVoiceVibe,
    myDuoLink: { isLinked: false },
    userAlbums: mockUserAlbums,
    language: "es",
    t: TRANSLATIONS.es,
    setSelectedProfile: mockSetSelectedProfile,
    myFullProfile: { id: "jaz-123", codename: "JAZ_TACTICAL" },
  });

  return {
    useAuth: getMockState,
    useLogistics: getMockState,
    useSettings: getMockState,
    useRadarMatrix: getMockState,
  };
});

describe("MyProfileBentoHub — Hub Táctico Ergonómico de Mi Perfil (Paso 6)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockVoiceVibe = null;
  });

  it("renderiza la identidad, codename, edad y badges de respeto", () => {
    render(<MyProfileBentoHub />);

    expect(screen.getByText("JAZ")).toBeInTheDocument();
    expect(screen.getByText(/26 años/i)).toBeInTheDocument();
    expect(screen.getByText(/★ 99% Karma/i)).toBeInTheDocument();
  });

  it("permite conmutar la disponibilidad háptica inmediata (open, busy, dormant)", () => {
    render(<MyProfileBentoHub />);

    const busyBtn = screen.getByRole("button", { name: /En Cita/i });
    fireEvent.click(busyBtn);
    expect(mockSetMyBodyState).toHaveBeenCalledWith("occupied");
    expect(mockAudioEngine.playStateSwitch).toHaveBeenCalledWith("occupied");

    const quietBtn = screen.getByRole("button", { name: /Sigiloso/i });
    fireEvent.click(quietBtn);
    expect(mockSetMyBodyState).toHaveBeenCalledWith("dormant");
    expect(mockAudioEngine.playStateSwitch).toHaveBeenCalledWith("dormant");
  });

  it("desentierra el Bento Card de Bóvedas & Fotos con métricas y callback onOpenPhotos", () => {
    const onOpenPhotos = vi.fn();
    render(<MyProfileBentoHub onOpenPhotos={onOpenPhotos} />);

    const vaultsCard = screen.getByTestId("bento-vaults-card");
    expect(vaultsCard).toBeInTheDocument();
    expect(screen.getByText(/Bóvedas & Fotos/i)).toBeInTheDocument();
    expect(screen.getByText(/1 públicas • 1 con llave/i)).toBeInTheDocument();

    fireEvent.click(vaultsCard);
    expect(onOpenPhotos).toHaveBeenCalledTimes(1);
    expect(mockAudioEngine.playPulse).toHaveBeenCalled();
  });

  it("desentierra el Bento Card de Salud & Blindaje con estado serológico y callback onOpenSafety", () => {
    const onOpenSafety = vi.fn();
    render(<MyProfileBentoHub onOpenSafety={onOpenSafety} />);

    const safetyCard = screen.getByTestId("bento-safety-card");
    expect(safetyCard).toBeInTheDocument();
    expect(screen.getByText(/Salud & Blindaje/i)).toBeInTheDocument();
    expect(screen.getByText(/PrEP al día \(Laboratorio 15 días\)/i)).toBeInTheDocument();

    fireEvent.click(safetyCard);
    expect(onOpenSafety).toHaveBeenCalledTimes(1);
    expect(mockAudioEngine.playPulse).toHaveBeenCalled();
  });

  it("desentierra el Bento Card de Hospedaje con switch 1-tap y acceso a Logistics", () => {
    const onOpenLogistics = vi.fn();
    render(<MyProfileBentoHub onOpenLogistics={onOpenLogistics} />);

    const logisticsCard = screen.getByTestId("bento-logistics-card");
    expect(logisticsCard).toBeInTheDocument();
    expect(screen.getByText(/Hospedaje & Lugar/i)).toBeInTheDocument();

    // Toggle 1-tap de lugar
    const hostSwitch = screen.getByRole("button", { name: /Casa ON/i });
    fireEvent.click(hostSwitch);
    expect(mockUpdateMyHostCard).toHaveBeenCalledWith({ hasPlace: false });
    expect(mockAudioEngine.playPulse).toHaveBeenCalled();

    // Clic en la fila de ficha de insumos
    const fichaTrigger = screen.getByText(/Insumos, ducha y convivencia/i);
    fireEvent.click(fichaTrigger);
    expect(onOpenLogistics).toHaveBeenCalledTimes(1);
  });

  it("desentierra el Bento Card de Voice Vibe con botón de grabar en 1 tap", () => {
    render(<MyProfileBentoHub />);

    const voiceCard = screen.getByTestId("bento-voice-vibe-card");
    expect(voiceCard).toBeInTheDocument();
    expect(screen.getByText(/Voice Vibe \(5s\)/i)).toBeInTheDocument();

    const recordBtn = screen.getByRole("button", { name: /Grabar/i });
    fireEvent.click(recordBtn);
    expect(mockOpenVoiceRecorder).toHaveBeenCalled();
    expect(mockAudioEngine.playPulse).toHaveBeenCalled();
  });

  it("permite previsualizar la tarjeta pública (Cómo me ven otros) llamando a onPreviewCard", () => {
    const onPreviewCard = vi.fn();
    render(<MyProfileBentoHub onPreviewCard={onPreviewCard} />);

    const previewBtn = screen.getByTitle(/Previsualizar mi ficha como la ven otros/i);
    fireEvent.click(previewBtn);
    expect(onPreviewCard).toHaveBeenCalledTimes(1);
    expect(mockAudioEngine.playPulse).toHaveBeenCalled();
  });
});
