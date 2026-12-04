export interface SystemVersionEntry {
  version: string;
  releaseDate: string; // ISO String o formato legible
  formattedDate: string; // Formato Rioplatense amigable
  title: string;
  type: "feature" | "bugfix" | "security" | "performance" | "core";
  modules: string[];
  description: string;
  changes: string[];
  isCurrent?: boolean;
}

export const CURRENT_SYSTEM_VERSION = "v2.25.1";
export const SYSTEM_BUILD_TIMESTAMP = "2026-12-04T00:37:00-03:00";
export const SYSTEM_BUILD_FORMATTED = "04/12/2026, 00:37:00 ART";
