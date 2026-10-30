import { OG_CONTENT_TYPE, OG_SIZE } from "@/lib/seo/og-image";
import { productOgImage } from "@/lib/product-route";

export const alt = "Producto de la Cooperativa Kullki Wasi";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image({ params }: { params: Promise<{ slug: string }> }) {
  return productOgImage("investment", params);
}
