"use client";

import * as NavigationMenu from "@radix-ui/react-navigation-menu";
import { ArrowRight, ChevronDown } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import { usePathname } from "next/navigation";
import { RateSeal } from "@/components/brand/rate-seal";
import { IconBadge } from "@/components/brand/icon-badge";
import { resolveIcon } from "@/lib/icons";
import { isActivePath, type HeaderMenu, type HeaderNav } from "@/lib/navigation";
import { cn } from "@/lib/utils/cn";
import type { Image as CmsImage } from "@/types/domain/shared";
import type { NavItem } from "@/types/domain/site";
import { NavLink } from "./nav-link";

export interface FeaturedCard {
  title: string;
  description?: string;
  image: CmsImage | { src: StaticImageData; alt: string };
  cta: { label: string; href: string };
}

const triggerClass = cn(
  "group/trigger inline-flex h-10 items-center gap-1 rounded-pill px-1.5 xl:px-3.5",
  "font-display text-sm font-semibold text-ink transition-colors xl:text-[0.9375rem]",
  "hover:bg-brand-50 hover:text-brand-700 focus-visible:focus-ring",
  "data-[state=open]:bg-brand-50 data-[state=open]:text-brand-700",
  "data-[active=true]:text-brand-700",
);

/**
 * Navegación de escritorio (≥ 1024px) sobre Radix NavigationMenu: Tab recorre los
 * disparadores, Enter/Espacio abre, flechas dentro del panel y Esc cierra devolviendo el foco.
 * El panel se pinta en el `Viewport`, a lo ancho bajo el header.
 */
export function DesktopNav({
  nav,
  creditRateFrom,
  featured,
}: {
  nav: HeaderNav;
  /** Ya formateada en es-EC («15,5»). */
  creditRateFrom?: string;
  featured: FeaturedCard;
}) {
  const pathname = usePathname();
  // Una ruta con enlace propio en la barra (Transparencia) no marca además el menú que la repite.
  const onTopLink = nav.links.some((link) => isActivePath(pathname, link.href));

  return (
    <NavigationMenu.Root
      aria-label="Principal"
      className="static hidden lg:block"
      delayDuration={80}
    >
      <NavigationMenu.List className="flex items-center">
        {nav.products ? (
          <MenuItem
            menu={nav.products}
            active={
              isActivePath(pathname, nav.products.href ?? "") &&
              !nav.menus.some((menu) => menuIsActive(pathname, menu))
            }
          >
            <ProductsPanel
              menu={nav.products}
              creditRateFrom={creditRateFrom}
              featured={featured}
            />
          </MenuItem>
        ) : null}

        {nav.menus.map((menu) => (
          <MenuItem
            key={menu.label}
            menu={menu}
            active={!onTopLink && menuIsActive(pathname, menu)}
          >
            <SimplePanel menu={menu} />
          </MenuItem>
        ))}

        {nav.links.map((link) => (
          <NavigationMenu.Item key={link.href}>
            <NavigationMenu.Link asChild active={isActivePath(pathname, link.href)}>
              <NavLink link={link} className={triggerClass}>
                {link.label}
              </NavLink>
            </NavigationMenu.Link>
          </NavigationMenu.Item>
        ))}
      </NavigationMenu.List>

      <div className="absolute inset-x-0 top-full flex justify-center">
        <NavigationMenu.Viewport
          className={cn(
            "relative w-full overflow-hidden border-t border-surface-200 bg-white shadow-card",
            "h-(--radix-navigation-menu-viewport-height)",
            "data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in",
          )}
        />
      </div>
    </NavigationMenu.Root>
  );
}

function menuIsActive(pathname: string, menu: HeaderMenu) {
  return (
    (!!menu.href && isActivePath(pathname, menu.href)) ||
    menu.groups.some((group) => group.children.some((child) => isActivePath(pathname, child.href)))
  );
}

function MenuItem({
  menu,
  active,
  children,
}: {
  menu: HeaderMenu;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <NavigationMenu.Item>
      <NavigationMenu.Trigger className={triggerClass} data-active={active || undefined}>
        {menu.label}
        <ChevronDown
          aria-hidden
          className="size-4 transition-transform duration-200 group-data-[state=open]/trigger:rotate-180"
        />
      </NavigationMenu.Trigger>
      <NavigationMenu.Content className="data-[motion]:animate-fade-in">
        <div className="shell py-8">{children}</div>
      </NavigationMenu.Content>
    </NavigationMenu.Item>
  );
}

