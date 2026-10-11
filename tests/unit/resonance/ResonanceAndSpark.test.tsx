import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, act } from "@testing-library/react";
import {
  calculateSymmetricResonance,
  validateDesireMapIntegrity,
  calculateSparkAffinity,
  DESIRE_CATALOG,
  SPARK_QUESTIONS,
} from "@/lib/resonance/resonanceService";
import { ResonanceProvider, useResonance } from "@/context/domains/ResonanceContext";
import { DesireMapConfigSheet } from "@/components/account/sheets/DesireMapConfigSheet";
import { SparkIcebreakerModal } from "@/components/chat/SparkIcebreakerModal";
import { UserDesireMap } from "@/types/vessel";
import { POST as resonanceRouteHandler } from "@/app/api/resonance/calculate/route";
import { NextRequest } from "next/server";

// Mock de audio y háptica
vi.mock("@/lib/audio/SubBassAudioEngine", () => ({
  audioEngine: {
    playPulse: vi.fn(),
    playSubBass: vi.fn(),
    triggerTacticalPulse: vi.fn(),
  },
}));

// Mock de AuthContext y ChatContext
vi.mock("@/context/domains/AuthContext", () => ({
  useAuth: () => ({
    currentUserUid: "test_user_resonance",
    isAuthenticated: true,
  }),
}));

const mockSendMessage = vi.fn();
vi.mock("@/context/domains/ChatContext", () => ({
  useChat: () => ({
    sendChatMessage: mockSendMessage,
  }),
}));

// Mock de almacenamiento local
const storageMap = new Map<string, string>();
vi.mock("@/lib/storage/localStorageSync", () => ({
  getActiveAppMode: () => "operate",
  STORAGE_KEYS: {
    DESIRE_MAP: "vessel_user_desire_map_v1",
    SPARK_SESSION: "vessel_spark_session_v1",
  },
  loadFromStorage: (key: string, defaultValue: any) => {
    const val = storageMap.get(key);
    return val ? JSON.parse(val) : defaultValue;
  },
  saveToStorage: (key: string, value: any) => {
    storageMap.set(key, JSON.stringify(value));
  },
}));

// Componente consumidor de prueba para useResonance
const ResonanceConsumerTest: React.FC = () => {
  const {
    myDesireMap,
    updateDesirePreference,
    openDesireMap,
    openSparkModal,
  } = useResonance();

  return (
    <div>
      <span data-testid="updated-at">{myDesireMap.updatedAt}</span>
      <span data-testid="pref-top">{myDesireMap.items["role_top"] || "none"}</span>
      <button onClick={() => updateDesirePreference("role_top", "yes")}>Marcar Top Sí</button>
      <button onClick={() => updateDesirePreference("role_top", "no")}>Marcar Top No</button>
      <button onClick={openDesireMap}>Abrir Mapa Deseo</button>
      <button onClick={() => openSparkModal("chat_123")}>Abrir Chispa</button>
    </div>
  );
};

describe("resonanceService — Lógica de Resonancia Ciega y Defensas (Fase 3)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    storageMap.clear();
  });

  it("detecta mapas anómalos o intentos de sondeo si exceden el 70% de 'yes'", () => {
    const abusiveMap: UserDesireMap = {
      userId: "hacker_probe",
      updatedAt: Date.now(),
      editCountThisWeek: 1,
      items: {
        item_1: "yes",
        item_2: "yes",
        item_3: "yes",
        item_4: "yes",
        item_5: "yes",
        item_6: "yes",
        item_7: "maybe",
      },
    };

    const check = validateDesireMapIntegrity(abusiveMap, 0.7);
    expect(check.isValid).toBe(false);
    expect(check.reason).toContain("ANTI_PROBING_DETECTED");
  });

  it("calcula intersecciones simétricas respetando estrictamente el 'no'", () => {
    const userA: UserDesireMap = {
      userId: "user_a",
      updatedAt: Date.now(),
      editCountThisWeek: 1,
      items: {
        role_versatile: "yes",
        sensual_slow: "yes",
        kink_leather_gear: "yes",
        subst_420: "no", // Límite estricto de A
      },
    };

    const userB: UserDesireMap = {
      userId: "user_b",
      updatedAt: Date.now(),
      editCountThisWeek: 1,
      items: {
        role_versatile: "maybe",
        sensual_slow: "yes",
        kink_leather_gear: "yes",
        subst_420: "yes", // B quería, pero A marcó no
      },
    };

    const result = calculateSymmetricResonance(userA, userB);
    expect(result.resonanceCount).toBe(3); // versatile, sensual_slow, leather
    expect(result.sharedIntersections).toContain("role_versatile");
    expect(result.sharedIntersections).toContain("sensual_slow");
    expect(result.sharedIntersections).toContain("kink_leather_gear");
    expect(result.sharedIntersections).not.toContain("subst_420");
    expect(result.toneMatch).toBe(true);
  });

  it("calcula la afinidad porcentual en el juego Chispa", () => {
    const choicesA = {
      spark_1: "A" as const,
      spark_2: "B" as const,
      spark_3: "A" as const,
      spark_4: "A" as const,
      spark_5: "B" as const,
    };
    const choicesB = {
      spark_1: "A" as const,
      spark_2: "B" as const,
      spark_3: "A" as const,
      spark_4: "B" as const, // Diferencia
      spark_5: "B" as const,
    };

    const { matchPercentage, matchingQuestionIds } = calculateSparkAffinity(choicesA, choicesB);
    expect(matchPercentage).toBe(80);
    expect(matchingQuestionIds).toHaveLength(4);
  });
});

