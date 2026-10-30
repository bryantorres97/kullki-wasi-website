import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { getStrapiData } from "@/lib/strapi/client";
import { MEDIA, endpoint } from "@/lib/strapi/query";
import { agencySchema } from "@/lib/strapi/schemas/agency.schema";
import { mapAgency } from "@/mappers/agency.mapper";
import type { Agency } from "@/types/domain/agency";

export const AGENCY_POPULATE = { photo: MEDIA };

/** Mismo criterio que el sitio heredado: activas, agrupables por provincia, hasta 100. */
export const AGENCIES_ENDPOINT = endpoint("/api/agencies", {
  filters: { active: { $eq: true } },
  sort: ["region:asc", "order:asc", "name:asc"],
  pagination: { limit: 100 },
  populate: AGENCY_POPULATE,
});

export async function getAgencies(): Promise<Agency[]> {
  "use cache";
  cacheTag("agencies");
  cacheLife("hours");
  const { data } = await getStrapiData(AGENCIES_ENDPOINT, { schema: z.array(agencySchema) });
  return data.map(mapAgency);
}
