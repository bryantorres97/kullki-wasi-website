/**
 * Cabeceras de seguridad de todas las respuestas (`headers()` de `next.config.ts`).
 *
 * La CSP no usa nonces: exigen renderizar cada página por petición y aquí son estáticas
 * (Cache Components). Por eso `script-src` admite `'unsafe-inline'`, como indica la guía de
 * Next para este caso. Lo que sí impide es cargar scripts, marcos o formularios de terceros.
 *
 * Al incorporar un servicio externo (analítica, otro mapa, otro formulario), añadir aquí su
 * origen: `e2e/security.spec.ts` falla si una página pide algo que la política bloquea.
 */

interface SecurityOptions {
  /** Origen de los archivos del CMS, p. ej. `https://cdn.ejemplo.com`. */
  mediaOrigin?: string;
  /** URL pública declarada. Solo con `https` se obliga al navegador a usar HTTPS. */
  siteUrl?: string;
  /** `next dev`: React necesita `eval` y la recarga en caliente, un WebSocket. */
  isDev?: boolean;
}

export function contentSecurityPolicy({ mediaOrigin, siteUrl, isDev }: SecurityOptions): string {
  const media = mediaOrigin ? [mediaOrigin] : [];
  const turnstile = "https://challenges.cloudflare.com";

  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", "'unsafe-inline'", ...(isDev ? ["'unsafe-eval'"] : []), turnstile],
    "style-src": ["'self'", "'unsafe-inline'"],
    // Mosaicos del mapa y miniaturas; el resto de imágenes pasa por `/_next/image`.
    "img-src": [
      "'self'",
      "data:",
      "blob:",
      ...media,
      "https://tile.openstreetmap.org",
      "https://i.ytimg.com",
    ],
    "font-src": ["'self'"],
    "connect-src": ["'self'", ...(isDev ? ["ws:"] : [])],
    // La URL de la radio se edita en el CMS: se admite cualquier origen con HTTPS.
    "media-src": ["'self'", "https:"],
    // Videos, formulario de quejas, Turnstile y visor de PDF.
    "frame-src": [
      "'self'",
      "https://www.youtube-nocookie.com",
      "https://docs.google.com",
      turnstile,
      ...media,
    ],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'self'"],
    ...(isHttps(siteUrl) ? { "upgrade-insecure-requests": [] } : {}),
  };

  return Object.entries(directives)
    .map(([name, values]) => [name, ...values].join(" "))
    .join("; ");
}

export function securityHeaders(options: SecurityOptions): { key: string; value: string }[] {
  return [
    { key: "Content-Security-Policy", value: contentSecurityPolicy(options) },
    { key: "X-Content-Type-Options", value: "nosniff" },
    // Repite `frame-ancestors` para navegadores antiguos.
    { key: "X-Frame-Options", value: "SAMEORIGIN" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    // La ubicación la usa el buscador de agencias.
    {
      key: "Permissions-Policy",
      value: "geolocation=(self), camera=(), microphone=(), payment=(), usb=()",
    },
    // Igual que el sitio anterior, que ya obliga a HTTPS en todos los subdominios.
    ...(isHttps(options.siteUrl)
      ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }]
      : []),
  ];
}

const isHttps = (url: string | undefined) => !!url?.trim().startsWith("https://");
