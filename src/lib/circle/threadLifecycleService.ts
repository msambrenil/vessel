import {
  CircleMember,
  CircleMemberCategory,
  MorningReflectionChoice,
  MorningReflectionRecord,
  EphemeralThreadStatus,
  ChatMessage,
  EncounterPact,
} from "@/types/vessel";
import {
  loadFromStorage,
  saveToStorage,
  STORAGE_KEYS,
} from "@/lib/storage/localStorageSync";
import { MOCK_CIRCLE_MEMBERS } from "@/data/mockCircleMembers";

export const EPHEMERAL_THREAD_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Calcula el estado de caducidad de un hilo de conversación.
 * Si el hilo tiene un pacto aceptado o el contacto está en el Círculo, no caduca.
 */
export function calculateThreadStatus(
  partnerId: string,
  messages: ChatMessage[],
  options?: {
    signalExpiresAt?: number;
    hasPact?: boolean;
    isCircleMember?: boolean;
    now?: number;
  }
): EphemeralThreadStatus {
  const now = options?.now ?? Date.now();
  const hasPact = options?.hasPact ?? false;
  const isCircleMember = options?.isCircleMember ?? false;

  // Si está en el círculo permanente o tiene pacto activo, está protegido
  if (isCircleMember || hasPact) {
    return {
      partnerId,
      lastActivityAt: now,
      expiresAt: Infinity,
      hasPact: true,
      isExpired: false,
      hoursRemaining: Infinity,
    };
  }

  // Si no hay mensajes ni señal, se toma como referencia el momento actual
  let lastActivity = now;
  if (messages && messages.length > 0) {
    const lastMsg = messages[messages.length - 1];
    const parsed = lastMsg.timestamp ? new Date(lastMsg.timestamp).getTime() : now;
    if (!isNaN(parsed) && parsed > 0) {
      lastActivity = parsed;
    }
  }

  // Anclaje: Si la señal del usuario tiene expiración, el contador corre desde allí
  const baseTimestamp = options?.signalExpiresAt && options.signalExpiresAt > 0
    ? options.signalExpiresAt
    : lastActivity;

  const expiresAt = baseTimestamp + EPHEMERAL_THREAD_TTL_MS;
  const isExpired = now >= expiresAt;
  const hoursRemaining = Math.max(0, Math.round((expiresAt - now) / (60 * 60 * 1000)));

  return {
    partnerId,
    lastActivityAt: lastActivity,
    expiresAt,
    hasPact: false,
    isExpired,
    hoursRemaining,
  };
}

/**
 * Determina si un pacto completado o en curso es elegible para la reflexión matutina
 */
export function isMorningReflectionEligible(
  pact: EncounterPact,
  now = Date.now()
): boolean {
  if (!pact) return false;
  if (pact.status === "completed") return true;

  // Si fue aceptado y ya transcurrió su ventana horaria o más de 4 horas
  if (pact.status === "accepted") {
    if (pact.timeWindow?.end && now >= pact.timeWindow.end) {
      return true;
    }
    const pactAgeMs = now - (pact.createdAt || 0);
    if (pactAgeMs >= 4 * 60 * 60 * 1000) {
      return true;
    }
  }

  return false;
}

/**
 * Resuelve la coincidencia mutua de la reflexión post-encuentro.
 * REGLA ESTRICTA:
 * - Si cualquiera elige "perfect_as_is", el resultado es purga silenciosa (sin rechazo ni avisos).
 * - Si ambos eligen "repeat", coinciden como categoría "repeat" (Fuego para repetir).
 * - Si ambos eligen "friendship", coinciden como categoría "friendship" (Amistad).
 * - Si uno elige "repeat" y el otro "friendship", prima el deseo común de seguir conectados: match como "friendship".
 */
export function resolveMorningReflection(
  myChoice: MorningReflectionChoice,
  partnerChoice: MorningReflectionChoice
): {
  matched: boolean;
  category?: CircleMemberCategory;
  silentPurge: boolean;
} {
  if (myChoice === "perfect_as_is" || partnerChoice === "perfect_as_is") {
    return {
      matched: false,
      silentPurge: true,
    };
  }

  if (myChoice === "repeat" && partnerChoice === "repeat") {
    return {
      matched: true,
      category: "repeat",
      silentPurge: false,
    };
  }

  if (myChoice === "friendship" && partnerChoice === "friendship") {
    return {
      matched: true,
      category: "friendship",
      silentPurge: false,
    };
  }

  // Uno repite y otro amistad: match amistoso
  return {
    matched: true,
    category: "friendship",
    silentPurge: false,
  };
}

/**
 * Gestión de almacenamiento de miembros del Círculo
 */
export function loadCircleMembers(): CircleMember[] {
  const stored = loadFromStorage<CircleMember[]>(STORAGE_KEYS.CIRCLE_MEMBERS, []);
  if (!stored || stored.length === 0) {
    return MOCK_CIRCLE_MEMBERS;
  }
  return stored;
}

