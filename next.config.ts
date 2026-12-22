import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";
import type { RemotePattern } from "next/dist/shared/lib/image-config";
import { securityHeaders } from "./src/config/security-headers";

/**
 * Host de los uploads de Strapi (CDN de S3, o `localhost:1337` con el provider local).
 * Acepta `cdn.ejemplo.com`, `localhost:1337` o una URL completa.
 */
function mediaPattern(raw: string | undefined): RemotePattern | null {
  const value = raw?.trim();
  if (!value) return null;

  const isLocal = /^(localhost|127\.0\.0\.1)(:|$)/.test(value);
  const url = new URL(value.includes("://") ? value : `${isLocal ? "http" : "https"}://${value}`);

  return {
    protocol: url.protocol === "http:" ? "http" : "https",
    hostname: url.hostname,
    port: url.port,
    pathname: "/**",
  };
}

const media = mediaPattern(process.env.NEXT_PUBLIC_MEDIA_HOST);

const mediaOrigin = media
  ? `${media.protocol}://${media.hostname}${media.port ? `:${media.port}` : ""}`
  : undefined;

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: async () => [
    {
      source: "/:path*",
      headers: securityHeaders({
        mediaOrigin,
        siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
        isDev: process.env.NODE_ENV === "development",
      }),
    },
  ],
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Adjuntos de formularios (CV, quejas): hasta 5 MB + margen del multipart.
    serverActions: { bodySizeLimit: "6mb" },
  },
  images: {
    // 50 para fotos bajo velo (cabeceras `poster`): el velo verde oculta la pérdida.
    qualities: [50, 75],
    remotePatterns: [
      ...(media ? [media] : []),
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
      // Miniaturas de YouTube para los videos sin póster propio en el CMS.
      { protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

/**
 * `next dev` en Windows: Next lanza y destruye un proceso por cada cálculo de rutas estáticas de
 * las fichas `[slug]`. Con el servidor abierto un buen rato, Windows deja de poder iniciarlos
 * (salida 3221225794 = 0xC0000142, STATUS_DLL_INIT_FAILED) y esas páginas dan 500. Con hilos de
 * trabajo no se crea ningún proceso nuevo. Solo en desarrollo: el build no cambia.
 */
export default function config(phase: string): NextConfig {
  if (phase !== PHASE_DEVELOPMENT_SERVER || process.platform !== "win32") return nextConfig;
  return { ...nextConfig, experimental: { ...nextConfig.experimental, workerThreads: true } };
}
