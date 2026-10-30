import Link from "next/link";
import { Eyebrow } from "@/components/brand/eyebrow";
import { MountainLines } from "@/components/brand/mountain-lines";
import { ProductQuickSearch, type QuickSearchItem } from "@/components/layout/product-quick-search";
import { Button } from "@/components/ui/button";
import { SLOGAN } from "@/config/institution";
import { mapNotFoundPage } from "@/mappers/site.mapper";
import { getProducts, getServices } from "@/services/product.service";
import { getNotFoundPage } from "@/services/site.service";
import type { Link as CmsLink } from "@/types/domain/shared";

const KIND_LABEL = { savings: "Ahorro", credit: "Crédito", investment: "Inversión" } as const;

const DEFAULT_LINKS: CmsLink[] = [
  { label: "Ir al inicio", href: "/", external: false, variant: "primary" },
  { label: "Productos", href: "/productos", external: false, variant: "outline" },
  { label: "Agencias", href: "/agencias", external: false, variant: "link" },
  { label: "Contacto", href: "/contacto", external: false, variant: "link" },
];

async function loadSearchItems(): Promise<QuickSearchItem[]> {
  const [products, services] = await Promise.all([
    getProducts().catch(() => []),
    getServices().catch(() => []),
  ]);
  return [
    ...products.map((p) => ({ name: p.name, href: p.href, kind: KIND_LABEL[p.kind] })),
    ...services.map((s) => ({ name: s.name, href: s.href, kind: "Servicio" })),
  ];
}

export default async function NotFound() {
  const [page, items] = await Promise.all([
    getNotFoundPage().catch(() => mapNotFoundPage({ id: 0, documentId: "" })),
    loadSearchItems(),
  ]);
  const links = page.links.length ? page.links : DEFAULT_LINKS;

  return (
    <section className="relative isolate overflow-hidden bg-brand-50">
      <MountainLines className="pointer-events-none absolute -right-16 bottom-0 -z-10 w-[min(110vw,900px)] text-brand-100" />
      <div className="shell grid gap-12 py-16 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:py-24">
        <div className="flex flex-col gap-5">
          <Eyebrow>Error 404 · {SLOGAN}</Eyebrow>
          <h1 className="text-display-xl text-ink">Esta casa no tiene esa puerta</h1>
          <p className="max-w-xl text-body-lg text-ink-muted">
            {page.text ?? `${page.title}. Te ayudamos a encontrar lo que buscas.`}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {links.map((link) => (
              <Button
                key={link.href}
                asChild
                variant={link.variant === "accent" ? "accent" : link.variant}
              >
                <Link href={link.href}>{link.label}</Link>
              </Button>
            ))}
          </div>
        </div>
        {items.length ? <ProductQuickSearch items={items} /> : null}
      </div>
    </section>
  );
}