export function saveCircleMembers(members: CircleMember[]): void {
  saveToStorage(STORAGE_KEYS.CIRCLE_MEMBERS, members);
}

export function addMemberToCircle(
  member: CircleMember,
  currentMembers: CircleMember[] = loadCircleMembers()
): CircleMember[] {
  const existingIdx = currentMembers.findIndex((m) => m.partnerId === member.partnerId);
  let updated: CircleMember[];
  if (existingIdx >= 0) {
    updated = [...currentMembers];
    updated[existingIdx] = {
      ...updated[existingIdx],
      ...member,
    };
  } else {
    updated = [member, ...currentMembers];
  }
  saveCircleMembers(updated);
  return updated;
}

export function removeMemberFromCircle(
  partnerId: string,
  currentMembers: CircleMember[] = loadCircleMembers()
): CircleMember[] {
  const updated = currentMembers.filter((m) => m.partnerId !== partnerId);
  saveCircleMembers(updated);
  return updated;
}

/**
 * Gestión de registros de reflexiones matutinas
 */
export function loadMorningReflections(): Record<string, MorningReflectionRecord> {
  return loadFromStorage<Record<string, MorningReflectionRecord>>(
    STORAGE_KEYS.MORNING_REFLECTIONS,
    {}
  );
}

export function saveMorningReflections(
  records: Record<string, MorningReflectionRecord>
): void {
  saveToStorage(STORAGE_KEYS.MORNING_REFLECTIONS, records);
}

export function submitMorningReflection(
  pactId: string,
  partnerId: string,
  myChoice: MorningReflectionChoice,
  options?: {
    partnerCodename?: string;
    avatarUrl?: string;
    simulatedPartnerChoice?: MorningReflectionChoice;
    currentRecords?: Record<string, MorningReflectionRecord>;
  }
): {
  record: MorningReflectionRecord;
  outcome: "matched" | "silent_purged" | "pending";
  circleMember?: CircleMember;
} {
  const records = options?.currentRecords ?? loadMorningReflections();
  const existing = records[pactId] || {
    id: `refl_${pactId}`,
    pactId,
    partnerId,
    partnerCodename: options?.partnerCodename,
    createdAt: Date.now(),
    status: "pending",
  };

  const partnerChoice = options?.simulatedPartnerChoice ?? existing.partnerChoice;
  const now = Date.now();

  if (!partnerChoice) {
    // Si aún no responde el compañero, queda en estado pendiente de resolución
    const pendingRecord: MorningReflectionRecord = {
      ...existing,
      myChoice,
      updatedAt: now,
    } as MorningReflectionRecord;

    records[pactId] = pendingRecord;
    saveMorningReflections(records);
    return { record: pendingRecord, outcome: "pending" };
  }

  const resolution = resolveMorningReflection(myChoice, partnerChoice);

  if (resolution.matched && resolution.category) {
    const matchedRecord: MorningReflectionRecord = {
      ...existing,
      myChoice,
      partnerChoice,
      status: "matched",
      resolvedAt: now,
    };
    records[pactId] = matchedRecord;
    saveMorningReflections(records);

    const newMember: CircleMember = {
      partnerId,
      partnerCodename: options?.partnerCodename || "Compañero",
      avatarUrl: options?.avatarUrl,
      category: resolution.category,
      addedAt: now,
      pactId,
    };
    addMemberToCircle(newMember);

    return {
      record: matchedRecord,
      outcome: "matched",
      circleMember: newMember,
    };
  }

  // Purga silenciosa
  const purgedRecord: MorningReflectionRecord = {
    ...existing,
    myChoice,
    partnerChoice,
    status: "silent_purged",
    resolvedAt: now,
  };
  records[pactId] = purgedRecord;
  saveMorningReflections(records);

  return {
    record: purgedRecord,
    outcome: "silent_purged",
  };
}

/**
 * Identifica los IDs de hilos que han caducado para purga automática
 */
export function identifyExpiredThreads(
  allMessages: Record<string, ChatMessage[]>,
  pacts: Record<string, EncounterPact>,
  circleMemberIds: Set<string>,
  now = Date.now()
): string[] {
  const expiredIds: string[] = [];

  const pactPartnerIds = new Set<string>();
  Object.values(pacts).forEach((p) => {
    if (p.partyA?.userId) pactPartnerIds.add(p.partyA.userId);
    if (p.partyB?.userId) pactPartnerIds.add(p.partyB.userId);
  });

  Object.entries(allMessages).forEach(([partnerId, msgs]) => {
    if (partnerId === "me" || partnerId === "system") return;
    if (circleMemberIds.has(partnerId)) return;
    if (pactPartnerIds.has(partnerId)) return;

    if (!msgs || msgs.length === 0) return;

    const status = calculateThreadStatus(partnerId, msgs, {
      hasPact: false,
      isCircleMember: false,
      now,
    });

    if (status.isExpired) {
      expiredIds.push(partnerId);
    }
  });

  return expiredIds;
}
