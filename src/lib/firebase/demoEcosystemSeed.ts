/**
 * VESSEL // Generador de Ecosistema Demo Completo (Seed Data Generator)
 *
 * Provee datos de demostración realistas y enriquecidos para toda la aplicación:
 * - Chats (conversaciones con audios, fotos, notas privadas y esquinas acordadas)
 * - Agenda Íntima (citas programadas, historial de encuentros, métricas y calificaciones)
 * - Dossiers Tácticos (apodos personalizados, banderas verdes/rojas, notas privadas)
 * - Toques (señales entrantes, correspondidas / Onda Mutua 🔥)
 * - El Pacto Táctico (pactos bilaterales acordados, PIN de encuentro, waypoints)
 * - Noche Viva (planes espontáneos con asistentes de perfiles demo)
 * - Salud Sexual Preventiva (recordatorio Doxy-PEP a 72hs y control de PrEP a 90 días)
 *
 * Todos los datos están 100% vinculados con los 110 perfiles del catálogo mock (MOCK_PROFILES).
 */

import {
  ChatMessage,
  DiaryEntry,
  ProfileDossier,
  ReceivedPulse,
  EncounterPact,
  UserSpontaneousPlan,
  DoxyPepTracker,
  ProfileViewEvent,
  UserAlbum,
  VaultAuditEntry,
  VesselGroup,
  GroupMessage,
  EncounterTestimonial,
  UserBoundarySetting,
  PrepControlState,
} from "@/types/vessel";
import type { ModerationReport } from "@/types/admin";
import {
  STORAGE_KEYS,
  saveToStorage,
  loadFromStorage,
} from "@/lib/storage/localStorageSync";
import { getLocalTodayIso, getLocalDaysOffsetIso } from "@/lib/calendar/dateLocale";

export const DEMO_SYNC_EVENT = "vessel:demo-sync";

// IDs representativos del catálogo oficial MOCK_PROFILES
export const DEMO_PARTNER_IDS = {
  KLAUS: "vessel-01",
  VALENTIN: "vessel-02",
  MATEO: "vessel-03",
  NICO: "vessel-04",
  JONATHAN: "vessel-05",
  LUCAS: "vessel-06",
  EMC: "vessel-07",
} as const;

/**
 * 1. CHATS DE DEMOSTRACIÓN (Conversaciones con lenguaje y dinámica rioplatense real)
 */
