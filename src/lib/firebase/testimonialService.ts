"use client";

import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  limit,
  serverTimestamp,
  Unsubscribe,
} from "firebase/firestore";
import { db } from "./config";
import { sanitizeForFirestore } from "./firestoreSanitizer";
import { EncounterTestimonial, TestimonialStatus } from "@/types/vessel";

const TESTIMONIALS_COLLECTION = "vessel_testimonials";

const isFirestoreReady = (): boolean =>
  Boolean(db && (typeof db === "object") && ("app" in db || "type" in db));

function mapDocToTestimonial(
  id: string,
  data: Record<string, unknown>
): EncounterTestimonial {
  return {
    id,
    authorId:
      (typeof data.authorUid === "string" && data.authorUid) ||
      (typeof data.authorId === "string" && data.authorId) ||
      "anon",
    authorCodename:
      (typeof data.authorCodename === "string" && data.authorCodename) ||
      "Vessel",
    authorAvatar:
      typeof data.authorAvatar === "string" ? data.authorAvatar : "",
    content: typeof data.content === "string" ? data.content : "",
    tags: Array.isArray(data.tags) ? (data.tags as string[]) : [],
    createdAt:
      (typeof data.createdAt === "string" && data.createdAt) || "Hoy",
    validationMethod:
      (data.validationMethod as EncounterTestimonial["validationMethod"]) ||
      "mutual_chat",
    status: (data.status as TestimonialStatus) || "pending",
    encounterVerified: Boolean(data.encounterVerified),
  };
}

/**
 * Publica un testimonio consensuado en Firestore (siempre inicia en estado pending)
 */
export const submitTestimonialToCloud = async (
  targetProfileId: string,
  testimonial: Omit<EncounterTestimonial, "id">,
  authorUid: string
): Promise<string | null> => {
  if (!authorUid || authorUid === "local-user" || !targetProfileId || !isFirestoreReady()) return null;
  if (authorUid === targetProfileId) return null;

  try {
    const colRef = collection(db, TESTIMONIALS_COLLECTION);
    const docRef = await addDoc(
      colRef,
      sanitizeForFirestore({
        ...testimonial,
        authorUid,
        targetUid: targetProfileId,
        status: "pending",
        createdAtRaw: serverTimestamp(),
      })
    );
    return docRef.id;
  } catch (error) {
    console.warn("Error enviando testimonio a Firestore (modo local):", error);
    return null;
  }
};

/**
 * Escucha en tiempo real los testimonios recibidos por el usuario actual (todos los estados)
 */
export const subscribeToReceivedTestimonials = (
  myUid: string,
  onUpdate: (testimonials: EncounterTestimonial[]) => void
): Unsubscribe => {
  if (!myUid || myUid === "local-user" || !isFirestoreReady()) {
    return () => {};
  }

  const colRef = collection(db, TESTIMONIALS_COLLECTION);
  const q = query(colRef, where("targetUid", "==", myUid), limit(50));

  return onSnapshot(
    q,
    (snapshot) => {
      const testimonials: EncounterTestimonial[] = snapshot.docs.map(
        (docSnap) => mapDocToTestimonial(docSnap.id, docSnap.data())
      );
      onUpdate(testimonials);
    },
    (error) => {
      console.warn("Error escuchando testimonios en Firestore:", error);
    }
  );
};

/**
 * Escucha en tiempo real los testimonios APROBADOS de cualquier perfil visitado
 */
export const subscribeToPublicTestimonialsForProfile = (
  targetProfileId: string,
  onUpdate: (testimonials: EncounterTestimonial[]) => void
): Unsubscribe => {
  if (!targetProfileId || targetProfileId === "local-user" || !isFirestoreReady()) {
    return () => {};
  }

  const colRef = collection(db, TESTIMONIALS_COLLECTION);
  const q = query(
    colRef,
    where("targetUid", "==", targetProfileId),
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const approved = snapshot.docs
        .map((docSnap) => mapDocToTestimonial(docSnap.id, docSnap.data()))
        .filter((t) => t.status === "approved");
      onUpdate(approved);
    },
    (error) => {
      console.warn("Error escuchando testimonios públicos del perfil:", error);
    }
  );
};

/**
 * Actualiza el estado de un testimonio (aprobado, oculto, rechazado)
 */
export const updateTestimonialStatusCloud = async (
  testimonialId: string,
  status: TestimonialStatus
): Promise<boolean> => {
  if (!testimonialId || testimonialId.startsWith("local-") || !isFirestoreReady()) return false;

  try {
    const docRef = doc(db, TESTIMONIALS_COLLECTION, testimonialId);
    await updateDoc(docRef, {
      status,
      updatedAtRaw: serverTimestamp(),
    });
    return true;
  } catch (error) {
    console.warn("Error actualizando estado de testimonio en Firestore:", error);
    return false;
  }
};

/**
 * Elimina un testimonio en Firestore (autor, receptor o admin)
 */
export const deleteTestimonialCloud = async (
  testimonialId: string
): Promise<boolean> => {
  if (!testimonialId || testimonialId.startsWith("local-") || !isFirestoreReady()) return false;

  try {
    const docRef = doc(db, TESTIMONIALS_COLLECTION, testimonialId);
    await deleteDoc(docRef);
    return true;
  } catch (error) {
    console.warn("Error eliminando testimonio en Firestore:", error);
    return false;
  }
};
