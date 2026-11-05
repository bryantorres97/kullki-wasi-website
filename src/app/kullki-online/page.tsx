import { ArrowRight, CircleCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { IconBadge } from "@/components/brand/icon-badge";
import { AppStoreButtons } from "@/components/brand/social";
import { PageHeader } from "@/components/layout/page-header";
import { CtaBand } from "@/components/sections/cta-band";
import { ContactCenterCallout } from "@/components/sections/contact-center-callout";
import { FaqSection } from "@/components/sections/faq-section";
import { PhoneMockup } from "@/components/sections/home/digital-banking";
import { SealCards } from "@/components/sections/seal-cards";
import { SectionHeading } from "@/components/sections/section-heading";
import { StepCard } from "@/components/sections/step-card";
import { resolveIcon } from "@/lib/icons";
import { institutionalMetadata } from "@/lib/institutional-pages";
import { withFallback } from "@/lib/strapi/fallback";
import { mapOnlineBankingPage } from "@/mappers/support.mapper";
import { getSiteSettings } from "@/services/site.service";
import { getOnlineBankingPage } from "@/services/support.service";

const PATH = "/kullki-online";

const loadPage = () =>
  withFallback(
    getOnlineBankingPage,
    mapOnlineBankingPage({ id: 0, documentId: "" }),
    "online-banking-page",
  );

export const generateMetadata = (): Promise<Metadata> => institutionalMetadata(loadPage, PATH);

export default async function KullkiOnlinePage() {
  const [page, settings] = await Promise.all([
    loadPage(),
    withFallback(getSiteSettings, undefined, "site-settings"),
  ]);

  return (
    <>
      <PageHeader header={page.header} crumbs={[{ name: page.header.title, path: PATH }]} />

      {page.steps.length ? (
        <section aria-labelledby="como-empezar" className="section-y">
          <div className="shell flex flex-col gap-10">
            <SectionHeading id="como-empezar" eyebrow="Primeros pasos" title="Cómo empezar" />
            <ol className="grid gap-5 md:grid-cols-3">
              {page.steps.map((step, i) => (
                <StepCard key={step.title} step={step} number={i + 1} />
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {page.features.length ? (
        <section aria-labelledby="funciones" className="bg-surface-50 section-y">
          <div className="shell flex flex-col gap-10">
            <SectionHeading
              id="funciones"
              eyebrow="Tus canales digitales"
              title="Tu cooperativa, siempre a mano"
              intro="Algunas opciones pueden variar entre la banca web y la app."
            />
            <ul className="grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
              {page.features.map((feature) => (
                <li key={feature.title} className="flex items-start gap-4">
                  <IconBadge
                    icon={resolveIcon(feature.icon, CircleCheck)}
                    className="shrink-0 bg-white"
                  />
                  <span className="flex flex-col gap-1">
                    <span className="font-display font-bold text-ink">{feature.title}</span>
                    {feature.description ? (
                      <span className="text-sm text-ink-muted">{feature.description}</span>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section
        id="app"
        aria-labelledby="app-titulo"
        className="scroll-mt-24 overflow-hidden section-y"
      >
        <div className="shell grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-24">
          <div className="flex flex-col items-start gap-6">
            <SectionHeading id="app-titulo" eyebrow="En tu celular" title="App Kullki Móvil" />
            <p className="max-w-2xl text-body-lg text-ink-muted">
              ¿Prefieres operar desde el celular? Descarga Kullki Móvil en la tienda de tu teléfono.
            </p>
            <AppStoreButtons
              appStoreUrl={settings?.appStoreUrl}
              playStoreUrl={settings?.playStoreUrl}
            />
            <Link
              href="/productos/servicios/app-kullki-movil"
              className="group inline-flex items-center gap-2 rounded-sm font-display font-semibold text-brand-600 underline-offset-4 hover:underline focus-visible:focus-ring"
            >
              Conoce la app
              <ArrowRight
                aria-hidden
                className="size-4 transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </div>
          <div className="mx-auto">
            <PhoneMockup screen={page.appScreens[0]} />
          </div>
        </div>
      </section>

      <SealCards
        id="seguridad"
        eyebrow="Seguridad"
        title="Ingresa con tranquilidad"
        items={page.securityTips}
        columns="lg:grid-cols-4"
        className="bg-brand-50"
      />

      {page.securityNote ? (
        <div className="bg-brand-50 pb-16 lg:pb-24">
          <div className="shell">
            <ContactCenterCallout note={page.securityNote} />
          </div>
        </div>
      ) : null}

      <FaqSection items={page.faq} />

      {page.ctaBand ? <CtaBand band={page.ctaBand} /> : null}
    </>
  );
}
