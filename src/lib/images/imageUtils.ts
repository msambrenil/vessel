/**
 * Comprueba si una URL de imagen es válida y proviene de dominios confiables o rutas locales.
 */
export function isOptimizableImageUrl(url?: string | null): boolean {
  if (!url) return false;
  if (url.startsWith("/")) return true;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname;
    return (
      host === "images.unsplash.com" ||
      host === "firebasestorage.googleapis.com" ||
      host === "lh3.googleusercontent.com" ||
      host.endsWith(".googleusercontent.com") ||
      host === "googleusercontent.com"
    );
  } catch {
    return false;
  }
}
