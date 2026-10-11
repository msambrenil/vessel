import {
  UserDesireMap,
  DesirePreference,
  ResonanceResult,
} from "@/types/vessel";
import {
  loadFromStorage,
  saveToStorage,
  STORAGE_KEYS,
  getActiveAppMode,
} from "@/lib/storage/localStorageSync";

// ==========================================
// 1. CATÁLOGO DEL MAPA DE DESEO (DESIRE MAP)
// ==========================================

export interface DesireCatalogItem {
  id: string;
  category: "dynamics" | "kinks" | "health" | "substances";
  label: string;
  description: string;
}

export const DESIRE_CATALOG: DesireCatalogItem[] = [
  // Dinámicas y Roles
  {
    id: "role_top",
    category: "dynamics",
    label: "Top / Activo",
    description: "Iniciativa y rol activo en el encuentro",
  },
  {
    id: "role_bottom",
    category: "dynamics",
    label: "Bottom / Pasivo",
    description: "Recepción y disfrute en rol pasivo",
  },
  {
    id: "role_versatile",
    category: "dynamics",
    label: "Versátil sin Etiquetas",
    description: "Fluidez total según la química del momento",
  },
  {
    id: "power_dominant",
    category: "dynamics",
    label: "Dominación Táctica",
    description: "Control seguro, liderazgo y firmeza",
  },
  {
    id: "power_submissive",
    category: "dynamics",
    label: "Sumisión Consensuada",
    description: "Entrega total bajo límites pactados",
  },
  {
    id: "sensual_slow",
    category: "dynamics",
    label: "Sensualidad y Ritmo Lento",
    description: "Besos largos, masajes y sin apuro",
  },

  // Prácticas y Fetiches (Kinks)
  {
    id: "kink_leather_gear",
    category: "kinks",
    label: "Cuero, Látex & Gear",
    description: "Arneses, ropa deportiva o indumentaria fetiche",
  },
  {
    id: "kink_body_wrestling",
    category: "kinks",
    label: "Lucha Corporal & Peso",
    description: "Cuerpo a cuerpo físico y fricción directa",
  },
  {
    id: "kink_darkroom",
    category: "kinks",
    label: "Darkroom & Luces Bajas",
    description: "Atmósfera oscura y tacto predominante",
  },
  {
    id: "kink_oral_worship",
    category: "kinks",
    label: "Devoción Oral Prolongada",
    description: "Foco exclusivo en placer oral",
  },
  {
    id: "kink_blindfold",
    category: "kinks",
    label: "Ojos Vendados",
    description: "Privación visual para potenciar sentidos",
  },
  {
    id: "kink_endurance",
    category: "kinks",
    label: "Sesión Larga (Endurance)",
    description: "Horas de desconexión sin límite de tiempo",
  },

  // Salud & Prevención
  {
    id: "health_prep",
    category: "health",
    label: "Tranquilidad en PrEP",
    description: "Protección biomédica activa y testeos",
  },
  {
    id: "health_undetectable",
    category: "health",
    label: "Indetectable (I=I)",
    description: "Carga viral indetectable = intransmisible",
  },
  {
    id: "health_condom_strict",
    category: "health",
    label: "Preservativo Obligatorio",
    description: "Cuidado de barrera sin excepciones",
  },
  {
    id: "health_talk_first",
    category: "health",
    label: "Charlar Límites Primero",
    description: "Alinear expectativas antes de tocarse",
  },

  // Sustancias & Atmósfera
  {
    id: "subst_sober",
    category: "substances",
    label: "100% Sobrio",
    description: "Cero alcohol ni estimulantes durante el plan",
  },
  {
    id: "subst_social_drinks",
    category: "substances",
    label: "Tragos / Birra Social",
    description: "Algo para tomar y romper el hielo",
  },
  {
    id: "subst_420",
    category: "substances",
    label: "420 Friendly",
    description: "Flores y relax compartido",
  },
  {
    id: "subst_after_techno",
    category: "substances",
    label: "Techno & Vibra Nocturna",
    description: "Música de fondo y energía clubber",
  },
];

// ==========================================
// 2. CÁLCULO DE RESONANCIA & ANTI-SONDEO
// ==========================================

export interface ResonanceCalculationOptions {
  maxYesThresholdRatio?: number; // Máximo 70% de 'yes' permitido para prevenir barridos de espionaje
}

export function validateDesireMapIntegrity(
  map: UserDesireMap,
  threshold = 0.7
): { isValid: boolean; yesRatio: number; reason?: string } {
  const values = Object.values(map.items || {});
  if (values.length === 0) {
    return { isValid: true, yesRatio: 0 };
  }

  const yesCount = values.filter((v) => v === "yes").length;
  const yesRatio = yesCount / values.length;

  // Defensa anti-sondeo: si alguien marcó >70% de "yes", se considera intento de barrido abusivo
  if (values.length >= 6 && yesRatio > threshold) {
    return {
      isValid: false,
      yesRatio,
      reason: "ANTI_PROBING_DETECTED: Exceso de preferencias afirmativas para extraer datos.",
    };
  }

  return { isValid: true, yesRatio };
}

