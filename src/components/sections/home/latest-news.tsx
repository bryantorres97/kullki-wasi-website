import { Reveal, RevealGroup } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { NewsCard } from "@/components/sections/news/news-card";
import { cn } from "@/lib/utils/cn";
import type { NewsItem } from "@/types/domain/news";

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
