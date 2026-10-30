import { HEADQUARTERS } from "@/config/institution";
import type { Agency } from "@/types/domain/agency";
import type { JobOffer } from "@/types/domain/institutional";
import type { NewsItem } from "@/types/domain/news";
import type { Product } from "@/types/domain/product";
import { absoluteUrl, ORGANIZATION } from "./metadata";

/**
 * Datos estructurados schema.org.
 *
 * Para una cooperativa regulada, esto no es adorno: `FinancialService` con dirección,
 * teléfono y horarios alimenta el panel de conocimiento y las búsquedas locales, que es
 * como la gente busca de verdad una cooperativa —«cooperativa en Ambato»— y no por su
 * nombre exacto.
 *
 * Las funciones devuelven objetos planos y no JSX a propósito: así se pueden verificar en
 * tests sin renderizar nada.
 */

/** Ficha de la cooperativa. Va en el layout, así que NO depende del CMS. */
export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "FinancialService",
    "@id": `${absoluteUrl("/")}#organization`,
    name: ORGANIZATION.name,
    alternateName: ORGANIZATION.shortName,
    description: ORGANIZATION.description,
    url: absoluteUrl("/"),
    logo: absoluteUrl(ORGANIZATION.logo),
    image: absoluteUrl(ORGANIZATION.logo),
    telephone: ORGANIZATION.telephone,
    email: ORGANIZATION.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: ORGANIZATION.address.street,
      addressLocality: ORGANIZATION.address.city,
      addressRegion: ORGANIZATION.address.region,
      addressCountry: ORGANIZATION.address.country,
    },
    areaServed: { "@type": "Country", name: "Ecuador" },
    sameAs: [...ORGANIZATION.social],
  };
}

/**
 * Las agencias como sucursales de la cooperativa.
 *
 * Se omiten las agencias sin dirección: una sucursal sin dirección no aporta nada a una
 * búsqueda local y ensucia el grafo. Las coordenadas y el teléfono sí son opcionales.
 */
export function branchesSchema(agencies: Agency[]) {
  const branches = agencies
    .filter((agency) => agency.address)
    .map((agency) => ({
      "@type": "FinancialService",
      name: `${ORGANIZATION.shortName} — ${agency.name}`,
      parentOrganization: { "@id": `${absoluteUrl("/")}#organization` },
      address: {
        "@type": "PostalAddress",
        streetAddress: agency.address,
        ...(agency.city ? { addressLocality: agency.city } : {}),
        addressRegion: agency.region,
        addressCountry: "EC",
      },
      ...(agency.phone ? { telephone: agency.phone } : {}),
      ...(agency.openingHours ? { openingHours: agency.openingHours } : {}),
      ...(agency.lat != null && agency.lng != null
        ? {
            geo: {
              "@type": "GeoCoordinates",
              latitude: agency.lat,
              longitude: agency.lng,
            },
          }
        : {}),
      ...(agency.mapsHref ? { hasMap: agency.mapsHref } : {}),
    }));

  if (branches.length === 0) return null;

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Agencias de COAC Kullki Wasi",
    itemListElement: branches.map((branch, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: branch,
    })),
  };
}

export interface Crumb {
  name: string;
  path: string;
}

/**
 * Miga de pan para las rutas profundas.
 *
 * Google la usa para mostrar la jerarquía en lugar de la URL cruda, lo que importa
 * especialmente en transparencia, donde las rutas son largas y poco legibles.
 */
export function breadcrumbSchema(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

const PRODUCT_TYPE = {
  credit: "LoanOrCredit",
  savings: "BankAccount",
  investment: "InvestmentOrDeposit",
} as const;

/**
 * Ficha de producto. `interestRate` solo cuando el CMS publica la tasa: nunca se deduce de
 * la cifra de marketing (`figure`), que puede ser un monto o un texto.
 */
export function financialProductSchema(product: Product) {
  const rate = product.creditTerms?.annualRate ?? product.savingsTerms?.annualRate;
  return {
    "@context": "https://schema.org",
    "@type": PRODUCT_TYPE[product.kind],
    name: product.name,
    description: product.seo.description ?? product.summary ?? product.tagline,
    url: absoluteUrl(product.href),
    provider: { "@id": `${absoluteUrl("/")}#organization` },
    areaServed: { "@type": "Country", name: "Ecuador" },
    ...(rate !== undefined ? { interestRate: rate } : {}),
    ...(product.creditTerms
      ? {
          amount: {
            "@type": "MonetaryAmount",
            currency: "USD",
            minValue: product.creditTerms.minAmount,
            maxValue: product.creditTerms.maxAmount,
          },
        }
      : {}),
  };
}

const JOB_EMPLOYMENT: Record<NonNullable<JobOffer["type"]>, string> = {
  "tiempo-completo": "FULL_TIME",
  "medio-tiempo": "PART_TIME",
  pasantia: "INTERN",
};

/**
 * Vacante. `datePosted` no se emite: el CMS no guarda la fecha de publicación de la oferta
 * y una inventada sería peor que ninguna (Search Console lo marca como recomendado).
 */
export function jobPostingSchema(offer: JobOffer, pageUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: offer.title,
    description: offer.description ?? offer.title,
    url: absoluteUrl(pageUrl),
    hiringOrganization: { "@id": `${absoluteUrl("/")}#organization` },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: offer.location ?? HEADQUARTERS.city,
        addressRegion: HEADQUARTERS.region,
        addressCountry: "EC",
      },
    },
    ...(offer.type ? { employmentType: JOB_EMPLOYMENT[offer.type] } : {}),
    ...(offer.closesAt ? { validThrough: `${offer.closesAt}T23:59:59-05:00` } : {}),
  };
}

export function newsArticleSchema(item: NewsItem) {
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: item.title,
    description: item.seo.description ?? item.excerpt,
    datePublished: item.publishedOn,
    url: absoluteUrl(item.href),
    mainEntityOfPage: absoluteUrl(item.href),
    ...(item.cover ? { image: [item.cover.src] } : {}),
    author: { "@id": `${absoluteUrl("/")}#organization` },
    publisher: { "@id": `${absoluteUrl("/")}#organization` },
  };
}
