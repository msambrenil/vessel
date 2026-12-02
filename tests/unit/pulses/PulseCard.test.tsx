import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { PulseCard } from "@/components/pulses/PulseCard";
import { TRANSLATIONS } from "@/lib/i18n/translations";
import type { VesselProfile } from "@/types/vessel";

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playPulse: vi.fn(),
    playSubBass: vi.fn(),
    playSignalSent: vi.fn(),
  },
}));

const mockProfile: VesselProfile = {
  id: "pulse-user-01",
  codename: "LEO_TACTICAL",
  avatarUrl: "https://example.com/leo.jpg",
  galleryUrls: [],
  age: 29,
  showAge: true,
  role: "Top",
  bodyState: "open",
  mobility: "Tengo depto / lugar",
  exitProtocol: "chill_cuddle",
  yoSoy: "Musculoso",
  heightCm: 180,
  weightKg: 82,
  intensity: 3,
  distanceMeters: 600,
  discretizedDistance: {
    displayLabel: "A 600 m de ti",
    precisionMeters: 152,
    cellId: "cell-600",
  },
  statement: "Encuentro tranquilo",
  desires: [],
  intentions: [],
  boundaries: [],
  kinks: ["arnes"],
  hivStatus: "Negativo en PrEP",
  healthStatus: {
    prep: true,
    testedDate: "Septiembre 2026",
  },
  verification: {
    isVerified: true,
    badgeLabel: "Humano Verificado",
    trustScore: 95,
  },
  isAntiGhost: true,
  respectScore: 92,
  responseRateMinutes: 5,
  totalEncountersVerified: 8,
  privateVault: [],
  testimonials: [],
  coordinates: { lat: -34.58, lng: -58.42 },
} as unknown as VesselProfile;

