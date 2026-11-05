import {
  ArrowLeftRight,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Building,
  Building2,
  Bus,
  Car,
  Check,
  CreditCard,
  Droplets,
  FileCheck,
  Gift,
  Globe,
  GraduationCap,
  HandCoins,
  HandHeart,
  Handshake,
  Landmark,
  LocateFixed,
  MapPin,
  MonitorPlay,
  Phone,
  PiggyBank,
  QrCode,
  Receipt,
  Repeat,
  Shield,
  ShieldCheck,
  Smartphone,
  Timer,
  TrendingUp,
  Tv,
  Wifi,
  Zap,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { NEW_TAB } from "@/components/layout/nav-link";
import { AppStoreButtons } from "@/components/brand/social";
import { PhoneMockup } from "@/components/sections/home/digital-banking";
import { Button } from "@/components/ui/button";
import { MarkdownProse } from "@/components/ui/prose";
import { splitBulletList } from "@/lib/products";
import { cn } from "@/lib/utils/cn";
import type { Service } from "@/types/domain/product";
import type { Link as CmsLink } from "@/types/domain/shared";

export { serviceKind } from "@/lib/products";

/** Icono para cada categoría de una lista del CMS («Agua potable» → gota). */
const ITEM_ICONS: [RegExp, LucideIcon][] = [
  [/supa|pensi[óo]n/i, HandHeart],
  [/\biess\b/i, ShieldCheck],
  [/rimpe/i, Receipt],
  [/tr[áa]nsito/i, Car],
  [/\bbono\b/i, HandCoins],
  [/tarjetas? de cr[ée]dito/i, CreditCard],
  [/pago de servicios/i, Receipt],
  [/recarga/i, Smartphone],
  [/cat[áa]logo/i, BookOpen],
  [/certificaci/i, FileCheck],
  [/\bqr\b/i, QrCode],
  [/moneygram/i, Handshake],
  [/ahorro|cuenta/i, PiggyBank],
  [/inversi/i, TrendingUp],
  [/pr[ée]stamo/i, HandCoins],
  [/transferencia/i, ArrowLeftRight],
  [/agua/i, Droplets],
  [/energ|luz|el[ée]ctric/i, Zap],
  [/tel[ée]fon/i, Phone],
  [/internet/i, Wifi],
  [/tv|cable|televis/i, Tv],
  [/impuesto|municip|sri/i, Landmark],
  [/colegio|universidad|escuela/i, GraduationCap],
  [/condominio/i, Building],
  [/empresa|instituci/i, Building2],
  [/seguro/i, Shield],
  [/cr[ée]dito|cuota/i, HandCoins],
  [/operadora|m[óo]vil|celular/i, Smartphone],
  [/transporte/i, Bus],
  [/streaming|plataforma/i, MonitorPlay],
  [/gift|regalo/i, Gift],
  [/suscrip/i, Repeat],
  [/pa[íi]ses|mundo/i, Globe],
  [/cambio/i, ArrowLeftRight],
  [/minuto|r[áa]pid|inmediat/i, Timer],
  [/costo|oculto/i, BadgeCheck],
  [/seguimiento|rastreo/i, LocateFixed],
];

const iconFor = (text: string) => ITEM_ICONS.find(([re]) => re.test(text))?.[1] ?? Check;

interface BlockProps {
  service: Service;
  reverse?: boolean;
}

/** Cabecera común de los bloques: logo (si hay), nombre como H2 y resumen. */
function BlockHeading({ service, dark }: { service: Service; dark?: boolean }) {
  const id = `${service.slug}-titulo`;
  return (
    <div className="flex flex-col gap-4">
      {service.logo ? (
        <span
          className={cn(
            "relative h-14 w-36 overflow-hidden rounded-md",
            dark ? "bg-white" : "bg-surface-50",
          )}
        >
          <Image
            src={service.logo.src}
            alt=""
            fill
            sizes="144px"
            className="object-contain p-2"
            unoptimized={service.logo.mime === "image/gif"}
          />
        </span>
      ) : null}
      <h2 id={id} className={cn("text-display-md", dark ? "text-white" : "text-ink")}>
        {service.name}
      </h2>
      {service.summary ? (
        <p className={cn("text-body-lg", dark ? "text-white/85" : "text-ink-muted")}>
          {service.summary}
        </p>
      ) : null}
    </div>
  );
}

function ServiceLinks({ links, dark }: { links: CmsLink[]; dark?: boolean }) {
  if (links.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-3">
      {links.map((link, i) => (
        <Button
          key={`${link.href}-${link.label}`}
          asChild
          variant={i === 0 ? (dark ? "accent" : "primary") : dark ? "outline-light" : "outline"}
        >
          {link.external ? (
            <a href={link.href} target="_blank" rel="noopener noreferrer">
              {link.label}
              <span className="sr-only"> (abre en otra pestaña)</span>
            </a>
          ) : (
            <Link href={link.href}>{link.label}</Link>
          )}
        </Button>
      ))}
    </div>
  );
}

function StepList({ service, dark }: { service: Service; dark?: boolean }) {
  if (service.steps.length === 0) return null;
  return (
    <div className="flex flex-col gap-4">
      <h3 className={cn("font-display text-lg font-bold", dark ? "text-white" : "text-ink")}>
        Cómo funciona
      </h3>
      <ol className="flex flex-col gap-4">
        {service.steps.map((step, i) => (
          <li key={step.title} className="flex gap-4">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-accent-500 font-display font-extrabold text-ink tabular">
              {i + 1}
            </span>
            <span className="flex flex-col">
              <span className={cn("font-semibold", dark ? "text-white" : "text-ink")}>
                {step.title}
              </span>
              {step.description ? (
                <span className={cn("text-sm", dark ? "text-white/80" : "text-ink-muted")}>
                  {step.description}
                </span>
              ) : null}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Lista de viñetas del CMS como rejilla de categorías con icono. */
function ItemGrid({ items, dark }: { items: string[]; dark?: boolean }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {items.map((item) => {
        const Icon = iconFor(item);
        return (
          <li
            key={item}
            className={cn(
              "flex flex-col gap-3 rounded-lg p-4",
              dark ? "bg-white/10 text-white" : "border border-surface-200 bg-white text-ink",
            )}
          >
            <Icon
              aria-hidden
              className={cn("size-6", dark ? "text-accent-500" : "text-brand-600")}
              strokeWidth={1.75}
            />
            <span className="text-sm font-semibold">{item}</span>
          </li>
        );
      })}
    </ul>
  );
}

function Description({ service, dark }: { service: Service; dark?: boolean }) {
  const split = splitBulletList(service.description);
  const proseClass = dark
    ? "text-white [--tw-prose-body:var(--kw-white)] [--tw-prose-bold:var(--kw-white)] [--tw-prose-headings:var(--kw-white)] [--tw-prose-bullets:var(--kw-yellow-500)]"
    : undefined;
  if (!split) {
    return service.description ? (
      <MarkdownProse source={service.description} className={proseClass} />
    ) : null;
  }
  return (
    <div className="flex flex-col gap-5">
      {split.lead ? <MarkdownProse source={split.lead} className={proseClass} /> : null}
      <ItemGrid items={split.items} dark={dark} />
      {split.rest ? (
        <MarkdownProse source={split.rest} className={cn("text-sm", proseClass)} />
      ) : null}
    </div>
  );
}

function Partners({ service, dark }: { service: Service; dark?: boolean }) {
  if (service.partners.length === 0) return null;
  return (
    <div className="flex flex-col gap-3">
      <p
        className={cn(
          "font-display text-sm font-semibold tracking-[0.18em] uppercase",
          dark ? "text-accent-500" : "text-brand-700",
        )}
      >
        Nuestros aliados
      </p>
      <ul className="flex flex-wrap gap-3">
        {service.partners.map((p) => (
          <li
            key={p.src}
            className={cn(
              "relative h-16 w-32 overflow-hidden rounded-md bg-white",
              !dark && "border border-surface-200",
            )}
          >
            <Image src={p.src} alt={p.alt} fill sizes="128px" className="object-contain p-2" />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Remesas: banda verde 900 con un globo punteado y los aliados en tarjetas blancas. */
export function RemittancesBlock({ service }: BlockProps) {
  return (
    <section
      id={service.slug}
      aria-labelledby={`${service.slug}-titulo`}
      className="relative isolate scroll-mt-24 overflow-hidden bg-brand-900 section-y text-white"
    >
      <WorldDots className="pointer-events-none absolute -top-24 -right-40 -z-10 w-[min(80vw,720px)] text-brand-600/60" />
      <div className="shell grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div className="flex flex-col gap-8">
          <BlockHeading service={service} dark />
          <Partners service={service} dark />
          <ServiceLinks links={service.links} dark />
        </div>
        <div className="flex flex-col gap-8">
          <Description service={service} dark />
          <StepList service={service} dark />
        </div>
      </div>
    </section>
  );
}

/** Pagos y recaudaciones: rejilla de categorías pagables con icono. */
export function PaymentsBlock({ service, reverse }: BlockProps) {
  return (
    <section
      id={service.slug}
      aria-labelledby={`${service.slug}-titulo`}
      className="scroll-mt-24 section-y [&+&]:border-t [&+&]:border-surface-200"
    >
      <div className="shell grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
        <div className={cn("flex flex-col gap-6", reverse && "lg:order-2")}>
          <BlockHeading service={service} />
          {service.cover ? (
            <div className="relative aspect-2/1 overflow-hidden rounded-xl bg-surface-100">
              <Image
                src={service.cover.src}
                alt=""
                fill
                sizes="(min-width: 1024px) 40vw, 90vw"
                className="object-cover"
              />
            </div>
          ) : null}
          <Partners service={service} />
          <StepList service={service} />
          <ServiceLinks links={service.links} />
        </div>
        <Description service={service} />
      </div>
    </section>
  );
}

/** App: teléfono, botones de tienda y acceso a Kullki Online. */
export function AppBlock({
  service,
  appStoreUrl,
  playStoreUrl,
  kullkiOnline,
}: BlockProps & { appStoreUrl?: string; playStoreUrl?: string; kullkiOnline: CmsLink }) {
  return (
    <section
      id={service.slug}
      aria-labelledby={`${service.slug}-titulo`}
      className="scroll-mt-24 overflow-hidden bg-brand-50 section-y"
    >
      <div className="shell grid items-center gap-12 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-24">
        <div className="mx-auto lg:order-2">
          <PhoneMockup />
        </div>
        <div className="flex flex-col gap-6">
          <BlockHeading service={service} />
          {service.summary ? null : (
            <p className="text-body-lg text-ink-muted">
              Consulta saldos, transfiere y paga desde tu celular, cuando lo necesites.
            </p>
          )}
          <Description service={service} />
          <AppStoreButtons appStoreUrl={appStoreUrl} playStoreUrl={playStoreUrl} />
          <Link
            href={kullkiOnline.href}
            {...(kullkiOnline.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="group inline-flex items-center gap-2 self-start rounded-sm font-display font-semibold text-brand-600 underline-offset-4 hover:underline focus-visible:focus-ring"
          >
            {kullkiOnline.external ? `Ingresar a ${kullkiOnline.label}` : kullkiOnline.label}
            {kullkiOnline.external ? <span className="sr-only">{NEW_TAB}</span> : null}
            <ArrowRight
              aria-hidden
              className="size-4 transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Cualquier otro servicio (tarjeta de débito, seguros…): plantilla genérica. */
export function ServiceBlock({ service, reverse }: BlockProps) {
  return (
    <section
      id={service.slug}
      aria-labelledby={`${service.slug}-titulo`}
      className="scroll-mt-24 section-y [&+&]:border-t [&+&]:border-surface-200"
    >
      <div className="shell grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
        <div
          className={cn(
            "relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-100",
            reverse && "lg:order-2",
          )}
        >
          {service.cover ? (
            <Image
              src={service.cover.src}
              alt=""
              fill
              sizes="(min-width: 1024px) 45vw, 90vw"
              className="object-cover"
            />
          ) : (
            <span aria-hidden className="absolute inset-0 bg-glow" />
          )}
        </div>
        <div className="flex flex-col gap-6">
          <BlockHeading service={service} />
          <Description service={service} />
          <StepList service={service} />
          <ServiceLinks links={service.links} />
        </div>
      </div>
    </section>
  );
}

/** Acceso a cajeros y corresponsales: el listado vive en `/agencias`. */
export function AtmCallout() {
  return (
    <section aria-labelledby="cajeros" className="shell pb-16 lg:pb-24">
      <div className="flex flex-col gap-5 rounded-xl border border-surface-200 p-6 sm:flex-row sm:items-center lg:p-8">
        <MapPin aria-hidden className="size-10 shrink-0 text-brand-600" strokeWidth={1.75} />
        <div className="flex flex-1 flex-col gap-1">
          <h2 id="cajeros" className="font-display text-xl font-bold text-ink">
            Cajeros y puntos de atención
          </h2>
          <p className="text-ink-muted">
            Encuentra el cajero o la agencia más cercana, con horarios y dirección.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/agencias?tipo=cajero">Ver cajeros</Link>
        </Button>
      </div>
    </section>
  );
}

/**
 * Globo punteado decorativo: una rejilla de puntos recortada en círculo, con dos meridianos.
 * No es un mapa (no pretende ubicar países), solo evoca alcance mundial.
 */
export function WorldDots({ className }: { className?: string }) {
  const r = 200;
  const dots: [number, number][] = [];
  for (let y = -r + 10; y < r; y += 16) {
    for (let x = -r + 10; x < r; x += 16) {
      if (x * x + y * y < (r - 6) ** 2) dots.push([x, y]);
    }
  }
  return (
    <svg aria-hidden viewBox="-210 -210 420 420" className={className} fill="currentColor">
      {dots.map(([x, y]) => (
        <circle key={`${x},${y}`} cx={x} cy={y} r={2.6} />
      ))}
      <g fill="none" stroke="currentColor" strokeWidth={1.5}>
        <circle r={r} />
        <ellipse rx={r * 0.45} ry={r} />
        <ellipse rx={r} ry={r * 0.35} />
      </g>
    </svg>
  );
}
