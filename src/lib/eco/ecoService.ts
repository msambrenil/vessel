import { DailyEcoPrompt, EcoAudioAnswer, EcoPromptCategory } from "@/types/vessel";
import {
  loadFromStorage,
  saveToStorage,
  STORAGE_KEYS,
  getActiveAppMode,
} from "@/lib/storage/localStorageSync";

// ==========================================
// 1. BANCO CURADO DE PREGUNTAS CULTURALES
// ==========================================

export interface EcoPromptSeed {
  questionPrompt: string;
  category: EcoPromptCategory;
}

export const ECO_PROMPT_LIBRARY: EcoPromptSeed[] = [
  {
    questionPrompt: "¿Qué fantasía urbana o fetiche todavía no te animaste a confesar en voz alta?",
    category: "secrets",
  },
  {
    questionPrompt: "¿Cuál fue el lugar más insólito de la ciudad donde tuviste un encuentro que nunca olvidaste?",
    category: "nightlife",
  },
  {
    questionPrompt: "¿Qué código o detalle en un chongo te hace saber de inmediato que va a haber química al palo?",
    category: "desire",
  },
  {
    questionPrompt: "¿Qué música, ambiente o sonido te transporta automáticamente a modo fogoso cuando cae la noche?",
    category: "culture",
  },
  {
    questionPrompt: "¿Qué límite o regla aprendiste con los años que hoy considerás innegociable antes de un encuentro?",
    category: "kink",
  },
  {
    questionPrompt: "¿Qué es lo primero que te fija la atención cuando alguien te abre la puerta de su departamento?",
    category: "desire",
  },
  {
    questionPrompt: "¿Cuál fue tu mejor anécdota de fiesta o after clandestino que terminó de forma inesperada?",
    category: "nightlife",
  },
];

// Generación determinística de waveform de audio simulado
export function generateSyntheticWaveform(length = 24): number[] {
  const result: number[] = [];
  for (let i = 0; i < length; i++) {
    const base = Math.sin((i / length) * Math.PI) * 70;
    const noise = Math.floor(Math.random() * 30);
    result.push(Math.max(15, Math.min(100, Math.round(base + noise))));
  }
  return result;
}

// ==========================================
// 2. CÁLCULO DE CICLO DIARIO (20:00 HS ARG)
// ==========================================

export function getBuenosAiresDateParts(date = new Date()): {
  year: number;
  month: number;
  day: number;
  hour: number;
  dateKey: string;
} {
  // Ajuste a huso horario UTC-3 (Buenos Aires)
  const utc = date.getTime() + date.getTimezoneOffset() * 60000;
  const baTime = new Date(utc - 3 * 3600000);

  const year = baTime.getFullYear();
  const month = baTime.getMonth() + 1;
  const day = baTime.getDate();
  const hour = baTime.getHours();
  const dateKey = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  return { year, month, day, hour, dateKey };
}

export function getDailyEcoPrompt(date = new Date()): DailyEcoPrompt {
  const parts = getBuenosAiresDateParts(date);
  // El ciclo de 24 horas del ritual arranca cada día a las 20:00 hs de Buenos Aires.
  // Si son las 00:00 a 19:59 hs, el ritual activo comenzó a las 20:00 hs del día anterior.
  const cycleDate = new Date(date);
  if (parts.hour < 20) {
    cycleDate.setDate(cycleDate.getDate() - 1);
  }

  const { dateKey, day, month, year } = getBuenosAiresDateParts(cycleDate);
  const hash = Math.abs((year * 365 + month * 31 + day) % ECO_PROMPT_LIBRARY.length);
  const selected = ECO_PROMPT_LIBRARY[hash] || ECO_PROMPT_LIBRARY[0];

  // La pregunta se publica a las 20:00 hs de ese día de ciclo (23:00 UTC) y expira a las 20:00 hs del siguiente
  const publishDate = new Date(Date.UTC(year, month - 1, day, 23, 0, 0)); // 20:00 AR = 23:00 UTC
  const publishedAt = publishDate.getTime();
  const expiresAt = publishedAt + 24 * 60 * 60 * 1000;

  return {
    id: `eco_${dateKey}`,
    dateKey,
    questionPrompt: selected.questionPrompt,
    category: selected.category,
    totalAnswers: 14 + (hash * 7) % 23,
    publishedAt,
    expiresAt,
  };
}

export function isEchoRitualLive(now = Date.now()): {
  isLive: boolean;
  hoursRemaining: number;
  nextRitualAt: number;
} {
  const { hour } = getBuenosAiresDateParts(new Date(now));
  // El ritual está en su momento pico entre las 20:00 y las 04:00 hs de Buenos Aires
  const isLive = hour >= 20 || hour < 4;

  const todayPrompt = getDailyEcoPrompt(new Date(now));
  const msRemaining = Math.max(0, todayPrompt.expiresAt - now);
  const hoursRemaining = Math.ceil(msRemaining / (1000 * 60 * 60));

  return {
    isLive,
    hoursRemaining,
    nextRitualAt: todayPrompt.publishedAt,
  };
}

