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
} from "@/types/vessel";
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
        id: "demo-msg-mateo-6",
        senderId: DEMO_PARTNER_IDS.MATEO,
        text: "¡Dale! Ya acepté el Pacto con el PIN 7492. Nos vemos en Honduras y Thames y subimos ⚡",
        timestamp: "22:00",
        isRead: false,
        deliveryStatus: "delivered",
        isSecureWaypoint: true,
        waypointData: {
          id: "wp-mateo-1",
          senderId: DEMO_PARTNER_IDS.MATEO,
          senderCodename: "MATEO_PALERMO",
          receiverId: "my_profile_user",
          phase1PublicCorner: "Honduras y Thames (Palermo Soho)",
          phase2ExactAddress: "Honduras 4820, Piso 3 Depto B",
          phase2AccessNotes: "Timbre 3B, ascensor al fondo.",
          isPhase2Unlocked: true,
          isCancelled: false,
          createdAt: new Date().toISOString(),
        },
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
        text: "Foto privada compartida",
        mediaUrl:
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
        mediaAttachment: {
          url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
          mediaType: "photo",
          mode: "view_once",
        },
        timestamp: "Ayer 19:30",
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
      returned: false, // Nuevo toque entrante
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
  return {
    [DEMO_PARTNER_IDS.KLAUS]: 2,
    [DEMO_PARTNER_IDS.VALENTIN]: 1,
    [DEMO_PARTNER_IDS.MATEO]: 3,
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
        amenities: ["Ducha lista", "Toallas limpias", "Terraza", "Aire Acondicionado"],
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

  // 7. Doxy-PEP
  saveToStorage(STORAGE_KEYS.DOXYPEP_TRACKERS, getDemoLinkedDoxyPepTrackers());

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

  const demoProfileIdSet = new Set(Object.values(DEMO_PARTNER_IDS));

  // 1. Limpiar chats con perfiles demo
  const currentChats =
    loadFromStorage<Record<string, ChatMessage[]>>(STORAGE_KEYS.CHAT_MESSAGES, {}) || {};
  const cleanedChats: Record<string, ChatMessage[]> = {};
  Object.entries(currentChats).forEach(([k, v]) => {
    if (!demoProfileIdSet.has(k as any) && !k.startsWith("vessel-")) {
      cleanedChats[k] = v;
    }
  });
  saveToStorage(STORAGE_KEYS.CHAT_MESSAGES, cleanedChats);

  // 2. Limpiar agenda demo
  const currentDiary = loadFromStorage<DiaryEntry[]>(STORAGE_KEYS.DIARY, []) || [];
  const cleanedDiary = currentDiary.filter(
    (e) => !e.id.startsWith("diary-demo-") && !demoProfileIdSet.has(e.person.profileId as any)
  );
  saveToStorage(STORAGE_KEYS.DIARY, cleanedDiary);

  // 3. Limpiar dossiers demo
  const currentDossiers =
    loadFromStorage<Record<string, ProfileDossier>>(STORAGE_KEYS.DOSSIERS, {}) || {};
  const cleanedDossiers: Record<string, ProfileDossier> = {};
  Object.entries(currentDossiers).forEach(([k, v]) => {
    if (!demoProfileIdSet.has(k as any) && !k.startsWith("vessel-")) {
      cleanedDossiers[k] = v;
    }
  });
  saveToStorage(STORAGE_KEYS.DOSSIERS, cleanedDossiers);

  // 4. Limpiar toques demo
  const currentPulses =
    loadFromStorage<ReceivedPulse[]>(STORAGE_KEYS.RECEIVED_PULSES, []) || [];
  const cleanedPulses = currentPulses.filter(
    (p) => !p.id.startsWith("pulse-demo-") && !demoProfileIdSet.has(p.fromProfileId as any)
  );
  saveToStorage(STORAGE_KEYS.RECEIVED_PULSES, cleanedPulses);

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

  // 7. Limpiar trackers demo
  const currentTrackers =
    loadFromStorage<DoxyPepTracker[]>(STORAGE_KEYS.DOXYPEP_TRACKERS, []) || [];
  const cleanedTrackers = currentTrackers.filter((t) => !t.id.startsWith("doxy-demo-"));
  saveToStorage(STORAGE_KEYS.DOXYPEP_TRACKERS, cleanedTrackers);

  // Notificar actualización reactiva
  try {
    window.dispatchEvent(new CustomEvent(DEMO_SYNC_EVENT));
  } catch {
    // Ignorar si falla el evento
  }
};
