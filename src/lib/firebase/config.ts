import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import {
  getAuth,
  initializeAuth,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  browserPopupRedirectResolver,
  Auth,
  signInAnonymously,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import { getFirestore, Firestore } from "firebase/firestore";
import { getStorage, FirebaseStorage } from "firebase/storage";
import { getPublicEnv } from "@/lib/env";

const firebaseConfig = {
  apiKey: getPublicEnv("FIREBASE_API_KEY") || "",
  authDomain: getPublicEnv("FIREBASE_AUTH_DOMAIN") || "",
  projectId: getPublicEnv("FIREBASE_PROJECT_ID") || "",
  storageBucket: getPublicEnv("FIREBASE_STORAGE_BUCKET") || "",
  messagingSenderId: getPublicEnv("FIREBASE_MESSAGING_SENDER_ID") || "",
  appId: getPublicEnv("FIREBASE_APP_ID") || "",
};

// Validación de variables de entorno de seguridad (P0)
if (typeof window !== "undefined" && (!firebaseConfig.apiKey || !firebaseConfig.projectId)) {
  console.warn(
    "[VESSEL Security] Faltan variables de entorno VITE_FIREBASE_* (o NEXT_PUBLIC_FIREBASE_*). Verificá tu archivo .env.local para habilitar sincronización en la nube."
  );
}

// Inicialización Singleton segura de Firebase
export const app: FirebaseApp =
  getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Inicialización de Auth con persistencia local explícita (IndexedDB -> localStorage)
function createPersistentAuth(firebaseApp: FirebaseApp): Auth {
  if (typeof window === "undefined") {
    return getAuth(firebaseApp);
  }
  try {
    return initializeAuth(firebaseApp, {
      persistence: [indexedDBLocalPersistence, browserLocalPersistence],
      popupRedirectResolver: browserPopupRedirectResolver,
    });
  } catch {
    return getAuth(firebaseApp);
  }
}

export const auth: Auth = createPersistentAuth(app);

// Inicialización de Firestore segura para Servidor y Navegador
const targetDbId = getPublicEnv("FIREBASE_DATABASE_ID");
export const db: Firestore = targetDbId ? getFirestore(app, targetDbId) : getFirestore(app);

// Inicialización de Storage
export const storage: FirebaseStorage = getStorage(app);

/**
 * Inicia sesión anónima rápida si el usuario no tiene una sesión activa
 * Garantiza persistencia inmediata sin fricción para el usuario.
 */
export const ensureAnonymousSession = async (): Promise<User | null> => {
  if (typeof window === "undefined") return null;

  return new Promise((resolve) => {
    try {
      const unsubscribe = onAuthStateChanged(
        auth,
        async (user) => {
          unsubscribe();
          if (user) {
            resolve(user);
          } else {
            try {
              const userCredential = await signInAnonymously(auth);
              resolve(userCredential.user);
            } catch (error) {
              console.warn("Autenticación anónima offline/silenciosa:", error);
              resolve(null);
            }
          }
        },
        (error) => {
          console.warn("Observador de autenticación:", error);
          resolve(null);
        }
      );
    } catch (err) {
      console.warn("Excepción en ensureAnonymousSession:", err);
      resolve(null);
    }
  });
};
