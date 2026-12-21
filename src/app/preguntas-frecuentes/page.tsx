import { Mail, MapPin, MessageCircleQuestion } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { FaqExplorer } from "@/components/sections/faq/faq-explorer";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { MarkdownProse } from "@/components/ui/prose";
import { institutionalMetadata } from "@/lib/institutional-pages";
import { plainText } from "@/lib/markdown";
import { faqPageSchema } from "@/lib/seo/structured-data";
import { withFallback } from "@/lib/strapi/fallback";
import { mapFaqPage } from "@/mappers/support.mapper";
import { getFaqPage } from "@/services/support.service";

const PATH = "/preguntas-frecuentes";

const loadPage = () => withFallback(getFaqPage, mapFaqPage({ id: 0, documentId: "" }), "faq-page");

export const generateMetadata = (): Promise<Metadata> => institutionalMetadata(loadPage, PATH);

export default async function FaqPage() {
  const page = await loadPage();
  const empty = page.groups.length === 0;

  return (
    <>
      <PageHeader header={page.header} crumbs={[{ name: page.header.title, path: PATH }]} />

      <div className="shell flex flex-col gap-14 section-y">
        {empty ? null : (
          <>
            <FaqExplorer
              groups={page.groups.map((group) => ({
                title: group.title,
                slug: group.slug,
                items: group.items.map((item) => ({
                  question: item.question,
                  text: plainText(item.answer),
                  answer: <MarkdownProse source={item.answer} />,
                })),
              }))}
            />
            <JsonLd data={faqPageSchema(page.groups.flatMap((group) => group.items))} />
          </>
        )}

        <section
          aria-labelledby="mas-ayuda"
          className="flex flex-col gap-5 rounded-xl bg-brand-50 p-6 lg:p-8"
        >
          <MessageCircleQuestion aria-hidden className="size-10 text-brand-600" />
          <div className="flex max-w-2xl flex-col gap-2">
            <h2 id="mas-ayuda" className="font-display text-display-sm text-ink">
              {empty ? "Estamos preparando esta sección" : "¿No encontraste tu respuesta?"}
            </h2>
            <p className="text-ink-muted">
              {empty
                ? "Aquí publicaremos las preguntas más comunes. Mientras tanto, cuéntanos "
                : "Cuéntanos "}
              tu duda o visita tu agencia más cercana.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild icon={<Mail aria-hidden className="size-4" />}>
              <Link href="/contacto">Escríbenos</Link>
            </Button>
            <Button asChild variant="outline" icon={<MapPin aria-hidden className="size-4" />}>
              <Link href="/agencias">Ver agencias</Link>
            </Button>
          </div>
        </section>
      </div>
    </>
  );
}