export const getDemoLinkedChats = (): Record<string, ChatMessage[]> => {
  const twoHoursAheadIso = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
  const twentyFourHoursAheadIso = new Date(
    Date.now() + 24 * 60 * 60 * 1000
  ).toISOString();

  return {
    [DEMO_PARTNER_IDS.MATEO]: [
      {
        id: "demo-msg-mateo-1",
        senderId: DEMO_PARTNER_IDS.MATEO,
        text: "Hola che! Vi tu perfil en el Radar, tremenda onda. Estás por Palermo?",
        timestamp: "21:40",
        isRead: true,
        deliveryStatus: "read",
      },
      {
        id: "demo-msg-mateo-2",
        senderId: "me",
        text: "Hola Mateo! Sí, estoy a unas 6 cuadras, cerca de Plaza Serrano. Vos tenés lugar?",
        timestamp: "21:45",
        isRead: true,
        deliveryStatus: "read",
      },
      {
        id: "demo-msg-mateo-3",
        senderId: DEMO_PARTNER_IDS.MATEO,
        text: "De una, vivo solo en un PH con terraza acá a la vuelta. Ducha impecable y unas birras frías si te va.",
        timestamp: "21:48",
        isRead: true,
        deliveryStatus: "read",
      },
      {
        id: "demo-msg-mateo-photo-normal",
        senderId: DEMO_PARTNER_IDS.MATEO,
        text: "Foto normal en chat",
        mediaUrl:
          "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&auto=format&fit=crop&q=80",
        mediaAttachment: {
          url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&auto=format&fit=crop&q=80",
          mediaType: "photo",
          mode: "permanent",
          caption: "Recién saliendo de la ducha, terraza lista",
        },
        timestamp: "21:50",
        isRead: true,
        deliveryStatus: "read",
      },
      {
        id: "demo-msg-mateo-4",
        senderId: DEMO_PARTNER_IDS.MATEO,
        text: "Audio (8s)",
        isVoiceMessage: true,
        voiceData: {
          audioUrl:
            "data:audio/webm;base64,GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQRChYECGFOAZwE=",
          durationSeconds: 8,
          waveform: [20, 45, 60, 85, 90, 70, 50, 65, 40, 20],
        },
        timestamp: "21:52",
        isRead: true,
        deliveryStatus: "read",
      },
      {
        id: "demo-msg-mateo-5",
        senderId: "me",
        text: "De diez, me copa mucho. Te parece si coordinamos con el Pacto y paso en un rato?",
        timestamp: "21:55",
        isRead: true,
        deliveryStatus: "read",
      },
      {
        id: "demo-msg-mateo-sent-photo",
        senderId: "me",
        text: "Foto enviada (normal)",
        mediaUrl:
          "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&auto=format&fit=crop&q=80",
        mediaAttachment: {
          url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&auto=format&fit=crop&q=80",
          mediaType: "photo",
          mode: "permanent",
          caption: "Saliendo para allá",
        },
        timestamp: "21:57",
        isRead: true,
        deliveryStatus: "read",
      },
      {
        id: "demo-msg-mateo-sent-ephemeral",
        senderId: "me",
        text: "Foto efímera enviada",
        isBurnOnView: true,
        mediaUrl:
          "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=800&auto=format&fit=crop&q=80",
        mediaAttachment: {
          url: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=800&auto=format&fit=crop&q=80",
          mediaType: "photo",
          mode: "view_once",
          caption: "Vista única antes de salir",
        },
        timestamp: "21:58",
        isRead: true,
        deliveryStatus: "read",
      },
      {
        id: "demo-msg-mateo-6",
        senderId: DEMO_PARTNER_IDS.MATEO,
        text: "¡Dale! Ya acepté el Pacto con el PIN 7492. Nos vemos en Honduras y Thames y subimos ⚡",
        timestamp: "22:00",
        isRead: false,
        deliveryStatus: "delivered",
      },
    ],
    [DEMO_PARTNER_IDS.KLAUS]: [
      {
        id: "demo-msg-klaus-1",
        senderId: DEMO_PARTNER_IDS.KLAUS,
        text: "Tremenda la química de anoche en Saavedra. La pasé de diez.",
        timestamp: "Ayer 23:40",
        isRead: true,
        deliveryStatus: "read",
      },
      {
        id: "demo-msg-klaus-2",
        senderId: "me",
        text: "Totalmente! Todo de primera, respetamos los límites y fluyó genial. Me alegro que coincidamos en el Círculo.",
        timestamp: "Ayer 23:45",
        isRead: true,
        deliveryStatus: "read",
      },
      {
        id: "demo-msg-klaus-private-album",
        senderId: DEMO_PARTNER_IDS.KLAUS,
        text: "Te abrí llave de 24h a mi bóveda privada",
        mediaUrl:
          "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800&auto=format&fit=crop&q=80",
        mediaAttachment: {
          url: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800&auto=format&fit=crop&q=80",
          mediaType: "photo",
          mode: "permanent",
          sharedAlbumId: "demo-vault-klaus-1",
          albumTitle: "Bóveda Saavedra · Noche",
          albumPhotoCount: 4,
          albumPrivacy: "private",
          albumAccessExpiresAt: twentyFourHoursAheadIso,
          albumPhotosPreview: [
            "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800&auto=format&fit=crop&q=80",
            "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&auto=format&fit=crop&q=80",
            "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&auto=format&fit=crop&q=80",
            "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=800&auto=format&fit=crop&q=80",
          ],
          caption: "Acceso temporal por 24hs con sello DRM",
        },
        timestamp: "Hoy 10:10",
        isRead: true,
        deliveryStatus: "read",
      },
      {
        id: "demo-msg-klaus-public-album",
        senderId: DEMO_PARTNER_IDS.KLAUS,
        text: "Álbum público compartido",
        mediaUrl:
          "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&auto=format&fit=crop&q=80",
        mediaAttachment: {
          url: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&auto=format&fit=crop&q=80",
          mediaType: "photo",
          mode: "permanent",
          sharedAlbumId: "demo-public-klaus-1",
          albumTitle: "Fotos de viaje · Patagonia",
          albumPhotoCount: 3,
          albumPrivacy: "public",
          albumPhotosPreview: [
            "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&auto=format&fit=crop&q=80",
            "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&auto=format&fit=crop&q=80",
            "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80",
          ],
        },
        timestamp: "Hoy 10:12",
        isRead: true,
        deliveryStatus: "read",
      },
      {
        id: "demo-msg-klaus-3",
        senderId: DEMO_PARTNER_IDS.KLAUS,
        text: "De una, quedamos en contacto directo por acá. Cuando pinte repetir me pegás un toque ⚡",
        timestamp: "Hoy 10:15",
        isRead: true,
        deliveryStatus: "read",
      },
    ],
    [DEMO_PARTNER_IDS.VALENTIN]: [
      {
        id: "demo-msg-valen-1",
        senderId: DEMO_PARTNER_IDS.VALENTIN,
        text: "Qué hacés! Vi que compartimos morbos en común (masajes, relax y cuero) 👀",
        timestamp: "Ayer 19:20",
        isRead: true,
        deliveryStatus: "read",
      },
      {
        id: "demo-msg-valen-2",
        senderId: "me",
        text: "Hola Valen! Sí, tal cual, cero careta y con la mejor.",
        timestamp: "Ayer 19:25",
        isRead: true,
        deliveryStatus: "read",
      },
      {
        id: "demo-msg-valen-3",
        senderId: DEMO_PARTNER_IDS.VALENTIN,
        text: "Foto efímera · 1 sola vista",
        isBurnOnView: true,
        mediaUrl:
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&auto=format&fit=crop&q=80",
        mediaAttachment: {
          url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&auto=format&fit=crop&q=80",
          mediaType: "photo",
          mode: "view_once",
          caption: "Solo 15 segundos y se borra",
        },
        timestamp: "Ayer 19:30",
        isRead: true,
        deliveryStatus: "read",
      },
      {
        id: "demo-msg-valen-blur",
        senderId: DEMO_PARTNER_IDS.VALENTIN,
        text: "Foto con modo discreción (blur)",
        mediaUrl:
          "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=800&auto=format&fit=crop&q=80",
        mediaAttachment: {
          url: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=800&auto=format&fit=crop&q=80",
          mediaType: "photo",
          mode: "privacy_blur",
          caption: "Tocá para revelar sin desenfoque",
        },
        timestamp: "Ayer 19:31",
        isRead: true,
        deliveryStatus: "read",
      },
      {
        id: "demo-msg-valen-4",
        senderId: DEMO_PARTNER_IDS.VALENTIN,
        text: "Te pasé una foto reciente. Me puedo mover a tu depto si tenés lugar hoy.",
        timestamp: "Ayer 19:32",
        isRead: true,
        deliveryStatus: "read",
      },
    ],
    [DEMO_PARTNER_IDS.NICO]: [
      {
        id: "demo-msg-nico-1",
        senderId: DEMO_PARTNER_IDS.NICO,
        text: "Buenas! Estoy activo ahora por Belgrano hasta las 20hs. Si estás libre podemos hacer algo rápido y sin vueltas.",
        timestamp: "18:45",
        isRead: false,
        deliveryStatus: "delivered",
      },
      {
        id: "demo-msg-nico-timed",
        senderId: DEMO_PARTNER_IDS.NICO,
        text: "Foto temporal · vence en 2h",
        mediaUrl:
          "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=800&auto=format&fit=crop&q=80",
        mediaAttachment: {
          url: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=800&auto=format&fit=crop&q=80",
          mediaType: "photo",
          mode: "timed_expiry",
          expiresInMinutes: 120,
          expiresAt: twoHoursAheadIso,
          caption: "Disponible por 2 horas",
        },
        timestamp: "18:52",
        isRead: false,
        deliveryStatus: "delivered",
      },
      {
        id: "demo-msg-nico-revoked-album",
        senderId: DEMO_PARTNER_IDS.NICO,
        text: "Bóveda privada pausada",
        isRevoked: true,
        revokedAt: "Hoy 19:05",
        mediaUrl:
          "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&auto=format&fit=crop&q=80",
        mediaAttachment: {
          url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&auto=format&fit=crop&q=80",
          mediaType: "photo",
          mode: "permanent",
          sharedAlbumId: "demo-vault-nico-revoked",
          albumTitle: "Bóveda Belgrano",
          albumPhotoCount: 3,
          albumPrivacy: "private",
          isRevoked: true,
          revokedAt: "Hoy 19:05",
        },
        timestamp: "18:55",
        isRead: false,
        deliveryStatus: "delivered",
      },
      {
        id: "demo-msg-nico-ephemeral-text",
        senderId: DEMO_PARTNER_IDS.NICO,
        text: "Timbre 4B, avisame cuando estés en la esquina",
        isBurnOnView: true,
        burnDurationSeconds: 15,
        timestamp: "19:08",
        isRead: false,
        deliveryStatus: "delivered",
      },
    ],
    [DEMO_PARTNER_IDS.JONATHAN]: [
      {
        id: "demo-msg-jona-1",
        senderId: DEMO_PARTNER_IDS.JONATHAN,
        text: "Eyy pegamos onda por el Radar! Qué hacés por esta zona?",
        timestamp: "16:10",
        isRead: true,
        deliveryStatus: "read",
      },
      {
        id: "demo-msg-jona-2",
        senderId: "me",
        text: "Hola Jona! Recién salgo del gimnasio en Caballito, descansando un rato.",
        timestamp: "16:15",
        isRead: true,
        deliveryStatus: "read",
      },
      {
        id: "demo-msg-jona-sent-vault",
        senderId: "me",
        text: "Compartiste tu bóveda privada",
        mediaUrl:
          "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&auto=format&fit=crop&q=80",
        mediaAttachment: {
          url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&auto=format&fit=crop&q=80",
          mediaType: "photo",
          mode: "permanent",
          sharedAlbumId: "demo-vault-me-1",
          albumTitle: "Mi Bóveda Privada",
          albumPhotoCount: 3,
          albumPrivacy: "private",
          albumPhotosPreview: [
            "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&auto=format&fit=crop&q=80",
            "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&auto=format&fit=crop&q=80",
            "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800&auto=format&fit=crop&q=80",
          ],
        },
        timestamp: "16:18",
        isRead: true,
        deliveryStatus: "read",
      },
    ],
    [DEMO_PARTNER_IDS.EMC]: [
      {
        id: "demo-msg-emc-1",
        senderId: DEMO_PARTNER_IDS.EMC,
        text: "Buenas! Cómo va tu tarde?",
        timestamp: "15:10",
        isRead: true,
        deliveryStatus: "read",
      },
      {
        id: "demo-msg-emc-kind-exit",
        senderId: DEMO_PARTNER_IDS.EMC,
        text: "Hoy estoy a mil y prefiero cerrar acá con la mejor onda. Éxitos en el Radar!",
        isKindClosure: true,
        timestamp: "15:22",
        isRead: true,
        deliveryStatus: "read",
      },
    ],
  };
};

