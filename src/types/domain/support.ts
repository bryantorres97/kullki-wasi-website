import type {
  CtaBand,
  Document,
  FaqItem,
  Feature,
  Image,
  Markdown,
  PageHeader,
  Seo,
} from "./shared";

export interface ContactPage {
  header: PageHeader;
  channels: Feature[];
  formIntro?: string;
  seo: Seo;
}

export interface ComplaintsPage {
  header: PageHeader;
  intro?: Markdown;
  steps: Feature[];
  /** Plazo máximo de respuesta en días. Sin él la página no promete ninguno. */
  maxResponseDays?: number;
  legalBasis?: Markdown;
  alternativeChannels: Feature[];
  seo: Seo;
}

export interface FaqGroup {
  title: string;
  /** Ancla estable para enlazar a un grupo (`/preguntas-frecuentes#creditos`). */
  slug: string;
  items: FaqItem[];
}

export interface FaqPage {
  header: PageHeader;
  groups: FaqGroup[];
  seo: Seo;
}

export interface SecurityGuide {
  title: string;
  icon?: string;
  tips: string[];
}

export interface KidsSection {
  title: string;
  body?: Markdown;
  image?: Image;
}

export interface PartnerCourse {
  title: string;
  description?: string;
  url: string;
  linkLabel: string;
}

export interface FinancialEducationPage {
  header: PageHeader;
  intro?: Markdown;
  /** Cómo entrar a los cursos, en orden. */
  accessSteps: Feature[];
  signupUrl?: string;
  classroomUrl?: string;
  partnerCourse?: PartnerCourse;
  programs: Feature[];
  /** Por qué conviene pagar a tiempo. */
  creditTips: Feature[];
  securityGuides: SecurityGuide[];
  securityNote?: string;
  glossary: FaqItem[];
  kidsSection?: KidsSection;
  resources: Document[];
  seo: Seo;
}

export interface OnlineBankingPage {
  header: PageHeader;
  features: Feature[];
  securityTips: Feature[];
  securityNote?: string;
  steps: Feature[];
  appScreens: Image[];
  faq: FaqItem[];
  ctaBand?: CtaBand;
  seo: Seo;
}

export interface LegalPage {
  title: string;
  body: Markdown;
  /** ISO `YYYY-MM-DD`. */
  updatedOn?: string;
  seo: Seo;
}
