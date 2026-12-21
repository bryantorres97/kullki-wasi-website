import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  Home,
  QrCode,
  Send,
  Wallet,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { MountainLines } from "@/components/brand/mountain-lines";
import { AppStoreButtons } from "@/components/brand/social";
import { PlayOnView } from "@/components/motion/play-on-view";
import { Reveal, RevealGroup } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { resolveIcon } from "@/lib/icons";
import { cn } from "@/lib/utils/cn";
import type { Feature, Image as CmsImage, Link as CmsLink } from "@/types/domain/shared";

/**
 * Kullki Online + App. El teléfono es CSS: si el CMS tiene capturas (`appScreens`) se muestra
 * la primera dentro; si no, un recorrido esquemático sin cifras (no se inventa un saldo).
 */
export function DigitalBanking({
  features,
  screen,
  kullkiOnline,
  appStoreUrl,
  playStoreUrl,
  afterSlant = false,
}: {
  /** Va justo debajo de la banda de cifras, que se monta 4vw sobre su fondo. */
  afterSlant?: boolean;
  features: Feature[];
  screen?: CmsImage;
  kullkiOnline: CmsLink;
  appStoreUrl?: string;
  playStoreUrl?: string;
}) {
  return (
    <section
      aria-labelledby="banca-digital"
      className={cn(
        "relative isolate overflow-hidden bg-brand-50",
        afterSlant ? "pt-slant pb-16 lg:pb-24" : "section-y",
      )}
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
          <PlayOnView className="phone-tour absolute inset-0">
            <HomeScreen />
            <TransferScreen />
            <QrScreen />
          </PlayOnView>
        )}
      </div>
    </div>
  );
}

/*
 * Pantallas esquemáticas de la app: estructura reconocible, sin datos que parezcan reales
 * (ni saldos ni nombres). Sin capturas del CMS pasan una vez —inicio, transferir, pagar con
 * QR y de vuelta al inicio— en menos de 5 s al entrar en pantalla (`.phone-tour`).
 */

function Screen({
  title,
  tab,
  children,
}: {
  title?: string;
  /** Pestaña activa de la barra inferior: inicio, transferir, QR o cuentas. */
  tab: number;
  children: ReactNode;
}) {
  return (
    <div className="absolute inset-0 flex flex-col gap-4 bg-surface-50 px-4 pt-10 pb-4">
      <div className="flex items-center justify-between">
        {title ? (
          <span className="font-display text-sm font-bold text-ink">{title}</span>
        ) : (
          <Logo shape="mark" className="h-7 w-auto" title="" />
        )}
        <Bell className="size-5 text-ink-muted" />
      </div>
      {children}
      <TabBar active={tab} />
    </div>
  );
}

function TabBar({ active }: { active: number }) {
  return (
    <div className="mt-auto flex justify-around rounded-md bg-white py-2 shadow-card">
      {[Home, Send, QrCode, Wallet].map((Icon, i) => (
        <Icon
          key={i}
          className={i === active ? "size-4 text-brand-600" : "size-4 text-surface-400"}
        />
      ))}
    </div>
  );
}

const Bar = ({ className }: { className: string }) => (
  <span className={`block h-1.5 rounded-pill ${className}`} />
);

function HomeScreen() {
  const actions = [
    { icon: Send, label: "Transferir" },
    { icon: QrCode, label: "Pagar QR" },
    { icon: Wallet, label: "Cuentas" },
  ];
  return (
    <Screen tab={0}>
      <div className="flex flex-col gap-2 rounded-lg bg-brand-900 p-4 text-white">
        <span className="text-[0.6875rem] text-white/75">Saldo disponible</span>
        <span className="flex gap-1.5">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className="size-2.5 rounded-full bg-accent-500" />
          ))}
        </span>
        <Bar className="mt-2 w-16 bg-white/30" />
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
              <Bar className="w-3/4 bg-surface-200" />
              <Bar className="w-1/2 bg-surface-100" />
            </span>
          </span>
        ))}
      </div>
    </Screen>
  );
}

function TransferScreen() {
  return (
    <Screen title="Transferir" tab={1}>
      {["Desde", "Para"].map((label) => (
        <div key={label} className="flex flex-col gap-2 rounded-md bg-white p-3 shadow-card">
          <span className="text-[0.625rem] font-semibold text-ink-muted">{label}</span>
          <span className="flex items-center gap-2">
            <span className="size-7 rounded-full bg-brand-100" />
            <Bar className="w-2/3 bg-surface-200" />
          </span>
        </div>
      ))}
      <div className="flex flex-col items-center gap-2 rounded-md bg-white p-4 shadow-card">
        <span className="text-[0.625rem] font-semibold text-ink-muted">Monto</span>
        <span className="flex gap-1.5">
          {Array.from({ length: 4 }, (_, i) => (
            <span key={i} className="size-2.5 rounded-full bg-brand-600" />
          ))}
        </span>
      </div>
      <span className="rounded-pill bg-brand-600 py-2 text-center text-[0.6875rem] font-bold text-white">
        Continuar
      </span>
    </Screen>
  );
}

/** Retícula de un QR de juguete: módulos fijos, no codifica nada. */
const QR_MODULES = ["1110111", "1010101", "1110111", "0001000", "1101011", "0110110", "1011101"];

function QrScreen() {
  return (
    <Screen title="Pagar con QR" tab={2}>
      <div className="flex flex-col items-center gap-3 rounded-lg bg-white p-5 shadow-card">
        <span className="relative grid grid-cols-7 gap-1 rounded-md border-4 border-brand-600 p-2">
          {QR_MODULES.join("")
            .split("")
            .map((on, i) => (
              <span key={i} className={on === "1" ? "size-3 rounded-[2px] bg-ink" : "size-3"} />
            ))}
          <span className="phone-tour__scan absolute inset-x-1 top-1 h-0.5 rounded-pill bg-accent-500" />
        </span>
        <span className="text-[0.6875rem] font-semibold text-ink">Escanea el código</span>
        <Bar className="w-2/3 bg-surface-200" />
      </div>
      <div className="flex items-center gap-2 rounded-md bg-brand-50 p-3">
        <CheckCircle2 className="size-5 text-brand-600" />
        <Bar className="w-1/2 bg-brand-100" />
      </div>
    </Screen>
  );
}
