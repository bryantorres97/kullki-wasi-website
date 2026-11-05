import {
  ArrowRight,
  Calculator,
  ExternalLink,
  GraduationCap,
  Laptop,
  PhoneCall,
  PiggyBank,
} from "lucide-react";
import type { Metadata } from "next";
import { IconBadge } from "@/components/brand/icon-badge";
import { IconSeal, SealGlow } from "@/components/brand/icon-seal";
import { Hormiguita } from "@/components/brand/hormiguita";
import { NEW_TAB } from "@/components/layout/nav-link";
import { PageHeader } from "@/components/layout/page-header";
import { Reveal, RevealGroup } from "@/components/motion/reveal";
import { BudgetPlanner } from "@/components/sections/education/budget-planner";
import { SecurityGuides } from "@/components/sections/education/security-guides";
import { FaqSection } from "@/components/sections/faq-section";
import { SubnavCards } from "@/components/sections/institutional/subnav-cards";
import { SectionHeading } from "@/components/sections/section-heading";
import { Button } from "@/components/ui/button";
import { MarkdownProse } from "@/components/ui/prose";
import { PHONES } from "@/config/institution";
import { PHOTOS } from "@/config/photos";
import { resolveIcon } from "@/lib/icons";
import { institutionalMetadata } from "@/lib/institutional-pages";
import { withFallback } from "@/lib/strapi/fallback";
import { mapFinancialEducationPage } from "@/mappers/support.mapper";
import { getFinancialEducationPage } from "@/services/support.service";
import type { Feature } from "@/types/domain/shared";

const PATH = "/educacion-financiera";

const loadPage = () =>
  withFallback(
    getFinancialEducationPage,
    mapFinancialEducationPage({ id: 0, documentId: "" }),
    "financial-education-page",
  );

export const generateMetadata = (): Promise<Metadata> => institutionalMetadata(loadPage, PATH);

const NEXT_STEPS = [
  {
    title: "Simuladores",
    description: "Calcula la cuota de tu crédito o el rendimiento de tu inversión.",
    href: "/simuladores",
    icon: Calculator,
  },
  {
    title: "Cuentas de ahorro",
    description: "Elige la cuenta que mejor se adapta a tus metas.",
    href: "/productos/ahorros",
    icon: PiggyBank,
  },
  {
    title: "Kullki Online",
    description: "Tus cuentas y operaciones desde la web.",
    href: "/kullki-online",
    icon: Laptop,
  },
];

