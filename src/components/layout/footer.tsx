import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { CosedeBadge, SepsBadge } from "@/components/brand/badges";
import { Logo } from "@/components/brand/logo";
import { AppStoreButtons, SocialIcons } from "@/components/brand/social";
import { REQUIRED_LEGAL_LINKS } from "@/config/navigation.fallback";
import { LEGAL_NAME } from "@/config/institution";
import { ORGANIZATION } from "@/lib/seo/metadata";
import type { LayoutData } from "@/services/layout.service";
import type { Link as CmsLink } from "@/types/domain/shared";
import { whatsappHref } from "@/lib/whatsapp";

const linkClass =
  "rounded-sm text-white/80 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:focus-ring";

/** El año cambia una vez al año: se cachea en vez de leer el reloj en cada render. */
async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

function FooterLink({ link }: { link: CmsLink }) {
  return link.external ? (
    <a href={link.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
      {link.label}
      <span className="sr-only"> (abre en otra pestaña)</span>
    </a>
  ) : (
    <Link href={link.href} className={linkClass}>
      {link.label}
    </Link>
  );
}

export async function Footer({
  settings,
  navigation,
  whatsapp,
}: Pick<LayoutData, "settings" | "navigation"> & {
  whatsapp?: { number: string; message: string };
}) {
  const year = await currentYear();
  const legal = [...navigation.legalLinks, ...REQUIRED_LEGAL_LINKS].filter(
    (link, i, all) => all.findIndex((other) => other.href === link.href) === i,
  );

  return (
    <footer className="relative isolate bg-brand-900 text-white">
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 pattern-chumbi-dark opacity-60"
      />
      <h2 className="sr-only">Información de la cooperativa</h2>

      <div
        className="shell grid gap-12 pt-16 pb-12 md:grid-cols-2 lg:grid-cols-[1.3fr_repeat(var(--cols),minmax(0,1fr))_1.3fr] lg:pt-20"
        style={{ "--cols": navigation.footerColumns.length } as React.CSSProperties}
      >
        <div className="flex flex-col gap-5">
          <Logo tone="white" className="h-11 w-auto self-start" />
          {settings.tagline ? (
            <p className="font-display text-display-sm font-bold text-accent-500">
              {settings.tagline}
            </p>
          ) : null}
          <p className="max-w-sm text-sm text-white/80">{ORGANIZATION.description}</p>
        </div>

        {navigation.footerColumns.map((column) => (
          <nav key={column.title} aria-label={column.title} className="flex flex-col gap-4">
            <h3 className="font-display text-sm font-semibold tracking-[0.14em] text-accent-500 uppercase">
              {column.title}
            </h3>
            <ul className="flex flex-col gap-2.5 text-[0.9375rem]">
              {column.links.map((link) => (
                <li key={link.href}>
                  <FooterLink link={link} />
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="flex flex-col gap-4">
          <h3 className="font-display text-sm font-semibold tracking-[0.14em] text-accent-500 uppercase">
            Contáctanos
          </h3>
          <ul className="flex flex-col gap-3 text-[0.9375rem]">
            {settings.phones.map((phone) => (
              <li key={phone.e164} className="flex items-start gap-3">
                <Phone aria-hidden className="mt-1 size-4 shrink-0 text-accent-500" />
                <a href={`tel:${phone.e164}`} className={linkClass}>
                  {phone.label ? <span className="text-white/60">{phone.label}: </span> : null}
                  <span className="font-semibold text-white tabular">{phone.number}</span>
                </a>
              </li>
            ))}
            {whatsapp ? (
              <li className="flex items-start gap-3">
                <MessageCircle aria-hidden className="mt-1 size-4 shrink-0 text-accent-500" />
                <a
                  href={whatsappHref(whatsapp.number, whatsapp.message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  WhatsApp<span className="sr-only"> (abre en otra pestaña)</span>
                </a>
              </li>
            ) : null}
            {settings.email ? (
              <li className="flex items-start gap-3">
                <Mail aria-hidden className="mt-1 size-4 shrink-0 text-accent-500" />
                <a href={`mailto:${settings.email}`} className={`${linkClass} break-all`}>
                  {settings.email}
                </a>
              </li>
            ) : null}
            {settings.address ? (
              <li className="flex items-start gap-3 text-white/80">
                <MapPin aria-hidden className="mt-1 size-4 shrink-0 text-accent-500" />
                <span>
                  {settings.address}{" "}
                  <Link href="/agencias" className={`${linkClass} text-white underline`}>
                    Ver agencias
                  </Link>
                </span>
              </li>
            ) : null}
            {settings.schedule ? (
              <li className="flex items-start gap-3 text-white/80">
                <Clock aria-hidden className="mt-1 size-4 shrink-0 text-accent-500" />
                <span>{settings.schedule}</span>
              </li>
            ) : null}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="shell flex flex-col gap-6 py-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-3">
            <CosedeBadge tone="dark" coverage={settings.cosedeCoverage} />
            <SepsBadge tone="dark" />
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <AppStoreButtons
              appStoreUrl={settings.appStoreUrl}
              playStoreUrl={settings.playStoreUrl}
            />
            <SocialIcons
              links={settings.social.map((s) => ({ network: s.network, href: s.url }))}
            />
          </div>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="shell flex flex-col gap-4 py-6 text-caption text-white/70 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {LEGAL_NAME}
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {legal.map((link) => (
              <li key={link.href}>
                <FooterLink link={link} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
