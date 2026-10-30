import type { Markdown, PageHeader, Seo } from "./shared";

export interface SimulatorsPage {
  header: PageHeader;
  disclaimer?: Markdown;
  creditHelp?: Markdown;
  investmentHelp?: Markdown;
  seo: Seo;
}
