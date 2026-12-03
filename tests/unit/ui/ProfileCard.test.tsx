import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { ProfileCard } from "@/components/matrix/ProfileCard";
import { VesselProfile } from "@/types/vessel";
import { TRANSLATIONS } from "@/lib/i18n/translations";
import { MOCK_PROFILES } from "@/data/mockProfiles";

// Mock de VesselContext hooks usados por ProfileCard
vi.mock("@/context/VesselContext", () => ({
  useRadarMatrix: () => ({
    transmissions: {},
    transmitSignal: vi.fn(),
    getMutualKinkMatches: vi.fn().mockReturnValue([]),
    hasMutualPulse: vi.fn().mockReturnValue(false),
  }),
  useChat: () => ({
    getBoundaryForProfile: vi.fn().mockReturnValue(null),
  }),
  useDiary: () => ({
    getProfileDossier: vi.fn().mockReturnValue(null),
  }),
  useSettings: () => ({
    t: TRANSLATIONS.es,
    language: "es",
    isUnlimited: false,
    openUnlimitedModal: vi.fn(),
  }),
}));

const createMockProfile = (overrides?: Partial<VesselProfile>): VesselProfile => ({
  ...MOCK_PROFILES[0],
  id: "vessel-distant-01",
  codename: "Nox",
  role: "Versatile",
  age: 28,
  showAge: true,
  distanceMeters: 1400,
  bodyState: "open",
  isCurrentUser: false,
  onTheClock: undefined,
  discretizedDistance: {
    rawMeters: 1400,
    displayLabel: "~1.4km",
    rangeCategory: "1.2-2.5km",
    isObfuscated: true,
  },
  ...overrides,
});

