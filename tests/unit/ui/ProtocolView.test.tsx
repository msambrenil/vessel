import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { ProtocolView } from "@/components/account/ProtocolView";
import { TRANSLATIONS } from "@/lib/i18n/translations";

const mockUpdateMyProfile = vi.fn();
const mockToggleFogMode = vi.fn();
const mockOpenAppSettingsModal = vi.fn();
const mockOpenVoiceRecorder = vi.fn();
const mockSetSelectedProfile = vi.fn();
const mockPush = vi.fn();

vi.mock("@/lib/navigation/router", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

const mockProtocolState = {
  myBodyState: "open",
  myProfile: {
    codename: "LUCAS_BA",
    age: 28,
    showAge: true,
    avatarUrl: "https://example.com/lucas.jpg",
    isFogMode: false,
    isStylizedAvatar: false,
    verification: { isVerified: true, verifiedAt: "2026-01-01" },
    respectScore: 99,
    totalEncountersVerified: 5,
    genderIdentity: "Hombre Cis",
    pronouns: "Él / He",
    role: "Versátil",
    heightCm: 182,
    weightKg: 79,
    yoSoy: "Atlético / Sport",
    twitterHandle: "lucas_ba",
    mobility: "Tengo depto / lugar",
    intentions: ["Ahora mismo (Inmediato)"],
  },
  myHostCard: {
    hasPlace: true,
    livingArrangement: "solo",
    amenities: { showerReady: true },
    supplies: { condoms: true },
  },
  myKinkMatrix: { armpits: "love", musk: "curious" },
  currentUserUid: "user-lucas-01",
  updateMyProfile: mockUpdateMyProfile,
  toggleFogMode: mockToggleFogMode,
  myVoiceVibe: null,
  openVoiceRecorder: mockOpenVoiceRecorder,
  deleteMyVoiceVibe: vi.fn(),
  userAlbums: [{ id: "alb-1", name: "Privadas", privacy: "private", photos: [] }],
  myReceivedTestimonials: [],
  boundaries: { "user-02": { profileId: "user-02", protocol: "slow_down" } },
  openAppSettingsModal: mockOpenAppSettingsModal,
  setSelectedProfile: mockSetSelectedProfile,
  myFullProfile: { id: "user-lucas-01", codename: "LUCAS_BA" },
  language: "es" as const,
  t: TRANSLATIONS.es,
};

vi.mock("@/context/VesselContext", () => ({
  useVessel: () => mockProtocolState,
  useAuth: () => mockProtocolState,
  useLogistics: () => mockProtocolState,
  useDiary: () => mockProtocolState,
  useRadarMatrix: () => mockProtocolState,
  useChat: () => mockProtocolState,
  useSettings: () => mockProtocolState,
}));

vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playPulse: vi.fn(),
    playSubBass: vi.fn(),
    playSignalSent: vi.fn(),
    playError: vi.fn(),
  },
}));

