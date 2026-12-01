import { SupportedLanguage } from "@/types/vessel";
import { pickLang } from "@/lib/i18n/localize";

/**
 * VESSEL — Utilidades de Localización Temporal y Zona Horaria Local (UTC-3 / ART)
 * Erradica el bug de desfase horario de `toISOString().split("T")[0]` que adelantaba
 * la fecha al día siguiente después de las 21:00 hs en Argentina.
 * Cero dependencias externas npm: utiliza API nativa Date e Intl.DateTimeFormat.
 */

export function getLocalTodayIso(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getLocalDaysOffsetIso(
  daysOffset: number,
  baseDate: Date = new Date()
): string {
  const copy = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate()
  );
  copy.setDate(copy.getDate() + daysOffset);
  return getLocalTodayIso(copy);
}

export function parseLocalIsoDate(isoDateStr: string): Date | null {
  if (!isoDateStr || typeof isoDateStr !== "string") return null;
  const parts = isoDateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => isNaN(n))) return null;
  const [year, month, day] = parts;
  const d = new Date(year, month - 1, day, 0, 0, 0, 0);
  return isNaN(d.getTime()) ? null : d;
}

export function formatDiaryDateDisplay(
  isoDateStr: string,
  language: SupportedLanguage = "es"
): string {
  const dateObj = parseLocalIsoDate(isoDateStr);
  if (!dateObj) return isoDateStr;

  try {
    const locale =
      language === "pt" ? "pt-BR" : language === "es" ? "es-AR" : "en-US";
    const formatted = new Intl.DateTimeFormat(locale, {
      weekday: "short",
      day: "numeric",
      month: "short",
    }).format(dateObj);

    const clean = formatted.replace(/\./g, "");
    return clean.charAt(0).toUpperCase() + clean.slice(1);
  } catch {
    return isoDateStr;
  }
}

export function getDaysUntilDate(
  targetIsoDateStr: string,
  baseDate: Date = new Date()
): number {
  const target = parseLocalIsoDate(targetIsoDateStr);
  if (!target) return 0;
  const today = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate(),
    0,
    0,
    0,
    0
  );
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function formatLocaleTime24h(
  rawTimestamp?: string | number,
  language: SupportedLanguage = "es"
): string | null {
  if (!rawTimestamp) return null;

  const is24hLocale = language === "es" || language === "pt";

  if (typeof rawTimestamp === "string") {
    const trimmed = rawTimestamp.trim();
    if (!trimmed) return null;

    if (
      trimmed.toLowerCase() === "ahora" ||
      trimmed.toLowerCase() === "agora" ||
      trimmed.toLowerCase() === "now"
    ) {
      return pickLang(language, "Ahora", "Now", "Agora");
    }

    const timeMatch = trimmed.match(/^(\d{1,2}):(\d{2})(?:\s*([AaPp][Mm]))?$/);
    if (timeMatch) {
      let hours = parseInt(timeMatch[1], 10);
      const minutes = timeMatch[2];
      const meridiem = timeMatch[3]?.toUpperCase();

      if (meridiem === "PM" && hours < 12) hours += 12;
      if (meridiem === "AM" && hours === 12) hours = 0;

      if (hours >= 0 && hours < 24) {
        if (is24hLocale) {
          return `${String(hours).padStart(2, "0")}:${minutes}`;
        }
        const suffix = hours >= 12 ? "PM" : "AM";
        const h12 = hours % 12 || 12;
        return `${String(h12).padStart(2, "0")}:${minutes} ${suffix}`;
      }
    }
  }

  const d = new Date(rawTimestamp);
  if (isNaN(d.getTime())) return null;

  try {
    const locale =
      language === "pt" ? "pt-BR" : language === "es" ? "es-AR" : "en-US";
    return d.toLocaleTimeString(locale, {
      hour: "2-digit",
      minute: "2-digit",
      hour12: !is24hLocale,
    });
  } catch {
    return null;
  }
}

