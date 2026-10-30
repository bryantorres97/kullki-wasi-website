import { ArrowRight, Check } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Hormiguita } from "@/components/brand/hormiguita";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { MarkdownProse } from "@/components/ui/prose";
import { keyFacts, primaryAction } from "@/lib/products";
import { cn } from "@/lib/utils/cn";
import type { Product } from "@/types/domain/product";

/** Fichas horizontales que saltan al bloque de cada cuenta en la misma página. */
export function SavingsSelector({ products }: { products: Product[] }) {
  return (
    <nav
      aria-label="Cuentas de ahorro"
      className="sticky top-[calc(4rem+3px)] z-20 border-b border-surface-200 bg-white/95 backdrop-blur"
    >
      <ul className="shell flex [scrollbar-width:none] gap-2 overflow-x-auto py-3">
        {products.map((p) => (
          <li key={p.slug} className="shrink-0">
            <a
              href={`#${p.slug}`}
              className="inline-flex h-11 items-center gap-2 rounded-pill border border-surface-200 bg-white pr-4 pl-1.5 font-display text-sm font-semibold text-ink transition-colors hover:border-brand-600 hover:text-brand-700 focus-visible:focus-ring"
            >
              {p.logo ? (
                <span className="relative size-8 overflow-hidden rounded-full bg-brand-50">
                  <Image
                    src={p.logo.src}
                    alt=""
                    fill
                    sizes="32px"
                    className="object-contain p-0.5"
                  />
                </span>
              ) : (
                <span aria-hidden className="size-8 rounded-full bg-brand-50" />
              )}
              {p.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * Bloque de una cuenta, con la imagen alternando de lado. Las cifras salen de
 * `savingsTerms`; si el CMS no publica ninguna, el bloque no inventa un hueco.
 */
export function SavingsAccount({ product, reverse }: { product: Product; reverse: boolean }) {
  const facts = keyFacts(product).slice(0, 3);
  const action = primaryAction(product);
  const headingId = `${product.slug}-titulo`;

  return (
    <section
      id={product.slug}
      aria-labelledby={headingId}
      className="scroll-mt-40 section-y [&+&]:border-t [&+&]:border-surface-200"
    >
      <div className="shell grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
        <AccountImage product={product} className={cn(reverse && "lg:order-2")} />
        <div className="flex flex-col gap-6">
          {product.cover && product.logo ? (
            <Image
              src={product.logo.src}
              alt=""
              width={product.logo.width ?? 160}
              height={product.logo.height ?? 64}
              className="h-14 w-auto self-start"
            />
          ) : null}
          <div className="flex flex-col gap-3">
            <h2 id={headingId} className="text-display-md text-ink">
              {product.name}
            </h2>
            {(product.tagline ?? product.summary) ? (
              <p className="text-body-lg text-ink-muted">{product.tagline ?? product.summary}</p>
            ) : null}
          </div>
          {facts.length ? <FactRow facts={facts} /> : null}
          {product.benefits.length ? <BenefitList items={product.benefits} /> : null}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button asChild>
              <Link href={action.href}>{action.label}</Link>
            </Button>
            <Link
              href={product.href}
              className="group inline-flex items-center gap-1.5 rounded-sm font-display font-semibold text-brand-600 underline-offset-4 hover:underline focus-visible:focus-ring"
            >
              Ver detalle<span className="sr-only"> de {product.name}</span>
              <ArrowRight
                aria-hidden
                className="size-4 transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Hormiguita tiene su propio tratamiento: fondo verde 50, la mascota y, si el CMS trae
 * preguntas del producto, un mini-FAQ para madres y padres.
 */
export function HormiguitaAccount({ product }: { product: Product }) {
  const facts = keyFacts(product).slice(0, 3);
  const action = primaryAction(product);
  const headingId = `${product.slug}-titulo`;

  return (
    <section
      id={product.slug}
      aria-labelledby={headingId}
      className="scroll-mt-40 bg-brand-50 section-y"
    >
      <div className="shell grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-20">
        <div className="relative mx-auto flex w-full max-w-sm flex-col items-center gap-6">
          {product.logo ? (
            <span className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-white shadow-card">
              <Image
                src={product.logo.src}
                alt=""
                fill
                sizes="(min-width: 1024px) 24rem, 90vw"
                className="object-contain p-8"
              />
            </span>
          ) : null}
          <Hormiguita
            pose="saludo"
            decorative
            className="absolute -right-4 -bottom-8 w-28"
            sizes="112px"
          />
        </div>
        <div className="flex flex-col gap-6">
          <p className="w-fit rounded-pill bg-accent-500 px-4 py-1.5 font-display text-sm font-bold text-ink">
            Para niñas, niños y jóvenes
          </p>
          <div className="flex flex-col gap-3">
            <h2 id={headingId} className="font-display text-display-md font-bold text-brand-900">
              {product.name}
            </h2>
            {(product.tagline ?? product.summary) ? (
              <p className="text-body-lg text-ink-muted">{product.tagline ?? product.summary}</p>
            ) : null}
          </div>
          {facts.length ? <FactRow facts={facts} /> : null}
          {product.benefits.length ? <BenefitList items={product.benefits} /> : null}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button asChild>
              <Link href={action.href}>{action.label}</Link>
            </Button>
            <Link
              href={product.href}
              className="group inline-flex items-center gap-1.5 rounded-sm font-display font-semibold text-brand-600 underline-offset-4 hover:underline focus-visible:focus-ring"
            >
              Ver detalle<span className="sr-only"> de {product.name}</span>
              <ArrowRight
                aria-hidden
                className="size-4 transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </div>
          {product.faq.length ? (
            <div className="mt-4 rounded-lg bg-white p-6">
              <h3 className="font-display text-lg font-bold text-ink">Para mamá y papá</h3>
              <Accordion type="single" collapsible>
                {product.faq.map((item, i) => (
                  <AccordionItem key={item.question} value={`h${i}`} className="first:border-t-0">
                    <AccordionTrigger className="text-base">{item.question}</AccordionTrigger>
                    <AccordionContent>
                      <MarkdownProse source={item.answer} />
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function AccountImage({ product, className }: { product: Product; className?: string }) {
  const image = product.cover ?? product.logo;
  return (
    <div
      className={cn(
        "relative aspect-[4/3] overflow-hidden rounded-xl",
        product.cover ? "bg-surface-100" : "bg-brand-50",
        className,
      )}
    >
      {image ? (
        <Image
          src={image.src}
          alt=""
          fill
          sizes="(min-width: 1024px) 45vw, 90vw"
          className={product.cover ? "object-cover" : "object-contain p-12"}
        />
      ) : (
        <span aria-hidden className="absolute inset-0 pattern-chumbi" />
      )}
    </div>
  );
}

export function FactRow({ facts }: { facts: { label: string; value: string }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {facts.map((f) => (
        <div key={f.label} className="flex flex-col gap-1 border-l-2 border-accent-500 pl-4">
          <dt className="text-caption text-ink-muted">{f.label}</dt>
          <dd className="font-display text-xl font-bold text-brand-700 tabular">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function BenefitList({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-ink">
          <span
            aria-hidden
            className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-accent-500"
          >
            <Check className="size-3.5 text-ink" strokeWidth={3} />
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
}
