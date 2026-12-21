import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ArrowRight, Calculator, HandCoins, PiggyBank, Sprout, Store } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { CosedeBadge, SepsBadge } from "@/components/brand/badges";
import { Eyebrow } from "@/components/brand/eyebrow";
import { Hormiguita } from "@/components/brand/hormiguita";
import { IconBadge } from "@/components/brand/icon-badge";
import { ILLUSTRATIONS, Illustration } from "@/components/brand/illustrations";
import { Logo } from "@/components/brand/logo";
import { MountainLines } from "@/components/brand/mountain-lines";
import { RateSeal } from "@/components/brand/rate-seal";
import { SectionSlant } from "@/components/brand/section-slant";
import { AppStoreButtons, SocialIcons, type SocialLink } from "@/components/brand/social";
import { CountUp } from "@/components/motion/count-up";
import { Reveal, RevealGroup } from "@/components/motion/reveal";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardFooter, CardMedia, CardTitle } from "@/components/ui/card";
import { Checkbox, RadioGroup, Switch } from "@/components/ui/choice";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Popover, PopoverContent, PopoverTrigger, Tooltip } from "@/components/ui/floating";
import { Input, Textarea } from "@/components/ui/input";
import { Breadcrumbs, Skeleton } from "@/components/ui/misc";
import { PageHeader, PageHeaderSkeleton } from "@/components/layout/page-header";
import { Pill } from "@/components/ui/pill";
import { MarkdownProse } from "@/components/ui/prose";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MEMBERS, SOCIAL } from "@/config/institution";
import { PHOTOS } from "@/config/photos";
import { RATES_FIXTURE } from "@/lib/finance/__fixtures__/rates.fixture";
import {
  creditAmountRange,
  creditRateRange,
  investmentRateRange,
} from "@/lib/finance/rates-config";
import {
  REQUIRED_CONTRAST_PAIRS,
  contrastRatio,
  oklchToLinearRgb,
  readOklchTokens,
  toHex,
} from "@/lib/utils/color";
import { SliderDemo } from "./slider-demo";

export const metadata: Metadata = {
  title: "Sistema de diseño",
  robots: { index: false, follow: false },
};

const SWATCH_GROUPS = [
  {
    name: "Verde (marca)",
    tokens: [
      "green-50",
      "green-100",
      "green-300",
      "green-500",
      "green-600",
      "green-700",
      "green-900",
    ],
  },
  { name: "Amarillo (acento)", tokens: ["yellow-300", "yellow-500", "yellow-600"] },
  {
    name: "Neutros",
    tokens: [
      "white",
      "stone-50",
      "stone-100",
      "stone-200",
      "stone-300",
      "stone-400",
      "ink-muted",
      "ink",
    ],
  },
  { name: "Estados", tokens: ["danger", "danger-50", "info", "info-50"] },
] as const;

const TYPE_SCALE = [
  ["text-display-xl", "Display XL · Jost 800", "font-display font-extrabold"],
  ["text-display-lg", "Display LG · Jost 700", "font-display font-bold"],
  ["text-display-md", "Display MD · Jost 700", "font-display font-bold"],
  ["text-display-sm", "Display SM · Jost 600", "font-display font-semibold"],
  ["text-body-lg", "Cuerpo grande · Manrope 400", ""],
  ["text-body", "Cuerpo · Manrope 400", ""],
  ["text-caption", "Pie · Manrope 500", "font-medium"],
] as const;

const MARKDOWN = `## Requisitos para tu crédito

Para solicitar un **microcrédito** necesitas:

1. Ser socio activo de la cooperativa.
2. Copia de cédula y papeleta de votación.
3. Planilla de un servicio básico.

> Consulta en tu agencia más cercana los requisitos adicionales según el monto.

| Plazo | Cuota referencial |
| --- | --- |
| 12 meses | USD 92,10 |
| 24 meses | USD 49,80 |
`;