/**
 * 2. AGENDA DE ENCUENTROS & HISTORIAL ÍNTIMO (Vinculada a Klaus, Valentín y Mateo)
 */
export const getDemoLinkedDiaryEntries = (): DiaryEntry[] => {
  return [
    {
      id: "diary-demo-upcoming-1",
      person: {
        profileId: DEMO_PARTNER_IDS.MATEO,
        codename: "MATEO_PALERMO",
        avatarUrl:
          "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400",
        age: 28,
        role: "Versatile",
        yoSoy: "Musculoso / Gym",
      },
      date: getLocalTodayIso(),
      time: "22:30",
      isUpcoming: true,
      location: {
        name: "PH Palermo Soho",
        category: "their_place",
        address: "Honduras 4820",
      },
      encounterType: "intense_carnal",
      privateNotes:
        "Previa con gin en la terraza, escuchar techno suave. Pacto táctico con PIN 7492 acordado.",
      tags: ["Química Brutal", "Pacto Acordado", "Lugar Propio", "Terraza"],
      healthRoutineReminder: {
        enabled: true,
        dueDate: getLocalDaysOffsetIso(90),
        testType: "prep_screening",
        isResolved: false,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "diary-demo-upcoming-2",
      person: {
        profileId: DEMO_PARTNER_IDS.VALENTIN,
        codename: "VALENTIN_RECOLETA",
        avatarUrl:
          "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400",
        age: 26,
        role: "Bottom",
        yoSoy: "Discreto / Perfil bajo",
      },
      date: getLocalDaysOffsetIso(1),
      time: "21:00",
      isUpcoming: true,
      location: {
        name: "Café & Copa Recoleta",
        category: "other",
        address: "Junín y Vicente López",
      },
      encounterType: "casual",
      privateNotes:
        "Tomar algo tranqui cerca de plaza Francia y ver si subimos después.",
      tags: ["Previa", "Buena Vibra", "Masajes"],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "diary-demo-upcoming-3",
      person: {
        profileId: DEMO_PARTNER_IDS.JONATHAN,
        codename: "JONATHAN",
        avatarUrl:
          "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400",
        age: 27,
        role: "Top",
        yoSoy: "Atlético / Deportista",
      },
      date: getLocalDaysOffsetIso(2),
      time: "23:00",
      isUpcoming: true,
      location: {
        name: "Mi Lugar",
        category: "my_place",
        address: "Mi depto",
      },
      encounterType: "kink_leather",
      privateNotes:
        "Post entreno en casa, música chill y cero vueltas.",
      tags: ["Deportista", "Directo", "Sin Vueltas"],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "diary-demo-past-1",
      person: {
        profileId: DEMO_PARTNER_IDS.KLAUS,
        codename: "KLAUS_030",
        avatarUrl:
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
        age: 29,
        role: "Top",
        yoSoy: "Leather / Arnés",
      },
      date: getLocalDaysOffsetIso(-2),
      time: "23:45",
      isUpcoming: false,
      location: {
        name: "Depto Saavedra",
        category: "their_place",
        address: "Cerca de Parque Saavedra",
      },
      encounterType: "intense_carnal",
      satisfaction: {
        expectationsRating: 5,
        chemistryLevel: 5,
        boundariesRespect: 5,
        overallScore: 5,
        wouldRepeat: "yes",
      },
      privateNotes:
        "Excelente host, depto silencioso y súper limpio. Respetó todos los límites y la pasamos genial.",
      tags: ["Química Brutal", "Puntual", "Lugar Impecable", "Cero Careta"],
      healthRoutineReminder: {
        enabled: true,
        dueDate: getLocalDaysOffsetIso(88),
        testType: "prep_screening",
        isResolved: false,
      },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    },
    {
      id: "diary-demo-past-2",
      person: {
        profileId: DEMO_PARTNER_IDS.VALENTIN,
        codename: "VALENTIN_RECOLETA",
        avatarUrl:
          "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400",
        age: 26,
        role: "Bottom",
        yoSoy: "Discreto / Perfil bajo",
      },
      date: getLocalDaysOffsetIso(-5),
      time: "01:15",
      isUpcoming: false,
      location: {
        name: "Mi Lugar",
        category: "my_place",
        address: "Mi depto",
      },
      encounterType: "casual",
      satisfaction: {
        expectationsRating: 4,
        chemistryLevel: 4,
        boundariesRespect: 5,
        overallScore: 4,
        wouldRepeat: "yes",
      },
      privateNotes:
        "Súper educado y respetuoso. Vino con muy buena onda, masajes relajantes y perfume riquísimo.",
      tags: ["Masajes", "Tranqui", "Buena Conversación"],
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 120).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 120).toISOString(),
    },
    {
      id: "diary-demo-past-3",
      person: {
        profileId: DEMO_PARTNER_IDS.NICO,
        codename: "NICO_BELGRANO",
        avatarUrl:
          "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=400",
        age: 31,
        role: "Vers Top",
        yoSoy: "Oso / Bear",
      },
      date: getLocalDaysOffsetIso(-10),
      time: "20:00",
      isUpcoming: false,
      location: {
        name: "Depto Belgrano",
        category: "their_place",
        address: "Cabildo al 2200",
      },
      encounterType: "casual",
      satisfaction: {
        expectationsRating: 3,
        chemistryLevel: 3,
        boundariesRespect: 5,
        overallScore: 3,
        wouldRepeat: "maybe",
      },
      privateNotes:
        "Encuentro exprés y respetuoso, aunque con poco tiempo para charlar.",
      tags: ["Rápido", "Sin vueltas"],
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 240).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 240).toISOString(),
    },
  ];
};

/**
 * 3. DOSSIERS PRIVADOS (Fichas personales, notas y rankings)
 */
export const getDemoLinkedDossiers = (): Record<string, ProfileDossier> => {
  return {
    [DEMO_PARTNER_IDS.KLAUS]: {
      profileId: DEMO_PARTNER_IDS.KLAUS,
      customAlias: "Klaus Saavedra",
      privateNotes: "Depto cerca de Parque Saavedra. Excelente host, muy prolijo.",
      rating: 5,
      rankingTier: "S",
      chemistryLevel: 5,
      greenFlags: ["Lugar propio", "Puntual", "Buena charla"],
      redFlags: [],
      badges: ["Química Nuclear", "Top Tier"],
      lastEncounterDate: getLocalDaysOffsetIso(-2),
      encounterCount: 1,
      updatedAt: new Date().toISOString(),
    },
    [DEMO_PARTNER_IDS.VALENTIN]: {
      profileId: DEMO_PARTNER_IDS.VALENTIN,
      customAlias: "Valen Recoleta",
      privateNotes: "Se puede mover a domicilio. Perfume rico, masajes 10/10.",
      rating: 4,
      rankingTier: "A",
      chemistryLevel: 4,
      greenFlags: ["Educado", "Discreto", "Viaja"],
      redFlags: [],
      badges: ["Sensual Master"],
      lastEncounterDate: getLocalDaysOffsetIso(-5),
      encounterCount: 1,
      updatedAt: new Date().toISOString(),
    },
    [DEMO_PARTNER_IDS.MATEO]: {
      profileId: DEMO_PARTNER_IDS.MATEO,
      customAlias: "Mateo Palermo",
      privateNotes: "PH con terraza en Palermo Soho. Tiene gin y buena música.",
      rating: 5,
      rankingTier: "S",
      chemistryLevel: 5,
      greenFlags: ["Terraza", "Vive solo", "Buena vibra"],
      redFlags: [],
      badges: ["High Chemistry"],
      updatedAt: new Date().toISOString(),
    },
    [DEMO_PARTNER_IDS.JONATHAN]: {
      profileId: DEMO_PARTNER_IDS.JONATHAN,
      customAlias: "Jonathan Gym",
      privateNotes: "Entrena en Caballito. Buena onda para charlar y salir.",
      rating: 4,
      rankingTier: "B",
      chemistryLevel: 4,
      greenFlags: ["Fit", "Cero drama"],
      redFlags: [],
      updatedAt: new Date().toISOString(),
    },
  };
};

