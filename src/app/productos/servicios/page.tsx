import type { Metadata } from "next";
import { kullkiOnlineLink } from "@/components/layout/header";
import { PageHeader } from "@/components/layout/page-header";
import { CtaBand } from "@/components/sections/cta-band";
import { FaqSection } from "@/components/sections/faq-section";
import { CategoryIntro, EmptyCatalog } from "@/components/sections/products/category-intro";
import {
  AppBlock,
  AtmCallout,
  PaymentsBlock,
  RemittancesBlock,
  ServiceBlock,
  serviceKind,
} from "@/components/sections/products/service-blocks";
import { ServiceCard } from "@/components/sections/products/service-card";
import { PHOTOS } from "@/config/photos";
import { categoryMetadata, loadCategoryPage, loadServices } from "@/lib/product-pages";
import { withFallback } from "@/lib/strapi/fallback";
import { getSiteSettings } from "@/services/site.service";

const PATH = "/productos/servicios";

export const generateMetadata = (): Promise<Metadata> => categoryMetadata("services", PATH);

export default async function ServicesPage() {
  const [page, services, settings] = await Promise.all([
    loadCategoryPage("services"),
    loadServices(),
    withFallback(getSiteSettings, null, "site-settings"),
  ]);
  const kullkiOnline = kullkiOnlineLink(settings?.kullkiOnlineUrl);

  return (
    <>
      <PageHeader
        header={page.header}
        crumbs={[
          { name: "Productos", path: "/productos" },
          { name: page.header.title, path: PATH },
        ]}
        fallbackPoster={PHOTOS.heroComercianteTextiles}
      />

      {services.length > 1 ? (
        <section aria-labelledby="servicios-indice" className="shell py-12 lg:py-16">
          <h2 id="servicios-indice" className="text-display-sm text-ink">
            ¿Qué necesitas hacer hoy?
          </h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {services.map((service) => (
              <li key={service.slug}>
                <ServiceCard service={service} href={`#${service.slug}`} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {services.length ? (
        services.map((service, i) => {
          switch (serviceKind(service.slug)) {
            case "remittances":
              return <RemittancesBlock key={service.slug} service={service} />;
            case "payments":
              return <PaymentsBlock key={service.slug} service={service} reverse={i % 2 === 1} />;
            case "app":
              return (
                <AppBlock
                  key={service.slug}
                  service={service}
                  appStoreUrl={settings?.appStoreUrl}
                  playStoreUrl={settings?.playStoreUrl}
                  kullkiOnline={kullkiOnline}
                />
              );
            default:
              return <ServiceBlock key={service.slug} service={service} reverse={i % 2 === 1} />;
          }
        })
      ) : (
        <EmptyCatalog what="los servicios" />
      )}

      <AtmCallout />
      <CategoryIntro intro={page.intro} className="border-t border-surface-200" />
      <FaqSection items={page.faq} />
      {page.ctaBand ? <CtaBand band={page.ctaBand} /> : null}
    </>
  );
}
