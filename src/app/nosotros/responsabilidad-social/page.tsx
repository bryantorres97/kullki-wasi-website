import { ArrowRight, HandHeart, Leaf } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Illustration, illustrationFor } from "@/components/brand/illustrations";
import { IconBadge } from "@/components/brand/icon-badge";
import { SealGlow } from "@/components/brand/icon-seal";
import { MountainLines } from "@/components/brand/mountain-lines";
import { PageHeader } from "@/components/layout/page-header";
import { Reveal, RevealGroup } from "@/components/motion/reveal";
import { Gallery } from "@/components/sections/institutional/gallery";
import { SubnavCards } from "@/components/sections/institutional/subnav-cards";
import { YouTubeEmbed } from "@/components/sections/institutional/youtube-embed";
import { SectionHeading } from "@/components/sections/section-heading";
import { MarkdownProse } from "@/components/ui/prose";
import { PHOTOS } from "@/config/photos";
import { resolveIcon } from "@/lib/icons";
import {
  institutionalMetadata,
  loadSocialResponsibilityPage,
  moreAboutExcept,
} from "@/lib/institutional-pages";
import { cn } from "@/lib/utils/cn";
import type { Initiative } from "@/types/domain/institutional";

const PATH = "/nosotros/responsabilidad-social";

export const generateMetadata = (): Promise<Metadata> =>
  institutionalMetadata(loadSocialResponsibilityPage, PATH);

export default async function SocialResponsibilityPage() {
  const page = await loadSocialResponsibilityPage();
  const header = page.slogan ? { ...page.header, eyebrow: page.slogan } : page.header;

  return (
    <>
      <PageHeader
        header={header}
        crumbs={[
          { name: "Nosotros", path: "/nosotros" },
          { name: page.header.title, path: PATH },
        ]}
        fallbackPoster={PHOTOS.nosotrosAdultaMayor}
      />

      {page.programs.length ? (
        <section aria-labelledby="programas" className="section-y">
          <div className="shell flex flex-col gap-10">
            <SectionHeading
              id="programas"
              eyebrow="Nuestro compromiso"
              title="Con las personas y con el ambiente"
            />
            <RevealGroup as="ul" className="grid gap-5 md:grid-cols-3">
              {page.programs.map((p) => (
                <Reveal
                  as="li"
                  key={p.title}
                  className="group relative isolate flex flex-col items-center overflow-hidden rounded-lg border border-surface-200 bg-white px-6 pt-10 pb-8 text-center"
                >
                  <SealGlow />
                  <Illustration name={illustrationFor(p.icon, "heart")} className="size-28" />
                  <h3 className="mt-6 font-display text-xl font-bold text-ink">{p.title}</h3>
                  {p.description ? (
                    <p className="mt-2 max-w-xs text-sm text-ink-muted">{p.description}</p>
                  ) : null}
                </Reveal>
              ))}
            </RevealGroup>
          </div>
        </section>
      ) : null}

      <InitiativeBlock initiative={page.social} id="social" eyebrow="Social" />
      <InitiativeBlock
        initiative={page.environmental}
        id="ambiental"
        eyebrow="Ambiental"
        environmental
      />

      <SubnavCards title="Conoce más de la cooperativa" items={moreAboutExcept(PATH)} />
    </>
  );
}

/**
 * Bloque Social / Ambiental: texto con sus puntos clave junto al video, y debajo la galería.
 * Si el CMS solo trae el título, el bloque no se pinta (un encabezado sin contenido no informa
 * nada). El bloque ambiental invierte las columnas para que la página no se lea en serie.
 */
function InitiativeBlock({
  initiative,
  id,
  eyebrow,
  environmental = false,
}: {
  initiative?: Initiative;
  id: string;
  eyebrow: string;
  environmental?: boolean;
}) {
  if (!initiative || (!initiative.body && !initiative.video && initiative.gallery.length === 0)) {
    return null;
  }
  const hasAside = initiative.video || initiative.badge || initiative.link;
  return (
    <section
      aria-labelledby={id}
      className={cn(
        "relative overflow-hidden section-y",
        environmental ? "bg-brand-50" : "bg-surface-50",
      )}
    >
      {environmental ? (
        <MountainLines className="pointer-events-none absolute top-0 right-0 w-[32rem] text-brand-300 opacity-50" />
      ) : null}
      <div className="relative shell flex flex-col gap-10">
        <div className="flex items-center gap-4">
          <IconBadge icon={environmental ? Leaf : HandHeart} size="sm" className="bg-white" />
          <SectionHeading id={id} eyebrow={eyebrow} title={initiative.title} />
        </div>
        <div className={cn("grid items-start gap-10 lg:gap-14", hasAside && "lg:grid-cols-2")}>
          <div className="flex flex-col gap-8">
            {initiative.body ? <MarkdownProse source={initiative.body} /> : null}
            {initiative.highlights.length ? (
              <ul className="grid gap-5 sm:grid-cols-2">
                {initiative.highlights.map((h) => (
                  <li key={h.title} className="flex items-start gap-3">
                    <IconBadge icon={resolveIcon(h.icon, Leaf)} size="sm" className="bg-white" />
                    <div className="flex flex-col gap-0.5">
                      <h3 className="font-display font-bold text-ink">{h.title}</h3>
                      {h.description ? (
                        <p className="text-sm text-ink-muted">{h.description}</p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          {hasAside ? (
            <div className={cn("flex flex-col gap-6", environmental && "lg:order-first")}>
              {initiative.video ? <YouTubeEmbed video={initiative.video} /> : null}
              {initiative.badge || initiative.link ? (
                <div className="flex flex-col items-start gap-4 rounded-lg bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                  {initiative.badge ? (
                    <Image
                      src={initiative.badge.src}
                      alt={initiative.badge.alt}
                      width={initiative.badge.width ?? 370}
                      height={initiative.badge.height ?? 147}
                      sizes="16rem"
                      className="h-auto w-56 max-w-full"
                    />
                  ) : null}
                  {initiative.link ? (
                    <Link
                      href={initiative.link.href}
                      className="group inline-flex items-center gap-2 rounded-sm font-display font-semibold text-brand-700 underline-offset-4 hover:underline focus-visible:focus-ring"
                    >
                      {initiative.link.label}
                      <ArrowRight
                        aria-hidden
                        className="size-4 transition-transform group-hover:translate-x-0.5"
                      />
                    </Link>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
        <Gallery images={initiative.gallery} label={initiative.title} />
      </div>
    </section>
  );
}
