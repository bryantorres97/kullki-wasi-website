import type { Metadata } from "next";
import Image from "next/image";
import { Illustration, illustrationFor } from "@/components/brand/illustrations";
import { PageHeader } from "@/components/layout/page-header";
import { CountUp } from "@/components/motion/count-up";
import { Reveal, RevealGroup } from "@/components/motion/reveal";
import { SubnavCards } from "@/components/sections/institutional/subnav-cards";
import { Timeline } from "@/components/sections/institutional/timeline";
import { YouTubeEmbed } from "@/components/sections/institutional/youtube-embed";
import { SectionHeading } from "@/components/sections/section-heading";
import { MarkdownProse } from "@/components/ui/prose";
import { SEPS_SEGMENT } from "@/config/institution";
import { PHOTOS } from "@/config/photos";
import { cachedYearsOfService } from "@/lib/clock";
import {
  MORE_ABOUT,
  historyChapters,
  institutionalMetadata,
  loadAboutPage,
} from "@/lib/institutional-pages";
import { withFallback } from "@/lib/strapi/fallback";
import { getAgencies } from "@/services/agency.service";

const PATH = "/nosotros";

export const generateMetadata = (): Promise<Metadata> => institutionalMetadata(loadAboutPage, PATH);

export default async function AboutPage() {
  const [page, years, agencies] = await Promise.all([
    loadAboutPage(),
    cachedYearsOfService(),
    withFallback(getAgencies, [], "agencias"),
  ]);

  const figures = [
    { value: String(years), label: "años de trayectoria" },
    ...(agencies.length ? [{ value: String(agencies.length), label: "agencias" }] : []),
    { value: SEPS_SEGMENT, label: "segmento de la SEPS" },
  ];
  const storyImage = page.storyImage ?? PHOTOS.nosotrosMadreEHija;

  return (
    <>
      <PageHeader
        header={page.header}
        crumbs={[{ name: page.header.title, path: PATH }]}
        fallbackPoster={PHOTOS.nosotrosFamiliaParamo}
      />

      <section aria-labelledby="historia" className="section-y">
        <div className="shell grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal className="flex flex-col gap-8">
            <h2 id="historia" className="sr-only">
              Nuestra historia
            </h2>
            {page.story ? <MarkdownProse source={page.story} /> : null}
            <dl className="grid grid-cols-3 gap-4 border-t border-surface-200 pt-8">
              {figures.map((f) => (
                <div key={f.label} className="flex flex-col gap-1">
                  <dt className="order-2 text-sm text-ink-muted">{f.label}</dt>
                  <dd className="order-1 font-display text-display-md font-extrabold text-brand-700 tabular">
                    <CountUp value={f.value} />
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal className="relative">
            <span
              aria-hidden
              className="absolute -right-3 -bottom-3 hidden h-2/3 w-2/3 bg-accent-500 slant-left sm:block"
            />
            <div className="relative aspect-[4/5] overflow-hidden bg-surface-100 slant-photo">
              <Image
                src={storyImage.src}
                alt={storyImage.alt}
                fill
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {page.mission || page.vision ? (
        <section aria-label="Misión y visión" className="bg-brand-50 section-y">
          <RevealGroup className="shell grid gap-6 md:grid-cols-2">
            {[
              { title: "Misión", text: page.mission },
              { title: "Visión", text: page.vision },
            ].map((item) =>
              item.text ? (
                <Reveal
                  key={item.title}
                  className="flex flex-col gap-4 rounded-xl bg-brand-900 p-8 text-white lg:p-10"
                >
                  <h2 className="font-display text-display-sm text-accent-500">{item.title}</h2>
                  <p className="text-lg text-white/90">{item.text}</p>
                </Reveal>
              ) : null,
            )}
          </RevealGroup>
        </section>
      ) : null}

      {page.values.length ? (
        <section aria-labelledby="valores" className="section-y">
          <div className="shell flex flex-col gap-10">
            <SectionHeading id="valores" eyebrow="Lo que nos guía" title="Nuestros valores" />
            <RevealGroup as="ul" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {page.values.map((value) => (
                <Reveal
                  as="li"
                  key={value.title}
                  className="group flex items-center gap-4 rounded-lg border border-surface-200 p-5 transition-colors hover:border-brand-300 hover:bg-brand-50"
                >
                  <Illustration
                    name={illustrationFor(value.icon, "community")}
                    className="size-16"
                  />
                  <div className="flex flex-col gap-1">
                    <h3 className="font-display text-lg font-bold text-ink">{value.title}</h3>
                    {value.description ? (
                      <p className="text-sm text-ink-muted">{value.description}</p>
                    ) : null}
                  </div>
                </Reveal>
              ))}
            </RevealGroup>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="trayectoria" className="bg-surface-50 section-y">
        <div className="shell flex flex-col gap-12">
          <SectionHeading
            id="trayectoria"
            eyebrow="Trayectoria"
            title="Nuestra historia en el tiempo"
          />
          <Timeline
            milestones={page.milestones.length ? page.milestones : historyChapters(years)}
          />
        </div>
      </section>

      {page.video ? (
        <section aria-labelledby="video" className="section-y">
          <div className="shell flex flex-col gap-10">
            <SectionHeading id="video" eyebrow="En video" title="Conoce Kullki Wasi" />
            <YouTubeEmbed video={page.video} className="mx-auto w-full max-w-4xl" />
          </div>
        </section>
      ) : null}

      <div className="bg-surface-50">
        <SubnavCards title="Conoce más de la cooperativa" items={MORE_ABOUT} />
      </div>
    </>
  );
}