export function calculateSymmetricResonance(
  myMap: UserDesireMap,
  peerMap: UserDesireMap,
  options: ResonanceCalculationOptions = {}
): ResonanceResult {
  const maxThreshold = options.maxYesThresholdRatio ?? 0.7;

  // Verificación de integridad anti-sondeo en ambos mapas
  const myCheck = validateDesireMapIntegrity(myMap, maxThreshold);
  const peerCheck = validateDesireMapIntegrity(peerMap, maxThreshold);

  if (!myCheck.isValid || !peerCheck.isValid) {
    return {
      resonanceCount: 0,
      sharedIntersections: [],
      toneMatch: false,
    };
  }

  const sharedIntersections: string[] = [];

  for (const item of DESIRE_CATALOG) {
    const myPref: DesirePreference = myMap.items[item.id] || "maybe";
    const peerPref: DesirePreference = peerMap.items[item.id] || "maybe";

    // Si alguno marcó "no", NUNCA hay intersección (límite infranqueable)
    if (myPref === "no" || peerPref === "no") {
      continue;
    }

    // Coincidencia simétrica: ambos "yes" o uno "yes" y otro "maybe"
    if (
      (myPref === "yes" && peerPref === "yes") ||
      (myPref === "yes" && peerPref === "maybe") ||
      (myPref === "maybe" && peerPref === "yes")
    ) {
      sharedIntersections.push(item.id);
    }
  }

  const resonanceCount = sharedIntersections.length;
  // Tone match si comparten al menos 3 coincidencias fuertes
  const toneMatch = resonanceCount >= 3;

  return {
    resonanceCount,
    sharedIntersections,
    toneMatch,
  };
}

// ==========================================
// 3. PERSISTENCIA LOCAL DEL MAPA DE DESEO
// ==========================================

export function createDefaultDesireMap(userId: string): UserDesireMap {
  return {
    userId,
    updatedAt: Date.now(),
    editCountThisWeek: 0,
    items: {
      role_versatile: "yes",
      sensual_slow: "yes",
      health_prep: "yes",
      subst_social_drinks: "yes",
    },
  };
}

export function loadUserDesireMap(userId: string): UserDesireMap {
  const mode = getActiveAppMode();
  const stored = loadFromStorage<UserDesireMap | null>(STORAGE_KEYS.DESIRE_MAP, null, mode);
  if (stored && stored.userId === userId) {
    return stored;
  }
  return createDefaultDesireMap(userId);
}

export function saveUserDesireMap(map: UserDesireMap): void {
  const mode = getActiveAppMode();
  const updated: UserDesireMap = {
    ...map,
    updatedAt: Date.now(),
    editCountThisWeek: (map.editCountThisWeek || 0) + 1,
  };
  saveToStorage(STORAGE_KEYS.DESIRE_MAP, updated, mode);
}

// ==========================================
// 4. MICRO-JUEGO CHISPA (SPARK ICEBREAKER)
// ==========================================

export interface SparkQuestion {
  id: string;
  prompt: string;
  optionA: { label: string; tag: string };
  optionB: { label: string; tag: string };
}

export const SPARK_QUESTIONS: SparkQuestion[] = [
  {
    id: "spark_1",
    prompt: "¿Cómo arranca el plan?",
    optionA: { label: "Birra en la vereda / Previa", tag: "Social" },
    optionB: { label: "Directo a depto con luces bajas", tag: "Directo" },
  },
  {
    id: "spark_2",
    prompt: "¿Banda sonora del encuentro?",
    optionA: { label: "Techno / Electrónica al palo", tag: "Audio" },
    optionB: { label: "Silencio, respiración y piel", tag: "Atmósfera" },
  },
  {
    id: "spark_3",
    prompt: "¿Qué te calienta primero?",
    optionA: { label: "Mirada y charla sin caretas", tag: "Conexión" },
    optionB: { label: "Química física y cuerpo directo", tag: "Fricción" },
  },
  {
    id: "spark_4",
    prompt: "¿La dinámica?",
    optionA: { label: "Lenta, besos y caricias largas", tag: "Sensual" },
    optionB: { label: "Intensa, sin vueltas y fogosa", tag: "Cruda" },
  },
  {
    id: "spark_5",
    prompt: "¿El post-encuentro?",
    optionA: { label: "Cucharita y quedarse a dormir", tag: "Cuddle" },
    optionB: { label: "Abrazo cómplice y cada uno a su casa", tag: "Exit" },
  },
];

export function calculateSparkAffinity(
  myChoices: Record<string, "A" | "B">,
  peerChoices: Record<string, "A" | "B">
): { matchPercentage: number; matchingQuestionIds: string[] } {
  const questionIds = SPARK_QUESTIONS.map((q) => q.id);
  const matchingQuestionIds: string[] = [];

  for (const qId of questionIds) {
    if (myChoices[qId] && peerChoices[qId] && myChoices[qId] === peerChoices[qId]) {
      matchingQuestionIds.push(qId);
    }
  }

  const matchPercentage = Math.round((matchingQuestionIds.length / questionIds.length) * 100);

  return {
    matchPercentage,
    matchingQuestionIds,
  };
}
