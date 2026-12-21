import { ArrowRight, Check, MessageCircle, Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { Illustration, illustrationFor } from "@/components/brand/illustrations";
import { RateSeal } from "@/components/brand/rate-seal";
import { FaqSection } from "@/components/sections/faq-section";
import { JsonLd } from "@/components/seo/json-ld";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Breadcrumbs, Skeleton } from "@/components/ui/misc";
import { MarkdownProse } from "@/components/ui/prose";
import { PHONES } from "@/config/institution";
import { formatDate } from "@/lib/format";
import {
  KIND_LABEL,
  keyFacts,
  primaryAction,
  productFigure,
  productTitleTransition,
  termsEffectiveFrom,
} from "@/lib/products";
import { breadcrumbSchema, financialProductSchema } from "@/lib/seo/structured-data";
import { whatsappHref } from "@/lib/whatsapp";
import type { Product } from "@/types/domain/product";
import { ProductCard } from "./product-card";

/**
 * Ficha de producto compartida por ahorros, créditos e inversiones. Cada bloque se pinta
 * solo si el CMS trae su contenido; lo que falta se cubre con un camino a un asesor, nunca
 * con texto inventado (requisitos y condiciones son contenido regulado).
 */
export function ProductDetail({
  product,
  related,
  whatsapp,
}: {
  product: Product;
  related: Product[];
  whatsapp?: { number: string; message: string };
}) {
  const family = KIND_LABEL[product.kind];
  const crumbs = [
    { name: "Inicio", path: "/" },
    { name: "Productos", path: "/productos" },
    { name: family.plural, path: family.path },
    { name: product.name, path: product.href },
  ];
  const figure = productFigure(product);
  const facts = keyFacts(product);
  const effectiveFrom = termsEffectiveFrom(product);
  const hasBody =
    !!product.description ||
    product.benefits.length > 0 ||
    product.requirements.length > 0 ||
    product.conditions.length > 0;

  return (
    <>
      <header className="relative isolate overflow-hidden bg-brand-900 pt-10 pb-[calc(4vw+3rem)] text-white slant-bottom lg:pt-14">
        {product.cover ? (
          <>
            <Image
              src={product.cover.src}
              alt=""
              fill
              priority
              sizes="100vw"
              className="-z-20 object-cover"
            />
            <span
              aria-hidden
              className="absolute inset-0 -z-10 bg-linear-to-r from-brand-900 via-brand-900/90 to-brand-900/55"
            />
          </>
        ) : (
          <span aria-hidden className="absolute inset-0 -z-10 bg-glow-dark opacity-40" />
        )}
        <div className="shell flex flex-col gap-8">
          <Breadcrumbs items={crumbs} tone="dark" />
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-16">
            <div className="flex flex-col gap-5">
              {product.logo ? (
                <span className="relative h-24 w-56 overflow-hidden rounded-lg bg-white">
                  <Image
                    src={product.logo.src}
                    alt=""
                    fill
                    sizes="224px"
                    className="object-contain p-3"
                  />
                </span>
              ) : (
                <Illustration name={illustrationFor(product.icon, "savings")} className="size-24" />
              )}
              <ViewTransition
                name={productTitleTransition(product.href)}
                share="morph"
                default="none"
              >
                <h1 className="w-fit text-display-lg">{product.name}</h1>
              </ViewTransition>
              {(product.tagline ?? product.summary) ? (
                <p className="max-w-2xl text-body-lg text-white/90">
                  {product.tagline ?? product.summary}
                </p>
              ) : null}
            </div>
            {figure ? (
              <RateSeal
                size="lg"
                prefix={product.kind === "credit" && !product.figure ? "Desde" : undefined}
                value={figure.value}
                suffix={figure.suffix}
                label={figure.label || undefined}
              />
            ) : null}
          </div>
        </div>
      </header>

      <div className="shell grid gap-12 section-y lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
        <div className="flex min-w-0 flex-col gap-14">
          {facts.length ? (
            <section aria-labelledby="condiciones-clave" className="flex flex-col gap-5">
              <h2 id="condiciones-clave" className="text-display-sm text-ink">
                Condiciones
              </h2>
              <dl className="grid gap-px overflow-hidden rounded-lg border border-surface-200 bg-surface-200 sm:grid-cols-2 sm:[&>:last-child:nth-child(odd)]:col-span-2">
                {facts.map((f) => (
                  <div key={f.label} className="flex flex-col gap-1 bg-white p-5">
                    <dt className="text-caption text-ink-muted">{f.label}</dt>
                    <dd className="font-display text-xl font-bold text-brand-700 tabular">
                      {f.value}
                    </dd>
                  </div>
                ))}
              </dl>
              {effectiveFrom ? (
                <p className="text-caption text-ink-muted">
                  Valores referenciales vigentes desde el {formatDate(effectiveFrom)}.
                </p>
              ) : null}
            </section>
          ) : null}

          {product.description ? <MarkdownProse source={product.description} /> : null}

          {product.benefits.length ? (
            <section aria-labelledby="beneficios" className="flex flex-col gap-5">
              <h2 id="beneficios" className="text-display-sm text-ink">
                Beneficios
              </h2>
              <ul className="grid gap-4 sm:grid-cols-2">
                {product.benefits.map((b) => (
                  <li key={b} className="flex gap-3">
                    <Check
                      aria-hidden
                      className="mt-0.5 size-5 shrink-0 text-brand-600"
                      strokeWidth={2.5}
                    />
                    {b}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {product.requirements.length ? (
            <section aria-labelledby="requisitos" className="flex flex-col gap-2">
              <h2 id="requisitos" className="text-display-sm text-ink">
                Requisitos
              </h2>
              {product.requirements.length === 1 ? (
                <div className="mt-3">
                  <RequirementList items={product.requirements[0]!.items} />
                </div>
              ) : (
                <Accordion type="multiple" defaultValue={["r0"]}>
                  {product.requirements.map((group, i) => (
                    <AccordionItem key={group.title} value={`r${i}`}>
                      <AccordionTrigger>{group.title}</AccordionTrigger>
                      <AccordionContent>
                        <RequirementList items={group.items} />
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              )}
            </section>
          ) : null}

          {product.conditions.length ? (
            <section aria-labelledby="mas-condiciones" className="flex flex-col gap-5">
              <h2 id="mas-condiciones" className="text-display-sm text-ink">
                A tener en cuenta
              </h2>
              <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-brand-600">
                {product.conditions.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </section>
          ) : null}

          {!hasBody ? (
            <section
              aria-labelledby="requisitos-asesor"
              className="flex flex-col gap-3 rounded-lg bg-brand-50 p-6 lg:p-8"
            >
              <h2 id="requisitos-asesor" className="font-display text-xl font-bold text-ink">
                Requisitos y documentos
              </h2>
              <p className="text-ink-muted">
                Un asesor te indica los requisitos vigentes y los documentos que necesitas según tu
                caso. Visítanos en cualquier agencia o llámanos.
              </p>
            </section>
          ) : null}
        </div>

        <aside aria-label="Acciones" className="lg:sticky lg:top-24 lg:self-start">
          <StickyActionCard product={product} whatsapp={whatsapp} />
        </aside>
      </div>

      <FaqSection items={product.faq} id="preguntas-producto" className="bg-surface-50" />
      <RelatedProducts products={related} family={family} />

      <JsonLd data={financialProductSchema(product)} />
      <JsonLd data={breadcrumbSchema(crumbs)} />
    </>
  );
}

function RequirementList({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-brand-600" strokeWidth={2.5} />
          {item}
        </li>
      ))}
    </ul>
  );
}

function StickyActionCard({
  product,
  whatsapp,
}: {
  product: Product;
  whatsapp?: { number: string; message: string };
}) {
  const action = primaryAction(product);
  return (
    <div className="flex flex-col gap-5 rounded-lg border border-surface-200 bg-white p-6 shadow-card">
      <p className="font-display text-lg font-bold text-ink">¿Te interesa {product.name}?</p>
      <Button asChild size="lg" icon={<ArrowRight aria-hidden className="size-4" />}>
        <Link href={action.href}>{action.label}</Link>
      </Button>
      {whatsapp ? (
        <Button asChild variant="outline" icon={<MessageCircle aria-hidden className="size-4" />}>
          <a
            href={whatsappHref(
              whatsapp.number,
              `Hola, quisiera información sobre ${product.name}.`,
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            Hablar con un asesor
            <span className="sr-only"> por WhatsApp (abre en otra pestaña)</span>
          </a>
        </Button>
      ) : null}
      <a
        href={`tel:${PHONES.mainE164}`}
        className="flex items-center gap-3 rounded-md border-t border-surface-200 pt-5 text-sm text-ink-muted focus-visible:focus-ring"
      >
        <Phone aria-hidden className="size-5 text-brand-600" />
        <span>
          Llámanos al <span className="font-semibold text-ink tabular">{PHONES.main}</span>
        </span>
      </a>
    </div>
  );
}

function RelatedProducts({
  products,
  family,
}: {
  products: Product[];
  family: { plural: string; path: string };
}) {
  if (products.length === 0) return null;
  return (
    <section aria-labelledby="relacionados" className="section-y">
      <div className="shell flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="relacionados" className="text-display-md text-ink">
            También te puede interesar
          </h2>
          <Link
            href={family.path}
            className="group inline-flex items-center gap-2 rounded-sm font-display font-semibold text-brand-600 underline-offset-4 hover:underline focus-visible:focus-ring"
          >
            Todos los {family.plural.toLowerCase()}
            <ArrowRight
              aria-hidden
              className="size-4 transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </div>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <li key={p.slug}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Esqueleto de la ficha mientras llegan los datos (solo en slugs no prerenderizados). */
export function ProductDetailSkeleton() {
  return (
    <>
      <div className="bg-brand-900 pt-10 pb-[calc(4vw+3rem)] slant-bottom lg:pt-14">
        <div className="shell flex flex-col gap-6">
          <Skeleton className="h-4 w-64 bg-white/15" />
          <Skeleton className="size-18 rounded-full bg-white/15" />
          <Skeleton className="h-12 w-full max-w-md bg-white/15" />
        </div>
      </div>
      <div className="shell grid gap-12 section-y lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Skeleton className="h-64 rounded-lg" />
        <Skeleton className="h-56 rounded-lg" />
      </div>
    </>
  );
}
