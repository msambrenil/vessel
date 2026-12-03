import {
  ReportReason,
  ReportSeverity,
  ReportSource,
} from "@/types/admin";
import { SupportedLanguage } from "@/types/vessel";
import { pickLang } from "@/lib/i18n/localize";

export interface ReportReasonMeta {
  id: ReportReason;
  severity: ReportSeverity;
  requiresDetails?: boolean;
  labels: Record<SupportedLanguage, string>;
}

/**
 * 9 motivos canónicos ordenados por gravedad (P0 Crítica → P1 Alta → P2 Media).
 * El valor legado `ghosting_abuse` se mantiene tipado para historial de admin,
 * pero no se expone al usuario para no saturar moderación.
 */
export const USER_REPORT_REASONS: readonly ReportReasonMeta[] = [
  {
    id: "underage_suspicion",
    severity: "critical",
    labels: {
      es: "Menor de edad",
      en: "Underage",
      pt: "Menor de idade",
    },
  },
  {
    id: "non_consensual_content",
    severity: "critical",
    labels: {
      es: "Contenido íntimo sin consentimiento",
      en: "Non-consensual intimate content",
      pt: "Conteúdo íntimo sem consentimento",
    },
  },
  {
    id: "safety_concern",
    severity: "critical",
    labels: {
      es: "Amenazas o violencia",
      en: "Threats or violence",
      pt: "Ameaças ou violência",
    },
  },
  {
    id: "harassment_darkroom",
    severity: "high",
    labels: {
      es: "Acoso u odio",
      en: "Harassment or hate",
      pt: "Assédio ou discurso de ódio",
    },
  },
  {
    id: "illegal_sales_drugs",
    severity: "high",
    labels: {
      es: "Venta ilegal o drogas",
      en: "Illegal sales or drugs",
      pt: "Venda ilegal ou drogas",
    },
  },
  {
    id: "catfish_fake_photos",
    severity: "high",
    labels: {
      es: "Perfil falso",
      en: "Fake profile",
      pt: "Perfil falso",
    },
  },
  {
    id: "inappropriate_photos",
    severity: "medium",
    labels: {
      es: "Fotos inapropiadas",
      en: "Inappropriate photos",
      pt: "Fotos inapropriadas",
    },
  },
  {
    id: "commercial_spam",
    severity: "medium",
    labels: {
      es: "Spam o estafa",
      en: "Spam or scam",
      pt: "Spam ou golpe",
    },
  },
  {
    id: "other",
    severity: "medium",
    requiresDetails: true,
    labels: {
      es: "Otro",
      en: "Other",
      pt: "Outro",
    },
  },
] as const;

export const ALLOWED_USER_REPORT_REASONS: readonly ReportReason[] =
  USER_REPORT_REASONS.map((r) => r.id);

const REASON_MAP = new Map<ReportReason, ReportReasonMeta>(
  USER_REPORT_REASONS.map((item) => [item.id, item])
);

export function getReportReasonMeta(
  reason: ReportReason
): ReportReasonMeta | undefined {
  return REASON_MAP.get(reason);
}

export function getReportReasonLabel(
  reason: ReportReason,
  language: SupportedLanguage | string = "es"
): string {
  const lang: SupportedLanguage =
    language === "en" ? "en" : language === "pt" ? "pt" : "es";
  const meta = REASON_MAP.get(reason);
  if (meta) return meta.labels[lang];
  if (reason === "ghosting_abuse") {
    return pickLang(
      lang,
      "Ghosteo reiterado",
      "Repeated ghosting",
      "Sumiço reiterado"
    );
  }
  return pickLang(
    lang,
    "Infracción de normas",
    "Policy violation",
    "Violação de regras"
  );
}

export function getReportSeverity(reason: ReportReason): ReportSeverity {
  const meta = REASON_MAP.get(reason);
  if (meta) return meta.severity;
  return "medium";
}

export function getReportSeverityWeight(severity?: ReportSeverity): number {
  switch (severity) {
    case "critical":
      return 3;
    case "high":
      return 2;
    default:
      return 1;
  }
}

export function getReportSourceLabel(
  source?: ReportSource,
  language: SupportedLanguage | string = "es"
): string {
  const lang: SupportedLanguage =
    language === "en" ? "en" : language === "pt" ? "pt" : "es";
  switch (source) {
    case "profile":
      return pickLang(lang, "Perfil", "Profile", "Perfil");
    case "chat":
      return pickLang(lang, "Chat", "Chat", "Chat");
    case "media_viewer":
      return pickLang(lang, "Foto/Video", "Media viewer", "Mídia");
    case "boundary":
      return pickLang(lang, "Límites", "Boundaries", "Limites");
    case "group_message":
      return pickLang(lang, "Mensaje en grupo", "Group message", "Mensagem no grupo");
    case "group_info":
      return pickLang(lang, "Grupo", "Group", "Grupo");
    default:
      return pickLang(lang, "App", "App", "App");
  }
}
