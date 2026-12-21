import { ArrowRight, ExternalLink, MapPin, MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Illustration, illustrationFor } from "@/components/brand/illustrations";
import { IconBadge } from "@/components/brand/icon-badge";
import { NEW_TAB } from "@/components/layout/nav-link";
import { PageHeader } from "@/components/layout/page-header";
import { ContactForm } from "@/components/sections/contact/contact-form";
import { SectionHeading } from "@/components/sections/section-heading";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/misc";
import { EMAIL, HEADQUARTERS, PHONES } from "@/config/institution";
import { linkifyContact } from "@/lib/contact";
import { institutionalMetadata } from "@/lib/institutional-pages";
import { withFallback } from "@/lib/strapi/fallback";
import { resolveWhatsapp, whatsappHref } from "@/lib/whatsapp";
import { mapContactPage } from "@/mappers/support.mapper";
import { getAgencies } from "@/services/agency.service";
import { getProducts } from "@/services/product.service";
import { getSiteSettings } from "@/services/site.service";
import { getContactPage } from "@/services/support.service";
import type { Feature } from "@/types/domain/shared";

const PATH = "/contacto";
const linkClass =
  "font-semibold text-brand-700 underline underline-offset-4 focus-visible:focus-ring";

const loadPage = () =>
  withFallback(getContactPage, mapContactPage({ id: 0, documentId: "" }), "contact-page");

/** Si el CMS no trae canales, al menos el teléfono y el correo de la matriz. */
const FALLBACK_CHANNELS: Feature[] = [
  { title: "Contact Center", description: PHONES.main, icon: "headset" },
  { title: "Correo electrónico", description: EMAIL, icon: "mail" },
];

export const generateMetadata = (): Promise<Metadata> => institutionalMetadata(loadPage, PATH);

export default async function ContactPage() {
  const [page, settings, agencies, products] = await Promise.all([
    loadPage(),
    withFallback(getSiteSettings, undefined, "site-settings"),
    withFallback(getAgencies, [], "agencias"),
    withFallback(() => getProducts(), [], "productos"),
  ]);

  const whatsapp = resolveWhatsapp(settings?.whatsapp);
  // WhatsApp tiene su propia tarjeta con el número de `site-settings`; un canal sin texto
  // no dice cómo contactar.
  const fromCms = page.channels.filter(
    (channel) => channel.description && !/whatsapp/i.test(channel.title),
  );
  const channels = fromCms.length ? fromCms : FALLBACK_CHANNELS;

  const main = agencies.find((agency) => agency.type === "matriz");
  const address = main?.address
    ? [main.address, main.city].filter(Boolean).join(", ")
    : `${HEADQUARTERS.street}, ${HEADQUARTERS.city}`;
  const mapsHref =
    main?.mapsHref ??
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Kullki Wasi, ${address}`)}`;

  return (
    <>
      <PageHeader header={page.header} crumbs={[{ name: page.header.title, path: PATH }]} />

      <div className="shell grid gap-14 section-y lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-16">
        <section aria-labelledby="canales" className="flex flex-col gap-8">
          <SectionHeading id="canales" eyebrow="Canales" title="Habla con nosotros" />
          <ul className="flex flex-col gap-6">
            {channels.map((channel) => (
              <li key={channel.title} className="flex items-start gap-4">
                <Illustration name={illustrationFor(channel.icon, "support")} className="size-16" />
                <div className="flex min-w-0 flex-col gap-1">
                  <h3 className="font-display font-bold text-ink">{channel.title}</h3>
                  <p className="text-ink-muted">
                    {linkifyContact(channel.description ?? "").map((part, i) =>
                      part.href ? (
                        <a key={i} href={part.href} className={linkClass}>
                          {part.text}
                        </a>
                      ) : (
                        part.text
                      ),
                    )}
                  </p>
                </div>
              </li>
            ))}
            {whatsapp ? (
              <li className="flex items-start gap-4">
                <IconBadge icon={MessageCircle} className="shrink-0" />
                <div className="flex flex-col gap-1">
                  <h3 className="font-display font-bold text-ink">WhatsApp</h3>
                  <a
                    href={whatsappHref(whatsapp.number, whatsapp.message)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    Escríbenos por WhatsApp
                    <span className="sr-only">{NEW_TAB}</span>
                  </a>
                </div>
              </li>
            ) : null}
          </ul>

          <div className="flex flex-col gap-4 rounded-xl bg-brand-50 p-6">
            <div className="flex items-start gap-3">
              <MapPin aria-hidden className="mt-1 size-5 shrink-0 text-brand-600" />
              <div className="flex flex-col gap-1">
                <h3 className="font-display font-bold text-ink">Oficina matriz</h3>
                <p className="text-ink-muted">{address}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                asChild
                size="sm"
                variant="outline"
                icon={<ExternalLink aria-hidden className="size-4" />}
              >
                <a href={mapsHref} target="_blank" rel="noopener noreferrer">
                  Cómo llegar
                  <span className="sr-only">{NEW_TAB}</span>
                </a>
              </Button>
              <Button
                asChild
                size="sm"
                variant="ghost"
                icon={<ArrowRight aria-hidden className="size-4" />}
              >
                <Link href="/agencias">Todas las agencias</Link>
              </Button>
            </div>
          </div>
        </section>

        <section
          id="formulario"
          aria-labelledby="escribenos"
          className="relative flex scroll-mt-28 flex-col gap-6 self-start rounded-xl border border-surface-200 bg-white p-6 shadow-card lg:p-8"
        >
          <div className="flex flex-col gap-2">
            <h2 id="escribenos" className="font-display text-display-sm text-ink">
              Escríbenos
            </h2>
            <p className="text-ink-muted">
              {page.formIntro ?? "Déjanos tu consulta y un asesor se pondrá en contacto contigo."}
            </p>
            <p className="text-sm text-ink-muted">
              ¿Tienes una queja o un reclamo?{" "}
              <Link href="/quejas-reclamos" className={linkClass}>
                Usa el formulario de quejas
              </Link>
              .
            </p>
          </div>
          {/* `useSearchParams` exige Suspense: el HTML estático lleva el esqueleto. */}
          <Suspense fallback={<Skeleton className="h-[640px] w-full" />}>
            <ContactForm
              agencies={agencies.map((agency) => agency.name)}
              products={products.map(({ slug, name }) => ({ slug, name }))}
            />
          </Suspense>
        </section>
      </div>
    </>
  );
}