describe("ProtocolView — Alternativa B: WYSIWYG Bento Hub con Drawers Modulares", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("debe renderizar la Tarjeta Viva superior simplificada con identidad, edad, lugar y respeto discreto", () => {
    render(<ProtocolView />);

    expect(screen.getAllByText(/LUCAS_BA/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/28 años/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Pongo Casa/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Respeto 99%/i)).toBeInTheDocument();
  });

  it("oculta la barra de completitud cuando el perfil está al 100% y la muestra cuando falta completar", () => {
    const originalVoice = mockProtocolState.myVoiceVibe;
    mockProtocolState.myVoiceVibe = { url: "https://example.com/voice.webm", durationSeconds: 5 } as never;

    const { unmount: unmountFull } = render(<ProtocolView />);
    expect(screen.queryByTestId("account-completeness-bar")).not.toBeInTheDocument();
    unmountFull();

    mockProtocolState.myVoiceVibe = originalVoice;
    const originalRole = mockProtocolState.myProfile.role;
    const originalMobility = mockProtocolState.myProfile.mobility;
    const originalPlace = mockProtocolState.myHostCard.hasPlace;
    mockProtocolState.myProfile.role = "";
    mockProtocolState.myProfile.mobility = "";
    mockProtocolState.myHostCard.hasPlace = false;

    const { unmount } = render(<ProtocolView />);
    expect(screen.getByTestId("account-completeness-bar")).toBeInTheDocument();

    mockProtocolState.myProfile.role = originalRole;
    mockProtocolState.myProfile.mobility = originalMobility;
    mockProtocolState.myHostCard.hasPlace = originalPlace;
    unmount();
  });

  it("integra el bloque de Álbumes de fotos en la ficha con accesos a Públicos, Privados, Gestionar y Nuevo álbum", () => {
    render(<ProtocolView />);

    const albumsBlock = screen.getByTestId("account-albums-block");
    expect(albumsBlock).toBeInTheDocument();
    expect(albumsBlock).toHaveTextContent(/Álbumes de fotos/i);

    fireEvent.click(screen.getByTestId("account-albums-public-btn"));
    expect(mockPush).toHaveBeenCalledWith("/account/photos?filter=public");

    fireEvent.click(screen.getByTestId("account-albums-private-btn"));
    expect(mockPush).toHaveBeenCalledWith("/account/photos?filter=private");

    fireEvent.click(screen.getByTestId("account-albums-create-btn"));
    expect(mockPush).toHaveBeenCalledWith("/account/photos?create=1");

    fireEvent.click(screen.getByRole("button", { name: /Gestionar/i }));
    expect(mockPush).toHaveBeenCalledWith("/account/photos");
  });

  it("debe renderizar los 6 módulos tácticos restantes en el Bento Hub sin duplicar Álbumes", () => {
    render(<ProtocolView />);

    expect(screen.queryByRole("tab", { name: /Álbumes|Bóvedas/i })).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Mi Ficha & Lugar|Ficha|Onda/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Morbos/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Testimonios recibidos/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Quién te vio/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Blindaje|Seguridad/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Ajustes/i })).toBeInTheDocument();
  });

  it("debe mostrar badge pendiente y navegar a /account/testimonials al hacer clic en Testimonios recibidos", () => {
    mockProtocolState.myReceivedTestimonials = [
      {
        id: "test-pending-1",
        authorId: "u-2",
        authorCodename: "MARCO_SUR",
        content: "Muy buena onda.",
        createdAt: "2026-11-29",
        validationMethod: "pin",
        status: "pending",
      } as never,
    ];

    render(<ProtocolView />);

    expect(screen.getByText(/1 nuevo/i)).toBeInTheDocument();
    const testimonialsCard = screen.getByRole("tab", { name: /Testimonios recibidos/i });
    fireEvent.click(testimonialsCard);

    expect(mockPush).toHaveBeenCalledWith("/account/testimonials");
    mockProtocolState.myReceivedTestimonials = [];
  });

  it("debe navegar a /account/vibe al hacer clic en el módulo unificado Mi Ficha & Lugar", () => {
    render(<ProtocolView />);

    const bioCard = screen.getByRole("tab", { name: /Mi Ficha & Lugar/i });
    fireEvent.click(bioCard);

    expect(mockPush).toHaveBeenCalledWith("/account/vibe");
  });

  it("debe navegar a /account/settings al hacer clic en Ajustes & Apariencia", () => {
    render(<ProtocolView />);

    const settingsCard = screen.getByRole("tab", { name: /Ajustes & Apariencia/i });
    fireEvent.click(settingsCard);

    expect(mockPush).toHaveBeenCalledWith("/account/settings");
  });

  it("debe navegar a /account/kinks al hacer clic en Morbos & Kinks", () => {
    render(<ProtocolView />);

    const kinksCard = screen.getByRole("tab", { name: /Morbos/i });
    fireEvent.click(kinksCard);

    expect(mockPush).toHaveBeenCalledWith("/account/kinks");
  });

  it("debe navegar a /account/security al hacer clic en Blindaje & Cuidado", () => {
    render(<ProtocolView />);

    const safetyCard = screen.getByRole("tab", { name: /Blindaje|Seguridad/i });
    fireEvent.click(safetyCard);

    expect(mockPush).toHaveBeenCalledWith("/account/security");
  });

  it("debe invocar toggleFogMode al hacer clic en el switch de Modo Niebla (BrutalistSwitch)", () => {
    render(<ProtocolView />);

    const fogToggle = screen.getByRole("switch", { name: /Modo Niebla/i });
    fireEvent.click(fogToggle);

    expect(mockToggleFogMode).toHaveBeenCalledTimes(1);
  });

  it("debe permitir previsualizar cómo ven la tarjeta otros usuarios", () => {
    render(<ProtocolView />);

    const previewButtons = screen.getAllByRole("button", { name: /Previsualizar cómo ven|Cómo me ven/i });
    fireEvent.click(previewButtons[0]);

    expect(mockSetSelectedProfile).toHaveBeenCalledWith(
      expect.objectContaining({ codename: "LUCAS_BA" })
    );
  });

  it("navega a /account/vibe como editor único al tocar el atajo de lugar en la ficha", () => {
    render(<ProtocolView />);

    const hostingCard = screen.getByTestId("account-hosting-shortcut");
    fireEvent.click(hostingCard);

    expect(mockPush).toHaveBeenCalledWith("/account/vibe");
  });

  it("no debe renderizar el bloque '¿Qué pinta hoy?' en ProtocolView (trasladado a la pestaña Vibe)", () => {
    render(<ProtocolView />);
    expect(screen.queryByText(/¿QUÉ PINTA HOY\?/i)).not.toBeInTheDocument();
  });

  it("muestra la tarjeta destacada de membresía y navega a /upgrade al pulsarla", () => {
    render(<ProtocolView />);
    const card = screen.getByTestId("account-membership-card");
    expect(card).toHaveTextContent(/Pasate a Vessel Unlimited/i);
    fireEvent.click(card);
    expect(mockPush).toHaveBeenCalledWith("/upgrade");
  });

  it("apila Modo Niebla y Audio de Perfil según el ancho del contenedor para evitar desborde en desktop", () => {
    render(<ProtocolView />);
    const bar = screen.getByTestId("account-quick-controls-bar");
    expect(bar.className).toContain("flex-col");
    expect(bar.className).toContain("@[540px]:flex-row");
    expect(bar.className).toContain("overflow-hidden");
    expect(bar.className).not.toContain("sm:flex-row");
    expect(bar).toHaveTextContent(/Modo Niebla/i);
    expect(bar).toHaveTextContent(/Audio de Perfil \(5s\)/i);
  });
});
