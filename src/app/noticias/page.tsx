import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { NewsCard } from "@/components/sections/news/news-card";
import { Pagination } from "@/components/sections/news/pagination";
import { Pill } from "@/components/ui/pill";
import { Skeleton } from "@/components/ui/misc";
import { formatDate } from "@/lib/format";
import { NEWS_FILTERS, newsListHref, parseNewsSearch } from "@/lib/news";
import { pageMetadata } from "@/lib/seo/metadata";
import { withFallback } from "@/lib/strapi/fallback";
import { cn } from "@/lib/utils/cn";
import { getNews } from "@/services/news.service";
import type { NewsItem } from "@/types/domain/news";

const PATH = "/noticias";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Noticias",
    description:
      "Campañas, comunicados y eventos de la Cooperativa de Ahorro y Crédito Kullki Wasi.",
    path: PATH,
  }),
  alternates: { canonical: PATH, types: { "application/rss+xml": `${PATH}/feed.xml` } },
};

export default function NewsPage({ searchParams }: PageProps<"/noticias">) {
  return (
    <>
      <PageHeader
        header={{
          eyebrow: "Sala de prensa",
          title: "Noticias",
          intro: "Campañas, comunicados y eventos de tu cooperativa.",
          links: [],
        }}
        crumbs={[{ name: "Noticias", path: PATH }]}
        variant="plain"
      />
      <section className="shell flex flex-col gap-10 py-12 lg:py-16">
        {/* `searchParams` se lee dentro de Suspense: el HTML estático lleva el esqueleto. */}
        <Suspense fallback={<NewsSkeleton />}>
          <NewsListing searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}

async function NewsListing({ searchParams }: Pick<PageProps<"/noticias">, "searchParams">) {
  const { category, page } = parseNewsSearch(await searchParams);
  const { items, pagination } = await withFallback(
    () => getNews({ page, category }),
    { items: [], pagination: { page: 1, pageSize: 12, pageCount: 0, total: 0 } },
    "noticias",
  );
  // La fijada se destaca solo en la primera página sin filtro.
  const featured = page === 1 && !category && items[0]?.pinned ? items[0] : null;
  const rest = featured ? items.slice(1) : items;

  return (
    <>
      <nav aria-label="Filtrar por categoría">
        <ul className="flex flex-wrap gap-2">
          {NEWS_FILTERS.map((f) => {
            const active = (f.value ?? undefined) === category;
            return (
              <li key={f.label}>
                <Link
                  href={newsListHref({ category: f.value })}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex h-10 items-center rounded-pill px-5 font-display text-sm font-semibold transition-colors focus-visible:focus-ring",
                    active
                      ? "bg-brand-600 text-white"
                      : "bg-surface-100 text-ink-muted hover:text-ink",
                  )}
                >
                  {f.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {featured ? <FeaturedNews item={featured} /> : null}

      {rest.length ? (
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((item) => (
            <li key={item.slug}>
              <NewsCard item={item} />
            </li>
          ))}
        </ul>
      ) : !featured ? (
        <p className="rounded-lg border border-dashed border-surface-400 p-8 text-ink-muted">
          {category
            ? "No hay publicaciones en esta categoría todavía."
            : "Aún no hay noticias publicadas."}
        </p>
      ) : null}

      <Pagination
        page={pagination.page}
        pageCount={pagination.pageCount}
        href={(p) => newsListHref({ category, page: p })}
      />
    </>
  );
}

/** Noticia fijada: a todo el ancho, imagen a la izquierda. */
function FeaturedNews({ item }: { item: NewsItem }) {
  return (
    <article className="group relative grid overflow-hidden rounded-xl border border-surface-200 bg-white has-[a:focus-visible]:focus-ring md:grid-cols-2">
      <div className="relative aspect-video bg-surface-100 md:aspect-auto md:min-h-80">
        {item.cover ? (
          <Image
            src={item.cover.src}
            alt=""
            fill
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <span aria-hidden className="absolute inset-0 pattern-chumbi" />
        )}
      </div>
      <div className="flex flex-col justify-center gap-4 p-8 lg:p-12">
        <div className="flex flex-wrap items-center gap-3 text-caption text-ink-muted">
          <Pill tone="yellow" size="sm">
            Destacada
          </Pill>
          <Pill tone={item.category === "comunicado" ? "dark" : "soft"} size="sm">
            {item.categoryLabel}
          </Pill>
          <time dateTime={item.publishedOn}>{formatDate(item.publishedOn)}</time>
        </div>
        <h2 className="text-display-sm text-ink">
          <Link
            href={item.href}
            className="group-hover:text-brand-700 after:absolute after:inset-0 focus-visible:outline-none"
          >
            {item.title}
          </Link>
        </h2>
        {item.excerpt ? <p className="text-ink-muted">{item.excerpt}</p> : null}
      </div>
    </article>
  );
}

function NewsSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-10">
      <Skeleton className="h-10 w-full max-w-lg" />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-80" />
        ))}
      </div>
    </div>
  );
}
