import { GENERAL_MANAGER } from "@/config/institution";
import { optionalText, text } from "@/lib/strapi/nullable";
import { toImage, toImages } from "@/lib/strapi/media";
import {
  governanceBodies,
  type StrapiAboutPage,
  type StrapiCareersPage,
  type StrapiGovernancePage,
  type StrapiInitiative,
  type StrapiJobOffer,
  type StrapiMilestone,
  type StrapiPerson,
  type StrapiSocialResponsibilityPage,
  type StrapiValue,
} from "@/lib/strapi/schemas/institutional.schema";
import type {
  AboutPage,
  CareersPage,
  GovernanceBody,
  GovernanceGroup,
  GovernancePage,
  Initiative,
  JobOffer,
  JobType,
  Milestone,
  Person,
  SocialResponsibilityPage,
  Value,
} from "@/types/domain/institutional";
import { compact, mapFeatures, mapLink, mapPageHeader, mapSeo, mapVideo } from "./shared.mapper";

export function mapValue(raw: StrapiValue): Value | null {
  const title = optionalText(raw.title);
  if (!title) return null;
  return { title, description: optionalText(raw.description), icon: optionalText(raw.icon) };
}

export function mapMilestone(raw: StrapiMilestone): Milestone | null {
  const title = optionalText(raw.title);
  if (!title || typeof raw.year !== "number") return null;
  return {
    year: raw.year,
    title,
    description: optionalText(raw.description),
    image: toImage(raw.media, title),
  };
}

export function mapAboutPage(raw: StrapiAboutPage): AboutPage {
  return {
    header: mapPageHeader(raw.header, "Quiénes somos"),
    story: optionalText(raw.story),
    storyImage: toImage(raw.storyMedia),
    mission: optionalText(raw.mission),
    vision: optionalText(raw.vision),
    values: compact(raw.values, mapValue),
    milestones: compact(raw.milestones, mapMilestone).sort((a, b) => a.year - b.year),
    video: mapVideo(raw.video),
    seo: mapSeo(raw.seo),
  };
}

export const GOVERNANCE_LABELS: Record<GovernanceBody, string> = {
  "consejo-administracion": "Consejo de Administración",
  "consejo-vigilancia": "Consejo de Vigilancia",
  gerencia: "Gerencia",
  comite: "Comités",
};

interface RankedPerson extends Person {
  body: GovernanceBody;
  order: number;
}

function mapPerson(raw: StrapiPerson): RankedPerson | null {
  const name = optionalText(raw.name);
  const role = optionalText(raw.role);
  if (!name || !role) return null;
  return {
    name,
    role,
    photo: toImage(raw.photo, name),
    // Sin órgano asignado, a comités: es el grupo menos destacado.
    body: raw.body ?? "comite",
    order: raw.order ?? Number.MAX_SAFE_INTEGER,
  };
}

/** Agrupa por órgano en el orden institucional y ordena por `order` dentro de cada uno. */
export function groupPeople(raw: readonly StrapiPerson[] | null | undefined): GovernanceGroup[] {
  const people = compact(raw, mapPerson);
  return governanceBodies.flatMap((body) => {
    const members = people
      .filter((p) => p.body === body)
      .sort((a, b) => a.order - b.order)
      .map(({ name, role, photo }) => ({ name, role, photo }));
    return members.length ? [{ body, label: GOVERNANCE_LABELS[body], people: members }] : [];
  });
}

export function mapGovernancePage(raw: StrapiGovernancePage): GovernancePage {
  const message = optionalText(raw.managerMessage);
  const managerName = text(raw.managerName, GENERAL_MANAGER.name);
  return {
    header: mapPageHeader(raw.header, "Gobernanza"),
    // Sin mensaje no hay sección: un nombre y una foto solos no dicen nada.
    manager: message
      ? {
          name: managerName,
          role: text(raw.managerRole, GENERAL_MANAGER.role),
          message,
          photo: toImage(raw.managerPhoto, managerName),
        }
      : undefined,
    intro: optionalText(raw.intro),
    groups: groupPeople(raw.people),
    seo: mapSeo(raw.seo),
  };
}

export function mapInitiative(raw: StrapiInitiative | null | undefined): Initiative | undefined {
  const title = optionalText(raw?.title);
  if (!raw || !title) return undefined;
  return {
    title,
    body: optionalText(raw.body),
    highlights: mapFeatures(raw.highlights),
    video: mapVideo(raw.video),
    badge: toImage(raw.badge, title),
    link: raw.link ? (mapLink(raw.link) ?? undefined) : undefined,
    gallery: toImages(raw.gallery, title),
  };
}

export function mapSocialResponsibilityPage(
  raw: StrapiSocialResponsibilityPage,
): SocialResponsibilityPage {
  return {
    header: mapPageHeader(raw.header, "Responsabilidad social y ambiental"),
    slogan: optionalText(raw.slogan),
    social: mapInitiative(raw.social),
    environmental: mapInitiative(raw.environmental),
    programs: mapFeatures(raw.programs),
    seo: mapSeo(raw.seo),
  };
}

export function mapCareersPage(raw: StrapiCareersPage): CareersPage {
  return {
    header: mapPageHeader(raw.header, "Trabaja con nosotros"),
    intro: optionalText(raw.intro),
    benefits: mapFeatures(raw.benefits),
    process: mapFeatures(raw.process),
    noOffersText: text(
      raw.noOffersText,
      "Por ahora no tenemos vacantes abiertas. Vuelve pronto a revisar esta página.",
    ),
    seo: mapSeo(raw.seo),
  };
}

export const JOB_TYPE_LABELS: Record<JobType, string> = {
  "tiempo-completo": "Tiempo completo",
  "medio-tiempo": "Medio tiempo",
  pasantia: "Pasantía",
};

export function mapJobOffer(raw: StrapiJobOffer): JobOffer | null {
  const title = optionalText(raw.title);
  if (!title) return null;
  const type = raw.type ?? undefined;
  return {
    id: raw.documentId,
    slug: text(raw.slug, raw.documentId),
    title,
    department: optionalText(raw.department),
    location: optionalText(raw.location),
    agencyName: optionalText(raw.agency?.name),
    type,
    typeLabel: type ? JOB_TYPE_LABELS[type] : undefined,
    description: optionalText(raw.description),
    requirements: (raw.requirements ?? []).flatMap((r) => optionalText(r?.text) ?? []),
    closesAt: optionalText(raw.closesAt),
    applyUrl: optionalText(raw.applyUrl),
  };
}

/**
 * Vigencia de una oferta en una fecha `YYYY-MM-DD` (hora de Ecuador). El día de cierre
 * todavía cuenta como abierto. Se evalúa al renderizar, no al mapear: el mapeo se cachea
 * horas y una oferta no debe seguir visible un día después de cerrar por eso.
 */
export function isJobOpen(offer: JobOffer, today: string): boolean {
  return !offer.closesAt || offer.closesAt >= today;
}
