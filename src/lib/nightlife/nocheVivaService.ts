import {
  UserSpontaneousPlan,
  CityPulseHeatZone,
  UserSignal,
  HeatZoneIntensity,
  SpontaneousPlanType,
} from "@/types/vessel";
import {
  loadFromStorage,
  saveToStorage,
  STORAGE_KEYS,
} from "@/lib/storage/localStorageSync";

export const K_ANONYMITY_THRESHOLD = 6;

export const BASE_NEIGHBORHOOD_ZONES: CityPulseHeatZone[] = [
  {
    geohash: "69y7p2",
    neighborhoodName: "Palermo Soho",
    activeSignalsCount: 18,
    intensity: "blazing",
    centerCoords: { lat: -34.5889, lng: -58.4305 },
    dominantVibe: "Marea Ardiente // Bares & Previas",
  },
  {
    geohash: "69y7j4",
    neighborhoodName: "San Telmo",
    activeSignalsCount: 11,
    intensity: "warm",
    centerCoords: { lat: -34.6212, lng: -58.3732 },
    dominantVibe: "Darkrooms & After Hours",
  },
  {
    geohash: "69y7r8",
    neighborhoodName: "Recoleta",
    activeSignalsCount: 7,
    intensity: "warm",
    centerCoords: { lat: -34.5875, lng: -58.3974 },
    dominantVibe: "Encuentros Privados & Terrazas",
  },
  {
    geohash: "69y7w1",
    neighborhoodName: "Chacarita",
    activeSignalsCount: 9,
    intensity: "warm",
    centerCoords: { lat: -34.5901, lng: -58.4485 },
    dominantVibe: "Cultura Alternativa & Música",
  },
  {
    geohash: "69y7k9",
    neighborhoodName: "Almagro",
    activeSignalsCount: 4,
    intensity: "calm",
    centerCoords: { lat: -34.6067, lng: -58.4214 },
    dominantVibe: "En Calma (<6 Señales)",
  },
  {
    geohash: "69y7t0",
    neighborhoodName: "Saavedra / Núñez",
    activeSignalsCount: 3,
    intensity: "calm",
    centerCoords: { lat: -34.5489, lng: -58.4682 },
    dominantVibe: "En Calma (<6 Señales)",
  },
  {
    geohash: "6d7f3a",
    neighborhoodName: "Río Cuarto Centro",
    activeSignalsCount: 8,
    intensity: "warm",
    centerCoords: { lat: -33.125, lng: -64.349 },
    dominantVibe: "Saavedra 600 // Zona Activa",
  },
];

const SEED_USER_PLANS: UserSpontaneousPlan[] = [
  {
    id: "plan_palermo_previa",
    creatorUserId: "usr_nico_88",
    creatorCodename: "NICO_MED",
    creatorAvatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
    type: "previa",
    title: "Previa con gin & techno suave antes de salir",
    description: "Depto amplio en Palermo Soho con terraza. Ambiente chill, tragos y buena onda. Entrada con sintonía mutua.",
    zoneNeighborhood: "Palermo Soho",
    capacity: 6,
    joinedUserIds: ["usr_nico_88", "usr_mati_91"],
    pendingRequestUserIds: ["usr_lucas_24"],
    expiresAt: Date.now() + 4 * 60 * 60 * 1000,
    createdAt: Date.now() - 30 * 60 * 1000,
    status: "open",
  },
  {
    id: "plan_recoleta_cruising",
    creatorUserId: "usr_valen_30",
    creatorCodename: "VALEN_RAW",
    creatorAvatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
    type: "cruising",
    title: "Caminata nocturna & cruising discreto",
    description: "Zona parque y fuentes con poca luz. Cero vueltas, miradas y discreción total.",
    zoneNeighborhood: "Recoleta",
    capacity: 4,
    joinedUserIds: ["usr_valen_30"],
    pendingRequestUserIds: [],
    expiresAt: Date.now() + 2 * 60 * 60 * 1000,
    createdAt: Date.now() - 15 * 60 * 1000,
    status: "open",
  },
  {
    id: "plan_santelmo_after",
    creatorUserId: "usr_marcos_33",
    creatorCodename: "MARCOS_DARK",
    creatorAvatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
    type: "after",
    title: "After post-boliche sin censura",
    description: "Luces rojas, música progressive y espacio privado para descontrolar tranquilos.",
    zoneNeighborhood: "San Telmo",
    capacity: 5,
    joinedUserIds: ["usr_marcos_33", "usr_leo_29", "usr_fran_26"],
    pendingRequestUserIds: [],
    expiresAt: Date.now() + 5 * 60 * 60 * 1000,
    createdAt: Date.now() - 45 * 60 * 1000,
    status: "open",
  },
];

/**
 * Aplica k-anonimato estricto (k >= 6) al mapa de calor barrial:
 * Si una zona tiene menos de 6 señales activas, se clasifica como "calm"
 * y su conteo no revela posiciones individuales para evitar ataques de deducción.
 */
