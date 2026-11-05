import { z } from "zod";
import {
  bool,
  component,
  date,
  entry,
  int,
  list,
  markdown,
  opt,
  str,
  strapiFeature,
  strapiLink,
  strapiListItem,
  strapiMedia,
  strapiPageHeader,
  strapiSeo,
  strapiVideo,
} from "./primitives";

export const strapiValue = z.looseObject({ ...component, title: str, description: str, icon: str });

export const strapiMilestone = z.looseObject({
  ...component,
  year: int,
  title: str,
  description: str,
  media: opt(strapiMedia),
});

export const governanceBodies = [
  "consejo-administracion",
  "consejo-vigilancia",
  "gerencia",
  "comite",
] as const;

export const strapiPerson = z.looseObject({
  ...component,
  name: str,
  role: str,
  body: opt(z.enum(governanceBodies)),
  photo: opt(strapiMedia),
  order: int,
});

export const strapiInitiative = z.looseObject({
  ...component,
  title: str,
  body: markdown,
  highlights: list(strapiFeature),
  video: opt(strapiVideo),
  badge: opt(strapiMedia),
  link: opt(strapiLink),
  gallery: list(strapiMedia),
});

export const aboutPageSchema = z.looseObject({
  ...entry,
  header: opt(strapiPageHeader),
  story: markdown,
  storyMedia: opt(strapiMedia),
  mission: str,
  vision: str,
  values: list(strapiValue),
  milestones: list(strapiMilestone),
  video: opt(strapiVideo),
  seo: opt(strapiSeo),
});

export const governancePageSchema = z.looseObject({
  ...entry,
  header: opt(strapiPageHeader),
  managerMessage: markdown,
  managerPhoto: opt(strapiMedia),
  managerName: str,
  managerRole: str,
  intro: markdown,
  people: list(strapiPerson),
  seo: opt(strapiSeo),
});

export const socialResponsibilityPageSchema = z.looseObject({
  ...entry,
  header: opt(strapiPageHeader),
  slogan: str,
  social: opt(strapiInitiative),
  environmental: opt(strapiInitiative),
  programs: list(strapiFeature),
  seo: opt(strapiSeo),
});

export const careersPageSchema = z.looseObject({
  ...entry,
  header: opt(strapiPageHeader),
  intro: markdown,
  benefits: list(strapiFeature),
  process: list(strapiFeature),
  noOffersText: str,
  seo: opt(strapiSeo),
});

export const jobTypes = ["tiempo-completo", "medio-tiempo", "pasantia"] as const;

export const jobOfferSchema = z.looseObject({
  ...entry,
  title: str,
  slug: str,
  department: str,
  location: str,
  /** Relación: solo se piden `name` y `slug`. */
  agency: opt(z.looseObject({ name: str, slug: str })),
  type: opt(z.enum(jobTypes)),
  description: markdown,
  requirements: list(strapiListItem),
  closesAt: date,
  applyUrl: str,
  active: bool,
});

export type StrapiJobOffer = z.infer<typeof jobOfferSchema>;
export type StrapiValue = z.infer<typeof strapiValue>;
export type StrapiMilestone = z.infer<typeof strapiMilestone>;
export type StrapiPerson = z.infer<typeof strapiPerson>;
export type StrapiInitiative = z.infer<typeof strapiInitiative>;
export type StrapiAboutPage = z.infer<typeof aboutPageSchema>;
export type StrapiGovernancePage = z.infer<typeof governancePageSchema>;
export type StrapiSocialResponsibilityPage = z.infer<typeof socialResponsibilityPageSchema>;
export type StrapiCareersPage = z.infer<typeof careersPageSchema>;