describe("PulseCard — Doble Consentimiento y Tarjeta de Sintonía (Fase 4 & Refactor)", () => {
  const onSelectProfile = vi.fn();
  const onReturnPulse = vi.fn();
  const onOpenChat = vi.fn();
  const onScheduleEncounter = vi.fn();
  const onDismissPulse = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renderiza la Tarjeta de Revisión de Sintonía para pulsos recibidos no mutuos", () => {
    render(
      <PulseCard
        profile={mockProfile}
        mode="received"
        isMutual={false}
        pulseId="pulse-123"
        language="es"
        t={TRANSLATIONS.es}
        formatDist={(m) => `${m}m`}
        onSelectProfile={onSelectProfile}
        onReturnPulse={onReturnPulse}
        onOpenChat={onOpenChat}
        onScheduleEncounter={onScheduleEncounter}
        onDismissPulse={onDismissPulse}
      />
    );

    expect(screen.getByTestId("pulse-sintonia-review")).toBeInTheDocument();
    expect(screen.getByText("LEO_TACTICAL")).toBeInTheDocument();
    expect(screen.getByText(/(Doble Consentimiento|Onda mutua previa)/i)).toBeInTheDocument();
    expect(screen.getByText(/(Tiene|Pone) Lugar/i)).toBeInTheDocument();
    expect(screen.getByText(/PrEP Activa/i)).toBeInTheDocument();
  });

  it("permite declinar con respeto un pulso recibido sin fricción", async () => {
    const { audioEngine } = await import("@/lib/audio/SubBassAudioEngine");

    render(
      <PulseCard
        profile={mockProfile}
        mode="received"
        isMutual={false}
        pulseId="pulse-123"
        language="es"
        t={TRANSLATIONS.es}
        formatDist={(m) => `${m}m`}
        onSelectProfile={onSelectProfile}
        onReturnPulse={onReturnPulse}
        onOpenChat={onOpenChat}
        onScheduleEncounter={onScheduleEncounter}
        onDismissPulse={onDismissPulse}
      />
    );

    const declineBtn = screen.getByRole("button", { name: /Paso/i });
    fireEvent.click(declineBtn);

    expect(audioEngine.playPulse).toHaveBeenCalled();
    expect(onDismissPulse).toHaveBeenCalledWith("pulse-123");
  });

  it("al responder sintonía, emite sub-bass a 60Hz, retorna el pulso en el lugar y habilita el chat sin expulsar", async () => {
    const { audioEngine } = await import("@/lib/audio/SubBassAudioEngine");

    render(
      <PulseCard
        profile={mockProfile}
        mode="received"
        isMutual={false}
        pulseId="pulse-123"
        language="es"
        t={TRANSLATIONS.es}
        formatDist={(m) => `${m}m`}
        onSelectProfile={onSelectProfile}
        onReturnPulse={onReturnPulse}
        onOpenChat={onOpenChat}
        onScheduleEncounter={onScheduleEncounter}
        onDismissPulse={onDismissPulse}
      />
    );

    const acceptBtn = screen.getByRole("button", { name: /(Devolver|Aceptar) (Zumbido|Toque)/i });
    fireEvent.click(acceptBtn);

    expect(audioEngine.playSubBass).toHaveBeenCalledWith(60);
    expect(onReturnPulse).toHaveBeenCalledWith("pulse-user-01");

    // En el lugar se actualiza para permitir chatear voluntariamente
    const chatBtn = screen.getByRole("button", { name: /Abrir (Conversación|Chat)/i });
    expect(chatBtn).toBeInTheDocument();
    fireEvent.click(chatBtn);
    expect(onOpenChat).toHaveBeenCalledWith("pulse-user-01");
  });

  it("muestra acciones de encuentro cuando el pulso es mutuo", () => {
    render(
      <PulseCard
        profile={mockProfile}
        mode="mutual"
        isMutual={true}
        pulseId="pulse-123"
        language="es"
        t={TRANSLATIONS.es}
        formatDist={(m) => `${m}m`}
        onSelectProfile={onSelectProfile}
        onReturnPulse={onReturnPulse}
        onOpenChat={onOpenChat}
        onScheduleEncounter={onScheduleEncounter}
        onDismissPulse={onDismissPulse}
      />
    );

    expect(screen.queryByTestId("pulse-sintonia-review")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /(Agendar Encuentro|Coordinar cita|Pegar encuentro)/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Abrir (Conversación|Chat)/i })).toBeInTheDocument();
  });

  it("renderiza ResponsiveImage con referrerPolicy='no-referrer' y mejora resolución de Google OAuth", () => {
    const googleProfile: VesselProfile = {
      ...mockProfile,
      codename: "MAYCO",
      avatarUrl: "https://lh3.googleusercontent.com/a/avatar=s96-c",
    };

    render(
      <PulseCard
        profile={googleProfile}
        mode="received"
        isMutual={false}
        pulseId="pulse-google"
        language="es"
        t={TRANSLATIONS.es}
        formatDist={(m) => `${m}m`}
        onSelectProfile={onSelectProfile}
        onReturnPulse={onReturnPulse}
        onOpenChat={onOpenChat}
        onScheduleEncounter={onScheduleEncounter}
        onDismissPulse={onDismissPulse}
      />
    );

    const img = screen.getByRole("img", { name: "MAYCO" });
    expect(img).toHaveAttribute("referrerpolicy", "no-referrer");
    expect(img).toHaveAttribute("src", "https://lh3.googleusercontent.com/a/avatar=s400-c");
  });

  it("muestra monograma limpio en lugar de /placeholder-avatar.png cuando avatarUrl está vacío", () => {
    const emptyAvatarProfile: VesselProfile = {
      ...mockProfile,
      codename: "MAYCO",
      avatarUrl: "",
      galleryUrls: [],
    };

    render(
      <PulseCard
        profile={emptyAvatarProfile}
        mode="received"
        isMutual={false}
        pulseId="pulse-empty"
        language="es"
        t={TRANSLATIONS.es}
        formatDist={(m) => `${m}m`}
        onSelectProfile={onSelectProfile}
        onReturnPulse={onReturnPulse}
        onOpenChat={onOpenChat}
        onScheduleEncounter={onScheduleEncounter}
        onDismissPulse={onDismissPulse}
      />
    );

    expect(screen.queryByRole("img", { name: "MAYCO" })).not.toBeInTheDocument();
    const fallback = screen.getByTestId("pulse-card-avatar-fallback");
    expect(fallback).toHaveTextContent("MA");
  });

  it("hace fallback a galleryUrls ante error de imagen y luego al monograma si todas fallan", () => {
    const fallbackProfile: VesselProfile = {
      ...mockProfile,
      codename: "MAYCO",
      avatarUrl: "https://broken.example/avatar.jpg",
      galleryUrls: ["https://cdn.example/backup.jpg"],
    };

    render(
      <PulseCard
        profile={fallbackProfile}
        mode="received"
        isMutual={false}
        pulseId="pulse-fallback"
        language="es"
        t={TRANSLATIONS.es}
        formatDist={(m) => `${m}m`}
        onSelectProfile={onSelectProfile}
        onReturnPulse={onReturnPulse}
        onOpenChat={onOpenChat}
        onScheduleEncounter={onScheduleEncounter}
        onDismissPulse={onDismissPulse}
      />
    );

    const primaryImg = screen.getByRole("img", { name: "MAYCO" });
    expect(primaryImg).toHaveAttribute("src", "https://broken.example/avatar.jpg");
    fireEvent.error(primaryImg);

    const galleryImg = screen.getByRole("img", { name: "MAYCO" });
    expect(galleryImg).toHaveAttribute("src", "https://cdn.example/backup.jpg");
    fireEvent.error(galleryImg);

    expect(screen.queryByRole("img", { name: "MAYCO" })).not.toBeInTheDocument();
    expect(screen.getByTestId("pulse-card-avatar-fallback")).toHaveTextContent("MA");
  });

  it("resetea el estado de error y renderiza la nueva foto cuando el perfil se hidrata con otra URL", () => {
    const brokenProfile: VesselProfile = {
      ...mockProfile,
      codename: "MAYCO",
      avatarUrl: "https://broken.example/stale.jpg",
      galleryUrls: [],
    };

    const { rerender } = render(
      <PulseCard
        profile={brokenProfile}
        mode="received"
        isMutual={false}
        pulseId="pulse-hydrate"
        language="es"
        t={TRANSLATIONS.es}
        formatDist={(m) => `${m}m`}
        onSelectProfile={onSelectProfile}
        onReturnPulse={onReturnPulse}
        onOpenChat={onOpenChat}
        onScheduleEncounter={onScheduleEncounter}
        onDismissPulse={onDismissPulse}
      />
    );

    fireEvent.error(screen.getByRole("img", { name: "MAYCO" }));
    expect(screen.getByTestId("pulse-card-avatar-fallback")).toBeInTheDocument();

    rerender(
      <PulseCard
        profile={{
          ...brokenProfile,
          avatarUrl: "https://cdn.example/hydrated.jpg",
        }}
        mode="received"
        isMutual={false}
        pulseId="pulse-hydrate"
        language="es"
        t={TRANSLATIONS.es}
        formatDist={(m) => `${m}m`}
        onSelectProfile={onSelectProfile}
        onReturnPulse={onReturnPulse}
        onOpenChat={onOpenChat}
        onScheduleEncounter={onScheduleEncounter}
        onDismissPulse={onDismissPulse}
      />
    );

    const hydratedImg = screen.getByRole("img", { name: "MAYCO" });
    expect(hydratedImg).toHaveAttribute("src", "https://cdn.example/hydrated.jpg");
  });
});