// ==========================================
// 3. RESPUESTAS MOCK COMUNITARIAS
// ==========================================

const SEED_ANSWERS: Omit<EcoAudioAnswer, "ecoPromptId">[] = [
  {
    id: "eco_ans_alpha",
    userId: "profile_dante",
    userCodename: "DANTE",
    userAvatarUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80",
    userRole: "Top",
    audioUrl: "https://actions.google.com/sounds/v1/ambiences/subway_station.ogg",
    waveform: [20, 35, 60, 90, 85, 70, 50, 40, 65, 80, 95, 100, 75, 60, 45, 30, 20, 25, 40, 55, 70, 60, 35, 20],
    durationSeconds: 9,
    transcriptionSnippet: "Palermo Soho, terraza de un bar cerrado después de una fiesta... adrenalina total.",
    reactionPulsesCount: 18,
    createdAt: Date.now() - 3600000,
    userDistanceMeters: 380,
  },
  {
    id: "eco_ans_beta",
    userId: "profile_bruno",
    userCodename: "BRUNO",
    userAvatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80",
    userRole: "Versatile",
    audioUrl: "https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg",
    waveform: [15, 25, 45, 70, 80, 60, 40, 55, 75, 90, 85, 70, 60, 50, 45, 35, 40, 60, 75, 85, 65, 40, 25, 15],
    durationSeconds: 12,
    transcriptionSnippet: "La mirada sin careta y que tenga rico perfume al saludarte, te cambia todo el juego.",
    reactionPulsesCount: 24,
    createdAt: Date.now() - 7200000,
    userDistanceMeters: 750,
  },
  {
    id: "eco_ans_gamma",
    userId: "profile_matias",
    userCodename: "MATÍAS",
    userAvatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
    userRole: "Bottom",
    audioUrl: "https://actions.google.com/sounds/v1/ambiences/office_room.ogg",
    waveform: [30, 50, 65, 85, 95, 75, 60, 45, 55, 70, 85, 90, 80, 65, 50, 40, 45, 60, 80, 95, 70, 50, 35, 25],
    durationSeconds: 8,
    transcriptionSnippet: "Que no haya apuro por sacarse la ropa, la previa y los besos marcan la diferencia.",
    reactionPulsesCount: 31,
    createdAt: Date.now() - 10800000,
    userDistanceMeters: 1200,
  },
];

export function getEcoAnswersForPrompt(
  promptId: string,
  currentUserId?: string
): EcoAudioAnswer[] {
  const mode = getActiveAppMode();
  const storedAnswers = loadFromStorage<EcoAudioAnswer[]>(STORAGE_KEYS.ECO_ANSWERS, [], mode);
  const myAnswer = loadFromStorage<EcoAudioAnswer | null>(STORAGE_KEYS.USER_ECO_ANSWER, null, mode);

  // Semilla comunitaria asignada al prompt actual
  const seedWithPrompt: EcoAudioAnswer[] = SEED_ANSWERS.map((ans) => ({
    ...ans,
    ecoPromptId: promptId,
  }));

  // Combinar respuestas guardadas y semillas sin duplicados
  const combined = [...storedAnswers];
  if (myAnswer && myAnswer.ecoPromptId === promptId && !combined.some((a) => a.id === myAnswer.id)) {
    combined.unshift(myAnswer);
  }

  for (const seed of seedWithPrompt) {
    if (!combined.some((a) => a.id === seed.id)) {
      combined.push(seed);
    }
  }

  return combined.filter((a) => a.ecoPromptId === promptId);
}

export function saveUserEcoAnswer(answer: EcoAudioAnswer): void {
  const mode = getActiveAppMode();
  saveToStorage(STORAGE_KEYS.USER_ECO_ANSWER, answer, mode);

  const existing = loadFromStorage<EcoAudioAnswer[]>(STORAGE_KEYS.ECO_ANSWERS, [], mode);
  const updated = [answer, ...existing.filter((a) => a.id !== answer.id)];
  saveToStorage(STORAGE_KEYS.ECO_ANSWERS, updated, mode);
}

export function recordEcoReactionPulse(answerId: string): number {
  const mode = getActiveAppMode();
  const stored = loadFromStorage<EcoAudioAnswer[]>(STORAGE_KEYS.ECO_ANSWERS, [], mode);
  let updatedPulses = 1;

  const modified = stored.map((item) => {
    if (item.id === answerId) {
      updatedPulses = (item.reactionPulsesCount || 0) + 1;
      return { ...item, reactionPulsesCount: updatedPulses };
    }
    return item;
  });

  saveToStorage(STORAGE_KEYS.ECO_ANSWERS, modified, mode);
  return updatedPulses;
}
