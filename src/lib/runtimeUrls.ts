// Subpath- and split-hosting-safe URL helpers.
// Default AI Studio & Firebase Hosting behavior at "/" is unchanged,
// while supporting GitHub Pages subpaths (VITE_BASE_PATH) and external API servers (VITE_API_BASE_URL).

function readEnv(key: 'BASE_URL' | 'VITE_API_BASE_URL'): string {
  try {
    const meta = import.meta as unknown as { env?: Record<string, string | undefined> };
    return typeof meta?.env?.[key] === 'string' ? meta.env[key]! : '';
  } catch {
    return '';
  }
}

export function normalizeBasePath(raw: string): string {
  const trimmed = (raw || '/').trim();
  if (!trimmed || trimmed === '/' || trimmed === './' || trimmed === '.') return '/';
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

export function getBasePath(): string {
  return normalizeBasePath(readEnv('BASE_URL') || '/');
}

export function resolveAssetUrl(path: string, basePath: string = getBasePath()): string {
  if (!path) return path;
  if (/^(https?:|data:|blob:|mailto:|tel:|\/\/)/i.test(path)) return path;
  const base = normalizeBasePath(basePath);
  if (base === '/') return path.startsWith('/') ? path : `/${path}`;
  const cleanPath = path.replace(/^\/+/, '');
  return `${base}${cleanPath}`;
}

export function assetUrl(path: string): string {
  return resolveAssetUrl(path, getBasePath());
}

export function resolveApiUrl(path: string, apiBaseRaw: string = readEnv('VITE_API_BASE_URL')): string {
  if (!path) return path;
  if (/^https?:\/\//i.test(path)) return path;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const apiBase = (apiBaseRaw || '').trim().replace(/\/+$/, '');
  if (!apiBase) return normalizedPath;
  if (!/^https?:\/\//i.test(apiBase)) return normalizedPath;
  return `${apiBase}${normalizedPath}`;
}

export function apiUrl(path: string): string {
  return resolveApiUrl(path);
}

export function stripBasePath(pathname: string, basePath: string = getBasePath()): string {
  const cleanPathname = pathname || '/';
  const base = normalizeBasePath(basePath);
  if (base === '/') return cleanPathname;
  const baseNoTrailing = base.slice(0, -1);
  if (cleanPathname === baseNoTrailing || cleanPathname === base) return '/';
  if (cleanPathname.startsWith(base)) {
    return `/${cleanPathname.slice(base.length)}`;
  }
  return cleanPathname;
}

export function withBasePath(routePath: string, basePath: string = getBasePath()): string {
  const normalizedRoute = routePath.startsWith('/') ? routePath : `/${routePath}`;
  const base = normalizeBasePath(basePath);
  if (base === '/') return normalizedRoute;
  if (normalizedRoute === '/') return base;
  return `${base}${normalizedRoute.slice(1)}`;
}

export function getAppOriginWithBase(): string {
  if (typeof window === 'undefined') return '';
  const base = getBasePath();
  return base === '/' ? window.location.origin : `${window.location.origin}${base.slice(0, -1)}`;
}

export interface SafeApiJsonResult<T> {
  data: T | null;
  isStaticHostError: boolean;
  error: string | null;
}

/**
 * Safely parses JSON from an API response. Prevents crashes like
 * `Unexpected token '<'` when a static host (e.g. GitHub Pages) returns an HTML 405/404 page.
 */
export async function readApiJson<T>(response: Response): Promise<SafeApiJsonResult<T>> {
  const contentType = response.headers.get('content-type') || '';
  const raw = await response.text().catch(() => '');
  const trimmed = raw.trim();

  if (trimmed) {
    const looksLikeJson =
      contentType.toLowerCase().includes('application/json') ||
      trimmed.startsWith('{') ||
      trimmed.startsWith('[');
    if (looksLikeJson) {
      try {
        return {
          data: JSON.parse(trimmed) as T,
          isStaticHostError: false,
          error: null,
        };
      } catch {
        // Fall through to non-JSON error handling
      }
    }
  }

  const looksLikeHtml =
    contentType.toLowerCase().includes('text/html') ||
    /^<!doctype html|^<html/i.test(trimmed);

  if (response.status === 405 || (looksLikeHtml && response.status >= 400)) {
    return {
      data: null,
      isStaticHostError: true,
      error:
        'Online payments cannot run on a static host like GitHub Pages. Please open the live app URL or connect your hosted backend API.',
    };
  }

  return {
    data: null,
    isStaticHostError: false,
    error: response.ok
      ? 'Unexpected response from the payment service. Please try again.'
      : 'Unable to reach the payment service right now. Please try again shortly.',
  };
}

