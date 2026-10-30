import Image from "next/image";
import Link from "next/link";
import { Pill } from "@/components/ui/pill";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils/cn";
import type { NewsItem } from "@/types/domain/news";

/** Tarjeta de noticia (portada, listado y «Otras noticias»). Toda la tarjeta es el enlace. */
export function NewsCard({ item, large = false }: { item: NewsItem; large?: boolean }) {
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
          <time dateTime={item.publishedOn}>{formatDate(item.publishedOn)}</time>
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
