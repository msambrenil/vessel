export interface ResolvePhotoCandidatesOptions {
  resizeUnsplashWidth?: number;
}

/**
 * Normalizes a single profile or media URL:
 * - Rejects empty values and legacy static `/placeholder-avatar.png`
 * - Upgrades low-res Google OAuth thumbnails (`=s96-c` -> `=s400-c`)
 * - Optionally downscales Unsplash URLs for compact thumbnail grids
 */
export function normalizeAvatarCandidateUrl(
  rawUrl: unknown,
  options?: ResolvePhotoCandidatesOptions
): string {
  const trimmed = typeof rawUrl === "string" ? rawUrl.trim() : "";
  if (!trimmed || trimmed === "/placeholder-avatar.png") {
    return "";
  }

  let url = trimmed;
  if (url.includes("googleusercontent.com") && url.includes("=s96-c")) {
    url = url.replace("=s96-c", "=s400-c");
  } else if (
    options?.resizeUnsplashWidth &&
    url.includes("images.unsplash.com")
  ) {
    url = url.replace(/w=(800|1200)/, `w=${options.resizeUnsplashWidth}`);
  }

  return url;
}

/**
 * Builds a deduplicated ordered list of valid candidate photo URLs for a profile,
 * stripping empty entries and legacy static placeholder paths so callers can
 * render a clean monogram fallback when none are valid.
 */
export function resolveProfilePhotoCandidates(
  photos: Array<string | undefined | null>,
  avatarUrl?: string | null,
  options?: ResolvePhotoCandidatesOptions
): string[] {
  const seen = new Set<string>();
  const resolved: string[] = [];

  for (const raw of [...photos, avatarUrl]) {
    const normalized = normalizeAvatarCandidateUrl(raw, options);
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      resolved.push(normalized);
    }
  }

  return resolved;
}
