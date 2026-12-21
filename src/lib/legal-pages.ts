import type { Metadata } from "next";
import { isLegalDraft } from "@/lib/legal";
import { pageMetadata } from "@/lib/seo/metadata";
import { withFallback } from "@/lib/strapi/fallback";
import { mapLegalPage } from "@/mappers/support.mapper";
import { getLegalPage, type LegalKind } from "@/services/support.service";

const TITLES: Record<LegalKind, string> = {
  privacy: "Política de privacidad",
  terms: "Términos y condiciones",
};

/** Si el CMS falla, el texto queda vacío y la página muestra «Documento en revisión». */
export const loadLegalPage = (kind: LegalKind) =>
  withFallback(
    () => getLegalPage(kind),
    mapLegalPage({ id: 0, documentId: "" }, TITLES[kind]),
    `legal-${kind}`,
  );

export async function legalMetadata(kind: LegalKind, path: string): Promise<Metadata> {
  const page = await loadLegalPage(kind);
  return pageMetadata({
    title: page.seo.title ?? page.title,
    description:
      page.seo.description ?? `${page.title} de la Cooperativa de Ahorro y Crédito Kullki Wasi.`,
    path,
    image: page.seo.image?.src,
    // Un aviso de «en revisión» no debe quedar en los buscadores como si fuera el documento.
    noindex: isLegalDraft(page.body),
  });
}
