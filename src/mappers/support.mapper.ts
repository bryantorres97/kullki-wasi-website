import { optionalText, text } from "@/lib/strapi/nullable";
import { toImage, toImages } from "@/lib/strapi/media";
import type {
  StrapiComplaintsPage,
  StrapiContactPage,
  StrapiFaqGroup,
  StrapiFaqPage,
  StrapiFinancialEducationPage,
  StrapiKidsSection,
  StrapiLegalPage,
  StrapiOnlineBankingPage,
  StrapiSecurityGuide,
} from "@/lib/strapi/schemas/support.schema";
import { slugify } from "@/lib/utils/slugify";
import type {
  ComplaintsPage,
  ContactPage,
  FaqGroup,
  FaqPage,
  FinancialEducationPage,
  PartnerCourse,
  KidsSection,
  LegalPage,
  OnlineBankingPage,
  SecurityGuide,
} from "@/types/domain/support";
import {
  compact,
  mapAttachments,
  mapCtaBand,
  mapFaq,
  mapFeatures,
  mapPageHeader,
  mapSeo,
} from "./shared.mapper";

export function mapContactPage(raw: StrapiContactPage): ContactPage {
  return {
    header: mapPageHeader(raw.header, "Contáctanos"),
    channels: mapFeatures(raw.channels),
    formIntro: optionalText(raw.formIntro),
    seo: mapSeo(raw.seo),
  };
}

export function mapComplaintsPage(raw: StrapiComplaintsPage): ComplaintsPage {
  const days = raw.maxResponseDays;
  return {
    header: mapPageHeader(raw.header, "Quejas y reclamos"),
    intro: optionalText(raw.intro),
    steps: mapFeatures(raw.steps),
    // Un plazo es un compromiso regulatorio: si no está cargado, no se inventa.
    maxResponseDays: typeof days === "number" && days > 0 ? days : undefined,
    legalBasis: optionalText(raw.legalBasis),
    alternativeChannels: mapFeatures(raw.alternativeChannels),
    seo: mapSeo(raw.seo),
  };
}

/** Grupos sin preguntas se descartan; los slugs repetidos se desambiguan con sufijo. */
export function mapFaqGroups(raw: readonly StrapiFaqGroup[] | null | undefined): FaqGroup[] {
  const seen = new Map<string, number>();
  return compact(raw, (group): FaqGroup | null => {
    const title = optionalText(group.title);
    const items = mapFaq(group.items);
    if (!title || items.length === 0) return null;
    const base = slugify(title) || "preguntas";
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return { title, slug: n === 1 ? base : `${base}-${n}`, items };
  });
}

export function mapFaqPage(raw: StrapiFaqPage): FaqPage {
  return {
    header: mapPageHeader(raw.header, "Preguntas frecuentes"),
    groups: mapFaqGroups(raw.groups),
    seo: mapSeo(raw.seo),
  };
}

export function mapSecurityGuide(raw: StrapiSecurityGuide): SecurityGuide | null {
  const title = optionalText(raw.title);
  const tips = (raw.tips ?? []).flatMap((t) => optionalText(t?.text) ?? []);
  if (!title || tips.length === 0) return null;
  return { title, icon: optionalText(raw.icon), tips };
}

export function mapKidsSection(raw: StrapiKidsSection | null | undefined): KidsSection | undefined {
  const title = optionalText(raw?.title);
  if (!raw || !title) return undefined;
  return { title, body: optionalText(raw.body), image: toImage(raw.media, title) };
}

/** Sin título o sin destino, la recomendación no lleva a ninguna parte: no se muestra. */
export function mapPartnerCourse(
  raw: StrapiFinancialEducationPage["partnerCourse"],
): PartnerCourse | undefined {
  const title = optionalText(raw?.title);
  const url = optionalText(raw?.url);
  if (!title || !url) return undefined;
  return {
    title,
    url,
    description: optionalText(raw?.description),
    linkLabel: optionalText(raw?.linkLabel) ?? "Ir al sitio",
  };
}

export function mapFinancialEducationPage(
  raw: StrapiFinancialEducationPage,
): FinancialEducationPage {
  return {
    header: mapPageHeader(raw.header, "Educación financiera"),
    intro: optionalText(raw.intro),
    accessSteps: mapFeatures(raw.accessSteps),
    signupUrl: optionalText(raw.signupUrl),
    classroomUrl: optionalText(raw.classroomUrl),
    partnerCourse: mapPartnerCourse(raw.partnerCourse),
    programs: mapFeatures(raw.programs),
    creditTips: mapFeatures(raw.creditTips),
    securityGuides: compact(raw.securityGuides, mapSecurityGuide),
    securityNote: optionalText(raw.securityNote),
    glossary: mapFaq(raw.glossary),
    kidsSection: mapKidsSection(raw.kidsSection),
    resources: mapAttachments(raw.resources),
    seo: mapSeo(raw.seo),
  };
}

export function mapOnlineBankingPage(raw: StrapiOnlineBankingPage): OnlineBankingPage {
  return {
    header: mapPageHeader(raw.header, "Kullki Online"),
    features: mapFeatures(raw.features),
    securityTips: mapFeatures(raw.securityTips),
    securityNote: optionalText(raw.securityNote),
    steps: mapFeatures(raw.steps),
    appScreens: toImages(raw.appScreens, "Pantalla de la aplicación Kullki Online"),
    faq: mapFaq(raw.faq),
    ctaBand: mapCtaBand(raw.ctaBand),
    seo: mapSeo(raw.seo),
  };
}

export function mapLegalPage(raw: StrapiLegalPage, fallbackTitle: string): LegalPage {
  return {
    title: text(raw.title, fallbackTitle),
    body: text(raw.body),
    updatedOn: optionalText(raw.updatedOn),
    seo: mapSeo(raw.seo),
  };
}