/**
 * 4. TOQUES Y SEÑALES (Pulsos entrantes y Onda Mutua correspondida)
 */
export const getDemoLinkedPulses = (): ReceivedPulse[] => {
  return [
    {
      id: "pulse-demo-mateo",
      fromProfileId: DEMO_PARTNER_IDS.MATEO,
      fromCodename: "MATEO_PALERMO",
      timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
      isRead: true,
      returned: true, // Onda Mutua correspondida 🔥
    },
    {
      id: "pulse-demo-nico",
      fromProfileId: DEMO_PARTNER_IDS.NICO,
      fromCodename: "NICO_BELGRANO",
      timestamp: new Date(Date.now() - 1000 * 60 * 22).toISOString(),
      isRead: true,
      returned: true, // Onda Mutua correspondida 🔥
    },
    {
      id: "pulse-demo-jona",
      fromProfileId: DEMO_PARTNER_IDS.JONATHAN,
      fromCodename: "JONATHAN",
      timestamp: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
      isRead: false,
      returned: false, // Nuevo toque entrante prioritario con nota
      isPriority: true,
      note: "Vi tu perfil por Palermo, ¿pinta algo esta noche?",
    },
    {
      id: "pulse-demo-lucas",
      fromProfileId: DEMO_PARTNER_IDS.LUCAS,
      fromCodename: "LUCAS_CENTRO",
      timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      isRead: false,
      returned: false, // Nuevo toque entrante
    },
  ];
};

export const getDemoLinkedTransmissions = (): Record<string, number> => {
  // Toggle limpio 1-tap por perfil (máximo 1)
  return {
    [DEMO_PARTNER_IDS.KLAUS]: 1,
    [DEMO_PARTNER_IDS.VALENTIN]: 1,
    [DEMO_PARTNER_IDS.MATEO]: 1,
    [DEMO_PARTNER_IDS.NICO]: 1,
    [DEMO_PARTNER_IDS.EMC]: 1,
  };
};

/**
 * 5. EL PACTO TÁCTICO (Pacto bilateral activo con PIN de encuentro)
 */
export const getDemoLinkedPacts = (currentUserId: string): Record<string, EncounterPact> => {
  const now = Date.now();
  return {
    [`pact_${DEMO_PARTNER_IDS.MATEO}`]: {
      id: `pact_${DEMO_PARTNER_IDS.MATEO}`,
      chatId: DEMO_PARTNER_IDS.MATEO,
      whenLabel: "Hoy a la noche",
      placeType: "host_partner",
      publicZone: "Honduras y Thames (Palermo Soho)",
      partyA: {
        userId: currentUserId || "my_profile_user",
        acceptedAt: now - 1000 * 60 * 30,
      },
      partyB: {
        userId: DEMO_PARTNER_IDS.MATEO,
        acceptedAt: now - 1000 * 60 * 25,
      },
      timeWindow: {
        start: now - 1000 * 60 * 20,
        end: now + 1000 * 60 * 60 * 3,
      },
      hostLocation: {
        hostUserId: DEMO_PARTNER_IDS.MATEO,
        type: "private_apt",
        amenities: [],
        addressPhase1: "Honduras y Thames (Palermo Soho)",
        addressPhase2: "Honduras 4820, Piso 3 Depto B",
      },
      resonanceSnapshot: [
        "Consentimiento Explícito",
        "Protección Acordada (PrEP)",
        "Respeto Mutuo",
      ],
      healthPracticesSnapshot: {
        protection: "prep",
        substancesVibe: "alcohol_moderate",
        prepUEqualsU: true,
      },
      exitProtocol: "chill_cuddle",
      status: "accepted",
      safetyCheck: {
        partyACheckedIn: true,
        partyBCheckedIn: true,
      },
      rendezvousPin: "7492",
      safetyWord: "ROJO",
      createdAt: now - 1000 * 60 * 40,
      updatedAt: now - 1000 * 60 * 25,
    },
  };
};

/**
 * 6. NOCHE VIVA (Planes espontáneos organizados por perfiles demo)
 */
export const getDemoLinkedUserPlans = (): UserSpontaneousPlan[] => {
  const now = Date.now();
  return [
    {
      id: "plan_palermo_mateo",
      creatorUserId: DEMO_PARTNER_IDS.MATEO,
      creatorCodename: "MATEO_PALERMO",
      creatorAvatarUrl:
        "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400",
      type: "previa",
      title: "Previa con gin & techno en terraza",
      description:
        "Depto en Palermo Soho con terraza. Buena onda, tragos y charla previa a la fiesta. Entrada con sintonía mutua.",
      zoneNeighborhood: "Palermo Soho",
      capacity: 6,
      joinedUserIds: [DEMO_PARTNER_IDS.MATEO, DEMO_PARTNER_IDS.NICO],
      pendingRequestUserIds: [DEMO_PARTNER_IDS.JONATHAN],
      expiresAt: now + 4 * 60 * 60 * 1000,
      createdAt: now - 30 * 60 * 1000,
      status: "open",
    },
    {
      id: "plan_recoleta_valen",
      creatorUserId: DEMO_PARTNER_IDS.VALENTIN,
      creatorCodename: "VALENTIN_RECOLETA",
      creatorAvatarUrl:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400",
      type: "cruising",
      title: "Caminata nocturna & cruising discreto",
      description:
        "Zona parque y fuentes con poca luz. Cero vueltas, miradas y discreción total.",
      zoneNeighborhood: "Recoleta",
      capacity: 4,
      joinedUserIds: [DEMO_PARTNER_IDS.VALENTIN],
      pendingRequestUserIds: [],
      expiresAt: now + 2 * 60 * 60 * 1000,
      createdAt: now - 15 * 60 * 1000,
      status: "open",
    },
    {
      id: "plan_santelmo_lucas",
      creatorUserId: DEMO_PARTNER_IDS.LUCAS,
      creatorCodename: "LUCAS_CENTRO",
      creatorAvatarUrl:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400",
      type: "after",
      title: "After post-boliche sin censura",
      description:
        "Luces rojas, música progressive y espacio privado para descontrolar tranquilos.",
      zoneNeighborhood: "San Telmo",
      capacity: 5,
      joinedUserIds: [DEMO_PARTNER_IDS.LUCAS, DEMO_PARTNER_IDS.EMC],
      pendingRequestUserIds: [],
      expiresAt: now + 6 * 60 * 60 * 1000,
      createdAt: now - 60 * 60 * 1000,
      status: "open",
    },
  ];
};

/**
 * 7. SALUD SEXUAL PREVENTIVA (Doxy-PEP Tracker activo)
 */
