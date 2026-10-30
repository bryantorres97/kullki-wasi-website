import type { MetadataRoute } from "next";
import { isIndexable, siteUrl } from "@/config/site-url";

export default function robots(): MetadataRoute.Robots {
  // Sin dominio real y habilitación explícita no se indexa nada (ver `site-url.ts`).
  if (!isIndexable) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/styleguide"] },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
