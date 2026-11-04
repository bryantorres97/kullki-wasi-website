import type { NextConfig } from "next";
import type { RemotePattern } from "next/dist/shared/lib/image-config";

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

const nextConfig: NextConfig = {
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

export default nextConfig;