export const getDemoLinkedDoxyPepTrackers = (): DoxyPepTracker[] => {
  return [
    {
      id: "doxy-demo-1",
      partnerCodename: "KLAUS_030",
      encounterDate: getLocalDaysOffsetIso(-2),
      encounterTime: "23:45",
      due24h: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
      due72h: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(),
      taken24h: true,
      taken72h: false,
      isDismissed: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    },
  ];
};

/**
 * 8. QUIÉN TE VIO (Visitas recientes al perfil en /account/views)
 */
export const getDemoLinkedProfileViews = (): ProfileViewEvent[] => {
  const now = Date.now();
  return [
    {
      viewerId: DEMO_PARTNER_IDS.KLAUS,
      viewerCodename: "KLAUS_030",
      viewerAvatarUrl:
        "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400",
      viewerIsFogMode: false,
      distanceMeters: 85,
      viewedAt: new Date(now - 1000 * 60 * 6).toISOString(),
      viewedAtMs: now - 1000 * 60 * 6,
    },
    {
      viewerId: DEMO_PARTNER_IDS.MATEO,
      viewerCodename: "MATEO_PALERMO",
      viewerAvatarUrl:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
      viewerIsFogMode: false,
      distanceMeters: 380,
      viewedAt: new Date(now - 1000 * 60 * 18).toISOString(),
      viewedAtMs: now - 1000 * 60 * 18,
    },
    {
      viewerId: DEMO_PARTNER_IDS.VALENTIN,
      viewerCodename: "VALENTIN_RECOLETA",
      viewerAvatarUrl:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400",
      viewerIsFogMode: true,
      distanceMeters: 620,
      viewedAt: new Date(now - 1000 * 60 * 42).toISOString(),
      viewedAtMs: now - 1000 * 60 * 42,
    },
    {
      viewerId: DEMO_PARTNER_IDS.LUCAS,
      viewerCodename: "LUCAS_CENTRO",
      viewerAvatarUrl:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400",
      viewerIsFogMode: false,
      distanceMeters: 950,
      viewedAt: new Date(now - 1000 * 60 * 75).toISOString(),
      viewedAtMs: now - 1000 * 60 * 75,
    },
  ];
};

/**
 * 9. ÁLBUMES PÚBLICOS Y PRIVADOS + AUDITORÍA EN VIVO (/account/photos)
 */
export const getDemoLinkedAlbums = (): UserAlbum[] => {
  const nowIso = new Date().toISOString();
  return [
    {
      id: "demo-album-public-1",
      title: "Escapadas & Aire Libre",
      description: "Fotos visibles para todos en el radar.",
      privacy: "public",
      coverUrl:
        "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=600&auto=format&fit=crop&q=80",
      photos: [
        {
          id: "demo-alb-pub-photo-1",
          url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&auto=format&fit=crop&q=80",
          createdAt: nowIso,
          caption: "Domingo de sol en la ciudad",
        },
        {
          id: "demo-alb-pub-photo-2",
          url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&auto=format&fit=crop&q=80",
          createdAt: nowIso,
          caption: "Post entreno",
        },
      ],
      createdAt: nowIso,
    },
    {
      id: "demo-album-private-1",
      title: "Noche & Íntimas",
      description: "Álbum privado compartido solo por llave temporal en chat.",
      privacy: "private",
      coverUrl:
        "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=600&auto=format&fit=crop&q=80",
      photos: [
        {
          id: "demo-alb-priv-photo-1",
          url: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=800&auto=format&fit=crop&q=80",
          createdAt: nowIso,
          caption: "Luces bajas",
        },
        {
          id: "demo-alb-priv-photo-2",
          url: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800&auto=format&fit=crop&q=80",
          createdAt: nowIso,
          caption: "Solo con llave",
        },
      ],
      createdAt: nowIso,
      sharedWithProfileIds: [DEMO_PARTNER_IDS.JONATHAN],
    },
  ];
};

export const getDemoLinkedVaultAudits = (
  currentUserId: string
): VaultAuditEntry[] => {
  const now = Date.now();
  const ownerId = currentUserId || "my_profile_user";
  return [
    {
      id: "demo-audit-1",
      ownerId,
      albumId: "demo-album-private-1",
      albumTitle: "Noche & Íntimas",
      viewerId: DEMO_PARTNER_IDS.JONATHAN,
      viewerCodename: "JONATHAN",
      openedAt: new Date(now - 1000 * 60 * 14).toISOString(),
      openedAtMs: now - 1000 * 60 * 14,
      durationSeconds: 32,
    },
    {
      id: "demo-audit-2",
      ownerId,
      albumId: "demo-album-private-1",
      albumTitle: "Noche & Íntimas",
      viewerId: DEMO_PARTNER_IDS.KLAUS,
      viewerCodename: "KLAUS_030",
      openedAt: new Date(now - 1000 * 60 * 55).toISOString(),
      openedAtMs: now - 1000 * 60 * 55,
      durationSeconds: 19,
    },
  ];
};

/**
 * 10. GRUPOS COMUNITARIOS & MENSAJES (/chat?tab=groups)
 */
export const getDemoLinkedGroups = (currentUserId: string): VesselGroup[] => {
  const now = Date.now();
  const effectiveUid = currentUserId || "my_profile_user";
  return [
    {
      id: "grp-demo-palermo-previa",
      name: "Previa Palermo & Birras",
      description:
        "Sala demo activa para probar mensajes, menciones y reportes dentro de grupos.",
      category: "social",
      visibility: "public",
      neighborhood: "Palermo Soho",
      rules: ["Respeto mutuo", "Sin spam comercial"],
      createdBy: DEMO_PARTNER_IDS.MATEO,
      adminIds: [DEMO_PARTNER_IDS.MATEO],
      memberIds: [
        DEMO_PARTNER_IDS.MATEO,
        DEMO_PARTNER_IDS.KLAUS,
        effectiveUid,
      ],
      memberCount: 3,
      createdAt: new Date(now - 1000 * 60 * 60 * 24).toISOString(),
      updatedAt: new Date(now - 1000 * 60 * 12).toISOString(),
      lastMessagePreview: "Nos juntamos 22:30 en Serrano para arrancar tranqui.",
      lastMessageSenderId: DEMO_PARTNER_IDS.MATEO,
      lastMessageSenderName: "MATEO_PALERMO",
      lastMessageAt: new Date(now - 1000 * 60 * 12).toISOString(),
    },
    {
      id: "grp-demo-gym-caba",
      name: "Entreno & Runners CABA",
      description:
        "Grupo público demo disponible para unirse, silenciar o inspeccionar info.",
      category: "fitness",
      visibility: "public",
      neighborhood: "Belgrano / Recoleta",
      rules: ["Buena onda", "Horarios reales"],
      createdBy: DEMO_PARTNER_IDS.KLAUS,
      adminIds: [DEMO_PARTNER_IDS.KLAUS],
      memberIds: [DEMO_PARTNER_IDS.KLAUS, DEMO_PARTNER_IDS.VALENTIN],
      memberCount: 2,
      createdAt: new Date(now - 1000 * 60 * 60 * 36).toISOString(),
      updatedAt: new Date(now - 1000 * 60 * 48).toISOString(),
      lastMessagePreview: "Mañana 19hs trote tranquilo por Lagos.",
      lastMessageSenderId: DEMO_PARTNER_IDS.KLAUS,
      lastMessageSenderName: "KLAUS_030",
      lastMessageAt: new Date(now - 1000 * 60 * 48).toISOString(),
    },
  ];
};

