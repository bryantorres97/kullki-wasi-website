import { OG_CONTENT_TYPE, OG_SIZE, ogImage } from "@/lib/seo/og-image";
import { getNewsBySlug } from "@/services/news.service";

export const alt = "Noticia de la Cooperativa Kullki Wasi";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

/** Imagen social de la noticia: título y categoría sobre la plantilla de marca. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = await getNewsBySlug(slug).catch(() => null);
  return ogImage({
    eyebrow: item?.categoryLabel ?? "Noticias",
    title: item?.title ?? "Kullki Wasi",
  });
}
