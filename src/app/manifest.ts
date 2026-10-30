import type { MetadataRoute } from "next";
import { BRAND_HEX } from "@/config/brand-colors";
import { ORGANIZATION } from "@/lib/seo/metadata";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: ORGANIZATION.name,
    short_name: "Kullki Wasi",
    description: ORGANIZATION.description,
    lang: "es-EC",
    start_url: "/",
    display: "standalone",
    background_color: BRAND_HEX["kw-white"],
    theme_color: BRAND_HEX["kw-green-500"],
    icons: [
      { src: "/brand/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
