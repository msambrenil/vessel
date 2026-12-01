export type GroupCategory =
  | "social"
  | "nightlife"
  | "fitness"
  | "kink"
  | "cruising"
  | "barrio"
  | "wellness";

export type GroupVisibility = "public" | "invite_only";

export interface GroupCategoryMeta {
  id: GroupCategory;
  labelEs: string;
  labelEn: string;
  descriptionEs: string;
  descriptionEn: string;
  iconKey:
    | "beer"
    | "sparkles"
    | "dumbbell"
    | "flame"
    | "compass"
    | "map-pin"
    | "shield-check";
}

export const GROUP_CATEGORIES: GroupCategoryMeta[] = [
  {
    id: "social",
    labelEs: "Social & Birras",
    labelEn: "Social & Drinks",
    descriptionEs: "Previa, bares, charlas y salidas relajadas",
    descriptionEn: "Drinks, bars, chats and relaxed hangouts",
    iconKey: "beer",
  },
  {
    id: "nightlife",
    labelEs: "Noche & Techno",
    labelEn: "Night & Techno",
    descriptionEs: "Afters, clubs, DJs y fiestas nocturnas",
    descriptionEn: "Afters, clubs, DJs and night parties",
    iconKey: "sparkles",
  },
  {
    id: "fitness",
    labelEs: "Gym & Deporte",
    labelEn: "Gym & Fitness",
    descriptionEs: "Entreno, running, natación y partners de gym",
    descriptionEn: "Training, running, swimming and gym partners",
    iconKey: "dumbbell",
  },
  {
    id: "kink",
    labelEs: "Kink & Fetish",
    labelEn: "Kink & Fetish",
    descriptionEs: "Leather, bondage, fetiches y exploración consentida",
    descriptionEn: "Leather, bondage, fetishes and consensual play",
    iconKey: "flame",
  },
  {
    id: "cruising",
    labelEs: "Encuentros",
    labelEn: "Encounters",
    descriptionEs: "Planes directos, tríos y dinámica grupal",
    descriptionEn: "Direct plans, threesomes and group play",
    iconKey: "compass",
  },
  {
    id: "barrio",
    labelEs: "Barrio / Zona",
    labelEn: "Neighborhood",
    descriptionEs: "Gente cercana por zona o corredor urbano",
    descriptionEn: "Nearby people by neighborhood or area",
    iconKey: "map-pin",
  },
  {
    id: "wellness",
    labelEs: "Salud & Comunidad",
    labelEn: "Health & Community",
    descriptionEs: "PrEP, cuidado sexual, apoyo y data útil",
    descriptionEn: "PrEP, sexual health, support and local tips",
    iconKey: "shield-check",
  },
];

export const GROUP_NEARBY_RADIUS_METERS = 2000;
export const GROUP_VERY_NEARBY_RADIUS_METERS = 500;
export const MAX_GROUPS_CREATED_PER_USER = 5;
export const MAX_GROUP_NAME_LENGTH = 50;
export const MAX_GROUP_DESCRIPTION_LENGTH = 240;
export const MAX_GROUP_MESSAGE_LENGTH = 2000;

export interface VesselGroup {
  id: string;
  name: string;
  description: string;
  category: GroupCategory;
  coverImageUrl?: string;
  visibility: GroupVisibility;
  inviteCode?: string;
  neighborhood?: string;
  rules?: string[];
  createdBy: string;
  adminIds: string[];
  memberIds: string[];
  memberCount: number;
  createdAt: string;
  updatedAt: string;
  lastMessagePreview?: string;
  lastMessageSenderId?: string;
  lastMessageSenderName?: string;
  lastMessageAt?: string;
}

export interface GroupMessage {
  id: string;
  groupId: string;
  senderId: string;
  senderCodename: string;
  senderAvatarUrl?: string;
  senderIsFogMode?: boolean;
  text: string;
  timestamp: string;
  createdAt: string;
  isSystemEvent?: boolean;
}

export interface GroupMemberWithProximity {
  id: string;
  codename: string;
  avatarUrl?: string;
  isFogMode?: boolean;
  bodyState?: "open" | "occupied" | "dormant";
  role?: string;
  distanceMeters?: number;
  isNearby: boolean;
  isVeryNearby: boolean;
  isAdmin: boolean;
  isMe: boolean;
  isStealthHidden: boolean;
}

export interface GroupUserPreferences {
  mutedGroupIds: Record<string, boolean>;
  lastReadAtByGroup: Record<string, string>;
}

export interface CreateGroupInput {
  name: string;
  description: string;
  category: GroupCategory;
  coverImageUrl?: string;
  coverImageFile?: File | null;
  visibility: GroupVisibility;
  neighborhood?: string;
  rules?: string[];
}

export interface UpdateGroupInput {
  name?: string;
  description?: string;
  category?: GroupCategory;
  coverImageUrl?: string | null;
  coverImageFile?: File | null;
  visibility?: GroupVisibility;
  neighborhood?: string;
  rules?: string[];
}