describe("ProfileCard — Píldora de Telemetría Táctica & Ausencia de Colisión", () => {
  const mockOnSelect = vi.fn();
  const mockOnOpenChat = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("en perfiles lejanos (>1km), no debe renderizar badge en top-left para evitar colisión", () => {
    const distantProfile = createMockProfile({ distanceMeters: 1500 });
    const { container } = render(
      <ProfileCard
        profile={distantProfile}
        onSelect={mockOnSelect}
        onOpenChat={mockOnOpenChat}
      />
    );

    // El badge flotante top-left ya no debe existir (eliminando la colisión con la píldora derecha)
    const topLeftBadge = container.querySelector(".absolute.top-2.left-2");
    expect(topLeftBadge).toBeNull();
  });

  it("en perfiles lejanos (>10km), debe unificar la señal remota en la píldora superior derecha con tag REMOTO y satélite", () => {
    const distantProfile = createMockProfile({
      distanceMeters: 12000,
      discretizedDistance: {
        rawMeters: 12000,
        displayLabel: "~12.0km",
        rangeCategory: ">2.5km",
        isObfuscated: true,
      },
    });
    render(
      <ProfileCard
        profile={distantProfile}
        onSelect={mockOnSelect}
        onOpenChat={mockOnOpenChat}
      />
    );

    // Debe mostrar la píldora con REMOTO y la distancia
    expect(screen.getByText("REMOTO")).toBeInTheDocument();
    expect(screen.getByText("~12.0km")).toBeInTheDocument();
  });

  it("al presionar la foto o cuerpo de la card, abre la página del perfil completo llamando a onSelect", () => {
    const distantProfile = createMockProfile({ distanceMeters: 1500, bodyState: "open" });
    render(
      <ProfileCard
        profile={distantProfile}
        onSelect={mockOnSelect}
        onOpenChat={mockOnOpenChat}
      />
    );

    const baseButton = screen.getByRole("button", { name: /ver perfil de nox/i });
    fireEvent.click(baseButton);

    expect(mockOnSelect).toHaveBeenCalledTimes(1);
    expect(mockOnSelect).toHaveBeenCalledWith(distantProfile);
  });

  it("al presionar la píldora de la distancia, no debe pasar nada (no abre perfil ni modales)", () => {
    const distantProfile = createMockProfile({ distanceMeters: 1500 });
    render(
      <ProfileCard
        profile={distantProfile}
        onSelect={mockOnSelect}
        onOpenChat={mockOnOpenChat}
      />
    );

    const distancePill = screen.getByTestId("distance-telemetry-pill");
    fireEvent.click(distancePill);

    expect(mockOnSelect).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("en perfiles cercanos (<=1km), muestra la distancia en la píldora sin tag REMOTO y sin acción al clic", () => {
    const localProfile = createMockProfile({
      distanceMeters: 250,
      discretizedDistance: {
        rawMeters: 250,
        displayLabel: "250m",
        rangeCategory: "150-300m",
        isObfuscated: true,
      },
    });
    render(
      <ProfileCard
        profile={localProfile}
        onSelect={mockOnSelect}
        onOpenChat={mockOnOpenChat}
      />
    );

    expect(screen.queryByText("REMOTO")).toBeNull();
    expect(screen.getByText("250m")).toBeInTheDocument();

    const distancePill = screen.getByTestId("distance-telemetry-pill");
    fireEvent.click(distancePill);
    expect(mockOnSelect).not.toHaveBeenCalled();
  });

  it("renderiza la card sin bordes blancos ni bordes parásitos por defecto (border-0)", () => {
    const paidProfile = createMockProfile({
      userPlan: "unlimited",
      isUnlimited: true,
    });
    const { container } = render(
      <ProfileCard
        profile={paidProfile}
        onSelect={mockOnSelect}
        onOpenChat={mockOnOpenChat}
      />
    );

    const card = container.querySelector(".group.relative");
    expect(card?.className).toContain("border-0");
    expect(screen.queryByTestId("neon-fuchsia-border-beam")).toBeNull();
  });

  it("aplica el gradiente translúcido inferior Liquid Glass para proteger legibilidad sin oscurecer la foto", () => {
    const { container } = render(
      <ProfileCard
        profile={createMockProfile()}
        onSelect={mockOnSelect}
        onOpenChat={mockOnOpenChat}
      />
    );

    const gradient = container.querySelector(".bg-gradient-to-t");
    expect(gradient).not.toBeNull();
    expect(gradient?.className).toContain("from-[#161311]");
    expect(gradient?.className).toContain("to-transparent");
  });

  it("no renderiza la píldora de protocolo ni abre la ventana modal del protocolo", () => {
    const fullProfile = createMockProfile({
      verification: {
        isVerified: true,
        method: "biometric_3d",
        hasFacialPrivacy: false,
        badgeLabel: "ID VERIFIED // BIO",
        trustScore: 100,
      },
      exitProtocol: "fast_encounter",
    });
    render(
      <ProfileCard
        profile={fullProfile}
        onSelect={mockOnSelect}
        onOpenChat={mockOnOpenChat}
      />
    );

    expect(screen.queryByText("PUNTUAL")).toBeNull();
    expect(screen.queryByRole("dialog", { name: /dossier táctico/i })).toBeNull();
  });

  describe("Tríada de Compatibilidad & Botón Sintonizar (De-Grindrización)", () => {
    it("renderiza la micro-ficha de hospedaje Recibe Solo cuando tiene lugar propio", () => {
      const hostProfile = createMockProfile({
        hostCard: {
          hasPlace: true,
          livingArrangement: "solo",
          spaceType: "private_apt",
          amenities: { cleanTowels: true, showerReady: true, elevator: true, easyParking: false, acOrHeating: true },
          pets: "none",
          supplies: { condoms: true, lube: true, poppers: false, wipes: true },
        },
      });

      render(
        <ProfileCard
          profile={hostProfile}
          onSelect={mockOnSelect}
          onOpenChat={mockOnOpenChat}
        />
      );

      const hostBadge = screen.getByTestId(`host-badge-${hostProfile.id}`);
      expect(hostBadge).toBeInTheDocument();
      expect(hostBadge).toHaveTextContent("Casa");
      expect(hostBadge).toHaveAttribute("aria-label", expect.stringMatching(/Recibe Solo|Tiene Lugar/i));
    });

    it("en perfiles que pueden viajar, renderiza el indicador inline 'Se mueve' sin abrir perfil al tocar", () => {
      const travelProfile = createMockProfile({
        mobility: "Voy a la tuya / Viajo 🚗",
        hostCard: undefined,
      });

      render(
        <ProfileCard
          profile={travelProfile}
          onSelect={mockOnSelect}
          onOpenChat={mockOnOpenChat}
        />
      );

      const hostBadge = screen.getByTestId(`host-badge-${travelProfile.id}`);
      expect(hostBadge).toBeInTheDocument();
      expect(hostBadge).toHaveTextContent("Se mueve");
      expect(mockOnSelect).not.toHaveBeenCalled();
    });

    it("no renderiza el badge de salud en la card de la matrix para mantener la vista zen (queda reservado al perfil completo)", () => {
      const prepProfile = createMockProfile({
        hivStatus: "Negativo en PrEP",
      });

      render(
        <ProfileCard
          profile={prepProfile}
          onSelect={mockOnSelect}
          onOpenChat={mockOnOpenChat}
        />
      );

      const healthBadge = screen.queryByTestId(`health-badge-${prepProfile.id}`);
      expect(healthBadge).toBeNull();
    });

    it("unifica el estado Listo y la distancia en una sola píldora sin confundir minutos con metros", () => {
      const readyProfile = createMockProfile({
        distanceMeters: 120,
        discretizedDistance: {
          rawMeters: 120,
          displayLabel: "< 150 m",
          rangeCategory: "50-150m",
          isObfuscated: true,
        },
        onTheClock: {
          isActive: true,
          durationMinutes: 60,
          startedAt: "2026-10-04T12:00:00Z",
          expiresAt: new Date(Date.now() + 45 * 60 * 1000).toISOString(),
        },
      });

      render(
        <ProfileCard
          profile={readyProfile}
          onSelect={mockOnSelect}
          onOpenChat={mockOnOpenChat}
        />
      );

      const pill = screen.getByTestId("distance-telemetry-pill");
      expect(pill).toHaveTextContent("Listo");
      expect(pill).toHaveTextContent("< 150 m");
      expect(pill).not.toHaveTextContent(/\d+m/);
      expect(pill).toHaveAttribute("title", expect.stringMatching(/Listo ahora \(\d+ min\) · < 150 m/i));
    });

    it("mantiene la tarjeta limpia en Bento Puro: no renderiza la barra pesada de botones y delega las acciones al Quick Peek", () => {
      const targetProfile = createMockProfile();

      render(
        <ProfileCard
          profile={targetProfile}
          onSelect={mockOnSelect}
          onOpenChat={mockOnOpenChat}
        />
      );

      // En Bento Puro, los botones pesados se remueven de la tarjeta para evitar clics accidentales
      expect(screen.queryByTestId(`profile-sintonizar-btn-${targetProfile.id}`)).toBeNull();
      // El botón de favoritos vive de forma sutil en la esquina superior derecha
      expect(screen.getByTestId(`profile-favorite-toggle-${targetProfile.id}`)).toBeInTheDocument();
    });

    it("renderiza micro-acciones 1-tap de Toque directo y Chat directo en la tarjeta", () => {
      const targetProfile = createMockProfile({ distanceMeters: 250 });

      render(
        <ProfileCard
          profile={targetProfile}
          onSelect={mockOnSelect}
          onOpenChat={mockOnOpenChat}
        />
      );

      const toqueBtn = screen.getByTestId(`quick-toque-btn-${targetProfile.id}`);
      const chatBtn = screen.getByTestId(`quick-chat-btn-${targetProfile.id}`);

      expect(toqueBtn).toBeInTheDocument();
      expect(chatBtn).toBeInTheDocument();
      expect(toqueBtn.className).toContain("after:-inset-2");
      expect(chatBtn.className).toContain("after:-inset-2");

      fireEvent.click(chatBtn);
      expect(mockOnOpenChat).toHaveBeenCalledWith(targetProfile.id);
      expect(mockOnSelect).not.toHaveBeenCalled();
    });

    it("desacoplamiento de reactividad: PureProfileCard ejecuta callbacks pasados por props sin tocar contexto", () => {
      const targetProfile = createMockProfile({ distanceMeters: 250 });
      const mockToggleFav = vi.fn();
      const mockTransmit = vi.fn();

      render(
        <ProfileCard
          profile={targetProfile}
          onSelect={mockOnSelect}
          onOpenChat={mockOnOpenChat}
          isFavorite={true}
          onToggleFavorite={mockToggleFav}
          signalCount={3}
          onTransmitSignal={mockTransmit}
          customAlias="Alias Personalizado"
        />
      );

      // Debe mostrar el alias personalizado como principal y el codename entre paréntesis
      expect(screen.getByText("Alias Personalizado")).toBeInTheDocument();
      expect(screen.getByText(`(${targetProfile.codename})`)).toBeInTheDocument();

      // El botón de toque refleja estado activo (1-tap sin contador +N)
      const toqueBtn = screen.getByTestId(`quick-toque-btn-${targetProfile.id}`);
      expect(toqueBtn).toHaveAttribute("aria-pressed", "true");
      expect(screen.queryByText("+3")).toBeNull();

      // Al hacer click en favorito, debe llamar a onToggleFavorite provisto
      const favBtn = screen.getByTestId(`profile-favorite-toggle-${targetProfile.id}`);
      expect(favBtn).toHaveAttribute("aria-pressed", "true");
      fireEvent.click(favBtn);
      expect(mockToggleFav).toHaveBeenCalledWith(targetProfile.id);

      // Al hacer click en toque, debe llamar a onTransmitSignal provisto
      fireEvent.click(toqueBtn);
      expect(mockTransmit).toHaveBeenCalledWith(targetProfile.id);

      // El botón de chat no debe tener borde wireframe blanco
      const chatBtn = screen.getByTestId(`quick-chat-btn-${targetProfile.id}`);
      expect(chatBtn.className).not.toContain("border-white/15");
      expect(chatBtn.className).toContain("border-0");
    });

    it("muestra los 3 estados visuales de toque en ProfileCard (Te tocó, Onda mutua y Toque enviado)", () => {
      const targetProfile = createMockProfile({ distanceMeters: 250 });

      const { rerender } = render(
        <ProfileCard
          profile={targetProfile}
          onSelect={mockOnSelect}
          onOpenChat={mockOnOpenChat}
          isFavorite={false}
          onToggleFavorite={vi.fn()}
          signalCount={0}
          hasReceivedPulse={true}
          hasUnreadReceivedPulse={true}
          hasMutualPulse={false}
          language="es"
          isUnlimited={false}
        />
      );

      const cardArticle = screen.getByTestId(`profile-card-${targetProfile.id}`);
      expect(cardArticle.className).toContain("ring-[#FF6F59]");
      expect(cardArticle.className).toContain("vessel-tap-card-glow");
      expect(screen.getByTestId(`incoming-tap-aura-${targetProfile.id}`)).toBeInTheDocument();
      const incomingBadge = screen.getByTestId(`tap-status-badge-${targetProfile.id}`);
      expect(incomingBadge).toHaveTextContent("Te tocó");
      expect(incomingBadge.className).toContain("vessel-tap-ripple-strong");
      const toqueBtn = screen.getByTestId(`quick-toque-btn-${targetProfile.id}`);
      expect(toqueBtn).toHaveAttribute("aria-pressed", "false");
      expect(toqueBtn.className).toContain("vessel-tap-ping-btn");

      // Estado 2: Onda mutua
      rerender(
        <ProfileCard
          profile={targetProfile}
          onSelect={mockOnSelect}
          onOpenChat={mockOnOpenChat}
          isFavorite={false}
          onToggleFavorite={vi.fn()}
          signalCount={1}
          hasReceivedPulse={true}
          hasUnreadReceivedPulse={false}
          hasMutualPulse={true}
          language="es"
          isUnlimited={false}
        />
      );

      const mutualBadge = screen.getByTestId(`tap-status-badge-${targetProfile.id}`);
      expect(mutualBadge).toHaveTextContent("Onda mutua");
      expect(mutualBadge.className).toContain("vessel-tap-pop");
      expect(screen.getByTestId(`quick-chat-btn-${targetProfile.id}`).className).toContain("bg-emerald-500");

      // Estado 3: Toque enviado solamente (foto limpia sin tap badge arriba ni +N)
      rerender(
        <ProfileCard
          profile={targetProfile}
          onSelect={mockOnSelect}
          onOpenChat={mockOnOpenChat}
          isFavorite={false}
          onToggleFavorite={vi.fn()}
          signalCount={1}
          hasReceivedPulse={false}
          hasUnreadReceivedPulse={false}
          hasMutualPulse={false}
          language="es"
          isUnlimited={false}
        />
      );

      expect(screen.queryByTestId(`tap-status-badge-${targetProfile.id}`)).toBeNull();
      expect(screen.getByTestId(`quick-toque-btn-${targetProfile.id}`)).toHaveAttribute("aria-pressed", "true");
    });

    it("muestra el badge de afinidad mutua cuando hay kinks compartidos", () => {
      const targetProfile = createMockProfile({ distanceMeters: 250 });

      render(
        <ProfileCard
          profile={targetProfile}
          onSelect={mockOnSelect}
          onOpenChat={mockOnOpenChat}
          mutualMatches={[
            { id: "leather", label: "Cuero", level: "love" } as never,
            { id: "darkroom", label: "Darkroom", level: "love" } as never,
          ]}
        />
      );

      const affinityBadge = screen.getByTestId(`mutual-affinity-badge-${targetProfile.id}`);
      expect(affinityBadge).toBeInTheDocument();
      expect(affinityBadge).toHaveTextContent("2");
    });

    it("muestra la etiqueta amigable de disponibilidad ('En un rato' / 'Esta noche') junto a la distancia en lugar de 'En vivo'", () => {
      const targetProfile = createMockProfile({
        distanceMeters: 980,
        bodyState: "open",
        onTheClock: undefined,
      });

      const { rerender } = render(
        <ProfileCard
          profile={targetProfile}
          onSelect={mockOnSelect}
          onOpenChat={mockOnOpenChat}
          activeSignal={{
            id: "sig-later",
            userId: targetProfile.id,
            intent: "encounter",
            timeframe: "later_2h",
            locationType: "mobile",
            vibeTone: "chill",
            createdAt: Date.now(),
            expiresAt: Date.now() + 2 * 60 * 60 * 1000,
            isActive: true,
          }}
        />
      );

      expect(screen.queryByText(/En vivo/i)).toBeNull();
      expect(screen.getByText("En un rato")).toBeInTheDocument();
      expect(screen.getByText("~1.4km")).toBeInTheDocument();

      rerender(
        <ProfileCard
          profile={targetProfile}
          onSelect={mockOnSelect}
          onOpenChat={mockOnOpenChat}
          activeSignal={{
            id: "sig-tonight",
            userId: targetProfile.id,
            intent: "encounter",
            timeframe: "tonight",
            locationType: "mobile",
            vibeTone: "chill",
            createdAt: Date.now(),
            expiresAt: Date.now() + 6 * 60 * 60 * 1000,
            isActive: true,
          }}
        />
      );

      expect(screen.queryByText(/En vivo/i)).toBeNull();
      expect(screen.getByText("Esta noche")).toBeInTheDocument();
    });
  });
});


