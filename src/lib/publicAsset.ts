/**
 * Resolves a static file in `public/` against Vite's configured `BASE_URL` so images
 * and links keep working both at the production root (`/`) and under subpath preview
 * builds (e.g. `vite build --base=/2026-12-03-website-preview-r2/`).
 */
export function publicAsset(path: string, baseUrl: string = import.meta.env.BASE_URL ?? "/"): string {
  const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  const normalizedPath = path.replace(/^\/+/, "");
  return `${normalizedBase}${normalizedPath}`;
}
