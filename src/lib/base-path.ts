/**
 * Base path utilities for subpath deployment (`/moontv`).
 *
 * Next.js `<Link>`, `router.push()`, `router.replace()`, and `usePathname()`
 * automatically prepend `basePath`. Raw `fetch()`, `window.location`,
 * `document.cookie` path, `manifest.ts`, metadata icons, and M3U8/image proxy
 * URL builders do NOT, so they must go through `withBasePath`.
 */

export function getBasePath(): string {
  const raw = process.env.NEXT_PUBLIC_BASE_PATH;
  if (raw !== undefined) {
    return raw.replace(/\/+$/, '');
  }
  // Keep upstream unit tests deterministic when running under Vitest without env override
  if (process.env.VITEST) {
    return '';
  }
  return '/moontv';
}

export const BASE_PATH = getBasePath();

export function withBasePath(path: string): string {
  if (!path) return getBasePath() || '/';
  if (/^(https?:)?\/\//i.test(path) || path.startsWith('data:') || path.startsWith('blob:')) {
    return path;
  }
  const base = getBasePath();
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (!base) return normalized;
  if (normalized === base || normalized.startsWith(`${base}/`)) {
    return normalized;
  }
  return `${base}${normalized}`;
}

export function stripBasePath(path: string): string {
  const base = getBasePath();
  if (!base || !path) return path;
  if (path === base) return '/';
  if (path.startsWith(`${base}/`)) {
    return path.slice(base.length) || '/';
  }
  return path;
}
