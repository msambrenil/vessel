import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { SwipeToAcceptButton } from "@/components/pact/SwipeToAcceptButton";
import { PactProvider, usePact } from "@/context/domains/PactContext";
import { PactBannerHeader } from "@/components/pact/PactBannerHeader";

// Mock del motor de audio
vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playSubBass: vi.fn(),
    playPulse: vi.fn(),
    triggerTacticalPulse: vi.fn(),
  },
}));

// Mock de framer-motion para evitar issues en jsdom con drag y transform
vi.mock("framer-motion", () => ({
  motion: {
    div: ({ children, className, style, onClick, ...props }: any) => (
      <div className={className} style={style} onClick={onClick} {...props}>
        {children}
      </div>
    ),
  },
  useMotionValue: (initial: any) => ({
    get: () => initial,
    set: vi.fn(),
  }),
  useTransform: () => "rgba(16, 185, 129, 0.2)",
  AnimatePresence: ({ children }: any) => <>{children}</>,
}));

// Mock de AuthContext y SettingsContext para pruebas aisladas del dominio Pact
vi.mock("@/context/domains/AuthContext", () => ({
  useAuth: () => ({
    currentUserUid: "test_user_pact",
    isAuthenticated: true,
  }),
}));

vi.mock("@/context/domains/SettingsContext", () => ({
  useSettings: () => ({
    language: "es",
  }),
}));

