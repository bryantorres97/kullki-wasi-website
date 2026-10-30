import { ArrowRight, HandHeart, Leaf } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { IconBadge } from "@/components/brand/icon-badge";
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
        fallbackPoster={PHOTOS.nosotrosMadreEHija}
      />

      {page.programs.length ? (
        <section aria-labelledby="programas" className="section-y">
          <div className="shell flex flex-col gap-10">
            <SectionHeading
              id="programas"
              eyebrow="Programas"
              title="Cómo devolvemos a la comunidad"
            />
            <RevealGroup as="ul" className="grid gap-5 md:grid-cols-3">
              {page.programs.map((p) => (
                <Reveal
                  as="li"
                  key={p.title}
                  className="flex flex-col gap-4 rounded-lg border border-surface-200 bg-white p-7"
                >
                  <IconBadge icon={resolveIcon(p.icon, HandHeart)} />
                  <h3 className="font-display text-xl font-bold text-ink">{p.title}</h3>
                  {p.description ? <p className="text-ink-muted">{p.description}</p> : null}
                </Reveal>
              ))}
            </RevealGroup>
          </div>
        </section>
      ) : null}

      <InitiativeBlock initiative={page.social} id="social" eyebrow="Social" icon="social" />
      <InitiativeBlock
        initiative={page.environmental}
        id="ambiental"
        eyebrow="Ambiental"
        icon="environmental"
      />

      <section className="shell pb-4">
        <Link
          href="/noticias?categoria=evento"
          className="group flex items-center justify-between gap-4 rounded-lg bg-brand-900 px-6 py-5 font-display font-semibold text-white hover:bg-brand-700 focus-visible:focus-ring"
        >
          Mira nuestros eventos y actividades en Noticias
          <ArrowRight
            aria-hidden
            className="size-5 text-accent-500 transition-transform group-hover:translate-x-1"
          />
        </Link>
      </section>

      <SubnavCards title="Conoce más de la cooperativa" items={moreAboutExcept(PATH)} />
    </>
  );
}

/**
 * Bloque Social / Ambiental: texto, video y galería. Si el CMS solo trae el título, el
 * bloque no se pinta (un encabezado sin contenido no informa nada).
 */
function InitiativeBlock({
  initiative,
  id,
  eyebrow,
  icon,
}: {
  initiative?: Initiative;
  id: string;
  eyebrow: string;
  icon: "social" | "environmental";
}) {
  if (!initiative || (!initiative.body && !initiative.video && initiative.gallery.length === 0)) {
    return null;
  }
  const environmental = icon === "environmental";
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
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="flex flex-col gap-8">
            {initiative.body ? <MarkdownProse source={initiative.body} /> : null}
            {initiative.video ? <YouTubeEmbed video={initiative.video} /> : null}
          </div>
          <Gallery images={initiative.gallery} label={initiative.title} />
        </div>
      </div>
    </section>
  );
}
