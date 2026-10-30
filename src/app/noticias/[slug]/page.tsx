import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/ui/misc";
import { DocumentList } from "@/components/sections/institutional/document-list";
import { NewsCard } from "@/components/sections/news/news-card";
import { ShareButtons } from "@/components/sections/news/share-buttons";
import { SectionHeading } from "@/components/sections/section-heading";
import { JsonLd } from "@/components/seo/json-ld";
import { Pill } from "@/components/ui/pill";
import { MarkdownProse } from "@/components/ui/prose";
import { Skeleton } from "@/components/ui/misc";
import { formatDate } from "@/lib/format";
import { absoluteUrl, pageMetadata } from "@/lib/seo/metadata";
import { breadcrumbSchema, newsArticleSchema } from "@/lib/seo/structured-data";
import { withFallback } from "@/lib/strapi/fallback";
import { paramsFrom } from "@/lib/static-params";
import { cn } from "@/lib/utils/cn";
import { getLatestNews, getNewsBySlug, getNewsSlugs } from "@/services/news.service";

type Props = PageProps<"/noticias/[slug]">;

const loadArticle = (slug: string) =>
  withFallback(() => getNewsBySlug(slug), null, `noticia ${slug}`);

export async function generateStaticParams() {
  return paramsFrom("slug", await withFallback(() => getNewsSlugs(), [], "slugs de noticias"));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = await loadArticle(slug);
  if (!item) return { title: "Noticia no encontrada", robots: { index: false } };
  const meta = pageMetadata({
    title: item.seo.title?.replace(/\s*\|\s*Kullki Wasi$/i, "") ?? item.title,
    description: item.seo.description ?? item.excerpt ?? item.title,
    path: item.href,
    image: item.seo.image?.src ?? item.cover?.src,
  });
  return {
    ...meta,
    openGraph: { ...meta.openGraph, type: "article", publishedTime: item.publishedOn },
  };
}

export default function NewsArticlePage({ params }: Props) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <Article params={params} />
    </Suspense>
  );
}

async function Article({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const [item, latest] = await Promise.all([
    loadArticle(slug),
    withFallback(() => getLatestNews(4), [], "últimas noticias"),
  ]);
  if (!item) notFound();
  const others = latest.filter((n) => n.slug !== item.slug).slice(0, 3);
  const crumbs = [
    { name: "Noticias", path: "/noticias" },
    { name: item.title, path: item.href },
  ];

  return (
    <article>
      <header className="relative isolate bg-brand-900 text-white slant-bottom">
        <span aria-hidden className="absolute inset-0 -z-10 pattern-chumbi-dark opacity-50" />
        <div
          className={cn(
            "relative shell flex max-w-4xl flex-col gap-5 pt-10",
            item.cover ? "pb-[calc(4vw+7rem)] lg:pb-[calc(4vw+9rem)]" : "pb-[calc(4vw+3rem)]",
          )}
        >
          <Breadcrumbs items={[{ name: "Inicio", path: "/" }, ...crumbs]} tone="dark" />
          <div className="flex flex-wrap items-center gap-3 text-sm text-white/85">
            <Pill tone="yellow" size="sm">
              {item.categoryLabel}
            </Pill>
            <time dateTime={item.publishedOn}>{formatDate(item.publishedOn)}</time>
          </div>
          <h1 className="text-display-lg text-white">{item.title}</h1>
          {item.excerpt ? <p className="max-w-2xl text-lg text-white/90">{item.excerpt}</p> : null}
        </div>
      </header>

      <div className="shell grid max-w-4xl gap-12 py-12 lg:py-16">
        {item.cover ? (
          <div className="relative -mt-24 aspect-video overflow-hidden rounded-xl bg-surface-100 shadow-card lg:-mt-32">
            <Image
              src={item.cover.src}
              alt={item.cover.alt}
              fill
              priority
              sizes="(min-width: 1024px) 56rem, 100vw"
              className="object-cover"
            />
          </div>
        ) : null}
        <MarkdownProse source={item.body} />
        {item.attachments.length ? (
          <section aria-labelledby="adjuntos" className="flex flex-col gap-4">
            <h2 id="adjuntos" className="font-display text-xl font-bold text-ink">
              Documentos adjuntos
            </h2>
            <DocumentList documents={item.attachments} />
          </section>
        ) : null}
        <div className="border-t border-surface-200 pt-8">
          <ShareButtons url={absoluteUrl(item.href)} title={item.title} />
        </div>
      </div>

      {others.length ? (
        <aside aria-labelledby="otras-noticias" className="bg-surface-50 section-y">
          <div className="shell flex flex-col gap-10">
            <SectionHeading
              id="otras-noticias"
              title="Otras noticias"
              link={{ label: "Todas las noticias", href: "/noticias" }}
            />
            <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {others.map((n) => (
                <li key={n.slug}>
                  <NewsCard item={n} />
                </li>
              ))}
            </ul>
          </div>
        </aside>
      ) : null}

      <JsonLd data={newsArticleSchema(item)} />
      <JsonLd data={breadcrumbSchema([{ name: "Inicio", path: "/" }, ...crumbs])} />
    </article>
  );
}

function ArticleSkeleton() {
  return (
    <div aria-hidden>
      <div className="h-72 bg-brand-900" />
      <div className="shell flex max-w-4xl flex-col gap-4 py-12">
        <Skeleton className="aspect-video w-full" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-5/6" />
        <Skeleton className="h-5 w-2/3" />
      </div>
    </div>
  );
}
