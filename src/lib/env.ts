/**
 * Production subfolder deploy (e.g. cPanel: https://domain.com/backend/public/).
 * Set VITE_PUBLIC_PATH=/backend/public (no trailing slash). Leave empty for local dev / docroot = public.
 */
export const VITE_PUBLIC_PATH = (import.meta.env.VITE_PUBLIC_PATH || "").replace(/\/$/, "");
export const VITE_API_URL_RAW = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

/** Prefix for resolving relative storage/API URLs when not using a full VITE_API_URL host. */
export function getSameOriginPrefix(): string {
  return VITE_API_URL_RAW || VITE_PUBLIC_PATH;
}

/**
 * Product and category photos live on the API under /storage.
 * Stored values are often absolute localhost URLs or root-relative paths.
 * Both are rewritten to the same origin the app already uses for /api.
 */
export function resolveMediaUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const prefix = getSameOriginPrefix();
  const asStorage = (pathname: string): string | null => {
    if (!pathname.startsWith("/storage/")) return null;
    return `${prefix}${pathname}`;
  };

  if (url.startsWith("http://") || url.startsWith("https://")) {
    try {
      const parsed = new URL(url);
      return asStorage(parsed.pathname) ?? url;
    } catch {
      return url;
    }
  }

  const path = url.startsWith("/") ? url : `/${url}`;
  return asStorage(path) ?? (prefix ? `${prefix}${path}` : url);
}
