"use client";

import {
  doc,
  setDoc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  Unsubscribe,
} from "firebase/firestore";
import { db } from "./config";
import { sanitizeForFirestore } from "./firestoreSanitizer";
import { MyProfileState } from "@/context/VesselContext";
import {
  UserAlbum,
  BodyState,
  UserSubscriptionTier,
  AppSettings,
  UserBoundarySetting,
  ProfileDossier,
  DiaryEntry,
  DoxyPepTracker,
  PrepControlState,
  KinkMatrixMap,
  AmbientSoundVibeType,
  HostCardInfo,
  ExitProtocol,
} from "@/types/vessel";

const USERS_COLLECTION = "vessel_users";

export interface FullUserDataPayload {
  profile?: Partial<MyProfileState>;
  albums?: UserAlbum[];
  bodyState?: BodyState;
  userPlan?: UserSubscriptionTier;
  isUnlimited?: boolean;
  respectScore?: number;
  isAntiGhost?: boolean;
  appSettings?: Partial<AppSettings>;
  boundaries?: Record<string, UserBoundarySetting>;
  dossiers?: Record<string, ProfileDossier>;
  diaryEntries?: DiaryEntry[];
  doxyPepTrackers?: DoxyPepTracker[];
  prepControl?: PrepControlState;
  kinkMatrix?: KinkMatrixMap;
  ambientVibe?: AmbientSoundVibeType;
  hostCard?: HostCardInfo;
  exitProtocol?: ExitProtocol;
  favoriteProfileIds?: string[];
}

function stripProtectedUserFields(payload: FullUserDataPayload): FullUserDataPayload {
  const safePayload: FullUserDataPayload = { ...payload };
  delete safePayload.userPlan;
  delete safePayload.isUnlimited;
  delete safePayload.respectScore;
  return safePayload;
}

/**
 * Escucha en tiempo real todos los datos del usuario en un solo documento atómico
 */
export const subscribeToFullUserData = (
  uid: string,
  initialFallback: FullUserDataPayload,
  onUpdate: (data: FullUserDataPayload) => void
): Unsubscribe => {
  if (!uid || uid === "local-user" || !db || (!("app" in db) && !("type" in db))) {
    return () => {};
  }
  const userRef = doc(db, USERS_COLLECTION, uid);

  return onSnapshot(
    userRef,
    async (docSnap) => {
      if (docSnap.exists()) {
        const cloudData = docSnap.data();
        onUpdate({
          profile: cloudData.profile,
          albums: cloudData.albums,
          bodyState: cloudData.bodyState,
          userPlan: cloudData.userPlan,
          isUnlimited: cloudData.isUnlimited,
          respectScore: cloudData.respectScore,
          isAntiGhost: cloudData.isAntiGhost,
          appSettings: cloudData.appSettings,
          boundaries: cloudData.boundaries,
          dossiers: cloudData.dossiers,
          diaryEntries: cloudData.diaryEntries,
          doxyPepTrackers: cloudData.doxyPepTrackers,
          prepControl: cloudData.prepControl,
          kinkMatrix: cloudData.kinkMatrix,
          ambientVibe: cloudData.ambientVibe,
          hostCard: cloudData.hostCard,
          exitProtocol: cloudData.exitProtocol,
          favoriteProfileIds: cloudData.favoriteProfileIds,
        });
      } else {
        // Primera vez que se conecta este UID: sembramos sus datos en Firestore
        try {
          const sanitizedPayload = sanitizeForFirestore(
            stripProtectedUserFields(initialFallback)
          );
          await setDoc(
            userRef,
            {
              ...sanitizedPayload,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );
        } catch (err) {
          console.warn("No se pudo sembrar documento inicial de usuario en Firestore:", err);
        }
      }
    },
    (error) => {
      console.warn("Error en suscripción de datos de usuario en Firestore:", error);
    }
  );
};

/**
 * Guarda o actualiza los datos del usuario de forma atómica en Firestore
 */
export const saveFullUserDataToCloud = async (
  uid: string,
  payload: FullUserDataPayload
): Promise<boolean> => {
  if (!uid || uid === "local-user" || !db || (!("app" in db) && !("type" in db))) {
    return false;
  }

  try {
    const userRef = doc(db, USERS_COLLECTION, uid);
    const sanitizedPayload = sanitizeForFirestore(stripProtectedUserFields(payload));
    await setDoc(
      userRef,
      {
        ...sanitizedPayload,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  } catch (error) {
    console.error("Error guardando datos de usuario en Firestore:", error);
    return false;
  }
};
