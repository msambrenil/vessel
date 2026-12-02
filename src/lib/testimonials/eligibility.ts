import {
  ChatMessage,
  EncounterPact,
  EncounterRecord,
  EncounterValidationMethod,
} from "@/types/vessel";

export type TestimonialEligibilityReason =
  | "pact_completed"
  | "validated_encounter"
  | "mutual_chat"
  | "locked";

export interface TestimonialEligibilityResult {
  eligible: boolean;
  method: EncounterValidationMethod;
  reason: TestimonialEligibilityReason;
}

export interface CanLeaveTestimonialInput {
  profileId: string;
  currentUserId?: string | null;
  messages?: ChatMessage[];
  pacts?: Record<string, EncounterPact>;
  validatedEncounters?: Record<string, EncounterRecord>;
}

/**
 * Evalúa si el usuario actual puede dejar un testimonio a `profileId`.
 * Regla simplificada §2:
 * - Encuentro validado (`validatedEncounters[profileId]`), O
 * - Pacto concretado (`status === "completed"`), O
 * - Conversación bilateral real (al menos 2 mensajes propios y 2 del contacto).
 * Siempre sujeto a Doble Consentimiento (aprobación del receptor para publicarse).
 */
export function canLeaveTestimonialForUser({
  profileId,
  currentUserId,
  messages = [],
  pacts = {},
  validatedEncounters = {},
}: CanLeaveTestimonialInput): TestimonialEligibilityResult {
  if (!profileId || profileId === currentUserId) {
    return { eligible: false, method: "mutual_chat", reason: "locked" };
  }

  const hasCompletedPact = Object.values(pacts).some(
    (p) =>
      p.status === "completed" &&
      (p.partyA?.userId === profileId ||
        p.partyB?.userId === profileId ||
        p.chatId === profileId ||
        p.chatId.split("_").includes(profileId))
  );

  if (hasCompletedPact) {
    return {
      eligible: true,
      method: "pact_completed",
      reason: "pact_completed",
    };
  }

  if (validatedEncounters[profileId]) {
    return {
      eligible: true,
      method: validatedEncounters[profileId].method || "pact_completed",
      reason: "validated_encounter",
    };
  }

  let myCount = 0;
  let partnerCount = 0;
  for (const m of messages) {
    if (!m || m.senderId === "system") continue;
    if (m.senderId === "me" || (currentUserId && m.senderId === currentUserId)) {
      myCount++;
    } else {
      partnerCount++;
    }
  }

  if (myCount >= 2 && partnerCount >= 2) {
    return {
      eligible: true,
      method: "mutual_chat",
      reason: "mutual_chat",
    };
  }

  return {
    eligible: false,
    method: "mutual_chat",
    reason: "locked",
  };
}
