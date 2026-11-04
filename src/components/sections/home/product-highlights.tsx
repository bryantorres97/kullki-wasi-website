import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { createElement } from "react";
import { RateSeal } from "@/components/brand/rate-seal";
import { Reveal, RevealGroup } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { splitFigure } from "@/lib/home";
import { resolveIcon } from "@/lib/icons";
import { cn } from "@/lib/utils/cn";
import type { ProductHighlight } from "@/types/domain/home";

/**
 * La primera tarjeta (la campaña del momento) ocupa la fila entera sobre verde 900 con su
 * cifra en sello; las demás van de tres en tres. Con media fila, las otras tres quedaban de
 * ~180px y partían los nombres en tres líneas. En móvil, carrusel con snap.
 */
export function ProductHighlights({ products }: { products: ProductHighlight[] }) {
  const [lead, ...rest] = products;
  if (!lead) return null;

  return (
    <section aria-labelledby="productos-destacados" className="section-y">
      <div className="shell flex flex-col gap-10">
        <SectionHeading
          id="productos-destacados"
          eyebrow="Productos"
          title="Soluciones para cada etapa de tu vida"
          link={{ label: "Ver todos los productos", href: "/productos" }}
        />
        <RevealGroup
          as="ul"
          className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 md:mx-0 md:grid md:grid-cols-12 md:overflow-visible md:px-0 md:pb-0"
        >
          <Reveal as="li" className="w-[85%] shrink-0 snap-start md:col-span-12 md:w-auto">
            <LeadCard product={lead} />
          </Reveal>
          {rest.map((product) => (
            <Reveal
              as="li"
              key={product.href}
              className="w-[72%] shrink-0 snap-start md:col-span-4 md:w-auto"
            >
              <SmallCard product={product} />
            </Reveal>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}

const cardBase =
  "group relative isolate flex h-full flex-col overflow-hidden rounded-lg transition-[transform,box-shadow] duration-300 ease-out-soft hover:-translate-y-1 hover:shadow-card has-[a:focus-visible]:-translate-y-1 has-[a:focus-visible]:focus-ring";

/** El enlace del título cubre la tarjeta entera; el foco se dibuja en la tarjeta. */
const coverLink = "after:absolute after:inset-0 after:z-10 focus-visible:outline-none";

/** Franja amarilla inferior que aparece en hover/foco. */
function HoverStripe() {
  return (
    <span
      aria-hidden
      className="absolute inset-x-0 bottom-0 h-1.5 origin-left scale-x-0 bg-accent-500 transition-transform duration-300 ease-out-soft group-hover:scale-x-100 group-has-[a:focus-visible]:scale-x-100"
    />
  );
}

function MoreLabel({ className }: { className: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-flex items-center gap-2 font-display font-semibold", className)}
    >
      Conocer más
      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
    </span>
  );
}

function LeadCard({ product }: { product: ProductHighlight }) {
  const figure = product.figure ? splitFigure(product.figure) : null;
  return (
    <article className={cn(cardBase, "min-h-72 bg-brand-900 p-8 text-white lg:p-12")}>
      {product.image ? (
        <>
          <Image
            src={product.image.src}
            alt=""
            fill
            sizes="(min-width: 1024px) 50vw, 85vw"
            className="-z-20 object-cover"
          />
          <span aria-hidden className="absolute inset-0 -z-10 bg-brand-900/80" />
        </>
      ) : (
        <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-glow-dark" />
      )}
      <div className="flex flex-1 flex-col justify-between gap-8 sm:flex-row sm:items-end">
        <div className="flex max-w-md flex-col gap-3">
          <h3 className="text-display-md">
            <Link href={product.href} className={coverLink}>
              {product.title}
            </Link>
          </h3>
          {product.tagline ? <p className="text-body-lg text-white/85">{product.tagline}</p> : null}
          <MoreLabel className="mt-2 text-accent-500" />
        </div>
        {figure ? (
          <RateSeal
            size="lg"
            value={figure.value}
            suffix={figure.suffix}
            label={product.figureLabel}
          />
        ) : null}
      </div>
      <HoverStripe />
    </article>
  );
}

/** Ahorros, créditos e inversiones: icono centrado en un sello verde sobre un resplandor. */
function SmallCard({ product }: { product: ProductHighlight }) {
  return (
    <article
      className={cn(
        cardBase,
        "min-h-72 items-center border border-surface-200 bg-white px-6 pt-10 pb-8 text-center",
      )}
    >
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 -z-10 h-32 origin-top bg-glow [mask-image:linear-gradient(to_bottom,black_45%,transparent)] transition-transform duration-500 ease-out-soft group-hover:scale-y-125"
      />
      <span
        aria-hidden
        className="relative flex size-20 items-center justify-center rounded-full bg-brand-gradient text-white shadow-card ring-8 ring-white transition-transform duration-300 ease-out-soft group-hover:-translate-y-1 group-hover:rotate-6"
      >
        {createElement(resolveIcon(product.icon), { className: "size-9", strokeWidth: 1.75 })}
        <span className="absolute top-1 right-1 size-4 rounded-full bg-accent-500 ring-2 ring-white" />
      </span>
      <h3 className="mt-6 font-display text-xl font-bold text-ink">
        <Link href={product.href} className={coverLink}>
          {product.title}
        </Link>
      </h3>
      {product.tagline ? (
        <p className="mt-2 max-w-xs text-sm text-ink-muted">{product.tagline}</p>
      ) : null}
      {product.figure ? (
        <p className="mt-3 font-display text-lg font-bold text-brand-700 tabular">
          {product.figure}
          {product.figureLabel ? (
            <span className="ml-1 text-sm font-medium text-ink-muted">{product.figureLabel}</span>
          ) : null}
        </p>
      ) : null}
      <MoreLabel className="mt-auto pt-6 text-brand-600" />
      <HoverStripe />
    </article>
  );
}
