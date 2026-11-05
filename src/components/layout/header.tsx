import { ExternalLink, MapPin } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { PHOTOS } from "@/config/photos";
import { buildHeaderNav } from "@/lib/navigation";
import type { LayoutData } from "@/services/layout.service";
import type { Link as CmsLink } from "@/types/domain/shared";
import { DesktopNav, type FeaturedCard } from "./desktop-nav";
import { HeaderShell } from "./header-shell";
import { MobileNav } from "./mobile-nav";
import { NEW_TAB } from "./nav-link";

const rate = new Intl.NumberFormat("es-EC", { maximumFractionDigits: 2 });

/** Destino de «Kullki Online»: la banca web si el CMS la tiene; si no, la landing. */
export function kullkiOnlineLink(url: string | undefined): CmsLink {
  return url
    ? { label: "Kullki Online", href: url, external: true, variant: "accent" }
    : { label: "Kullki Online", href: "/kullki-online", external: false, variant: "accent" };
}

export function Header({ settings, navigation, creditRateFrom }: LayoutData) {
  const nav = buildHeaderNav(navigation);
  const kullkiOnline = kullkiOnlineLink(settings.kullkiOnlineUrl);

  const cmsFeatured = nav.products?.featured;
  const featured: FeaturedCard = {
    title: cmsFeatured?.title ?? "Simula tu crédito",
    description: cmsFeatured?.description ?? "Conoce tu cuota en segundos, sin compromiso.",
    image: cmsFeatured?.image ?? PHOTOS.productoEmprendedorComedor,
    cta: { label: "Simula tu crédito", href: "/simuladores" },
  };

  return (
    <HeaderShell>
      <div className="shell flex h-16 items-center justify-between gap-3 transition-[height] duration-300 lg:h-20 lg:group-data-[scrolled]/header:h-16">
        <Link href="/" className="shrink-0 rounded-sm focus-visible:focus-ring">
          <Logo className="h-9 w-auto xl:h-10" title="Kullki Wasi — Inicio" />
        </Link>

        <DesktopNav
          nav={nav}
          creditRateFrom={creditRateFrom ? rate.format(creditRateFrom) : undefined}
          featured={featured}
        />

        <div className="flex items-center gap-2">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="hidden max-xl:size-9 max-xl:px-0 lg:inline-flex"
          >
            <Link href="/agencias">
              <MapPin aria-hidden className="size-4" />
              <span className="max-xl:sr-only">Agencias</span>
            </Link>
          </Button>
          <Button asChild variant="accent" size="sm" className="hidden sm:inline-flex">
            {kullkiOnline.external ? (
              <a href={kullkiOnline.href} target="_blank" rel="noopener noreferrer">
                Kullki Online
                <ExternalLink aria-hidden className="size-4 max-xl:hidden" />
                <span className="sr-only">{NEW_TAB}</span>
              </a>
            ) : (
              <Link href={kullkiOnline.href}>Kullki Online</Link>
            )}
          </Button>
          <MobileNav
            nav={nav}
            kullkiOnline={kullkiOnline}
            phone={settings.phones[0]}
            social={settings.social}
          />
        </div>
      </div>
    </HeaderShell>
  );
}