export const getDemoLinkedGroupMessages = (): Record<string, GroupMessage[]> => {
  const now = Date.now();
  return {
    "grp-demo-palermo-previa": [
      {
        id: "gmsg-demo-1",
        groupId: "grp-demo-palermo-previa",
        senderId: DEMO_PARTNER_IDS.KLAUS,
        senderCodename: "KLAUS_030",
        text: "Buenas! Alguien por Palermo hoy a la noche para tomar algo?",
        timestamp: new Date(now - 1000 * 60 * 35).toISOString(),
        createdAt: new Date(now - 1000 * 60 * 35).toISOString(),
      },
      {
        id: "gmsg-demo-2",
        groupId: "grp-demo-palermo-previa",
        senderId: DEMO_PARTNER_IDS.MATEO,
        senderCodename: "MATEO_PALERMO",
        text: "Nos juntamos 22:30 en Serrano para arrancar tranqui.",
        timestamp: new Date(now - 1000 * 60 * 12).toISOString(),
        createdAt: new Date(now - 1000 * 60 * 12).toISOString(),
      },
    ],
    "grp-demo-gym-caba": [
      {
        id: "gmsg-demo-gym-1",
        groupId: "grp-demo-gym-caba",
        senderId: DEMO_PARTNER_IDS.KLAUS,
        senderCodename: "KLAUS_030",
        text: "Mañana 19hs trote tranquilo por Lagos.",
        timestamp: new Date(now - 1000 * 60 * 48).toISOString(),
        createdAt: new Date(now - 1000 * 60 * 48).toISOString(),
      },
    ],
  };
};

/**
 * 11. TESTIMONIOS DE ENCUENTROS (/account/testimonials)
 */
export const getDemoLinkedTestimonials = (): EncounterTestimonial[] => {
  const now = Date.now();
  return [
    {
      id: "testim-demo-pending-1",
      authorId: DEMO_PARTNER_IDS.VALENTIN,
      authorCodename: "VALENTIN_RECOLETA",
      authorAvatar:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400",
      content:
        "Súper respetuoso, puntual y con re buena vibra. Tal cual las fotos y el chat.",
      tags: ["Puntual", "Respetuoso", "Buena vibra"],
      createdAt: new Date(now - 1000 * 60 * 60 * 5).toISOString(),
      rating: 5,
      karmaAwarded: 5,
      validationMethod: "pact_completed",
      status: "pending",
      encounterVerified: true,
    },
    {
      id: "testim-demo-approved-1",
      authorId: DEMO_PARTNER_IDS.KLAUS,
      authorCodename: "KLAUS_030",
      authorAvatar:
        "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400",
      content:
        "Excelente encuentro en Saavedra, códigos súper claros desde el primer minuto.",
      tags: ["Códigos claros", "Repetiría"],
      createdAt: new Date(now - 1000 * 60 * 60 * 40).toISOString(),
      rating: 5,
      karmaAwarded: 5,
      validationMethod: "rendezvous_pin",
      status: "approved",
      encounterVerified: true,
    },
  ];
};

/**
 * 12. REPORTES DE MODERACIÓN PARA PANEL ADMIN (strict allowlist firestore.rules)
 */
export const DEMO_REPORT_IDS = ["rep-demo-1", "rep-demo-2", "rep-demo-3"] as const;

export const getDemoLinkedReports = (
  currentUserId: string
): ModerationReport[] => {
  const now = Date.now();
  const reporterId = currentUserId || "my_profile_user";
  return [
    {
      id: "rep-demo-1",
      reporterId,
      reporterCodename: "VESSEL_OPERATOR",
      reportedUserId: DEMO_PARTNER_IDS.NICO,
      reportedUserCodename: "NICO_BELGRANO",
      reportedUserAvatar:
        "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400",
      reason: "non_consensual_content",
      severity: "critical",
      source: "chat",
      targetType: "user",
      chatSnippet: "Mensaje demo adjunto para revisar evidencia en cola crítica.",
      details:
        "Reporte demo (critico): compartió captura sin consentimiento en chat 1:1.",
      status: "pending",
      createdAt: new Date(now - 1000 * 60 * 12).toISOString(),
      createdAtMs: now - 1000 * 60 * 12,
    },
    {
      id: "rep-demo-2",
      reporterId,
      reporterCodename: "VESSEL_OPERATOR",
      reportedUserId: DEMO_PARTNER_IDS.EMC,
      reportedUserCodename: "EMC_MICROCENTRO",
      reason: "harassment_darkroom",
      severity: "high",
      source: "group_message",
      targetType: "group",
      groupId: "grp-demo-palermo-previa",
      groupName: "Previa Palermo & Birras",
      messageId: "gmsg-demo-1",
      chatSnippet: "Texto de mensaje reportado dentro de sala grupal.",
      details:
        "Reporte demo (alto): insistencia agresiva dentro del grupo comunitario.",
      status: "pending",
      createdAt: new Date(now - 1000 * 60 * 28).toISOString(),
      createdAtMs: now - 1000 * 60 * 28,
    },
    {
      id: "rep-demo-3",
      reporterId,
      reporterCodename: "VESSEL_OPERATOR",
      reportedUserId: DEMO_PARTNER_IDS.LUCAS,
      reportedUserCodename: "LUCAS_CENTRO",
      reportedUserAvatar:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400",
      reason: "catfish_fake_photos",
      severity: "medium",
      source: "profile",
      targetType: "user",
      autoBlocked: true,
      details:
        "Reporte demo (medio): fotos tomadas de otro perfil público con bloqueo preventivo.",
      status: "pending",
      createdAt: new Date(now - 1000 * 60 * 50).toISOString(),
      createdAtMs: now - 1000 * 60 * 50,
    },
  ];
};

/**
 * 13. LÍMITES & SILENCIOS (/chat/:id/boundaries)
 */
export const getDemoLinkedBoundaries = (): Record<string, UserBoundarySetting> => {
  return {
    [DEMO_PARTNER_IDS.EMC]: {
      targetProfileId: DEMO_PARTNER_IDS.EMC,
      protocol: "cooldown",
      chatStatus: "muted",
      publicAlbumsVisible: true,
      privateVaultRevoked: true,
      radarVisibility: "attenuated",
      cooldownUntil: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      reason: "Silenciado temporalmente en datos demo",
      appliedAt: new Date().toISOString(),
    },
  };
};

/**
 * 14. FAVORITOS DEL RADAR
 */
export const getDemoLinkedFavorites = (): string[] => [
  DEMO_PARTNER_IDS.MATEO,
  DEMO_PARTNER_IDS.KLAUS,
];

/**
 * 15. CONTROL DE PrEP ACTIVO (/account/security)
 */
export const getDemoLinkedPrepControl = (): PrepControlState => {
  return {
    regimen: "daily",
    nextCheckupDate: getLocalDaysOffsetIso(30),
    lastCheckupDate: getLocalDaysOffsetIso(-60),
    coverageSource: "Cobertura Demo · Hospital / Obra Social",
    pillsRemaining: 22,
    updatedAt: new Date().toISOString(),
  };
};

/**
 * Aplica de forma inmediata todos los datos del ecosistema demo al almacenamiento local
 * y notifica a los contextos reactivos para actualización en caliente.
 */
