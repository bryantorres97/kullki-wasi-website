/**
 * URL canónica del sitio, sin slash final.
 *
 * Orden de resolución:
 *   1. NEXT_PUBLIC_SITE_URL — el dominio real, cuando exista.
 *   2. localhost:3000 — desarrollo.
 *
 * Sin proveedor de hosting definido todavía, no se lee ninguna variable propia de una
 * plataforma (p. ej. `VERCEL_*`): el código queda agnóstico de proveedor.
 */
// `||` y no `??`: `.env.example` deja la variable declarada y vacía.
const declaredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || undefined;

export const siteUrl = (declaredUrl ?? "http://localhost:3000").replace(/\/$/, "");

/**
 * Si los buscadores pueden indexar este deploy.
 *
 * Requiere las DOS condiciones: un dominio real declarado y habilitación explícita. Si no,
 * `robots.ts` devuelve `Disallow: /` y el layout emite `noindex`.
 *
 * Para lanzar: NEXT_PUBLIC_SITE_URL=https://www.kullkiwasi.com.ec y SITE_INDEXABLE=true.
 */
export const isIndexable = process.env.SITE_INDEXABLE === "true" && !!declaredUrl;
