import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { getStrapiData } from "@/lib/strapi/client";
import {
  FEATURE,
  LINK,
  LIST_ITEM,
  MEDIA,
  PAGE_HEADER,
  PLAIN,
  SEO,
  VIDEO,
  endpoint,
  nested,
} from "@/lib/strapi/query";
import {
  aboutPageSchema,
  careersPageSchema,
  governancePageSchema,
  jobOfferSchema,
  socialResponsibilityPageSchema,
} from "@/lib/strapi/schemas/institutional.schema";
import { compact } from "@/mappers/shared.mapper";
import {
  mapAboutPage,
  mapCareersPage,
  mapGovernancePage,
  mapJobOffer,
  mapSocialResponsibilityPage,
} from "@/mappers/institutional.mapper";
import type {
  AboutPage,
  CareersPage,
  GovernancePage,
  JobOffer,
  SocialResponsibilityPage,
} from "@/types/domain/institutional";

export const ABOUT_POPULATE = {
  header: PAGE_HEADER,
  storyMedia: MEDIA,
  values: PLAIN,
  milestones: nested({ media: MEDIA }),
  video: VIDEO,
  seo: SEO,
};

export const GOVERNANCE_POPULATE = {
  header: PAGE_HEADER,
  managerPhoto: MEDIA,
  people: nested({ photo: MEDIA }),
  seo: SEO,
};

const INITIATIVE = nested({
  highlights: FEATURE,
  video: VIDEO,
  badge: MEDIA,
  link: LINK,
  gallery: MEDIA,
});

export const SOCIAL_RESPONSIBILITY_POPULATE = {
  header: PAGE_HEADER,
  social: INITIATIVE,
  environmental: INITIATIVE,
  programs: FEATURE,
  seo: SEO,
};

export const CAREERS_POPULATE = {
  header: PAGE_HEADER,
  benefits: FEATURE,
  process: FEATURE,
  seo: SEO,
};

export async function getAboutPage(): Promise<AboutPage> {
  "use cache";
  cacheTag("about-page");
  cacheLife("hours");
  const { data } = await getStrapiData(endpoint("/api/about-page", { populate: ABOUT_POPULATE }), {
    schema: aboutPageSchema,
  });
  return mapAboutPage(data);
}

export async function getGovernancePage(): Promise<GovernancePage> {
  "use cache";
  cacheTag("governance-page");
  cacheLife("hours");
  const { data } = await getStrapiData(
    endpoint("/api/governance-page", { populate: GOVERNANCE_POPULATE }),
    { schema: governancePageSchema },
  );
  return mapGovernancePage(data);
}

export async function getSocialResponsibilityPage(): Promise<SocialResponsibilityPage> {
  "use cache";
  cacheTag("social-responsibility-page");
  cacheLife("hours");
  const { data } = await getStrapiData(
    endpoint("/api/social-responsibility-page", { populate: SOCIAL_RESPONSIBILITY_POPULATE }),
    { schema: socialResponsibilityPageSchema },
  );
  return mapSocialResponsibilityPage(data);
}

export async function getCareersPage(): Promise<CareersPage> {
  "use cache";
  cacheTag("careers-page");
  cacheLife("hours");
  const { data } = await getStrapiData(
    endpoint("/api/careers-page", { populate: CAREERS_POPULATE }),
    {
      schema: careersPageSchema,
    },
  );
  return mapCareersPage(data);
}

export const JOB_OFFER_POPULATE = {
  agency: { fields: ["name", "slug"] },
  requirements: LIST_ITEM,
};

/**
 * Ofertas activas. Las vencidas por `closesAt` se filtran al renderizar con `isJobOpen`:
 * esta lista se cachea horas.
 */
export async function getJobOffers(): Promise<JobOffer[]> {
  "use cache";
  cacheTag("jobs");
  cacheLife("hours");
  const { data } = await getStrapiData(
    endpoint("/api/job-offers", {
      filters: { active: { $eq: true } },
      sort: ["closesAt:asc", "title:asc"],
      pagination: { limit: 100 },
      populate: JOB_OFFER_POPULATE,
    }),
    { schema: z.array(jobOfferSchema) },
  );
  return compact(data, mapJobOffer);
}
