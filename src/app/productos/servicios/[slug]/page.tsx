import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { kullkiOnlineLink } from "@/components/layout/header";
import { PageHeader, PageHeaderSkeleton } from "@/components/layout/page-header";
import {
  AppBlock,
  AtmCallout,
  PaymentsBlock,
  RemittancesBlock,
  ServiceBlock,
  serviceKind,
} from "@/components/sections/products/service-blocks";
import { pageMetadata } from "@/lib/seo/metadata";
import { withFallback } from "@/lib/strapi/fallback";
import { paramsFrom } from "@/lib/static-params";
import { getServiceBySlug, getServiceSlugs } from "@/services/product.service";
import { getSiteSettings } from "@/services/site.service";

export const generateStaticParams = async () => paramsFrom("slug", await getServiceSlugs());

export async function generateMetadata({
  params,
}: PageProps<"/productos/servicios/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return {};
  return pageMetadata({
    title: service.seo.title?.replace(/\s*\|\s*Kullki Wasi$/i, "") ?? service.name,
    description:
      service.seo.description ??
      service.summary ??
      `${service.name} en la Cooperativa Kullki Wasi.`,
    path: service.href,
    image: service.seo.image?.src,
  });
}

/**
 * Ficha de un servicio: la misma pieza que en `/productos/servicios`, con su propia URL
 * (enlazable desde el menú, campañas y buscadores). `params` dentro de `Suspense`, como en
 * las fichas de producto (`lib/product-route.tsx`).
 */
export default function ServicePage({ params }: PageProps<"/productos/servicios/[slug]">) {
  return (
    <Suspense fallback={<PageHeaderSkeleton />}>
      <ServiceContent params={params} />
    </Suspense>
  );
}

async function ServiceContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [service, settings] = await Promise.all([
    getServiceBySlug(slug),
    withFallback(getSiteSettings, null, "site-settings"),
  ]);
  if (!service) notFound();

  const kind = serviceKind(service.slug);
  const block =
    kind === "remittances" ? (
      <RemittancesBlock service={service} />
    ) : kind === "payments" ? (
      <PaymentsBlock service={service} />
    ) : kind === "app" ? (
      <AppBlock
        service={service}
        appStoreUrl={settings?.appStoreUrl}
        playStoreUrl={settings?.playStoreUrl}
        kullkiOnline={kullkiOnlineLink(settings?.kullkiOnlineUrl)}
      />
    ) : (
      <ServiceBlock service={service} />
    );

  return (
    <>
      <PageHeader
        variant="plain"
        header={{ eyebrow: "Servicios", title: service.name, links: [] }}
        crumbs={[
          { name: "Productos", path: "/productos" },
          { name: "Servicios", path: "/productos/servicios" },
          { name: service.name, path: service.href },
        ]}
      />
      {block}
      <AtmCallout />
    </>
  );
}