/** Enlace de un panel. Radix necesita `NavigationMenu.Link` para cerrar al navegar. */
function PanelLink({
  href,
  external,
  children,
  className,
}: {
  href: string;
  external: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <NavigationMenu.Link asChild>
      <NavLink
        link={{ href, external }}
        className={cn(
          "rounded-sm text-[0.9375rem] text-ink transition-colors hover:text-brand-700 hover:underline",
          "underline-offset-4 focus-visible:focus-ring aria-[current=page]:font-semibold aria-[current=page]:text-brand-700",
          className,
        )}
      >
        {children}
      </NavLink>
    </NavigationMenu.Link>
  );
}

function GroupColumn({ group, children }: { group: NavItem; children?: React.ReactNode }) {
  const Icon = resolveIcon(group.icon);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start gap-3">
        <IconBadge icon={Icon} size="sm" />
        <div className="flex flex-col gap-0.5">
          {group.href ? (
            <PanelLink
              href={group.href}
              external={false}
              className="font-display text-lg font-bold text-ink"
            >
              {group.label}
            </PanelLink>
          ) : (
            <p className="font-display text-lg font-bold">{group.label}</p>
          )}
          {group.description ? (
            <p className="text-caption text-ink-muted">{group.description}</p>
          ) : null}
        </div>
      </div>
      {children}
      <ul className="flex flex-col gap-2.5 border-l-2 border-brand-100 pl-4">
        {group.children.map((child) => (
          <li key={child.href}>
            <PanelLink href={child.href} external={child.external}>
              {child.label}
            </PanelLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ProductsPanel({
  menu,
  creditRateFrom,
  featured,
}: {
  menu: HeaderMenu;
  creditRateFrom?: string;
  featured: FeaturedCard;
}) {
  // Columnas: los dos primeros grupos solos; el resto (Inversiones) apilado.
  const [first, second, ...rest] = menu.groups;
  return (
    <div className="grid grid-cols-[1fr_1fr_1fr_minmax(0,1.15fr)] gap-10">
      {first ? <GroupColumn group={first} /> : <span />}
      {second ? (
        <GroupColumn group={second}>
          {creditRateFrom && second.href?.includes("creditos") ? (
            <RateSeal
              size="sm"
              surface="light"
              prefix="Tasas desde"
              value={creditRateFrom}
              suffix="%"
            />
          ) : null}
        </GroupColumn>
      ) : (
        <span />
      )}
      <div className="flex flex-col gap-8">
        {rest.map((group) => (
          <GroupColumn key={group.label} group={group} />
        ))}
      </div>
      <FeaturedPanelCard featured={featured} />
    </div>
  );
}

function FeaturedPanelCard({ featured }: { featured: FeaturedCard }) {
  return (
    <div className="relative isolate flex min-h-72 flex-col justify-end overflow-hidden rounded-lg bg-brand-900 p-6 text-white">
      <Image src={featured.image.src} alt="" fill sizes="320px" className="-z-20 object-cover" />
      <span
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-t from-brand-900 via-brand-900/70 to-brand-900/10"
      />
      <p className="font-display text-display-sm font-bold">{featured.title}</p>
      {featured.description ? (
        <p className="mt-2 text-sm text-white/90">{featured.description}</p>
      ) : null}
      <NavigationMenu.Link asChild>
        <NavLink
          link={{ href: featured.cta.href, external: false }}
          className="group/cta mt-5 inline-flex h-11 items-center gap-2 self-start rounded-pill bg-accent-500 px-5 font-display font-semibold text-ink transition-colors hover:bg-accent-600 focus-visible:focus-ring"
        >
          {featured.cta.label}
          <ArrowRight
            aria-hidden
            className="size-4 transition-transform group-hover/cta:translate-x-0.5"
          />
        </NavLink>
      </NavigationMenu.Link>
    </div>
  );
}

function SimplePanel({ menu }: { menu: HeaderMenu }) {
  const group = menu.groups[0]!;
  const Icon = resolveIcon(group.icon);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-10">
      <div className="flex items-start gap-4">
        <IconBadge icon={Icon} />
        <div className="flex flex-col gap-1">
          {group.href ? (
            <PanelLink
              href={group.href}
              external={false}
              className="font-display text-display-sm font-bold"
            >
              {group.label}
            </PanelLink>
          ) : (
            <p className="font-display text-display-sm font-bold">{group.label}</p>
          )}
          {group.description ? (
            <p className="text-body text-ink-muted">{group.description}</p>
          ) : null}
        </div>
      </div>
      <ul className="grid grid-cols-2 gap-x-10 gap-y-3 self-center">
        {group.children.map((child) => (
          <li key={child.href}>
            <PanelLink
              href={child.href}
              external={child.external}
              className="flex items-center gap-2"
            >
              <ArrowRight aria-hidden className="size-4 text-brand-600" />
              {child.label}
            </PanelLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
