import { Sparkles } from "lucide-react";
import type { Metadata } from "next";
import { IconBadge } from "@/components/brand/icon-badge";
import { PageHeader } from "@/components/layout/page-header";
import { Reveal, RevealGroup } from "@/components/motion/reveal";
import { JobBoard } from "@/components/sections/institutional/job-board";
import { SubnavCards } from "@/components/sections/institutional/subnav-cards";
import { ProcessTimeline } from "@/components/sections/products/credit-components";
import { SectionHeading } from "@/components/sections/section-heading";
import { JsonLd } from "@/components/seo/json-ld";
import { MarkdownProse } from "@/components/ui/prose";
import { PHOTOS } from "@/config/photos";
import { cachedTodayInEcuador } from "@/lib/clock";
import { resolveIcon } from "@/lib/icons";
import {
  institutionalMetadata,
  loadCareersPage,
  loadJobOffers,
  moreAboutExcept,
} from "@/lib/institutional-pages";
import { jobPostingSchema } from "@/lib/seo/structured-data";
import { isJobOpen } from "@/mappers/institutional.mapper";

const PATH = "/nosotros/trabaja-con-nosotros";

export const generateMetadata = (): Promise<Metadata> =>
  institutionalMetadata(loadCareersPage, PATH);

export default async function CareersPage() {
  const [page, allOffers, today] = await Promise.all([
    loadCareersPage(),
    loadJobOffers(),
    cachedTodayInEcuador(),
  ]);
  const offers = allOffers.filter((offer) => isJobOpen(offer, today));

  return (
    <>
      <PageHeader
        header={page.header}
        crumbs={[
          { name: "Nosotros", path: "/nosotros" },
          { name: page.header.title, path: PATH },
        ]}
        fallbackPoster={PHOTOS.productoEmprendedorComedor}
      />

      {page.intro ? (
        <section className="shell pt-14">
          <MarkdownProse source={page.intro} className="max-w-3xl" />
        </section>
      ) : null}

      {page.benefits.length ? (
        <section aria-labelledby="beneficios" className="section-y">
          <div className="shell flex flex-col gap-10">
            <SectionHeading
              id="beneficios"
              eyebrow="Por qué Kullki Wasi"
              title="Beneficios de trabajar con nosotros"
            />
            <RevealGroup as="ul" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {page.benefits.map((b) => (
                <Reveal
                  as="li"
                  key={b.title}
                  className="flex gap-4 rounded-lg border border-surface-200 p-6"
                >
                  <IconBadge icon={resolveIcon(b.icon, Sparkles)} size="sm" />
                  <div className="flex flex-col gap-1">
                    <h3 className="font-display text-lg font-bold text-ink">{b.title}</h3>
                    {b.description ? (
                      <p className="text-sm text-ink-muted">{b.description}</p>
                    ) : null}
                  </div>
                </Reveal>
              ))}
            </RevealGroup>
          </div>
        </section>
      ) : null}

      <ProcessTimeline
        steps={page.process}
        eyebrow="Proceso de selección"
        title="Cómo es el proceso"
      />

      <section
        id="vacantes"
        aria-labelledby="vacantes-titulo"
        className="scroll-mt-24 bg-surface-50 section-y"
      >
        <div className="shell flex flex-col gap-10">
          <SectionHeading
            id="vacantes-titulo"
            eyebrow="Vacantes"
            title={offers.length ? "Vacantes abiertas" : "Únete a nuestro equipo"}
          />
          <JobBoard offers={offers} noOffersText={page.noOffersText} />
        </div>
      </section>

      <SubnavCards title="Conoce más de la cooperativa" items={moreAboutExcept(PATH)} />

      {offers.map((offer) => (
        <JsonLd key={offer.id} data={jobPostingSchema(offer, PATH)} />
      ))}
    </>
  );
}