export const applyDemoEcosystemToLocalStorage = (currentUserId: string): void => {
  if (typeof window === "undefined") return;

  // 1. Chats
  const currentChats =
    loadFromStorage<Record<string, ChatMessage[]>>(STORAGE_KEYS.CHAT_MESSAGES, {}) || {};
  saveToStorage(STORAGE_KEYS.CHAT_MESSAGES, {
    ...currentChats,
    ...getDemoLinkedChats(),
  });

  // 2. Agenda
  const currentDiary = loadFromStorage<DiaryEntry[]>(STORAGE_KEYS.DIARY, []) || [];
  const nonDemoDiary = currentDiary.filter((e) => !e.id.startsWith("diary-demo-"));
  saveToStorage(STORAGE_KEYS.DIARY, [...getDemoLinkedDiaryEntries(), ...nonDemoDiary]);

  // 3. Dossiers
  const currentDossiers =
    loadFromStorage<Record<string, ProfileDossier>>(STORAGE_KEYS.DOSSIERS, {}) || {};
  saveToStorage(STORAGE_KEYS.DOSSIERS, {
    ...currentDossiers,
    ...getDemoLinkedDossiers(),
  });

  // 4. Toques & Transmisiones
  const currentPulses =
    loadFromStorage<ReceivedPulse[]>(STORAGE_KEYS.RECEIVED_PULSES, []) || [];
  const nonDemoPulses = currentPulses.filter((p) => !p.id.startsWith("pulse-demo-"));
  saveToStorage(STORAGE_KEYS.RECEIVED_PULSES, [
    ...getDemoLinkedPulses(),
    ...nonDemoPulses,
  ]);

  saveToStorage("vessel_transmissions_v1", getDemoLinkedTransmissions());

  // 5. El Pacto
  const currentPacts =
    loadFromStorage<Record<string, EncounterPact>>(STORAGE_KEYS.ENCOUNTER_PACTS, {}) || {};
  saveToStorage(STORAGE_KEYS.ENCOUNTER_PACTS, {
    ...currentPacts,
    ...getDemoLinkedPacts(currentUserId),
  });

  // 6. Noche Viva
  const currentPlans =
    loadFromStorage<UserSpontaneousPlan[]>(STORAGE_KEYS.USER_SPONTANEOUS_PLANS, []) || [];
  const nonDemoPlans = currentPlans.filter(
    (p) => !p.id.startsWith("plan_palermo_mateo") && !p.id.startsWith("plan_recoleta_valen") && !p.id.startsWith("plan_santelmo_lucas")
  );
  saveToStorage(STORAGE_KEYS.USER_SPONTANEOUS_PLANS, [
    ...getDemoLinkedUserPlans(),
    ...nonDemoPlans,
  ]);

  // 7. Doxy-PEP & Control PrEP
  saveToStorage(STORAGE_KEYS.DOXYPEP_TRACKERS, getDemoLinkedDoxyPepTrackers());
  saveToStorage(STORAGE_KEYS.PREP_CONTROL, getDemoLinkedPrepControl());

  // 8. Quién te vio
  const currentViews = loadFromStorage<ProfileViewEvent[]>(STORAGE_KEYS.PROFILE_VIEWS, []) || [];
  const demoViewIds = new Set(getDemoLinkedProfileViews().map((v) => v.viewerId));
  const nonDemoViews = currentViews.filter((v) => !demoViewIds.has(v.viewerId));
  saveToStorage(STORAGE_KEYS.PROFILE_VIEWS, [
    ...getDemoLinkedProfileViews(),
    ...nonDemoViews,
  ]);

  // 9. Álbumes propios & Auditoría de bóvedas
  const currentAlbums = loadFromStorage<UserAlbum[]>(STORAGE_KEYS.ALBUMS, []) || [];
  const nonDemoAlbums = currentAlbums.filter((a) => !a.id.startsWith("demo-album-"));
  saveToStorage(STORAGE_KEYS.ALBUMS, [...getDemoLinkedAlbums(), ...nonDemoAlbums]);

  const currentAudits = loadFromStorage<VaultAuditEntry[]>(STORAGE_KEYS.VAULT_AUDITS, []) || [];
  const nonDemoAudits = currentAudits.filter((a) => !a.id.startsWith("demo-audit-"));
  saveToStorage(STORAGE_KEYS.VAULT_AUDITS, [
    ...getDemoLinkedVaultAudits(currentUserId),
    ...nonDemoAudits,
  ]);

  // 10. Grupos & mensajes grupales
  const currentGroups = loadFromStorage<VesselGroup[]>(STORAGE_KEYS.GROUPS, []) || [];
  const nonDemoGroups = currentGroups.filter((g) => !g.id.startsWith("grp-demo-"));
  saveToStorage(STORAGE_KEYS.GROUPS, [
    ...getDemoLinkedGroups(currentUserId),
    ...nonDemoGroups,
  ]);

  const currentGroupMessages =
    loadFromStorage<Record<string, GroupMessage[]>>(STORAGE_KEYS.GROUP_MESSAGES, {}) || {};
  saveToStorage(STORAGE_KEYS.GROUP_MESSAGES, {
    ...currentGroupMessages,
    ...getDemoLinkedGroupMessages(),
  });

  // 11. Testimonios recibidos
  const currentTestimonials =
    loadFromStorage<EncounterTestimonial[]>(STORAGE_KEYS.MY_TESTIMONIALS, []) || [];
  const nonDemoTestimonials = currentTestimonials.filter(
    (item) => !item.id.startsWith("testim-demo-")
  );
  saveToStorage(STORAGE_KEYS.MY_TESTIMONIALS, [
    ...getDemoLinkedTestimonials(),
    ...nonDemoTestimonials,
  ]);

  // 12. Reportes de moderación (Admin)
  const currentReports =
    loadFromStorage<ModerationReport[]>(STORAGE_KEYS.ADMIN_REPORTS, []) || [];
  const nonDemoReports = currentReports.filter((r) => !r.id.startsWith("rep-demo-"));
  saveToStorage(STORAGE_KEYS.ADMIN_REPORTS, [
    ...getDemoLinkedReports(currentUserId),
    ...nonDemoReports,
  ]);

  // 13. Límites & Favoritos
  const currentBoundaries =
    loadFromStorage<Record<string, UserBoundarySetting>>(STORAGE_KEYS.BOUNDARIES, {}) || {};
  saveToStorage(STORAGE_KEYS.BOUNDARIES, {
    ...currentBoundaries,
    ...getDemoLinkedBoundaries(),
  });

  const currentFavorites = loadFromStorage<string[]>(STORAGE_KEYS.FAVORITES, []) || [];
  const mergedFavorites = Array.from(
    new Set([...getDemoLinkedFavorites(), ...currentFavorites])
  );
  saveToStorage(STORAGE_KEYS.FAVORITES, mergedFavorites);

  // Disparar evento para actualización reactiva en todos los contextos
  try {
    window.dispatchEvent(new CustomEvent(DEMO_SYNC_EVENT));
  } catch {
    // Entornos sin CustomEvent nativo
  }
};

/**
 * Purgado completo y atómico de los datos demo en almacenamiento local
 */