describe("POST /api/resonance/calculate — Endpoint Seguro de Servidor (Fase 3)", () => {
  it("rechaza peticiones con mapas que violan la defensa anti-sondeo", async () => {
    const abusiveMap: UserDesireMap = {
      userId: "probe_uid",
      updatedAt: Date.now(),
      editCountThisWeek: 1,
      items: {
        i1: "yes",
        i2: "yes",
        i3: "yes",
        i4: "yes",
        i5: "yes",
        i6: "yes",
      },
    };
    const regularMap: UserDesireMap = {
      userId: "peer_uid",
      updatedAt: Date.now(),
      editCountThisWeek: 1,
      items: { role_top: "yes" },
    };

    const req = new NextRequest("http://localhost:3000/api/resonance/calculate", {
      method: "POST",
      body: JSON.stringify({ myDesireMap: abusiveMap, targetDesireMap: regularMap }),
    });

    const res = await resonanceRouteHandler(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toContain("ANTI_PROBING_DETECTED");
  });

  it("calcula la resonancia exitosamente cuando los mapas son válidos", async () => {
    const mapA: UserDesireMap = {
      userId: "user_valid_1",
      updatedAt: Date.now(),
      editCountThisWeek: 1,
      items: { role_versatile: "yes", health_prep: "yes" },
    };
    const mapB: UserDesireMap = {
      userId: "user_valid_2",
      updatedAt: Date.now(),
      editCountThisWeek: 1,
      items: { role_versatile: "yes", health_prep: "maybe" },
    };

    const req = new NextRequest("http://localhost:3000/api/resonance/calculate", {
      method: "POST",
      body: JSON.stringify({ myDesireMap: mapA, targetDesireMap: mapB }),
    });

    const res = await resonanceRouteHandler(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.resonance.resonanceCount).toBe(2);
  });
});

describe("ResonanceContext & Modales de Deseo y Chispa (Fase 3)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    storageMap.clear();
  });

  it("permite actualizar preferencias en el Mapa de Deseo", () => {
    render(
      <ResonanceProvider>
        <ResonanceConsumerTest />
      </ResonanceProvider>
    );

    fireEvent.click(screen.getByText("Marcar Top Sí"));
    expect(screen.getByTestId("pref-top").textContent).toBe("yes");

    fireEvent.click(screen.getByText("Marcar Top No"));
    expect(screen.getByTestId("pref-top").textContent).toBe("no");
  });

  it("renderiza DesireMapConfigSheet con catálogo y selector de 3 estados", () => {
    render(
      <ResonanceProvider>
        <ResonanceConsumerTest />
        <DesireMapConfigSheet />
      </ResonanceProvider>
    );

    fireEvent.click(screen.getByText("Abrir Mapa Deseo"));

    expect(screen.getByText(/MAPA DE DESEO \/\/ RESONANCIA CIEGA/i)).toBeInTheDocument();
    expect(screen.getByText(/Top \/ Activo/i)).toBeInTheDocument();
    expect(screen.getByText(/Nadie ve tu catálogo completo/i)).toBeInTheDocument();
  });

  it("renderiza SparkIcebreakerModal y avanza las 5 preguntas", () => {
    render(
      <ResonanceProvider>
        <ResonanceConsumerTest />
        <SparkIcebreakerModal />
      </ResonanceProvider>
    );

    fireEvent.click(screen.getByText("Abrir Chispa"));

    expect(screen.getByText(/CHISPA \/\/ ROMPEHIELOS BILATERAL/i)).toBeInTheDocument();
    expect(screen.getByText(/Pregunta 1 de 5/i)).toBeInTheDocument();

    // Responder las 5 preguntas
    for (let i = 0; i < 5; i++) {
      const optionButtons = screen.getAllByRole("button");
      // Clickeamos el primer botón de opción
      const optA = optionButtons.find((btn) => btn.textContent?.includes("Birra") || btn.textContent?.includes("Techno") || btn.textContent?.includes("Mirada") || btn.textContent?.includes("Lenta") || btn.textContent?.includes("Cucharita"));
      if (optA) {
        fireEvent.click(optA);
      }
    }

    // Pantalla de revelación
    expect(screen.getByText(/AFINIDAD QUÍMICA REVELADA/i)).toBeInTheDocument();
    expect(screen.getByText(/Compartir en el Chat/i)).toBeInTheDocument();

    fireEvent.click(screen.getByText(/Compartir en el Chat/i));
    expect(mockSendMessage).toHaveBeenCalled();
  });
});