export function enforceKAnonymity(rawCount: number): {
  intensity: HeatZoneIntensity;
  anonymizedCount: number;
} {
  if (rawCount < K_ANONYMITY_THRESHOLD) {
    return {
      intensity: "calm",
      anonymizedCount: 0, // No se expone el conteo exacto menor a 6
    };
  }
  if (rawCount <= 15) {
    return {
      intensity: "warm",
      anonymizedCount: rawCount,
    };
  }
  return {
    intensity: "blazing",
    anonymizedCount: rawCount,
  };
}

/**
 * Calcula las zonas de calor de la ciudad considerando señales de usuarios en tiempo real.
 */
export function calculateCityPulseZones(
  activeSignals: UserSignal[] = [],
  baseZones: CityPulseHeatZone[] = BASE_NEIGHBORHOOD_ZONES
): CityPulseHeatZone[] {
  // Conteo de señales dinámicas adicionales por barrio
  const dynamicCounts: Record<string, number> = {};
  for (const signal of activeSignals) {
    if (signal.isActive) {
      const zoneKey = signal.intent === "encounter" ? "Palermo Soho" : "San Telmo";
      dynamicCounts[zoneKey] = (dynamicCounts[zoneKey] || 0) + 1;
    }
  }


  return baseZones.map((zone) => {
    const rawTotal = zone.activeSignalsCount + (dynamicCounts[zone.neighborhoodName] || 0);
    const { intensity, anonymizedCount } = enforceKAnonymity(rawTotal);

    return {
      ...zone,
      intensity,
      activeSignalsCount: anonymizedCount,
    };
  });
}

/**
 * Carga los planes espontáneos de la comunidad desde almacenamiento local.
 */
export function loadUserSpontaneousPlans(): UserSpontaneousPlan[] {
  const stored = loadFromStorage<UserSpontaneousPlan[]>(
    STORAGE_KEYS.USER_SPONTANEOUS_PLANS,
    SEED_USER_PLANS
  );
  const now = Date.now();
  // Filtrar planes ya expirados
  return stored.filter((plan) => plan.expiresAt > now);
}

/**
 * Guarda la lista de planes comunitarios.
 */
export function saveUserSpontaneousPlans(plans: UserSpontaneousPlan[]): void {
  saveToStorage(STORAGE_KEYS.USER_SPONTANEOUS_PLANS, plans);
}

/**
 * Crea un nuevo plan espontáneo publicado por un usuario.
 */
export function createSpontaneousPlan(
  input: {
    type: SpontaneousPlanType;
    title: string;
    description: string;
    zoneNeighborhood: string;
    capacity: number;
    durationHours?: number;
  },
  creator: {
    userId: string;
    codename: string;
    avatarUrl?: string;
  }
): UserSpontaneousPlan {
  const now = Date.now();
  const durationMs = (input.durationHours || 4) * 60 * 60 * 1000;

  const plan: UserSpontaneousPlan = {
    id: `plan_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    creatorUserId: creator.userId,
    creatorCodename: creator.codename,
    creatorAvatarUrl:
      creator.avatarUrl ||
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
    type: input.type,
    title: input.title.trim(),
    description: input.description.trim(),
    zoneNeighborhood: input.zoneNeighborhood,
    capacity: Math.max(2, Math.min(12, input.capacity)),
    joinedUserIds: [creator.userId],
    pendingRequestUserIds: [],
    expiresAt: now + durationMs,
    createdAt: now,
    status: "open",
  };

  const currentPlans = loadUserSpontaneousPlans();
  const updated = [plan, ...currentPlans];
  saveUserSpontaneousPlans(updated);
  return plan;
}

/**
 * Solicita sumarse a un plan espontáneo.
 */
export function requestJoinPlan(
  planId: string,
  userId: string
): UserSpontaneousPlan | null {
  const plans = loadUserSpontaneousPlans();
  const index = plans.findIndex((p) => p.id === planId);
  if (index === -1) return null;

  const plan = plans[index];
  if (plan.status !== "open") return plan;
  if (plan.joinedUserIds.includes(userId)) return plan;
  if (plan.pendingRequestUserIds.includes(userId)) return plan;

  const updated: UserSpontaneousPlan = {
    ...plan,
    pendingRequestUserIds: [...plan.pendingRequestUserIds, userId],
  };

  plans[index] = updated;
  saveUserSpontaneousPlans(plans);
  return updated;
}

/**
 * Acepta o declina una solicitud de unión al plan (solo anfitrión).
 */
export function respondToJoinRequest(
  planId: string,
  applicantUserId: string,
  action: "accept" | "decline"
): UserSpontaneousPlan | null {
  const plans = loadUserSpontaneousPlans();
  const index = plans.findIndex((p) => p.id === planId);
  if (index === -1) return null;

  const plan = plans[index];
  const newPending = plan.pendingRequestUserIds.filter((id) => id !== applicantUserId);

  let newJoined = [...plan.joinedUserIds];
  if (action === "accept" && !newJoined.includes(applicantUserId)) {
    newJoined.push(applicantUserId);
  }

  const isFull = newJoined.length >= plan.capacity;

  const updated: UserSpontaneousPlan = {
    ...plan,
    joinedUserIds: newJoined,
    pendingRequestUserIds: newPending,
    status: isFull ? "full" : "open",
  };

  plans[index] = updated;
  saveUserSpontaneousPlans(plans);
  return updated;
}
