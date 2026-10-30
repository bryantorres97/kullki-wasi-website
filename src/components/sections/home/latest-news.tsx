import Image from "next/image";
import Link from "next/link";
import { Reveal, RevealGroup } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { Pill } from "@/components/ui/pill";
import { cn } from "@/lib/utils/cn";
import type { NewsItem } from "@/types/domain/news";

const date = new Intl.DateTimeFormat("es-EC", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** Últimas tres noticias. Una fijada (`pinned`) ocupa el doble de ancho en escritorio. */
export function LatestNews({ items }: { items: NewsItem[] }) {
  if (items.length === 0) return null;
  const featured = items[0]!.pinned;

  return (
    <section aria-labelledby="noticias" className="section-y">
      <div className="shell flex flex-col gap-10">
        <SectionHeading
          id="noticias"
          eyebrow="Noticias"
          title="Lo que pasa en tu cooperativa"
          link={{ label: "Todas las noticias", href: "/noticias" }}
        />
        <RevealGroup
          as="ul"
          className={cn(
            "grid gap-6 md:grid-cols-2",
            featured ? "lg:grid-cols-4" : "lg:grid-cols-3",
          )}
        >
          {items.map((item, i) => (
            <Reveal as="li" key={item.slug} className={cn(featured && i === 0 && "md:col-span-2")}>
              <NewsCard item={item} large={featured && i === 0} />
            </Reveal>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}

function NewsCard({ item, large }: { item: NewsItem; large: boolean }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-surface-200 bg-white transition-[transform,box-shadow] duration-300 ease-out-soft hover:-translate-y-1 hover:shadow-card has-[a:focus-visible]:focus-ring">
      <div className="relative aspect-video bg-surface-100">
        {item.cover ? (
          <Image
            src={item.cover.src}
            alt=""
            fill
            sizes={
              large
                ? "(min-width: 1024px) 50vw, 100vw"
                : "(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw"
            }
            className="object-cover"
          />
        ) : (
          <span aria-hidden className="absolute inset-0 pattern-chumbi" />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <div className="flex flex-wrap items-center gap-3 text-caption text-ink-muted">
          <Pill tone={item.category === "comunicado" ? "dark" : "soft"} size="sm">
            {item.categoryLabel}
          </Pill>
          <time dateTime={item.publishedOn}>{date.format(new Date(item.publishedOn))}</time>
        </div>
        <h3
          className={cn("font-display font-bold text-ink", large ? "text-display-sm" : "text-lg")}
        >
          <Link
            href={item.href}
            className="group-hover:text-brand-700 after:absolute after:inset-0 focus-visible:outline-none"
          >
            {item.title}
          </Link>
        </h3>
        {item.excerpt ? (
          <p className="line-clamp-3 text-sm text-ink-muted">{item.excerpt}</p>
        ) : null}
      </div>
    </article>
  );
}
