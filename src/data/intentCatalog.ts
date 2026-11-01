export interface ProfileIntentionItem {
  id: string;
  labelEs: string;
  labelEn: string;
  shortLabelEs?: string;
  shortLabelEn?: string;
  icon: string;
  matchKeys: string[];
}

export const PROFILE_INTENTIONS_CATALOG: ProfileIntentionItem[] = [
  {
    id: "Ahora mismo (Inmediato)",
    labelEs: "Coger ya",
    labelEn: "Now",
    shortLabelEs: "Telo / Ya",
    shortLabelEn: "Now",
    icon: "🔥",
    matchKeys: [
      "coger ya",
      "telo",
      "ahora",
      "inmediato",
      "ya",
      "pinta algo ya",
      "ahora mismo (inmediato)",
      "ahora mismo",
      "encounter_now",
    ],
  },
  {
    id: "Pinta previa / Birra",
    labelEs: "Birra / Chill",
    labelEn: "Drinks",
    shortLabelEs: "Previa / Bar",
    shortLabelEn: "Drinks",
    icon: "🍻",
    matchKeys: [
      "birra",
      "previa",
      "bar",
      "trago",
      "charlar",
      "chill",
      "ver qué onda",
      "pinta previa / birra",
      "birra / chill",
      "drinks_bar",
    ],
  },
  {
    id: "Chill en casa",
    labelEs: "Chill en casa",
    labelEn: "Chill at home",
    shortLabelEs: "Chill en casa",
    shortLabelEn: "Chill",
    icon: "🛋️",
    matchKeys: ["chill", "casa", "sillón", "netflix", "chill en casa", "chill_home"],
  },
  {
    id: "Sin vueltas",
    labelEs: "Sin vueltas",
    labelEn: "Direct",
    shortLabelEs: "Sin vueltas",
    shortLabelEn: "Direct",
    icon: "⚡",
    matchKeys: [
      "sin vueltas",
      "al hueso",
      "directo",
      "lo que pinte",
      "sin vueltas / lo que fluya",
      "direct_encounter",
    ],
  },
  {
    id: "Morbo y fetiche",
    labelEs: "Morbosear",
    labelEn: "Kink",
    shortLabelEs: "Morbo",
    shortLabelEn: "Kink",
    icon: "😈",
    matchKeys: [
      "morbo",
      "fetiche",
      "kink",
      "morbosear",
      "exploración libre",
      "exploracion libre",
      "morbo y fetiche",
      "kink_fetish",
    ],
  },
  {
    id: "Esta noche",
    labelEs: "Esta noche",
    labelEn: "Tonight",
    shortLabelEs: "Esta noche",
    shortLabelEn: "Tonight",
    icon: "🌙",
    matchKeys: ["esta noche", "solo por esta noche", "noche"],
  },
  {
    id: "Vínculo fijo",
    labelEs: "Vínculo fijo",
    labelEn: "Regular",
    shortLabelEs: "Vínculo",
    shortLabelEn: "Regular",
    icon: "🔄",
    matchKeys: [
      "vínculo frecuente",
      "vinculo frecuente",
      "frecuente",
      "chongo fijo",
      "chongo fijo / vernos seguido",
    ],
  },
  {
    id: "Amistad / Onda",
    labelEs: "Amistad / Onda",
    labelEn: "Friendship",
    shortLabelEs: "Amistad",
    shortLabelEn: "Friendship",
    icon: "🫂",
    matchKeys: ["amistad", "onda", "amigos", "comunidad", "amistad / onda", "friendship_vibe"],
  },
];

/**
 * Helper para verificar si un perfil tiene activa una intención dada
 */
export function isIntentionActive(
  activeIntentions: string[] | undefined,
  item: ProfileIntentionItem
): boolean {
  if (!activeIntentions || activeIntentions.length === 0) return false;
  return activeIntentions.some(
    (i) =>
      i === item.id ||
      i === item.labelEs ||
      i === item.labelEn ||
      item.matchKeys.some((k) => i.toLowerCase().includes(k))
  );
}