/** Cifras de muestra desde la semilla de tasas: el sitio real las lee de Strapi. */
const rate = new Intl.NumberFormat("es-EC", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const whole = new Intl.NumberFormat("es-EC", { maximumFractionDigits: 0 });
const SAMPLE = {
  creditRate: rate.format(creditRateRange(RATES_FIXTURE.credit).min),
  investmentRate: rate.format(investmentRateRange(RATES_FIXTURE.investment).max),
  maxAmount: whole.format(creditAmountRange(RATES_FIXTURE.credit).max),
};

const SOCIAL_LINKS: SocialLink[] = Object.entries(SOCIAL).map(([network, href]) => ({
  network: network as keyof typeof SOCIAL,
  href,
}));

const NAV = [
  ["color", "Color"],
  ["tipografia", "Tipografía"],
  ["acciones", "Acciones"],
  ["tarjetas", "Tarjetas"],
  ["formularios", "Formularios"],
  ["capas", "Capas"],
  ["datos", "Datos y texto"],
  ["marca", "Marca"],
  ["bandas", "Bandas"],
  ["fotografia", "Fotografía"],
  ["movimiento", "Movimiento"],
  ["cabeceras", "Cabeceras"],
] as const;

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-t`}
      className="scroll-mt-8 border-t border-surface-200 py-14"
    >
      <h2 id={`${id}-t`} className="mb-8 font-display text-display-sm font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Demo({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className="mb-8">
      <p className="mb-3 text-caption font-semibold tracking-wide text-ink-muted uppercase">
        {label}
      </p>
      <div className={className ?? "flex flex-wrap items-center gap-3"}>{children}</div>
    </div>
  );
}

/**
 * Catálogo vivo del sistema de diseño. Solo en desarrollo: en producción responde 404 y,
 * por si acaso, va con `noindex`.
 */
export default function StyleguidePage() {
  if (process.env.NODE_ENV === "production") notFound();

  const tokens = readOklchTokens(
    readFileSync(join(process.cwd(), "src/styles/tokens.css"), "utf8"),
  );
  const linear = (name: string) => {
    const t = tokens[name.startsWith("kw-") ? name : `kw-${name}`];
    return t ? oklchToLinearRgb(t) : null;
  };
  const white = linear("white");
  const ink = linear("ink");

  return (
    // El `<main id="contenido">` lo pone el layout raíz.
    <div className="shell pb-24">
      <header className="py-12">
        <Eyebrow>Fase 1 · solo desarrollo</Eyebrow>
        <h1 className="mt-3 font-display text-display-lg font-bold">
          Sistema de diseño Kullki Wasi
        </h1>
        <p className="mt-3 max-w-2xl text-body-lg text-ink-muted">
          Tokens, primitivos y piezas de marca. Esta página no se publica en producción.
        </p>
        <nav aria-label="Secciones del sistema de diseño" className="mt-6">
          <ul className="flex flex-wrap gap-2">
            {NAV.map(([id, name]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="inline-flex h-9 items-center rounded-pill bg-surface-100 px-4 text-sm font-semibold hover:bg-brand-50 focus-visible:focus-ring"
                >
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <Section id="color" title="Color">
        {SWATCH_GROUPS.map((group) => (
          <Demo
            key={group.name}
            label={group.name}
            className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8"
          >
            {group.tokens.map((name) => {
              const c = linear(name);
              return (
                <figure key={name} className="overflow-hidden rounded-md border border-surface-200">
                  <div className="h-16" style={{ background: `var(--kw-${name})` }} />
                  <figcaption className="p-2 text-caption">
                    <span className="block font-semibold">{name}</span>
                    <span className="block text-ink-muted tabular">{c ? toHex(c) : "—"}</span>
                    {c && white && ink ? (
                      <span className="block text-ink-muted tabular">
                        blanco {contrastRatio(c, white).toFixed(2)} · tinta{" "}
                        {contrastRatio(c, ink).toFixed(2)}
                      </span>
                    ) : null}
                  </figcaption>
                </figure>
              );
            })}
          </Demo>
        ))}

        <Demo label="Pares de contraste obligatorios (los exige tokens.test.ts)" className="block">
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader>Muestra</TableHeader>
                <TableHeader>Texto / fondo</TableHeader>
                <TableHeader>Uso</TableHeader>
                <TableHeader numeric>Ratio</TableHeader>
                <TableHeader numeric>Mínimo</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {REQUIRED_CONTRAST_PAIRS.map((p) => {
                const fg = linear(p.fg);
                const bg = linear(p.bg);
                const ratio = fg && bg ? contrastRatio(fg, bg) : 0;
                return (
                  <TableRow key={`${p.fg}/${p.bg}`}>
                    <TableCell>
                      <span
                        className="inline-flex h-8 items-center rounded-sm px-3 font-display font-bold whitespace-nowrap"
                        style={{ color: `var(--${p.fg})`, background: `var(--${p.bg})` }}
                      >
                        Aa {SAMPLE.creditRate} %
                      </span>
                    </TableCell>
                    <TableCell>
                      {p.fg} / {p.bg}
                    </TableCell>
                    <TableCell>{p.use}</TableCell>
                    <TableCell numeric>{ratio.toFixed(2)}</TableCell>
                    <TableCell numeric>
                      {p.min} {ratio >= p.min ? "✓" : "✗"}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Demo>
      </Section>

      <Section id="tipografia" title="Tipografía">
        <div className="space-y-6">
          {TYPE_SCALE.map(([cls, label, extra]) => (
            <div key={cls} className="grid gap-1 sm:grid-cols-[14rem_1fr] sm:items-baseline">
              <span className="text-caption text-ink-muted">
                {label}
                <code className="block">{cls}</code>
              </span>
              <p className={`${cls} ${extra}`}>Unidos somos fuertes, ahorro para mi familia</p>
            </div>
          ))}
          <div className="grid gap-1 sm:grid-cols-[14rem_1fr] sm:items-baseline">
            <span className="text-caption text-ink-muted">
              Cifra · Jost 800 tabular<code className="block">text-figure</code>
            </span>
            <p className="font-display text-figure leading-none font-extrabold text-brand-600 tabular">
              {SAMPLE.creditRate} %
            </p>
          </div>
        </div>
      </Section>

      <Section id="acciones" title="Acciones">
        <Demo label="Botones · variantes">
          <Button>Simular crédito</Button>
          <Button variant="accent">Abrir cuenta</Button>
          <Button variant="outline">Ver requisitos</Button>
          <Button variant="ghost">Cancelar</Button>
          <Button variant="link">Más información</Button>
          <Button icon={<ArrowRight className="size-4" />}>Continuar</Button>
        </Demo>
        <Demo label="Botones · tamaños y estados">
          <Button size="sm">Pequeño</Button>
          <Button size="md">Mediano</Button>
          <Button size="lg">Grande</Button>
          <Button size="icon" aria-label="Abrir simulador">
            <Calculator className="size-5" />
          </Button>
          <Button disabled>Deshabilitado</Button>
          <Button loading>Enviando</Button>
        </Demo>
        <Demo
          label="Sobre banda verde"
          className="flex flex-wrap gap-3 rounded-lg bg-brand-gradient p-6"
        >
          <Button variant="accent">Abrir cuenta</Button>
          <Button variant="outline-light">Conocer más</Button>
        </Demo>
        <Demo label="Píldoras">
          <Pill>Nuevo</Pill>
          <Pill tone="dark">Agencia matriz</Pill>
          <Pill tone="yellow" seal>
            Hasta {SAMPLE.investmentRate} %
          </Pill>
          <Pill tone="soft">Microcrédito</Pill>
          <Pill tone="outline">Sin encaje</Pill>
          <Pill size="sm">sm</Pill>
        </Demo>
      </Section>

      <Section id="tarjetas" title="Tarjetas">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Card interactive>
            <CardMedia>
              <Image
                src={PHOTOS.productoAgricultorMaiz.src}
                alt=""
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="aspect-[4/3] object-cover"
              />
            </CardMedia>
            <CardBody>
              <Pill tone="soft" size="sm" className="self-start">
                Crédito
              </Pill>
              <CardTitle>
                <a
                  href="#tarjetas"
                  className="after:absolute after:inset-0 focus-visible:focus-ring"
                >
                  Crédito agrícola
                </a>
              </CardTitle>
              <p className="text-ink-muted">
                Para siembra, cosecha y animales, con pagos según tu ciclo.
              </p>
            </CardBody>
          </Card>
          <Card variant="elevated">
            <CardBody>
              <IconBadge icon={PiggyBank} />
              <CardTitle>Ahorro a la vista</CardTitle>
              <p className="text-ink-muted">Elevated: sombra de tarjeta.</p>
            </CardBody>
          </Card>
          <Card variant="brand">
            <CardBody>
              <RateSeal
                value={SAMPLE.investmentRate}
                suffix="%"
                label="Tasa nominal anual"
                prefix="hasta"
                size="sm"
              />
              <CardTitle>Depósito a plazo</CardTitle>
            </CardBody>
            <CardFooter>
              <Button variant="accent" size="sm">
                Simular
              </Button>
            </CardFooter>
          </Card>
          <Card variant="tinted">
            <CardBody>
              <IconBadge icon={Store} />
              <CardTitle>Tinted</CardTitle>
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </CardBody>
          </Card>
        </div>
      </Section>

      <Section id="formularios" title="Formularios">
        <div className="grid max-w-3xl gap-6 sm:grid-cols-2">
          <Field label="Nombres completos" required>
            <Input autoComplete="name" placeholder="María Chicaiza" />
          </Field>
          <Field label="Cédula" hint="10 dígitos, sin guiones" error="La cédula no es válida">
            <Input inputMode="numeric" defaultValue="17123" />
          </Field>
          <Field label="Agencia">
            <Select
              options={[
                { value: "matriz", label: "Matriz · Salcedo" },
                { value: "latacunga", label: "Latacunga" },
                { value: "ambato", label: "Ambato" },
              ]}
            />
          </Field>
          <Field label="Monto con prefijo">
            <Input prefix="USD" suffix=".00" inputMode="decimal" />
          </Field>
          <Field label="Mensaje" className="sm:col-span-2">
            <Textarea rows={3} />
          </Field>
          <Field label="Tipo de crédito" asFieldset>
            <RadioGroup
              defaultValue="micro"
              options={[
                { value: "micro", label: "Microcrédito", hint: "Para tu negocio" },
                { value: "consumo", label: "Consumo" },
                { value: "vivienda", label: "Vivienda", disabled: true },
              ]}
            />
          </Field>
          <div className="space-y-4">
            <Checkbox label="Acepto la política de privacidad" />
            <Switch label="Recibir avisos por correo" defaultChecked />
          </div>
          <div className="sm:col-span-2">
            <SliderDemo />
          </div>
        </div>
      </Section>

      <Section id="capas" title="Capas">
        <Demo label="Dialog, Sheet, Popover, Tooltip">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">Abrir diálogo</Button>
            </DialogTrigger>
            <DialogContent
              title="Confirma tu solicitud"
              description="Revisa los datos antes de enviarlos."
            >
              <p>Un asesor te contactará en un máximo de 24 horas laborables.</p>
            </DialogContent>
          </Dialog>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline">Panel lateral</Button>
            </SheetTrigger>
            <SheetContent title="Menú" side="right">
              <p>Contenido del panel (menú móvil).</p>
            </SheetContent>
          </Sheet>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline">Panel inferior</Button>
            </SheetTrigger>
            <SheetContent title="Resultado de la simulación" side="bottom">
              <p>Cuota referencial mensual: USD 92,10.</p>
            </SheetContent>
          </Sheet>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost">¿Qué incluye?</Button>
            </PopoverTrigger>
            <PopoverContent>
              Seguro de desgravamen y contribución SOLCA cuando aplica.
            </PopoverContent>
          </Popover>
          <Tooltip content="Tasa Efectiva Anual: incluye la capitalización de intereses.">
            <button
              type="button"
              className="rounded-sm underline decoration-dotted underline-offset-4 focus-visible:focus-ring"
            >
              TEA
            </button>
          </Tooltip>
        </Demo>
        <Demo label="Pestañas" className="grid gap-8 lg:grid-cols-2">
          <Tabs defaultValue="credito">
            <TabsList aria-label="Simuladores">
              <TabsTrigger value="credito">Crédito</TabsTrigger>
              <TabsTrigger value="inversion">Inversión</TabsTrigger>
            </TabsList>
            <TabsContent value="credito">Simulador de crédito (subrayado).</TabsContent>
            <TabsContent value="inversion">Simulador de inversión.</TabsContent>
          </Tabs>
          <Tabs defaultValue="frances" variant="pills">
            <TabsList aria-label="Sistema de amortización">
              <TabsTrigger value="frances">Francés</TabsTrigger>
              <TabsTrigger value="aleman">Alemán</TabsTrigger>
            </TabsList>
            <TabsContent value="frances">Cuota fija.</TabsContent>
            <TabsContent value="aleman">Capital fijo, cuota decreciente.</TabsContent>
          </Tabs>
        </Demo>
        <Demo label="Acordeón" className="max-w-2xl">
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="a">
              <AccordionTrigger>¿Quién puede ser socio?</AccordionTrigger>
              <AccordionContent>
                Toda persona mayor de edad con cédula ecuatoriana o residencia.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="b">
              <AccordionTrigger>¿Mis depósitos están asegurados?</AccordionTrigger>
              <AccordionContent>Sí, por el Seguro de Depósitos (COSEDE).</AccordionContent>
            </AccordionItem>
          </Accordion>
        </Demo>
      </Section>

      <Section id="datos" title="Datos y texto">
        <Demo label="Migas de pan">
          <Breadcrumbs
            items={[
              { name: "Inicio", path: "/" },
              { name: "Créditos", path: "/creditos" },
              { name: "Microcrédito", path: "/creditos/microcredito" },
            ]}
          />
        </Demo>
        <Demo label="Prosa (Markdown del CMS)" className="block">
          <MarkdownProse source={MARKDOWN} />
        </Demo>
      </Section>

      <Section id="marca" title="Marca">
        <Demo label="Logo · full / stacked / mark" className="flex flex-wrap items-end gap-10">
          <Logo className="w-72" />
          <Logo shape="stacked" className="w-28" />
          <Logo shape="mark" className="w-16" />
          <Logo shape="mark" tone="ink" className="w-10" />
        </Demo>
        <Demo
          label="Logo sobre verde"
          className="flex flex-wrap items-center gap-10 rounded-lg bg-brand-900 p-8"
        >
          <Logo tone="white" className="w-72" />
          <Logo shape="mark" tone="white" className="w-14" />
        </Demo>
        <Demo
          label="Sello de cifra"
          className="flex flex-wrap items-end gap-10 rounded-lg bg-brand-gradient p-8"
        >
          <RateSeal
            value={SAMPLE.creditRate}
            suffix="%"
            label="Tasa nominal anual"
            prefix="desde"
            size="lg"
          />
          <RateSeal value={SAMPLE.maxAmount} suffix="USD" label="Monto máximo" />
        </Demo>
        <Demo label="Sello en fondo claro">
          <RateSeal
            value={SAMPLE.investmentRate}
            suffix="%"
            label="Depósito a plazo fijo"
            surface="light"
          />
        </Demo>
        <Demo label="Sobretítulo">
          <Eyebrow>Créditos para tu negocio</Eyebrow>
        </Demo>
        <Demo label="Insignias">
          <CosedeBadge />
          <SepsBadge />
          <IconBadge icon={HandCoins} size="sm" />
          <IconBadge icon={Sprout} size="md" />
          <IconBadge icon={PiggyBank} size="lg" />
        </Demo>
        <Demo
          label="Insignias y redes en banda oscura"
          className="flex flex-wrap items-center gap-3 rounded-lg bg-brand-900 p-6"
        >
          <CosedeBadge tone="dark" />
          <SepsBadge tone="dark" />
          <SocialIcons links={SOCIAL_LINKS} />
        </Demo>
        <Demo label="Redes y tiendas en fondo claro">
          <SocialIcons tone="light" links={SOCIAL_LINKS} />
          <AppStoreButtons appStoreUrl="#marca" playStoreUrl="#marca" />
        </Demo>
        <Demo
          label="Hormiguita (solo Kids, Educación y seguridad)"
          className="flex flex-wrap items-end gap-8"
        >
          <Hormiguita pose="saludo" className="w-32" />
          <Hormiguita pose="escudo" className="w-36" />
        </Demo>
        <Demo label="Líneas de montaña" className="block">
          <MountainLines className="w-full max-w-md text-brand-300" />
        </Demo>
      </Section>

      <Section id="ilustraciones" title="Ilustraciones">
        <ul className="grid grid-cols-3 gap-6 sm:grid-cols-6">
          {ILLUSTRATIONS.map((name) => (
            <li
              key={name}
              className="group flex flex-col items-center gap-2 text-caption text-ink-muted"
            >
              <Illustration name={name} />
              {name}
            </li>
          ))}
        </ul>
      </Section>

      <Section id="bandas" title="Bandas y patrones">
        <div className="space-y-0 overflow-hidden rounded-lg">
          <SectionSlant pattern="glow">
            <Eyebrow tone="light">Banda verde · resplandor</Eyebrow>
            <p className="mt-3 font-display text-display-md font-bold">Unidos somos fuertes</p>
          </SectionSlant>
          <SectionSlant tone="stone" cut="both" pattern="mountain" className="-mt-[4vw]">
            <Eyebrow>Banda piedra · montaña</Eyebrow>
            <p className="mt-3 font-display text-display-md font-bold">Corte superior e inferior</p>
          </SectionSlant>
          <SectionSlant tone="dark" cut="top" pattern="glow" className="-mt-[4vw]">
            <Eyebrow tone="light">Banda oscura</Eyebrow>
            <div className="mt-4">
              <RateSeal value={whole.format(MEMBERS)} label="socios" />
            </div>
          </SectionSlant>
        </div>
        <div className="mt-10">
          <Demo label="Degradado de acento" className="block">
            <div className="h-16 rounded-lg bg-accent-gradient" />
          </Demo>
        </div>
      </Section>

      <Section id="fotografia" title="Fotografía provisional (Unsplash)">
        <p className="mb-6 max-w-2xl text-ink-muted">
          Créditos en <code>docs/IMAGE-CREDITS.md</code>. Abajo, el tratamiento duotono verde para
          bandas de marca.
        </p>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Object.entries(PHOTOS).map(([key, photo]) => (
            <li key={key}>
              <figure>
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="aspect-[4/3] rounded-md object-cover"
                />
                <figcaption className="mt-1 text-caption text-ink-muted">
                  {key} · {photo.author}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <div className="relative isolate mt-8 aspect-[21/9] overflow-hidden rounded-lg bg-brand-500">
          <Image
            src={PHOTOS.heroMujerTrajeAndino.src}
            alt=""
            fill
            sizes="100vw"
            className="object-cover photo-duotone"
          />
          <div className="absolute inset-0 flex items-end bg-linear-to-t from-brand-900/70 via-brand-900/20 to-transparent p-8">
            <p className="font-display text-display-md font-bold text-white">
              Duotono + overlay verde 900
            </p>
          </div>
        </div>
      </Section>

      <Section id="movimiento" title="Movimiento">
        <p className="mb-6 max-w-2xl text-ink-muted">
          Con «reducir movimiento» activo en el sistema, todo aparece en su estado final.
        </p>
        <RevealGroup as="ul" className="grid gap-4 sm:grid-cols-3">
          {["50.000+", "$120,5", "24/7"].map((v) => (
            <Reveal as="li" key={v} className="rounded-lg bg-brand-50 p-6">
              <CountUp
                value={v}
                className="font-display text-display-lg font-extrabold text-brand-700"
              />
              <p className="text-caption text-ink-muted">CountUp «{v}»</p>
            </Reveal>
          ))}
        </RevealGroup>
      </Section>
      <Section id="cabeceras" title="Cabeceras de página">
        <p className="text-body text-ink-muted">
          `PageHeader` en sus dos variantes. Emite el JSON-LD `BreadcrumbList` de su miga.
        </p>
        <div className="-mx-4 flex flex-col gap-8 sm:-mx-6 lg:-mx-8">
          <PageHeader
            header={{
              eyebrow: "Productos",
              title: "Créditos para crecer",
              intro: "Financiamiento para tu negocio, tu casa y tus planes.",
              links: [
                {
                  label: "Simula tu crédito",
                  href: "/simuladores",
                  external: false,
                  variant: "primary",
                },
                { label: "Ver requisitos", href: "#", external: false, variant: "outline" },
              ],
            }}
            crumbs={[
              { name: "Productos", path: "/productos" },
              { name: "Créditos", path: "/productos/creditos" },
            ]}
            fallbackPoster={PHOTOS.productoEmprendedorComedor}
          />
          <PageHeader
            header={{ eyebrow: "Atención", title: "Preguntas frecuentes", links: [] }}
            crumbs={[{ name: "Preguntas frecuentes", path: "/preguntas-frecuentes" }]}
          />
          <PageHeaderSkeleton />
        </div>
      </Section>
    </div>
  );
}
