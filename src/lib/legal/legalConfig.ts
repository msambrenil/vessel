import type { SupportedLanguage } from "@/types/vessel";

export const LEGAL_VERSION = "2026-12-01-beta";
export const LEGAL_OWNER_NAME = "VESSEL";
export const LEGAL_COPYRIGHT_YEAR = 2026;
export const LEGAL_COPYRIGHT_NOTICE = `© ${LEGAL_COPYRIGHT_YEAR} ${LEGAL_OWNER_NAME}`;
export const LEGAL_PRIVACY_EMAIL = "privacidad@vessel.app";

export const LEGAL_RIGHTS_LABEL: Record<SupportedLanguage, string> = {
  es: "Todos los derechos reservados",
  en: "All rights reserved",
  pt: "Todos os direitos reservados",
};

export const LEGAL_LAST_UPDATED: Record<SupportedLanguage, string> = {
  es: "1 de diciembre de 2026",
  en: "December 1, 2026",
  pt: "1 de dezembro de 2026",
};
