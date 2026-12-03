import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { PactProvider, usePact } from "@/context/domains/PactContext";
import { PactBannerHeader } from "@/components/pact/PactBannerHeader";

// Mock del motor de audio
vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playSubBass: vi.fn(),
    playPulse: vi.fn(),
    playSignalSent: vi.fn(),
    playMilestoneConfirm: vi.fn(),
    playVaultUnlock: vi.fn(),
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

const mockDiaryBridge = {
  entries: [] as any[],
  addDiaryEntry: vi.fn(),
  updateDiaryEntry: vi.fn(),
  deleteDiaryEntry: vi.fn(),
  validateEncounter: vi.fn(),
};

vi.mock("@/context/domains/DiaryContext", () => ({
  useDiaryOptional: () => ({
    diaryEntries: mockDiaryBridge.entries,
    addDiaryEntry: mockDiaryBridge.addDiaryEntry,
    updateDiaryEntry: mockDiaryBridge.updateDiaryEntry,
    deleteDiaryEntry: mockDiaryBridge.deleteDiaryEntry,
    validateEncounter: mockDiaryBridge.validateEncounter,
  }),
}));

describe("Fase 4 — El Pacto: Deslizador y Gestión Táctica", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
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
        const initializedRef = React.useRef(false);

        React.useEffect(() => {
          if (initializedRef.current) return;
          initializedRef.current = true;
          const p = createOrUpdatePact({
            chatId: "chat_clean_exit",
            partnerId: "partner_clean_exit",
            exitProtocol: "chill_cuddle",
          });
          acceptPact(p.id);
        }, [acceptPact, createOrUpdatePact]);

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

    it("debe ejecutar el ciclo Pacto Express: proponer -> confirmar -> revelar dirección -> completar", async () => {
      const ExpressTester: React.FC = () => {
        const {
          proposePact,
          confirmPact,
          revealPrivateAddress,
          completePact,
          getPactByChatId,
        } = usePact();
        const pact = getPactByChatId("partner_exp");

        return (
          <div>
            <span data-testid="exp-status">{pact?.status || "none"}</span>
            <span data-testid="exp-revealed">{pact?.isPrivateAddressRevealed ? "yes" : "no"}</span>
            <button
              onClick={() =>
                proposePact({
                  chatId: "partner_exp",
                  partnerId: "partner_exp",
                  whenLabel: "Ahora",
                  placeType: "host_me",
                  publicZone: "Palermo",
                  privateAddress: "Thames 1200",
                })
              }
            >
              Proponer
            </button>
            <button onClick={() => pact && confirmPact(pact.id)}>Confirmar</button>
            <button onClick={() => pact && revealPrivateAddress(pact.id)}>Revelar</button>
            <button onClick={() => pact && completePact(pact.id)}>Completar</button>
          </div>
        );
      };

      render(
        <PactProvider>
          <ExpressTester />
        </PactProvider>
      );

      fireEvent.click(screen.getByText("Proponer"));
      expect(screen.getByTestId("exp-status")).toHaveTextContent("proposed");

      fireEvent.click(screen.getByText("Confirmar"));
      await waitFor(() => {
        expect(screen.getByTestId("exp-status")).toHaveTextContent("confirmed");
      });

      fireEvent.click(screen.getByText("Revelar"));
      expect(screen.getByTestId("exp-revealed")).toHaveTextContent("yes");

      fireEvent.click(screen.getByText("Completar"));
      expect(screen.getByTestId("exp-status")).toHaveTextContent("completed");
    });

    it("confirmPact no duplica entradas futuras en Agenda y completePact registra el encuentro en Historial", async () => {
      mockDiaryBridge.entries = [];

      const DiaryLifecycleTester: React.FC = () => {
        const { proposePact, confirmPact, completePact, getPactByChatId } = usePact();
        const pact = getPactByChatId("partner_diary_sync");
        return (
          <div>
            <button
              onClick={() =>
                proposePact({
                  chatId: "partner_diary_sync",
                  partnerId: "partner_diary_sync",
                  whenLabel: "Hoy 23:00",
                  placeType: "host_partner",
                  publicZone: "Palermo Soho",
                })
              }
            >
              Proponer Sync
            </button>
            <button onClick={() => pact && confirmPact(pact.id)}>Confirmar Sync</button>
            <button onClick={() => pact && completePact(pact.id, "Todo excelente")}>
              Completar Sync
            </button>
          </div>
        );
      };

      render(
        <PactProvider>
          <DiaryLifecycleTester />
        </PactProvider>
      );

      fireEvent.click(screen.getByText("Proponer Sync"));
      fireEvent.click(screen.getByText("Confirmar Sync"));

      await waitFor(() => {
        expect(mockDiaryBridge.addDiaryEntry).not.toHaveBeenCalled();
      });

      fireEvent.click(screen.getByText("Completar Sync"));

      expect(mockDiaryBridge.validateEncounter).toHaveBeenCalledWith(
        "partner_diary_sync",
        "pact_completed"
      );
      expect(mockDiaryBridge.addDiaryEntry).toHaveBeenCalledTimes(1);
      expect(mockDiaryBridge.addDiaryEntry).toHaveBeenCalledWith(
        expect.objectContaining({
          isUpcoming: false,
          ticketId: expect.stringMatching(/^pact_/),
          location: expect.objectContaining({
            name: "Palermo Soho",
            category: "their_place",
          }),
          privateNotes: "Todo excelente",
        })
      );
    });
  });

  describe("PactBannerHeader", () => {
    const renderBanner = (initialPactStatus?: "accepted" | "draft") => {
      const TestWrapper: React.FC = () => {
        const { createOrUpdatePact, acceptPact } = usePact();
        const initializedRef = React.useRef(false);

        React.useEffect(() => {
          if (initializedRef.current) return;
          initializedRef.current = true;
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
        }, [acceptPact, createOrUpdatePact]);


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

    it("debe renderizar 'Encuentro confirmado' con acciones tácticas al estar aceptado", async () => {
      renderBanner("accepted");

      const banner = await screen.findByTestId("pact-banner-header");
      expect(banner).toBeInTheDocument();
      expect(screen.getByText("Encuentro confirmado")).toBeInTheDocument();
      expect(screen.getByText("Directo")).toBeInTheDocument();
      expect(screen.getByText("En camino")).toBeInTheDocument();

      const finishBtn = screen.getByRole("button", { name: /Ya nos vimos/i });
      fireEvent.click(finishBtn);
      expect(screen.getByRole("button", { name: /Sí, ya nos vimos/i })).toBeInTheDocument();
    });
  });
});