export function formatLocalizedPreFlightSummary(
  params: {
    tempo?: string;
    protection?: string;
    dynamics?: string[];
    accessNotes?: string;
  },
  language: SupportedLanguage = "es"
): string {
  const lang: "es" | "en" | "pt" =
    language === "pt" ? "pt" : language === "en" ? "en" : "es";

  const tempoMap: Record<string, { es: string; en: string; pt: string }> = {
    fast_carnal: {
      es: "⚡ Rápido y Carnal",
      en: "⚡ Fast & Carnal",
      pt: "⚡ Direto ao Ponto",
    },
    chill: {
      es: "🫂 Sensual y Tranqui",
      en: "🫂 Sensual & Chill",
      pt: "🫂 Sensual e De Boa",
    },
    rough_dom: {
      es: "⛓️ Kink y Dominación",
      en: "⛓️ Kink & Domination",
      pt: "⛓️ Fetiche e Dominação",
    },
    sensual_slow: {
      es: "🌙 Pasar la Noche",
      en: "🌙 Stay the Night",
      pt: "🌙 Passar a Noite",
    },
  };

  const protectionMap: Record<string, { es: string; en: string; pt: string }> = {
    bareback_prep: {
      es: "🛡️ PrEP e I=I",
      en: "🛡️ PrEP + U=U",
      pt: "🛡️ PrEP e I=I",
    },
    condom_only: {
      es: "🎈 Preservativo Obligatorio",
      en: "🎈 Condoms Required",
      pt: "🎈 Camisinha Obrigatória",
    },
    condoms: {
      es: "🎈 Preservativo Estricto",
      en: "🎈 Strict Condoms",
      pt: "🎈 Camisinha Estrita",
    },
    doxy_pep_friendly: {
      es: "💊 Doxy-PEP Amigable",
      en: "💊 Doxy-PEP Friendly",
      pt: "💊 Adepto ao Doxy-PEP",
    },
    prep_doxypep: {
      es: "💊 PrEP + Doxy-PEP",
      en: "💊 PrEP + Doxy-PEP",
      pt: "💊 PrEP + Doxy-PEP",
    },
    discuss_first: {
      es: "💬 Charlar en persona",
      en: "💬 Discuss in person",
      pt: "💬 Combinar pessoalmente",
    },
    discuss: {
      es: "💬 Charlar en persona",
      en: "💬 Discuss in person",
      pt: "💬 Combinar pessoalmente",
    },
  };

  const dynamicsMap: Record<string, { es: string; en: string; pt: string }> = {
    oral_focus: { es: "👅 Oral", en: "👅 Oral", pt: "👅 Oral" },
    penetration: {
      es: "🍆 Penetración",
      en: "🍆 Penetration",
      pt: "🍆 Penetração",
    },
    massage: { es: "💆 Masaje", en: "💆 Massage", pt: "💆 Massagem" },
    kink_gear: { es: "⛓️ Fetiche", en: "⛓️ Kink", pt: "⛓️ Fetiche" },
    sensual_kiss: { es: "💋 Besos", en: "💋 Kissing", pt: "💋 Beijos" },
    voyeur_jerk: {
      es: "👁️ Morbo / Voyeur",
      en: "👁️ Voyeur",
      pt: "👁️ Voyeur",
    },
  };

  const parts: string[] = [];
  if (params.accessNotes?.trim()) {
    parts.push(
      `${pickLang(lang, "Acceso", "Access", "Acesso")}: ${params.accessNotes.trim()}`
    );
  }
  if (params.tempo) {
    const label = tempoMap[params.tempo]?.[lang] || params.tempo;
    parts.push(`${pickLang(lang, "Ritmo", "Tempo", "Ritmo")}: ${label}`);
  }
  if (params.protection) {
    const label = protectionMap[params.protection]?.[lang] || params.protection;
    parts.push(`${pickLang(lang, "Cuidado", "Care", "Cuidado")}: ${label}`);
  }
  if (params.dynamics && params.dynamics.length > 0) {
    const labels = params.dynamics.map((d) => dynamicsMap[d]?.[lang] || d);
    parts.push(
      `${pickLang(lang, "Prácticas", "Practices", "Práticas")}: ${labels.join(", ")}`
    );
  }

  return parts.join(" • ");
}

export function formatBoundaryProtocolLabel(
  protocol?: string,
  language: SupportedLanguage = "es"
): string {
  if (!protocol) return "";
  const lang: "es" | "en" | "pt" =
    language === "pt" ? "pt" : language === "en" ? "en" : "es";
  const map: Record<string, { es: string; en: string; pt: string }> = {
    polite_archive: {
      es: "Cierre Respetuoso",
      en: "Polite Archive",
      pt: "Despedida numa Boa",
    },
    pause: {
      es: "Pausa Temporal",
      en: "Temporary Pause",
      pt: "Pausa Temporária",
    },
    stealth_fade: {
      es: "Modo Sigilo",
      en: "Stealth Fade",
      pt: "Saída Silenciosa",
    },
    hard_boundary: {
      es: "Límite Estricto",
      en: "Hard Boundary",
      pt: "Limite Estrito",
    },
    custom: {
      es: "Límite a Medida",
      en: "Custom Boundary",
      pt: "Limite Personalizado",
    },
  };
  return map[protocol]?.[lang] || protocol;
}

export function formatRelativePulseTime(
  isoString?: string,
  language: SupportedLanguage = "es"
): string {
  if (!isoString) return pickLang(language, "instantes", "moments", "instantes");
  const then = new Date(isoString).getTime();
  if (isNaN(then)) return pickLang(language, "instantes", "moments", "instantes");

  const diffMin = Math.max(1, Math.floor((Date.now() - then) / (1000 * 60)));

  if (language === "pt") {
    if (diffMin < 2) return "um instante";
    if (diffMin < 60) return `${diffMin} min`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours === 1) return "1 h";
    if (diffHours < 24) return `${diffHours} h`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return "1 dia";
    return `${diffDays} dias`;
  }

  if (language === "es") {
    if (diffMin < 2) return "un instante";
    if (diffMin < 60) return `${diffMin} min`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours === 1) return "1 h";
    if (diffHours < 24) return `${diffHours} h`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return "1 día";
    return `${diffDays} días`;
  }

  if (diffMin < 2) return "a moment";
  if (diffMin < 60) return `${diffMin}m`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours === 1) return "1h";
  if (diffHours < 24) return `${diffHours}h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return "1d";
  return `${diffDays}d`;
}

export { hasHostingCapability } from "@/lib/geo/mobility";
