import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { SignalProvider, useSignal } from "@/context/domains/SignalContext";
import { SignalOrb } from "@/components/navigation/SignalOrb";
import { STORAGE_KEYS } from "@/lib/storage/localStorageSync";

// Mock de audio y háptica
vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playPulse: vi.fn(),
    playSubBass: vi.fn(),
    triggerTacticalPulse: vi.fn(),
  },
}));

// Mock de hooks dependientes de Vessel
const mockMyProfile = {
  codename: "TEST_USER",
  age: 28,
  role: "Versatile",
  verification: { isVerified: true },
};

const mockProfiles = [
  {
    id: "profile_1",
    codename: "ALPHA",
    age: 29,
    role: "Top",
    distanceMeters: 450,
    hosting: "Tengo depto / lugar",
    avatarUrl: "/avatars/alpha.jpg",
    verification: { isVerified: true },
    kinks: ["leather", "gear"],
  },
  {
    id: "profile_2",
    codename: "BETA",
    age: 26,
    role: "Bottom",
    distanceMeters: 800,
    hosting: "Voy a la tuya / Viajo 🚗",
    avatarUrl: "/avatars/beta.jpg",
    verification: { isVerified: false },
  },
];

vi.mock("@/context/domains/AuthContext", () => ({
  useAuth: () => ({
    myProfile: mockMyProfile,
    currentUserUid: "test_uid",
    isAuthenticated: true,
  }),
}));

vi.mock("@/context/domains/RadarMatrixContext", () => ({
  useRadarMatrix: () => ({
    profiles: mockProfiles,
    isLoading: false,
  }),
}));

// Mock de almacenamiento local
const storageMap = new Map<string, string>();
vi.mock("@/lib/storage/localStorageSync", () => ({
  getActiveAppMode: () => "operate",
  STORAGE_KEYS: {
    USER_SIGNAL: "vessel_user_signal",
    TIDE_VIEW_MODE: "vessel_tide_view_mode",
  },
  loadFromStorage: (key: string, defaultValue: any) => {
    const val = storageMap.get(key);
    return val ? JSON.parse(val) : defaultValue;
  },
  saveToStorage: (key: string, value: any) => {
    storageMap.set(key, JSON.stringify(value));
  },
}));

// Helper component para testear useSignal
const SignalConsumerTest: React.FC = () => {
  const {
    mySignal,
    isSignalActive,
    remainingMinutes,
    emitSignal,
    deactivateSignal,
    quickEmitSignal,
    viewMode,
    setViewMode,
    tideCards,
  } = useSignal();

  return (
    <div>
      <span data-testid="is-active">{String(isSignalActive)}</span>
      <span data-testid="remaining-min">{remainingMinutes}</span>
      <span data-testid="view-mode">{viewMode}</span>
      <span data-testid="tide-count">{tideCards.length}</span>
      {mySignal && <span data-testid="signal-intent">{mySignal.intent}</span>}
      <button
        onClick={() =>
          emitSignal({
            intent: "encounter",
            timeframe: "now_30m",
            locationType: "has_place",
            vibeTone: "fiery",
          })
        }
      >
        Emit Encounter
      </button>
      <button onClick={() => quickEmitSignal("tonight", "social_plan")}>Quick Emit Social</button>
      <button onClick={deactivateSignal}>Deactivate</button>
      <button onClick={() => setViewMode("grid")}>Switch to Grid</button>
    </div>
  );
};

describe("SignalContext — Motor de Estado de Señales y la Marea (Fase 1)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    storageMap.clear();
  });

  it("inicia sin señal activa y con modo marea ('tide') por defecto", () => {
    render(
      <SignalProvider>
        <SignalConsumerTest />
      </SignalProvider>
    );

    expect(screen.getByTestId("is-active").textContent).toBe("false");
    expect(screen.getByTestId("remaining-min").textContent).toBe("0");
    expect(screen.getByTestId("view-mode").textContent).toBe("tide");
    expect(screen.getByTestId("tide-count").textContent).toBe("2");
  });

  it("permite emitir una señal y calcula expiración y estado activo", () => {
    render(
      <SignalProvider>
        <SignalConsumerTest />
      </SignalProvider>
    );

    fireEvent.click(screen.getByText("Emit Encounter"));

    expect(screen.getByTestId("is-active").textContent).toBe("true");
    expect(screen.getByTestId("signal-intent").textContent).toBe("encounter");
    expect(Number(screen.getByTestId("remaining-min").textContent)).toBeGreaterThan(0);
  });

  it("permite desactivar la señal manualmente", () => {
    render(
      <SignalProvider>
        <SignalConsumerTest />
      </SignalProvider>
    );

    fireEvent.click(screen.getByText("Emit Encounter"));
    expect(screen.getByTestId("is-active").textContent).toBe("true");

    fireEvent.click(screen.getByText("Deactivate"));
    expect(screen.getByTestId("is-active").textContent).toBe("false");
  });

  it("permite alternar el modo de visualización entre marea ('tide') y grilla ('grid')", () => {
    render(
      <SignalProvider>
        <SignalConsumerTest />
      </SignalProvider>
    );

    expect(screen.getByTestId("view-mode").textContent).toBe("tide");
    fireEvent.click(screen.getByText("Switch to Grid"));
    expect(screen.getByTestId("view-mode").textContent).toBe("grid");
  });
});

describe("SignalOrb — Primitiva Central de Navegación Háptica (Fase 1)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    storageMap.clear();
  });

  it("renderiza el orbe inactivo con accesibilidad y rótulo 'SEÑAL'", () => {
    render(
      <SignalProvider>
        <SignalOrb />
      </SignalProvider>
    );

    const orbButton = screen.getByRole("button", {
      name: /Orbe de Señal Inactiva/i,
    });
    expect(orbButton).toBeInTheDocument();
    expect(screen.getByText(/ECO|SEÑAL/i)).toBeInTheDocument();
  });

  it("abre el creador de señal con un tap rápido en el orbe", async () => {
    render(
      <SignalProvider>
        <SignalOrb />
        <SignalConsumerTest />
      </SignalProvider>
    );

    const orbButton = screen.getByRole("button", {
      name: /Orbe de Señal Inactiva/i,
    });

    fireEvent.pointerDown(orbButton);
    fireEvent.pointerUp(orbButton);

    // Audio de pulso disparado al abrir
    const { audioEngine } = vi.mocked(await import("@/lib/audio/SubBassAudioEngine"));
    expect(audioEngine.playPulse).toHaveBeenCalled();
  });

  it("al tener una señal activa, el orbe muestra el intent y el contador de minutos", () => {
    // Simulamos señal activa guardada en storage
    const activeSignal = {
      id: "sig_active",
      userId: "test_uid",
      intent: "encounter",
      timeframe: "now_30m",
      locationType: "has_place",
      vibeTone: "fiery",
      createdAt: Date.now(),
      expiresAt: Date.now() + 25 * 60 * 1000,
      isActive: true,
    };
    storageMap.set(STORAGE_KEYS.USER_SIGNAL, JSON.stringify(activeSignal));

    render(
      <SignalProvider>
        <SignalOrb />
      </SignalProvider>
    );

    const orbButton = screen.getByRole("button", {
      name: /Orbe de Señal Activa/i,
    });
    expect(orbButton).toBeInTheDocument();
    expect(screen.getByText(/25m/i)).toBeInTheDocument();
    expect(screen.getByText("encounter")).toBeInTheDocument();
  });
});
