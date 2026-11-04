import { ArrowRight, ArrowUpRight, Bell, QrCode, Send, Wallet } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { MountainLines } from "@/components/brand/mountain-lines";
import { AppStoreButtons } from "@/components/brand/social";
import { Reveal, RevealGroup } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { resolveIcon } from "@/lib/icons";
import type { Feature, Image as CmsImage, Link as CmsLink } from "@/types/domain/shared";

/**
 * Kullki Online + App. El teléfono es CSS: si el CMS tiene capturas (`appScreens`) se muestra
 * la primera dentro; si no, una pantalla esquemática sin cifras (no se inventa un saldo).
 */
export function DigitalBanking({
  features,
  screen,
  kullkiOnline,
  appStoreUrl,
  playStoreUrl,
}: {
  features: Feature[];
  screen?: CmsImage;
  kullkiOnline: CmsLink;
  appStoreUrl?: string;
  playStoreUrl?: string;
}) {
  return (
    <section
      aria-labelledby="banca-digital"
      className="relative isolate overflow-hidden bg-brand-50 section-y"
    >
      <MountainLines className="pointer-events-none absolute -bottom-4 -left-16 -z-10 w-[min(90vw,640px)] text-brand-100" />
      <div className="shell grid items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-20">
        <div className="order-2 flex justify-center lg:order-1">
          <PhoneMockup screen={screen} />
        </div>
        <div className="order-1 flex flex-col gap-8 lg:order-2">
          <SectionHeading
            id="banca-digital"
            eyebrow="Kullki Online"
            title="Tu cooperativa en el celular, las 24 horas"
            intro="Consulta, transfiere y paga desde donde estés, con la seguridad de siempre."
          />
          {features.length ? (
            <RevealGroup as="ul" className="flex flex-col gap-5">
              {features.slice(0, 3).map((feature) => {
                const Icon = resolveIcon(feature.icon);
                return (
                  <Reveal as="li" key={feature.title} className="flex items-start gap-4">
                    <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-brand-700 shadow-card">
                      <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                    </span>
                    <span className="flex flex-col">
                      <span className="font-display text-lg font-bold text-ink">
                        {feature.title}
                      </span>
                      {feature.description ? (
                        <span className="text-ink-muted">{feature.description}</span>
                      ) : null}
                    </span>
                  </Reveal>
                );
              })}
            </RevealGroup>
          ) : null}
          <div className="flex flex-wrap items-center gap-4">
            <AppStoreButtons appStoreUrl={appStoreUrl} playStoreUrl={playStoreUrl} />
            <Link
              href="/kullki-online"
              className="group inline-flex h-12 items-center gap-2 rounded-pill bg-brand-600 px-6 font-display font-semibold text-white transition-colors hover:bg-brand-700 focus-visible:focus-ring"
            >
              Conoce Kullki Online
              <ArrowRight
                aria-hidden
                className="size-4 transition-transform group-hover:translate-x-0.5"
              />
            </Link>
            {kullkiOnline.external ? (
              <a
                href={kullkiOnline.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-sm font-display font-semibold text-brand-700 underline-offset-4 hover:underline focus-visible:focus-ring"
              >
                Ingresar
                <ArrowUpRight aria-hidden className="size-4" />
                <span className="sr-only"> a Kullki Online (abre en otra pestaña)</span>
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

export function PhoneMockup({ screen }: { screen?: CmsImage }) {
  return (
    <div aria-hidden className="relative w-64 animate-float sm:w-72">
      {/* Halo amarillo detrás del teléfono: eco del sello de cifras. */}
      <span className="absolute inset-x-6 top-10 bottom-0 -z-10 translate-x-5 rounded-[2.75rem] bg-accent-500" />
      <div className="relative aspect-[9/19] overflow-hidden rounded-[2.75rem] border-[10px] border-ink bg-white shadow-card">
        <span className="absolute top-2 left-1/2 z-10 h-5 w-20 -translate-x-1/2 rounded-pill bg-ink" />
        {screen ? (
          <Image src={screen.src} alt="" fill sizes="288px" className="object-cover" />
        ) : (
          <SchematicScreen />
        )}
      </div>
    </div>
  );
}

/** Pantalla esquemática de la app: estructura reconocible, sin datos que parezcan reales. */
function SchematicScreen() {
  const actions = [
    { icon: Send, label: "Transferir" },
    { icon: QrCode, label: "Pagar QR" },
    { icon: Wallet, label: "Cuentas" },
  ];
  return (
    <div className="flex h-full flex-col gap-4 bg-surface-50 px-4 pt-10 pb-4">
      <div className="flex items-center justify-between">
        <Logo shape="mark" className="h-7 w-auto" title="" />
        <Bell className="size-5 text-ink-muted" />
      </div>
      <div className="flex flex-col gap-2 rounded-lg bg-brand-900 p-4 text-white">
        <span className="text-[0.6875rem] text-white/75">Saldo disponible</span>
        <span className="flex gap-1.5">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className="size-2.5 rounded-full bg-accent-500" />
          ))}
        </span>
        <span className="mt-2 h-1.5 w-16 rounded-pill bg-white/30" />
      </div>
      <div className="grid grid-cols-3 gap-2">
        {actions.map(({ icon: Icon, label }) => (
          <span
            key={label}
            className="flex flex-col items-center gap-1.5 rounded-md bg-white p-2 shadow-card"
          >
            <Icon className="size-5 text-brand-600" />
            <span className="text-[0.625rem] font-semibold text-ink">{label}</span>
          </span>
        ))}
      </div>
      <div className="flex flex-col gap-2 rounded-md bg-white p-3 shadow-card">
        {[0, 1, 2].map((i) => (
          <span key={i} className="flex items-center gap-2">
            <span className="size-7 rounded-full bg-brand-50" />
            <span className="flex flex-1 flex-col gap-1">
              <span className="h-1.5 w-3/4 rounded-pill bg-surface-200" />
              <span className="h-1.5 w-1/2 rounded-pill bg-surface-100" />
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
