import type { Metadata } from "next";
import type { SubnavItem } from "@/components/sections/institutional/subnav-cards";
import { pageMetadata } from "@/lib/seo/metadata";
import { withFallback } from "@/lib/strapi/fallback";
import {
  mapAboutPage,
  mapCareersPage,
  mapGovernancePage,
  mapSocialResponsibilityPage,
} from "@/mappers/institutional.mapper";
import { mapTransparencyPage } from "@/mappers/transparency.mapper";
import {
  getAboutPage,
  getCareersPage,
  getGovernancePage,
  getJobOffers,
  getSocialResponsibilityPage,
} from "@/services/institutional.service";
import {
  getDocumentCategories,
  getRateSheets,
  getTransparencyPage,
} from "@/services/transparency.service";
import { FOUNDED_ON, SEPS_SEGMENT } from "@/config/institution";
import type { Milestone } from "@/types/domain/institutional";
import type { PageHeader, Seo } from "@/types/domain/shared";
import type { DocumentSection } from "@/types/domain/transparency";

/**
 * Carga de las páginas institucionales con reserva: si el CMS falla, la página sale con la
 * cabecera por defecto del mapper y las secciones vacías (que no se pintan), nunca un 500.
 */

const EMPTY = { id: 0, documentId: "" };

export const loadAboutPage = () => withFallback(getAboutPage, mapAboutPage(EMPTY), "about-page");
export const loadGovernancePage = () =>
  withFallback(getGovernancePage, mapGovernancePage(EMPTY), "governance-page");
export const loadSocialResponsibilityPage = () =>
  withFallback(
    getSocialResponsibilityPage,
    mapSocialResponsibilityPage(EMPTY),
    "social-responsibility-page",
  );
export const loadCareersPage = () =>
  withFallback(getCareersPage, mapCareersPage(EMPTY), "careers-page");
export const loadJobOffers = () => withFallback(getJobOffers, [], "job-offers");
export const loadTransparencyPage = () =>
  withFallback(getTransparencyPage, mapTransparencyPage(EMPTY), "transparency-page");
export const loadDocumentCategories = async (section: DocumentSection) =>
  (await withFallback(getDocumentCategories, [], "document-categories")).filter(
    (c) => c.section === section,
  );
export const loadRateSheets = () => withFallback(getRateSheets, [], "rate-sheets");

/** Metadatos desde el `seo` del CMS, o la cabecera si el editor no lo llenó. */
export async function institutionalMetadata(
  load: () => Promise<{ header: PageHeader; seo: Seo }>,
  path: string,
): Promise<Metadata> {
  const page = await load();
  return pageMetadata({
    title: page.seo.title ?? page.header.title,
    description:
      page.seo.description ??
      page.header.intro ??
      `${page.header.title} de la Cooperativa de Ahorro y Crédito Kullki Wasi.`,
    path,
    image: page.seo.image?.src,
  });
}

/** Tarjetas «Conoce más» al pie de las páginas de `/nosotros/*`. */
export const MORE_ABOUT: SubnavItem[] = [
  {
    title: "Gobernanza",
    description: "Mensaje de la gerencia, órganos de gobierno y documentos institucionales.",
    href: "/nosotros/gobernanza",
    illustration: "house",
  },
  {
    title: "Responsabilidad social y ambiental",
    description: "Nuestro compromiso con las comunidades y el ambiente.",
    href: "/nosotros/responsabilidad-social",
    illustration: "heart",
  },
  {
    title: "Trabaja con nosotros",
    description: "Vacantes abiertas y cómo postular.",
    href: "/nosotros/trabaja-con-nosotros",
    illustration: "community",
  },
];

/** Las tarjetas «Conoce más» sin la página actual. */
export const moreAboutExcept = (path: string) => MORE_ABOUT.filter((item) => item.href !== path);

/**
 * Capítulos de la historia mientras el CMS no tenga hitos (`milestones` vacío). Solo usan
 * hechos que ya publica el texto de la historia en Strapi; el último sale de `FOUNDED_ON`
 * y `SEPS_SEGMENT`, así que no envejece. En cuanto el equipo cargue sus hitos, mandan esos.
 */
export function historyChapters(yearsOfService: number): Milestone[] {
  const founded = Number(FOUNDED_ON.slice(0, 4));
  return [
    {
      year: founded - 1,
      title: "Doce personas y una idea",
      description:
        "Dirigentes de los pueblos Chibuleo, Salasaca y Pilahuín se reúnen en Ambato, en casas y comunidades, para formar una cooperativa de ahorro y crédito.",
    },
    {
      year: founded,
      title: "Nace Kullki Wasi, «la casa de dinero»",
      description: "En enero se crea la Cooperativa de Ahorro y Crédito Kullki Wasi Ltda.",
    },
    {
      year: 2013,
      title: "Bajo la Ley de Economía Popular y Solidaria",
      description:
        "La Superintendencia aprueba la adecuación del estatuto social a la ley (resolución SEPS-ROEPS-2013-000266).",
    },
    {
      year: founded + yearsOfService,
      title: `${yearsOfService} años, en el segmento ${SEPS_SEGMENT}`,
      description:
        "La cooperativa cumple los requerimientos de la Superintendencia de Economía Popular y Solidaria para su segmento, con el control de sus consejos de Administración y Vigilancia.",
    },
  ];
}
