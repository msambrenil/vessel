import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, act } from "@testing-library/react";
import {
  getDailyEcoPrompt,
  isEchoRitualLive,
  getEcoAnswersForPrompt,
  saveUserEcoAnswer,
  recordEcoReactionPulse,
} from "@/lib/eco/ecoService";
import { EcoProvider, useEco } from "@/context/domains/EcoContext";
import { EcoDailyModal } from "@/components/eco/EcoDailyModal";
import { EcoCardInline } from "@/components/eco/EcoCardInline";
import { STORAGE_KEYS } from "@/lib/storage/localStorageSync";

// Mock de audio y háptica
vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playPulse: vi.fn(),
    playSubBass: vi.fn(),
    triggerTacticalPulse: vi.fn(),
  },
}));

// Mock de AuthContext y SettingsContext
const mockMyProfile = {
  codename: "TEST_DANTE",
  age: 29,
  role: "Top",
  avatarUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d",
};

vi.mock("@/context/domains/AuthContext", () => ({
  useAuth: () => ({
    myProfile: mockMyProfile,
    currentUserUid: "test_uid_eco",
    isAuthenticated: true,
  }),
}));

vi.mock("@/context/domains/SettingsContext", () => ({
  useSettings: () => ({
    featureFlags: { ecoDailyPromptEnabled: true },
  }),
}));

// Mock de almacenamiento local
const storageMap = new Map<string, string>();
vi.mock("@/lib/storage/localStorageSync", () => ({
  getActiveAppMode: () => "operate",
  STORAGE_KEYS: {
    USER_ECO_ANSWER: "vessel_user_eco_answer_v1",
    ECO_ANSWERS: "vessel_eco_answers_v1",
  },
  loadFromStorage: (key: string, defaultValue: any) => {
    const val = storageMap.get(key);
    return val ? JSON.parse(val) : defaultValue;
  },
  saveToStorage: (key: string, value: any) => {
    storageMap.set(key, JSON.stringify(value));
  },
}));

// Componente consumidor de prueba para el hook useEco
const EcoConsumerTest: React.FC = () => {
  const {
    todayPrompt,
    hasContributed,
    answers,
    myAnswer,
    openEcoModal,
    recordAndSubmitAnswer,
    reactWithPulse,
  } = useEco();

  return (
    <div>
      <span data-testid="prompt-id">{todayPrompt.id}</span>
      <span data-testid="has-contributed">{String(hasContributed)}</span>
      <span data-testid="answers-count">{answers.length}</span>
      {myAnswer && <span data-testid="my-answer-id">{myAnswer.id}</span>}
      <button onClick={openEcoModal}>Abrir Eco</button>
      <button
        onClick={() =>
          recordAndSubmitAnswer({
            durationSeconds: 10,
            transcriptionSnippet: "Confesión de prueba para Vitest",
          })
        }
      >
        Enviar Mi Voz
      </button>
      <button onClick={() => reactWithPulse("eco_ans_alpha")}>Reaccionar con Pulso</button>
    </div>
  );
};

describe("ecoService — Lógica de Negocio y Ritual de las 20:00 (Fase 2)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    storageMap.clear();
  });

  it("calcula la pregunta diaria con expiración de 24 horas y categorías válidas", () => {
    const prompt = getDailyEcoPrompt();
    expect(prompt.id).toMatch(/^eco_\d{4}-\d{2}-\d{2}$/);
    expect(prompt.questionPrompt.length).toBeGreaterThan(15);
    expect(prompt.expiresAt - prompt.publishedAt).toBe(24 * 60 * 60 * 1000);
    expect(["desire", "nightlife", "secrets", "culture", "kink"]).toContain(prompt.category);
  });

  it("calcula el estado en vivo del ritual", () => {
    const ritual = isEchoRitualLive();
    expect(typeof ritual.isLive).toBe("boolean");
    expect(ritual.hoursRemaining).toBeGreaterThanOrEqual(0);
    expect(ritual.hoursRemaining).toBeLessThanOrEqual(25);
  });

  it("obtiene respuestas comunitarias para el prompt activo", () => {
    const prompt = getDailyEcoPrompt();
    const answers = getEcoAnswersForPrompt(prompt.id);
    expect(answers.length).toBeGreaterThanOrEqual(3);
    expect(answers[0].ecoPromptId).toBe(prompt.id);
    expect(answers[0].durationSeconds).toBeGreaterThan(0);
  });

  it("permite guardar la respuesta del usuario y registrar pulsos", () => {
    const prompt = getDailyEcoPrompt();
    const answer = {
      id: "my_test_answer",
      ecoPromptId: prompt.id,
      userId: "test_uid",
      userCodename: "TESTER",
      userAvatarUrl: "/avatar.jpg",
      audioUrl: "https://example.com/audio.mp3",
      durationSeconds: 8,
      reactionPulsesCount: 5,
      createdAt: Date.now(),
    };

    saveUserEcoAnswer(answer);
    const updatedPulses = recordEcoReactionPulse("my_test_answer");
    expect(updatedPulses).toBe(6);
  });
});

describe("EcoContext & EcoDailyModal — Experiencia Sensorial de Audio (Fase 2)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    storageMap.clear();
  });

  it("inicia sin contribución y permite enviar una respuesta de audio", async () => {
    render(
      <EcoProvider>
        <EcoConsumerTest />
      </EcoProvider>
    );

    expect(screen.getByTestId("has-contributed").textContent).toBe("false");
    expect(Number(screen.getByTestId("answers-count").textContent)).toBeGreaterThan(0);

    await act(async () => {
      fireEvent.click(screen.getByText("Enviar Mi Voz"));
    });

    expect(screen.getByTestId("has-contributed").textContent).toBe("true");
    expect(screen.getByTestId("my-answer-id")).toBeInTheDocument();
  });

  it("renderiza EcoDailyModal bloqueado con 'DAR PARA RECIBIR' si el usuario no aportó su voz", () => {
    render(
      <EcoProvider>
        <EcoConsumerTest />
        <EcoDailyModal />
      </EcoProvider>
    );

    // Abre el modal
    fireEvent.click(screen.getByText("Abrir Eco"));

    expect(screen.getByText(/ECO 20:00 \/\/ RITUAL URBANO/i)).toBeInTheDocument();
    expect(screen.getByText(/DAR PARA RECIBIR/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Grabar mi respuesta de voz/i })).toBeInTheDocument();
  });

  it("renderiza EcoCardInline y permite abrir el modal con un tap", () => {
    render(
      <EcoProvider>
        <EcoCardInline compact />
        <EcoDailyModal />
      </EcoProvider>
    );

    const inlineButton = screen.getByRole("button");
    expect(inlineButton).toBeInTheDocument();
    expect(screen.getByText(/ECO 20:00/i)).toBeInTheDocument();

    fireEvent.click(inlineButton);
    expect(screen.getByText(/ECO 20:00 \/\/ RITUAL URBANO/i)).toBeInTheDocument();
  });
});
