import Link from "next/link";
import { Reveal, RevealGroup } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import {
  AUDIENCE_FILTERS,
  KIND_LABEL,
  audienceHref,
  matchesAudience,
  type AudienceFilter,
} from "@/lib/products";
import { cn } from "@/lib/utils/cn";
import type { Product, ProductKind, Service } from "@/types/domain/product";
import { ProductCard } from "./product-card";
import { ServiceCard } from "./service-card";

const GROUPS: readonly { kind: ProductKind; eyebrow: string; title: string }[] = [
  { kind: "savings", eyebrow: "Ahorros", title: "Cuentas para guardar y hacer crecer" },
  { kind: "credit", eyebrow: "Créditos", title: "Financiamiento para tus proyectos" },
  { kind: "investment", eyebrow: "Inversiones", title: "Tu dinero trabajando a plazo fijo" },
];

/**
 * Catálogo completo de `/productos`. Sin hooks: lo pinta el servidor con «Todos» y lo
 * vuelve a pintar `FilteredCatalog` en el cliente con el filtro de la URL (`?para=`).
 */
export function ProductCatalog({
  products,
  services,
  filter,
}: {
  products: Product[];
  services: Service[];
  filter: AudienceFilter;
}) {
  const visible = products.filter((p) => matchesAudience(p.audience, filter));

  return (
    <div className="flex flex-col gap-16 lg:gap-24">
      <nav aria-label="Filtrar productos por público">
        <ul className="flex w-fit max-w-full [scrollbar-width:none] gap-1 overflow-x-auto rounded-pill bg-surface-100 p-1">
          {AUDIENCE_FILTERS.map((f) => {
            const active = f.key === filter;
            return (
              <li key={f.key}>
                <Link
                  href={audienceHref(f.key)}
                  scroll={false}
                  replace
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex h-10 shrink-0 items-center rounded-pill px-5 font-display text-sm font-semibold whitespace-nowrap transition-colors focus-visible:focus-ring",
                    active ? "bg-brand-600 text-white" : "text-ink-muted hover:text-ink",
                  )}
                >
                  {f.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {visible.length === 0 ? (
        <p role="status" className="text-body-lg text-ink-muted">
          No hay productos para este público por ahora.{" "}
          <Link href="/productos" className="font-semibold text-brand-600 underline">
            Ver todos
          </Link>
        </p>
      ) : null}

      {GROUPS.map(({ kind, eyebrow, title }) => {
        const items = visible.filter((p) => p.kind === kind);
        if (items.length === 0) return null;
        const id = `grupo-${kind}`;
        return (
          <section key={kind} aria-labelledby={id} className="flex flex-col gap-8">
            <SectionHeading
              id={id}
              eyebrow={eyebrow}
              title={title}
              link={{
                label: `Ver ${KIND_LABEL[kind].plural.toLowerCase()}`,
                href: KIND_LABEL[kind].path,
              }}
            />
            <RevealGroup as="ul" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {items.map((product) => (
                <Reveal as="li" key={product.slug}>
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </RevealGroup>
          </section>
        );
      })}

      {services.length && filter !== "ninos" ? (
        <section aria-labelledby="grupo-servicios" className="flex flex-col gap-8">
          <SectionHeading
            id="grupo-servicios"
            eyebrow="Servicios"
            title="Giros, pagos y canales para tu día a día"
            link={{ label: "Ver servicios", href: "/productos/servicios" }}
          />
          <RevealGroup as="ul" className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <Reveal as="li" key={service.slug}>
                <ServiceCard service={service} />
              </Reveal>
            ))}
          </RevealGroup>
        </section>
      ) : null}
    </div>
  );
}