export default async function FinancialEducationPage() {
  const page = await loadPage();
  const stepActions = [
    page.signupUrl ? { label: "Ir al formulario", href: page.signupUrl } : undefined,
    page.classroomUrl ? { label: "Ir al Aula Virtual", href: page.classroomUrl } : undefined,
  ];

  return (
    <>
      <PageHeader
        header={page.header}
        crumbs={[{ name: page.header.title, path: PATH }]}
        fallbackPoster={PHOTOS.educacionManosTejido}
      />

      {page.accessSteps.length ? (
        <section aria-labelledby="cursos" className="section-y">
          <div className="shell flex flex-col gap-10">
            <SectionHeading
              id="cursos"
              eyebrow="Aula Virtual"
              title="Capacítate y obtén tu certificado"
              intro={page.intro ? <MarkdownProse source={page.intro} /> : undefined}
            />
            <ol className="grid gap-5 md:grid-cols-2">
              {page.accessSteps.map((step, i) => {
                const action = stepActions[i];
                return (
                  <li
                    key={step.title}
                    className="flex flex-col items-start gap-4 rounded-lg border border-surface-200 bg-white p-7"
                  >
                    <span
                      aria-hidden
                      className="flex size-10 items-center justify-center rounded-pill bg-accent-500 font-display text-lg font-extrabold text-ink tabular"
                    >
                      {i + 1}
                    </span>
                    <h3 className="font-display text-xl font-bold text-ink">{step.title}</h3>
                    {step.description ? <p className="text-ink-muted">{step.description}</p> : null}
                    {action ? (
                      <Button
                        asChild
                        variant={i === 0 ? "outline" : "primary"}
                        className="mt-auto"
                        icon={<ExternalLink aria-hidden className="size-4" />}
                      >
                        <a href={action.href} target="_blank" rel="noopener noreferrer">
                          {action.label}
                          <span className="sr-only">{NEW_TAB}</span>
                        </a>
                      </Button>
                    ) : null}
                  </li>
                );
              })}
            </ol>
            {page.partnerCourse ? (
              <div className="flex flex-col gap-5 rounded-xl bg-brand-50 p-6 sm:flex-row sm:items-center lg:p-8">
                <IconBadge icon={GraduationCap} className="bg-white" />
                <div className="flex flex-1 flex-col gap-1">
                  <h3 className="font-display text-xl font-bold text-ink">
                    {page.partnerCourse.title}
                  </h3>
                  {page.partnerCourse.description ? (
                    <p className="text-ink-muted">{page.partnerCourse.description}</p>
                  ) : null}
                </div>
                <Button
                  asChild
                  variant="outline"
                  icon={<ExternalLink aria-hidden className="size-4" />}
                >
                  <a href={page.partnerCourse.url} target="_blank" rel="noopener noreferrer">
                    {page.partnerCourse.linkLabel}
                    <span className="sr-only">{NEW_TAB}</span>
                  </a>
                </Button>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      <section aria-labelledby="presupuesto" className="bg-surface-50 section-y">
        <div className="shell grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col gap-5">
            <SectionHeading
              id="presupuesto"
              eyebrow="Herramienta"
              title="Arma tu presupuesto en un minuto"
            />
            <p className="text-body-lg text-ink-muted">
              La regla 50/30/20 es una forma sencilla de empezar: la mitad de tu ingreso para lo
              necesario, una parte para tus gustos y otra para tu futuro.
            </p>
          </div>
          <BudgetPlanner />
        </div>
      </section>

      <SealCards
        id="consejos"
        eyebrow="Consejos"
        title="Aprende a cuidar tu dinero"
        items={page.programs}
        columns="lg:grid-cols-3"
      />

      <SealCards
        id="salud-financiera"
        eyebrow="Cuida tu salud financiera"
        title="¿Por qué mantener tus pagos de crédito al día?"
        items={page.creditTips}
        columns="md:grid-cols-3"
        className="bg-brand-50"
      />

      {page.securityGuides.length ? (
        <section aria-labelledby="seguridad" className="section-y">
          <div className="shell flex flex-col gap-10">
            <div className="flex items-center justify-between gap-6">
              <SectionHeading id="seguridad" eyebrow="Seguridad" title="Protege tu dinero" />
              <Hormiguita pose="escudo" decorative className="hidden w-28 shrink-0 sm:block" />
            </div>
            <SecurityGuides guides={page.securityGuides} />
            {page.securityNote ? (
              <div className="flex flex-col gap-5 rounded-xl bg-brand-900 p-6 text-white sm:flex-row sm:items-center lg:p-8">
                <PhoneCall aria-hidden className="size-10 shrink-0 text-accent-500" />
                <p className="flex-1">{page.securityNote}</p>
                <a
                  href={`tel:${PHONES.mainE164}`}
                  className="shrink-0 rounded-sm font-display text-2xl font-extrabold text-accent-500 tabular underline-offset-4 hover:underline focus-visible:focus-ring"
                >
                  {PHONES.main}
                </a>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {page.kidsSection ? (
        <section aria-labelledby="ninos" className="bg-brand-50 section-y">
          <div className="shell grid items-center gap-8 md:grid-cols-[auto_minmax(0,1fr)] md:gap-14">
            <Hormiguita pose="saludo" decorative className="mx-auto w-36" />
            <div className="flex flex-col gap-5">
              <SectionHeading
                id="ninos"
                eyebrow="Para niños y familias"
                title={page.kidsSection.title}
              />
              {page.kidsSection.body ? <MarkdownProse source={page.kidsSection.body} /> : null}
            </div>
          </div>
        </section>
      ) : null}

      <FaqSection
        items={page.glossary}
        id="glosario"
        eyebrow="Habla claro"
        title="Glosario financiero"
      />

      {page.resources.length ? (
        <section aria-labelledby="recursos" className="bg-surface-50 section-y">
          <div className="shell flex flex-col gap-8">
            <SectionHeading id="recursos" eyebrow="Para descargar" title="Recursos" />
            <ul className="grid gap-3 md:grid-cols-2">
              {page.resources.map((doc) => (
                <li key={doc.href}>
                  <a
                    href={doc.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-4 rounded-lg border border-surface-200 bg-white p-4 font-semibold text-ink hover:text-brand-700 focus-visible:focus-ring"
                  >
                    {doc.title}
                    <span className="sr-only">{NEW_TAB}</span>
                    <ArrowRight aria-hidden className="size-4 shrink-0 text-brand-600" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <SubnavCards title="Pon en práctica lo aprendido" items={NEXT_STEPS} />
    </>
  );
}

/** Tarjetas de icono centrado en sello, como los productos de la portada. */
function SealCards({
  id,
  eyebrow,
  title,
  items,
  columns,
  className,
}: {
  id: string;
  eyebrow: string;
  title: string;
  items: Feature[];
  columns: string;
  className?: string;
}) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby={id} className={`section-y ${className ?? ""}`}>
      <div className="shell flex flex-col gap-10">
        <SectionHeading id={id} eyebrow={eyebrow} title={title} />
        <RevealGroup as="ul" className={`grid gap-5 sm:grid-cols-2 ${columns}`}>
          {items.map((item) => (
            <Reveal
              as="li"
              key={item.title}
              className="relative isolate flex flex-col items-center overflow-hidden rounded-lg border border-surface-200 bg-white px-6 pt-10 pb-8 text-center"
            >
              <SealGlow />
              <IconSeal icon={resolveIcon(item.icon, PiggyBank)} />
              <h3 className="mt-6 font-display text-xl font-bold text-ink">{item.title}</h3>
              {item.description ? (
                <p className="mt-2 max-w-xs text-sm text-ink-muted">{item.description}</p>
              ) : null}
            </Reveal>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
