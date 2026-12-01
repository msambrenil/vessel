import { SupportedLanguage, VesselGroup } from "@/types/vessel";
import { pickLang } from "@/lib/i18n/localize";

/**
 * Builds the canonical deep-link URL for sharing a VESSEL group.
 * Includes the invite code query param for invite-only groups.
 */
export function buildGroupShareUrl(
  group: Pick<VesselGroup, "id" | "visibility" | "inviteCode">,
  origin?: string
): string {
  const baseOrigin =
    origin ??
    (typeof window !== "undefined" ? window.location.origin : "https://vessel.app");
  const normalizedOrigin = baseOrigin.replace(/\/+$/, "");
  const basePath = `${normalizedOrigin}/groups/${encodeURIComponent(group.id)}`;

  if (group.visibility === "invite_only" && group.inviteCode) {
    return `${basePath}?code=${encodeURIComponent(group.inviteCode)}`;
  }

  return basePath;
}

/**
 * Shares a group link via Web Share API when available, falling back to clipboard copy.
 */
export async function shareGroupLink(
  group: Pick<VesselGroup, "id" | "name" | "description" | "visibility" | "inviteCode">,
  language: SupportedLanguage = "es"
): Promise<"shared" | "copied" | "failed"> {
  const url = buildGroupShareUrl(group);
  const title = pickLang(
    language,
    `Sumate a "${group.name}" en VESSEL`,
    `Join "${group.name}" on VESSEL`,
    `Entre em "${group.name}" no VESSEL`
  );
  const text = group.description || title;

  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      await navigator.share({ title, text, url });
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return "failed";
      }
      // Fall back to clipboard on share error
    }
  }

  if (
    typeof navigator !== "undefined" &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === "function"
  ) {
    try {
      await navigator.clipboard.writeText(url);
      return "copied";
    } catch {
      return "failed";
    }
  }

  return "failed";
}
