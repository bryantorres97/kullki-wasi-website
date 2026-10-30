import { cacheLife, cacheTag } from "next/cache";
import { getStrapiData } from "@/lib/strapi/client";
import { PAGE_HEADER, SEO, endpoint } from "@/lib/strapi/query";
import { simulatorsPageSchema } from "@/lib/strapi/schemas/simulator.schema";
import { mapSimulatorsPage } from "@/mappers/simulator.mapper";
import type { SimulatorsPage } from "@/types/domain/simulator";

export const SIMULATORS_POPULATE = { header: PAGE_HEADER, seo: SEO };

export async function getSimulatorsPage(): Promise<SimulatorsPage> {
  "use cache";
  cacheTag("simulators-page");
  cacheLife("hours");
  const { data } = await getStrapiData(
    endpoint("/api/simulators-page", { populate: SIMULATORS_POPULATE }),
    { schema: simulatorsPageSchema },
  );
  return mapSimulatorsPage(data);
}
