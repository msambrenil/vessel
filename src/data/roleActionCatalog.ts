import { RoleType, SupportedLanguage } from "@/types/vessel";
import { getCachedTranslations, interpolate } from "@/lib/i18n";
import type { TranslationType } from "@/lib/i18n/types";

export interface RoleActionMeta {
  role: RoleType | string;
  icon: string;
  actionLabel: string;
  shortLabel: string;
  sentLabel: string;
  tooltipTemplate: string;
  glowClass: string;
}

interface RoleVisualMeta {
  icon: string;
  glowClass: string;
}

const DEFAULT_ROLE_VISUAL: RoleVisualMeta = {
  icon: "⚡",
  glowClass: "shadow-violet-soft border-electricViolet text-electricViolet",
};

const ROLE_VISUAL_MAP: Record<string, RoleVisualMeta> = {
  Bottom: {
    icon: "🍑",
    glowClass: "shadow-[0_0_12px_rgba(251,146,60,0.6)] border-orange-400/60 text-orange-300",
  },
  "Vers Bottom": {
    icon: "🍑",
    glowClass: "shadow-[0_0_12px_rgba(251,146,60,0.6)] border-orange-400/60 text-orange-300",
  },
  Top: {
    icon: "🍆",
    glowClass: "shadow-[0_0_12px_rgba(168,85,247,0.6)] border-purple-400/60 text-purple-300",
  },
  "Vers Top": {
    icon: "🍆",
    glowClass: "shadow-[0_0_12px_rgba(168,85,247,0.6)] border-purple-400/60 text-purple-300",
  },
  Versatile: DEFAULT_ROLE_VISUAL,
  Side: {
    icon: "🫦",
    glowClass: "shadow-[0_0_12px_rgba(244,114,182,0.6)] border-pink-400/60 text-pink-300",
  },
  "Oral Focus": {
    icon: "👅",
    glowClass: "shadow-[0_0_12px_rgba(239,68,68,0.6)] border-red-400/60 text-red-300",
  },
  Dominant: {
    icon: "⛓️",
    glowClass: "shadow-[0_0_12px_rgba(139,92,246,0.6)] border-electricViolet/60 text-violet-300",
  },
  Submissive: {
    icon: "🧎",
    glowClass: "shadow-[0_0_12px_rgba(96,165,250,0.6)] border-blue-400/60 text-blue-300",
  },
};

const ROLE_KEY_MAP: Record<string, keyof TranslationType["roles"]> = {
  Top: "top",
  Bottom: "bottom",
  Versatile: "versatile",
  "Vers Top": "versTop",
  "Vers Bottom": "versBottom",
  Side: "side",
  Dominant: "dominant",
  Submissive: "submissive",
  "Oral Focus": "oralFocus",
};

export const ALL_ROLE_TYPES: RoleType[] = [
  "Top",
  "Bottom",
  "Versatile",
  "Vers Top",
  "Vers Bottom",
  "Side",
  "Dominant",
  "Submissive",
  "Oral Focus",
];

type RoleTranslationSlice = {
  roles?: Partial<Record<keyof TranslationType["roles"], string>> & Record<string, string>;
  catalogs?: Pick<TranslationType["catalogs"], "roleActions">;
};

export const getRoleDisplayLabel = (
  role: RoleType | string | undefined,
  lang: SupportedLanguage = "es",
  t?: RoleTranslationSlice
): string => {
  const dict = getCachedTranslations(lang);
  if (!role) return t?.roles?.versatile || dict.roles.versatile;
  const key = ROLE_KEY_MAP[role];
  if (key) {
    return t?.roles?.[key] || dict.roles[key];
  }
  return role;
};

export const getRoleActionMeta = (
  role: RoleType | string | undefined,
  lang: SupportedLanguage = "es",
  targetName: string = "",
  t?: RoleTranslationSlice
): RoleActionMeta => {
  const dict = getCachedTranslations(lang);
  const actions = t?.catalogs?.roleActions ?? dict.catalogs.roleActions;
  const visual = (role && ROLE_VISUAL_MAP[role]) || DEFAULT_ROLE_VISUAL;

  const sentLabel =
    lang === "en" && role && ROLE_VISUAL_MAP[role]
      ? `Nudge sent ${visual.icon}`
      : actions.sentLabel;

  return {
    role: getRoleDisplayLabel(role, lang, t),
    icon: visual.icon,
    actionLabel: actions.actionLabel,
    shortLabel: actions.shortLabel,
    sentLabel,
    tooltipTemplate: targetName
      ? interpolate(actions.tooltipTemplate, { name: targetName })
      : actions.fallbackTooltip,
    glowClass: visual.glowClass,
  };
};
