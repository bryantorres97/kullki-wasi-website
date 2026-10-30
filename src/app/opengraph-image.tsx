import { OG_CONTENT_TYPE, OG_SIZE, ogImage } from "@/lib/seo/og-image";

export const alt = "Cooperativa de Ahorro y Crédito Kullki Wasi";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpenGraphImage() {
  return ogImage({
    eyebrow: "Cooperativa de Ahorro y Crédito",
    title: "Ahorro, crédito e inversión para tu familia y tu negocio",
  });
}
