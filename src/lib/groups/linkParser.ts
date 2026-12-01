export type MessageSegment =
  | { type: "text"; value: string }
  | { type: "link"; href: string; label: string; isInternal: boolean };

const URL_CANDIDATE_REGEX = /((?:https?:\/\/|www\.)[^\s<>"']+)/gi;
const UNSAFE_PROTOCOL_PREFIX = /^(?:javascript|data|vbscript):/i;
const TRAILING_PUNCT_CHARS = new Set([".", ",", "!", "?", ";", ":", "'", '"']);

/**
 * Removes trailing sentence punctuation and unmatched closing brackets from a matched URL token.
 */
function trimTrailingPunctuation(raw: string): { clean: string; trailing: string } {
  let clean = raw;
  let trailing = "";

  while (clean.length > 0) {
    const last = clean[clean.length - 1];
    if (TRAILING_PUNCT_CHARS.has(last)) {
      trailing = last + trailing;
      clean = clean.slice(0, -1);
      continue;
    }
    if (last === ")" || last === "]") {
      const openChar = last === ")" ? "(" : "[";
      const opens = (clean.match(new RegExp(`\\${openChar}`, "g")) || []).length;
      const closes = (clean.match(new RegExp(`\\${last}`, "g")) || []).length;
      if (closes > opens) {
        trailing = last + trailing;
        clean = clean.slice(0, -1);
        continue;
      }
    }
    break;
  }

  return { clean, trailing };
}

/**
 * Validates that a URL uses strictly http: or https: and returns normalized URL metadata.
 */
function validateSafeHttpUrl(
  candidate: string,
  currentOrigin?: string
): { href: string; isInternal: boolean } | null {
  if (!candidate || UNSAFE_PROTOCOL_PREFIX.test(candidate.trim())) {
    return null;
  }

  const normalized = /^www\./i.test(candidate) ? `https://${candidate}` : candidate;

  try {
    const parsed = new URL(normalized);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }

    const resolvedOrigin =
      currentOrigin ??
      (typeof window !== "undefined" ? window.location.origin : undefined);

    const isInternal = Boolean(
      resolvedOrigin && parsed.origin.toLowerCase() === resolvedOrigin.toLowerCase()
    );

    return {
      href: parsed.toString(),
      isInternal,
    };
  } catch {
    return null;
  }
}

/**
 * Splits a plain-text group message into safe text and clickable HTTP/HTTPS link segments.
 * Never injects HTML; callers render React elements directly.
 */
export function parseMessageLinks(
  text: string,
  currentOrigin?: string
): MessageSegment[] {
  if (!text) return [];

  const segments: MessageSegment[] = [];
  let lastIndex = 0;
  URL_CANDIDATE_REGEX.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = URL_CANDIDATE_REGEX.exec(text)) !== null) {
    const start = match.index;
    const rawMatch = match[0];

    // Guard against unsafe protocol prefixes immediately preceding the match (e.g. javascript:http://...)
    const prefixSlice = text.slice(Math.max(0, start - 16), start);
    if (/(?:javascript|data|vbscript):$/i.test(prefixSlice)) {
      continue;
    }

    const { clean, trailing } = trimTrailingPunctuation(rawMatch);
    const validated = validateSafeHttpUrl(clean, currentOrigin);

    if (!validated) {
      continue;
    }

    if (start > lastIndex) {
      segments.push({ type: "text", value: text.slice(lastIndex, start) });
    }

    segments.push({
      type: "link",
      href: validated.href,
      label: clean,
      isInternal: validated.isInternal,
    });

    if (trailing) {
      segments.push({ type: "text", value: trailing });
    }

    lastIndex = start + rawMatch.length;
  }

  if (lastIndex < text.length) {
    segments.push({ type: "text", value: text.slice(lastIndex) });
  }

  return segments;
}