describe("Fase 4 — El Pacto: Deslizador y Gestión Táctica", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  describe("SwipeToAcceptButton", () => {
    it("debe renderizar con el texto explícito 'Deslizá para Aceptar'", () => {
      const onAccept = vi.fn();
      render(<SwipeToAcceptButton onAccept={onAccept} label="Deslizá para Aceptar" />);

      expect(screen.getByText("Deslizá para Aceptar")).toBeInTheDocument();
    });

    it("debe permitir aceptar mediante teclado (Enter o Espacio) para accesibilidad", () => {
      const onAccept = vi.fn();
      render(<SwipeToAcceptButton onAccept={onAccept} label="Deslizá para Aceptar" />);

      const button = screen.getByRole("button", { name: "Deslizá para Aceptar" });
      fireEvent.keyDown(button, { key: "Enter" });

      expect(onAccept).toHaveBeenCalledTimes(1);
      expect(screen.getByText("PACTO ACEPTADO")).toBeInTheDocument();
    });

    it("no debe aceptar si está deshabilitado", () => {
      const onAccept = vi.fn();
      render(
        <SwipeToAcceptButton
          onAccept={onAccept}
          label="Deslizá para Aceptar"
          disabled={true}
        />
      );

      const button = screen.getByRole("button", { name: "Deslizá para Aceptar" });
      fireEvent.keyDown(button, { key: "Enter" });

      expect(onAccept).not.toHaveBeenCalled();
    });
  });

  describe("PactContext y Ciclo de Vida del Pacto", () => {
    const TestConsumer: React.FC = () => {
      const {
        pacts,
        activePact,
        createOrUpdatePact,
        acceptPact,
        completePact,
        cancelPact,
        openPactSheet,
        isPactSheetOpen,
      } = usePact();

      return (
        <div>
          <span data-testid="pacts-count">{Object.keys(pacts).length}</span>
          <span data-testid="has-active">{activePact ? "yes" : "no"}</span>
          <span data-testid="is-sheet-open">{isPactSheetOpen ? "open" : "closed"}</span>

          <button
            onClick={() =>
              createOrUpdatePact({
                chatId: "chat_456",
                partnerId: "partner_789",
                exitProtocol: "fast_encounter",
              })
            }
          >
            Crear Pacto
          </button>

          <button onClick={() => acceptPact(Object.keys(pacts)[0])}>
            Aceptar Pacto
          </button>

          <button onClick={() => completePact(Object.keys(pacts)[0], "Excelente química")}>
            Completar Pacto
          </button>

          <button onClick={() => cancelPact(Object.keys(pacts)[0])}>
            Cancelar Pacto
          </button>

          <button onClick={() => openPactSheet("chat_456", "partner_789")}>
            Abrir Sheet
          </button>
        </div>
      );
    };

    it("debe crear, aceptar y completar un pacto bilateral", async () => {
      render(
        <PactProvider>
          <TestConsumer />
        </PactProvider>
      );

      expect(screen.getByTestId("pacts-count")).toHaveTextContent("0");
      expect(screen.getByTestId("has-active")).toHaveTextContent("no");

      // 1. Crear Pacto
      fireEvent.click(screen.getByText("Crear Pacto"));
      expect(screen.getByTestId("pacts-count")).toHaveTextContent("1");

      // 2. Aceptar Pacto
      fireEvent.click(screen.getByText("Aceptar Pacto"));
      await waitFor(() => {
        expect(screen.getByTestId("has-active")).toHaveTextContent("yes");
      });

      // 3. Completar Pacto
      fireEvent.click(screen.getByText("Completar Pacto"));
      await waitFor(() => {
        expect(screen.getByTestId("has-active")).toHaveTextContent("no");
      });
    });

    it("debe abrir el sheet modal de pacto", () => {
      render(
        <PactProvider>
          <TestConsumer />
        </PactProvider>
      );

      expect(screen.getByTestId("is-sheet-open")).toHaveTextContent("closed");
      fireEvent.click(screen.getByText("Abrir Sheet"));
      expect(screen.getByTestId("is-sheet-open")).toHaveTextContent("open");
    });

    it("permite registrar el check-in de Salida Limpia (¿Llegaste bien?)", async () => {
      const CleanExitConsumer: React.FC = () => {
        const { createOrUpdatePact, acceptPact, checkInCleanExit, pacts } = usePact();
        const firstPact = Object.values(pacts)[0];

        React.useEffect(() => {
          const p = createOrUpdatePact({
            chatId: "chat_clean_exit",
            partnerId: "partner_clean_exit",
            exitProtocol: "chill_cuddle",
          });
          acceptPact(p.id);
        }, []);

        return (
          <div>
            <span data-testid="clean-exit-answer">
              {firstPact?.safetyCheck?.partyACleanExitAnswer || "none"}
            </span>
            <button
              onClick={() => firstPact && checkInCleanExit(firstPact.id, "safe")}
            >
              Confirmar Llegada Segura
            </button>
          </div>
        );
      };

      render(
        <PactProvider>
          <CleanExitConsumer />
        </PactProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId("clean-exit-answer")).toHaveTextContent("none");
      });

      fireEvent.click(screen.getByText("Confirmar Llegada Segura"));

      await waitFor(() => {
        expect(screen.getByTestId("clean-exit-answer")).toHaveTextContent("safe");
      });
    });
  });

  describe("PactBannerHeader", () => {
    const renderBanner = (initialPactStatus?: "accepted" | "draft") => {
      const TestWrapper: React.FC = () => {
        const { createOrUpdatePact, acceptPact } = usePact();

        React.useEffect(() => {
          if (initialPactStatus) {
            const pact = createOrUpdatePact({
              chatId: "chat_banner",
              partnerId: "partner_banner",
              exitProtocol: "fast_encounter",
            });
            if (initialPactStatus === "accepted") {
              acceptPact(pact.id);
            }
          }
        }, []);


        return <PactBannerHeader chatId="chat_banner" partnerId="partner_banner" />;
      };

      return render(
        <PactProvider>
          <TestWrapper />
        </PactProvider>
      );
    };

    it("no debe renderizar nada si no existe pacto para el chat", () => {
      const { container } = render(
        <PactProvider>
          <PactBannerHeader chatId="inexistente" partnerId="otro" />
        </PactProvider>
      );

      expect(container.firstChild).toBeNull();
    });

    it("debe renderizar 'Encuentro confirmado' y permitir revelar PIN al estar aceptado", async () => {
      renderBanner("accepted");

      const banner = await screen.findByTestId("pact-banner-header");
      expect(banner).toBeInTheDocument();
      expect(screen.getByText("Encuentro confirmado")).toBeInTheDocument();
      expect(screen.getByText("Sin sobremesa")).toBeInTheDocument();

      // Botón PIN
      const pinBtn = screen.getByText("PIN:");
      expect(screen.getByText("••••")).toBeInTheDocument();

      // Revelar PIN al clickear
      fireEvent.click(pinBtn);
      expect(screen.queryByText("••••")).not.toBeInTheDocument();
    });
  });
});
