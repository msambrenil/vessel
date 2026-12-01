"use client";

import React from "react";
import {
  Beer,
  Compass,
  Dumbbell,
  Flame,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  GROUP_CATEGORIES,
  GroupCategory,
  GroupCategoryMeta,
  SupportedLanguage,
  VesselProfile,
} from "@/types/vessel";

export function getGroupCategoryMeta(
  category: GroupCategory
): GroupCategoryMeta {
  return (
    GROUP_CATEGORIES.find((c) => c.id === category) || GROUP_CATEGORIES[0]
  );
}

const GROUP_CATEGORY_PT_LABELS: Record<GroupCategory, string> = {
  nightlife: "Festas & Baladas",
  fitness: "Academia & Esportes",
  kink: "Fetiches",
  cruising: "Cruising & Saunas",
  barrio: "Bairro / Região",
  wellness: "Saúde & Cuidados",
  social: "Social & Barzinho",
};

export function getGroupCategoryLabel(
  category: GroupCategory,
  language: SupportedLanguage = "es"
): string {
  if (language === "pt") {
    return GROUP_CATEGORY_PT_LABELS[category] || getGroupCategoryMeta(category).labelEs;
  }
  const meta = getGroupCategoryMeta(category);
  return language === "es" ? meta.labelEs : meta.labelEn;
}

export const GroupCategoryIcon: React.FC<{
  category: GroupCategory;
  className?: string;
}> = ({ category, className = "w-3.5 h-3.5" }) => {
  switch (category) {
    case "nightlife":
      return <Sparkles className={className} aria-hidden="true" />;
    case "fitness":
      return <Dumbbell className={className} aria-hidden="true" />;
    case "kink":
      return <Flame className={className} aria-hidden="true" />;
    case "cruising":
      return <Compass className={className} aria-hidden="true" />;
    case "barrio":
      return <MapPin className={className} aria-hidden="true" />;
    case "wellness":
      return <ShieldCheck className={className} aria-hidden="true" />;
    case "social":
    default:
      return <Beer className={className} aria-hidden="true" />;
  }
};

export function buildProfilesLookupMap(
  profiles: VesselProfile[],
  knownProfiles?: Record<string, VesselProfile>
): Map<string, VesselProfile> {
  const map = new Map<string, VesselProfile>();
  if (knownProfiles) {
    Object.values(knownProfiles).forEach((p) => {
      if (p?.id) map.set(p.id, p);
    });
  }
  profiles.forEach((p) => {
    if (p?.id) map.set(p.id, p);
  });
  return map;
}
