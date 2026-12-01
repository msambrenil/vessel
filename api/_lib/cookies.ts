export interface CookieSerializeOptions {
  name: string;
  value: string;
  httpOnly?: boolean;
  sameSite?: "strict" | "lax" | "none";
  secure?: boolean;
  path?: string;
  maxAge?: number;
}

export function serializeCookie(options: CookieSerializeOptions): string {
  const parts = [`${options.name}=${encodeURIComponent(options.value)}`];

  if (options.maxAge !== undefined) {
    parts.push(`Max-Age=${Math.floor(options.maxAge)}`);
  }
  parts.push(`Path=${options.path || "/"}`);
  if (options.httpOnly) {
    parts.push("HttpOnly");
  }
  if (options.sameSite) {
    const label =
      options.sameSite === "strict"
        ? "Strict"
        : options.sameSite === "lax"
          ? "Lax"
          : "None";
    parts.push(`SameSite=${label}`);
  }
  if (options.secure) {
    parts.push("Secure");
  }

  return parts.join("; ");
}