export const purgeDemoEcosystemFromLocalStorage = (): void => {
  if (typeof window === "undefined") return;

  const demoProfileIdSet = new Set<string>(Object.values(DEMO_PARTNER_IDS));

  // 1. Limpiar chats con perfiles demo
  const currentChats =
    loadFromStorage<Record<string, ChatMessage[]>>(STORAGE_KEYS.CHAT_MESSAGES, {}) || {};
  const cleanedChats: Record<string, ChatMessage[]> = {};
  Object.entries(currentChats).forEach(([k, v]) => {
    if (!demoProfileIdSet.has(k) && !k.startsWith("vessel-")) {
      cleanedChats[k] = v;
    }
  });
  saveToStorage(STORAGE_KEYS.CHAT_MESSAGES, cleanedChats);

  // 2. Limpiar agenda demo
  const currentDiary = loadFromStorage<DiaryEntry[]>(STORAGE_KEYS.DIARY, []) || [];
  const cleanedDiary = currentDiary.filter(
    (e) =>
      !e.id.startsWith("diary-demo-") &&
      !(e.person.profileId && demoProfileIdSet.has(e.person.profileId))
  );
  saveToStorage(STORAGE_KEYS.DIARY, cleanedDiary);

  // 3. Limpiar dossiers demo
  const currentDossiers =
    loadFromStorage<Record<string, ProfileDossier>>(STORAGE_KEYS.DOSSIERS, {}) || {};
  const cleanedDossiers: Record<string, ProfileDossier> = {};
  Object.entries(currentDossiers).forEach(([k, v]) => {
    if (!demoProfileIdSet.has(k) && !k.startsWith("vessel-")) {
      cleanedDossiers[k] = v;
    }
  });
  saveToStorage(STORAGE_KEYS.DOSSIERS, cleanedDossiers);

  // 4. Limpiar toques & transmisiones demo
  const currentPulses =
    loadFromStorage<ReceivedPulse[]>(STORAGE_KEYS.RECEIVED_PULSES, []) || [];
  const cleanedPulses = currentPulses.filter(
    (p) => !p.id.startsWith("pulse-demo-") && !demoProfileIdSet.has(p.fromProfileId)
  );
  saveToStorage(STORAGE_KEYS.RECEIVED_PULSES, cleanedPulses);

  const currentTransmissions =
    loadFromStorage<Record<string, number>>("vessel_transmissions_v1", {}) || {};
  const cleanedTransmissions: Record<string, number> = {};
  Object.entries(currentTransmissions).forEach(([k, v]) => {
    if (!demoProfileIdSet.has(k) && !k.startsWith("vessel-")) {
      cleanedTransmissions[k] = v;
    }
  });
  saveToStorage("vessel_transmissions_v1", cleanedTransmissions);

  // 5. Limpiar pactos demo
  const currentPacts =
    loadFromStorage<Record<string, EncounterPact>>(STORAGE_KEYS.ENCOUNTER_PACTS, {}) || {};
  const cleanedPacts: Record<string, EncounterPact> = {};
  Object.entries(currentPacts).forEach(([k, v]) => {
    if (!k.includes("vessel-")) {
      cleanedPacts[k] = v;
    }
  });
  saveToStorage(STORAGE_KEYS.ENCOUNTER_PACTS, cleanedPacts);

  // 6. Limpiar planes demo
  const currentPlans =
    loadFromStorage<UserSpontaneousPlan[]>(STORAGE_KEYS.USER_SPONTANEOUS_PLANS, []) || [];
  const cleanedPlans = currentPlans.filter(
    (p) => !p.id.startsWith("plan_palermo_mateo") && !p.id.startsWith("plan_recoleta_valen") && !p.id.startsWith("plan_santelmo_lucas")
  );
  saveToStorage(STORAGE_KEYS.USER_SPONTANEOUS_PLANS, cleanedPlans);

  // 7. Limpiar trackers demo & PrEP demo
  const currentTrackers =
    loadFromStorage<DoxyPepTracker[]>(STORAGE_KEYS.DOXYPEP_TRACKERS, []) || [];
  const cleanedTrackers = currentTrackers.filter((t) => !t.id.startsWith("doxy-demo-"));
  saveToStorage(STORAGE_KEYS.DOXYPEP_TRACKERS, cleanedTrackers);

  const currentPrep = loadFromStorage<PrepControlState | null>(STORAGE_KEYS.PREP_CONTROL, null);
  if (currentPrep?.coverageSource?.includes("Cobertura Demo")) {
    saveToStorage(STORAGE_KEYS.PREP_CONTROL, null);
  }

  // 8. Limpiar Quién te vio demo
  const currentViews = loadFromStorage<ProfileViewEvent[]>(STORAGE_KEYS.PROFILE_VIEWS, []) || [];
  const cleanedViews = currentViews.filter(
    (v) => !demoProfileIdSet.has(v.viewerId) && !v.viewerId.startsWith("vessel-")
  );
  saveToStorage(STORAGE_KEYS.PROFILE_VIEWS, cleanedViews);

  // 9. Limpiar álbumes y auditoría de bóvedas demo
  const currentAlbums = loadFromStorage<UserAlbum[]>(STORAGE_KEYS.ALBUMS, []) || [];
  saveToStorage(
    STORAGE_KEYS.ALBUMS,
    currentAlbums.filter((a) => !a.id.startsWith("demo-album-"))
  );

  const currentAudits = loadFromStorage<VaultAuditEntry[]>(STORAGE_KEYS.VAULT_AUDITS, []) || [];
  saveToStorage(
    STORAGE_KEYS.VAULT_AUDITS,
    currentAudits.filter((a) => !a.id.startsWith("demo-audit-"))
  );

  // 10. Limpiar grupos y mensajes grupales demo
  const currentGroups = loadFromStorage<VesselGroup[]>(STORAGE_KEYS.GROUPS, []) || [];
  saveToStorage(
    STORAGE_KEYS.GROUPS,
    currentGroups.filter((g) => !g.id.startsWith("grp-demo-"))
  );

  const currentGroupMessages =
    loadFromStorage<Record<string, GroupMessage[]>>(STORAGE_KEYS.GROUP_MESSAGES, {}) || {};
  const cleanedGroupMessages: Record<string, GroupMessage[]> = {};
  Object.entries(currentGroupMessages).forEach(([k, v]) => {
    if (!k.startsWith("grp-demo-")) {
      cleanedGroupMessages[k] = v;
    }
  });
  saveToStorage(STORAGE_KEYS.GROUP_MESSAGES, cleanedGroupMessages);

  // 11. Limpiar testimonios demo
  const currentTestimonials =
    loadFromStorage<EncounterTestimonial[]>(STORAGE_KEYS.MY_TESTIMONIALS, []) || [];
  saveToStorage(
    STORAGE_KEYS.MY_TESTIMONIALS,
    currentTestimonials.filter((t) => !t.id.startsWith("testim-demo-"))
  );

  // 12. Limpiar reportes demo
  const currentReports =
    loadFromStorage<ModerationReport[]>(STORAGE_KEYS.ADMIN_REPORTS, []) || [];
  saveToStorage(
    STORAGE_KEYS.ADMIN_REPORTS,
    currentReports.filter((r) => !r.id.startsWith("rep-demo-"))
  );

  // 13. Limpiar límites & favoritos demo
  const currentBoundaries =
    loadFromStorage<Record<string, UserBoundarySetting>>(STORAGE_KEYS.BOUNDARIES, {}) || {};
  const cleanedBoundaries: Record<string, UserBoundarySetting> = {};
  Object.entries(currentBoundaries).forEach(([k, v]) => {
    if (!demoProfileIdSet.has(k) && !k.startsWith("vessel-")) {
      cleanedBoundaries[k] = v;
    }
  });
  saveToStorage(STORAGE_KEYS.BOUNDARIES, cleanedBoundaries);

  const currentFavorites = loadFromStorage<string[]>(STORAGE_KEYS.FAVORITES, []) || [];
  saveToStorage(
    STORAGE_KEYS.FAVORITES,
    currentFavorites.filter((id) => !demoProfileIdSet.has(id) && !id.startsWith("vessel-"))
  );

  // Notificar actualización reactiva
  try {
    window.dispatchEvent(new CustomEvent(DEMO_SYNC_EVENT));
  } catch {
    // Ignorar si falla el evento
  }
};
