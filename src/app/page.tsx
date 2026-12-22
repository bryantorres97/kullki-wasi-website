import type { Metadata } from "next";
import { kullkiOnlineLink } from "@/components/layout/header";
import { LegacyHashRedirect } from "@/components/layout/legacy-hash-redirect";
import { CtaBand } from "@/components/sections/cta-band";
import { AgencyTeaser } from "@/components/sections/home/agency-teaser";
import { CampaignDialog } from "@/components/sections/home/campaign-dialog";
import { DigitalBanking } from "@/components/sections/home/digital-banking";
import { HeroSlider } from "@/components/sections/home/hero-slider";
import { ProductHighlights } from "@/components/sections/home/product-highlights";
import { PromoSpotlight } from "@/components/sections/home/promo-spotlight";
import { QuickActions } from "@/components/sections/home/quick-actions";
import { RadioPlayer } from "@/components/sections/home/radio-player";
// Simulador «Tasa del mes» (Credi Avanza) en pausa por decisión del cliente; se reactiva
// descomentando este import, la carga de `rates` y el bloque <RateTeaser> de abajo.
// import { RateTeaser } from "@/components/sections/home/rate-teaser";
import { RegulatoryStrip } from "@/components/sections/home/regulatory-strip";
import { TrustStats } from "@/components/sections/home/trust-stats";
import { AGENCIES_FALLBACK, LEGAL_NAME } from "@/config/institution";
import { cachedNow, cachedYearsOfService } from "@/lib/clock";
import { isBranch, trustFigures } from "@/lib/home";
import { ORGANIZATION, pageMetadata, withoutBrandSuffix } from "@/lib/seo/metadata";
import { withFallback } from "@/lib/strapi/fallback";
import { isPromoActive, mapHomePage } from "@/mappers/home.mapper";
import { mapSiteSettings } from "@/mappers/site.mapper";
import { getAgencies } from "@/services/agency.service";
import { getHomePage } from "@/services/home.service";
// import { getRatesConfig } from "@/services/rates.service";
import { getSiteSettings } from "@/services/site.service";
import { getOnlineBankingPage } from "@/services/support.service";
// import type { RatesResult } from "@/types/domain/rates";

/** Portada vacía: sin CMS se ven las secciones que no dependen de él (cifras, regulación…). */
const EMPTY_HOME = mapHomePage({ id: 0, documentId: "" });
// const RATES_UNAVAILABLE: RatesResult = { available: false, reason: "CMS no disponible" };

export async function generateMetadata(): Promise<Metadata> {
  const home = await withFallback(getHomePage, EMPTY_HOME, "home-page");
  return pageMetadata({
    title: {
      absolute: home.seo.title
        ? `${withoutBrandSuffix(home.seo.title)} | ${ORGANIZATION.shortName}`
        : `${ORGANIZATION.shortName} | Cooperativa de Ahorro y Crédito en Tungurahua`,
    },
    description: home.seo.description ?? ORGANIZATION.description,
    path: "/",
    image: home.seo.image?.src,
  });
}

export default async function HomePage() {
  const [home, settings, online, agencies, years, now] = await Promise.all([
    withFallback(getHomePage, EMPTY_HOME, "home-page"),
    withFallback(getSiteSettings, mapSiteSettings({ id: 0, documentId: "" }), "site-settings"),
    // withFallback(getRatesConfig, RATES_UNAVAILABLE, "tasas"),
    withFallback(getOnlineBankingPage, null, "online-banking-page"),
    withFallback(getAgencies, [], "agencias"),
    cachedYearsOfService(),
    cachedNow(),
  ]);

  const kullkiOnline = kullkiOnlineLink(settings.kullkiOnlineUrl);
  const branches = agencies.filter(isBranch);
  const promo = home.promo && isPromoActive(home.promo, new Date(now)) ? home.promo : undefined;

  return (
    <>
      <LegacyHashRedirect />
      <h1 className="sr-only">{LEGAL_NAME}</h1>

      {home.slides.length ? (
        <HeroSlider slides={home.slides} intervalMs={home.slideIntervalMs} />
      ) : (
        <div aria-hidden className="h-24 bg-brand-900" />
      )}
      <QuickActions kullkiOnline={kullkiOnline} />

      <ProductHighlights products={home.products} />

      <TrustStats
        figures={trustFigures({
          years,
          agencies: branches.length || AGENCIES_FALLBACK,
          stats: home.stats,
        })}
        bleed={promo ? undefined : "bottom"}
      />

      {promo ? <PromoSpotlight promo={promo} /> : null}

      {/* <RateTeaser rates={rates} /> */}

      <DigitalBanking
        features={online?.features ?? []}
        screen={online?.appScreens[0]}
        kullkiOnline={kullkiOnline}
        appStoreUrl={settings.appStoreUrl}
        playStoreUrl={settings.playStoreUrl}
        afterSlant={!promo}
      />

      {home.showRadio && settings.radioStreamUrl ? (
        <RadioPlayer streamUrl={settings.radioStreamUrl} />
      ) : null}

      <AgencyTeaser agencies={agencies} />

      <RegulatoryStrip coverage={settings.cosedeCoverage} beforeSlant={!!home.ctaBand} />

      {home.ctaBand ? <CtaBand band={home.ctaBand} bleed /> : null}

      {home.popup ? <CampaignDialog popup={home.popup} /> : null}
    </>
  );
}
