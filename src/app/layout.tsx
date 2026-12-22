import { ViewTransition } from "react";
import type { Metadata, Viewport } from "next";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { WhatsAppFab } from "@/components/layout/whatsapp-fab";
import { JsonLd } from "@/components/seo/json-ld";
import { SkipLink } from "@/components/ui/misc";
import { BRAND_HEX } from "@/config/brand-colors";
import { isIndexable, siteUrl } from "@/config/site-url";
import { ORGANIZATION } from "@/lib/seo/metadata";
import { organizationSchema } from "@/lib/seo/structured-data";
import { resolveWhatsapp } from "@/lib/whatsapp";
import { getLayoutData } from "@/services/layout.service";
import { jost, manrope } from "@/styles/fonts";
import "@/styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${ORGANIZATION.shortName} | Cooperativa de Ahorro y Crédito`,
    template: `%s | ${ORGANIZATION.shortName}`,
  },
  description: ORGANIZATION.description,
  applicationName: ORGANIZATION.shortName,
  openGraph: {
    type: "website",
    locale: "es_EC",
    siteName: ORGANIZATION.shortName,
  },
  // Hasta el lanzamiento (dominio real + SITE_INDEXABLE=true) ninguna página se indexa.
  // Después no se emite nada: indexar es lo predeterminado, y un `index, follow` explícito
  // convivía con el `noindex` que Next añade a las páginas 404.
  robots: isIndexable ? undefined : { index: false, follow: false },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: BRAND_HEX["kw-green-500"],
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const layout = await getLayoutData();
  const whatsapp = resolveWhatsapp(layout.settings.whatsapp);

  return (
    <html lang="es-EC" className={`${jost.variable} ${manrope.variable} h-full antialiased`}>
      <head>
        {/* Sin JS, las entradas de Reveal no deben quedarse invisibles. */}
        <noscript>
          <style>{"[data-reveal]{opacity:1!important;transform:none!important}"}</style>
        </noscript>
      </head>
      <body className="flex min-h-full flex-col">
        <SkipLink />
        {layout.settings.announcement ? (
          <AnnouncementBar announcement={layout.settings.announcement} />
        ) : null}
        <Header {...layout} />
        <main id="contenido" tabIndex={-1} className="flex-1 focus:outline-none">
          {/* Fundido corto entre páginas; la cabecera queda fija (`site-header` en globals). */}
          <ViewTransition>{children}</ViewTransition>
        </main>
        <Footer settings={layout.settings} navigation={layout.navigation} whatsapp={whatsapp} />
        {whatsapp ? <WhatsAppFab number={whatsapp.number} message={whatsapp.message} /> : null}
        <JsonLd data={organizationSchema()} />
      </body>
    </html>
  );
}
