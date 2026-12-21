import { Calculator, ChevronRight, Laptop, MapPin, PiggyBank, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Reveal, RevealGroup } from "@/components/motion/reveal";
import { cn } from "@/lib/utils/cn";
import type { Link as CmsLink } from "@/types/domain/shared";

interface Action {
  label: string;
  hint: string;
  href: string;
  external: boolean;
  icon: LucideIcon;
}

/**
 * Cuatro accesos que «montan» sobre el borde inferior del hero. Son rutas del sitio, no
 * contenido editorial: viven en código. En móvil, carrusel horizontal con snap.
 */
export function QuickActions({ kullkiOnline }: { kullkiOnline: CmsLink }) {
  const actions: Action[] = [
    {
      label: "Simula tu crédito",
      hint: "Conoce tu cuota",
      href: "/simuladores",
      external: false,
      icon: Calculator,
    },
    {
      label: "Abre tu cuenta",
      hint: "Ahorro para cada etapa",
      href: "/productos/ahorros",
      external: false,
      icon: PiggyBank,
    },
    {
      label: "Encuentra una agencia",
      hint: "Direcciones y teléfonos",
      href: "/agencias",
      external: false,
      icon: MapPin,
    },
    {
      label: "Ingresa a Kullki Online",
      hint: "Tu cooperativa 24/7",
      href: kullkiOnline.href,
      external: kullkiOnline.external,
      icon: Laptop,
    },
  ];

  return (
    <nav aria-label="Accesos rápidos" className="relative z-20 shell -mt-12">
      <RevealGroup
        as="ul"
        className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4 lg:gap-0 lg:overflow-hidden lg:rounded-lg lg:bg-white lg:shadow-card"
      >
        {actions.map((action, i) => (
          <Reveal
            as="li"
            key={action.href}
            className={cn(
              "w-[72%] shrink-0 snap-start sm:w-auto",
              i > 0 && "lg:border-l lg:border-surface-200",
            )}
          >
            <ActionLink action={action} />
          </Reveal>
        ))}
      </RevealGroup>
    </nav>
  );
}

function ActionLink({ action }: { action: Action }) {
  const Icon = action.icon;
  const className =
    "group relative flex h-full items-center gap-4 rounded-lg bg-white p-5 shadow-card transition-colors hover:bg-brand-50 focus-visible:focus-ring lg:rounded-none lg:shadow-none";
  const content = (
    <>
      <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700 transition-[background-color,color,transform] duration-300 ease-out-soft group-hover:scale-110 group-hover:-rotate-6 group-hover:bg-brand-600 group-hover:text-white">
        <Icon aria-hidden className="size-6" strokeWidth={1.75} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-display font-bold text-ink">{action.label}</span>
        <span className="text-caption text-ink-muted">{action.hint}</span>
      </span>
      <ChevronRight
        aria-hidden
        className="size-5 shrink-0 text-brand-600 transition-transform group-hover:translate-x-0.5"
      />
    </>
  );
  return action.external ? (
    <a href={action.href} target="_blank" rel="noopener noreferrer" className={className}>
      {content}
      <span className="sr-only"> (abre en otra pestaña)</span>
    </a>
  ) : (
    <Link href={action.href} className={className}>
      {content}
    </Link>
  );
}
