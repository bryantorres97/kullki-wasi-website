import { optionalText } from "@/lib/strapi/nullable";
import type { StrapiSimulatorsPage } from "@/lib/strapi/schemas/simulator.schema";
import type { SimulatorsPage } from "@/types/domain/simulator";
import { mapPageHeader, mapSeo } from "./shared.mapper";

export function mapSimulatorsPage(raw: StrapiSimulatorsPage): SimulatorsPage {
  return {
    header: mapPageHeader(raw.header, "Simuladores"),
    disclaimer: optionalText(raw.disclaimer),
    creditHelp: optionalText(raw.creditHelp),
    investmentHelp: optionalText(raw.investmentHelp),
    seo: mapSeo(raw.seo),
  };
}
